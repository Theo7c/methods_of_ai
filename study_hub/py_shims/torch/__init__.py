"""Pure-NumPy PyTorch compatibility shim for SEMT20003 Study Hub."""

from __future__ import annotations

import builtins
from collections import namedtuple
import contextlib
import numpy as np

_MaxMinResult = namedtuple("MaxMinResult", ["values", "indices"])

bool = np.bool_
float32 = np.float32
float64 = np.float64
long = np.int64
int64 = np.int64
int32 = np.int32

_GRAD_ENABLED = True


class Size(tuple):
    def __repr__(self) -> str:
        return f"torch.Size([{', '.join(str(x) for x in self)}])"


class device:
    def __init__(self, dev: str | "device" = "cpu"):
        if isinstance(dev, device):
            self.type = dev.type
            self.index = dev.index
        else:
            s = str(dev).strip().lower()
            if ":" in s:
                t, idx = s.split(":", 1)
                self.type = t
                self.index = int(idx)
            else:
                self.type = s
                self.index = 0 if s == "cuda" else None

    def __eq__(self, other: object) -> builtins.bool:
        if isinstance(other, device):
            return self.type == other.type
        if isinstance(other, str):
            return self.type == device(other).type
        return False

    def __repr__(self) -> str:
        if self.index is not None and self.type == "cuda":
            return f"device(type='{self.type}', index={self.index})"
        return f"device(type='{self.type}')"

    def __str__(self) -> str:
        return self.type


@contextlib.contextmanager
def no_grad():
    global _GRAD_ENABLED
    prev = _GRAD_ENABLED
    _GRAD_ENABLED = False
    try:
        yield
    finally:
        _GRAD_ENABLED = prev


def is_grad_enabled() -> builtins.bool:
    return _GRAD_ENABLED


def manual_seed(seed: int) -> None:
    np.random.seed(int(seed))


def _to_numpy(val) -> np.ndarray:
    if isinstance(val, Tensor):
        return val._data
    return np.asarray(val)


def _check_devices(a: "Tensor", b: "Tensor") -> None:
    if a._device != b._device:
        raise RuntimeError(
            f"Expected all tensors to be on the same device, but found at least two devices, {a._device} and {b._device}!"
        )


def _ensure_tensor(val, like: "Tensor") -> "Tensor":
    if isinstance(val, Tensor):
        _check_devices(like, val)
        return val
    arr = np.asarray(val, dtype=like._data.dtype if np.issubdtype(like._data.dtype, np.floating) else np.float32)
    return Tensor(arr, device=like._device, requires_grad=False)


def _unbroadcast(grad: np.ndarray, target_shape: tuple[int, ...]) -> np.ndarray:
    g = np.asarray(grad, dtype=np.float32)
    while g.ndim > len(target_shape):
        g = g.sum(axis=0)
    for axis, dim in enumerate(target_shape):
        if dim == 1 and g.shape[axis] != 1:
            g = g.sum(axis=axis, keepdims=True)
    return g.reshape(target_shape)


class Tensor:
    def __init__(
        self,
        data,
        dtype=None,
        device: str | "device" = "cpu",
        requires_grad: builtins.bool = False,
        _children: tuple["Tensor", ...] = (),
    ):
        if isinstance(data, Tensor):
            arr = np.array(data._data, copy=True)
        else:
            arr = np.asarray(data)
        if dtype is not None:
            arr = arr.astype(dtype)
        elif arr.dtype == np.float64:
            arr = arr.astype(np.float32)
        self._data = arr
        self._device = globals()["device"](device)
        self.requires_grad = builtins.bool(requires_grad)
        self.grad: Tensor | None = None
        self._prev = _children
        self._backward = lambda: None

    @property
    def shape(self) -> Size:
        return Size(self._data.shape)

    @property
    def ndim(self) -> int:
        return self._data.ndim

    @property
    def dtype(self):
        return self._data.dtype

    @property
    def device(self) -> device:
        return self._device

    @property
    def data(self) -> "Tensor":
        t = Tensor(self._data, device=self._device, requires_grad=False)
        t._data = self._data  # share underlying array for in-place .data updates
        return t

    @data.setter
    def data(self, new_val: "Tensor") -> None:
        if isinstance(new_val, Tensor):
            self._data[...] = new_val._data
        else:
            self._data[...] = np.asarray(new_val, dtype=self._data.dtype)

    @property
    def T(self) -> "Tensor":
        out = Tensor(self._data.T, device=self._device, requires_grad=self.requires_grad and _GRAD_ENABLED, _children=(self,))
        if out.requires_grad:
            def _bw():
                if self.requires_grad and out.grad is not None:
                    self._accum_grad(out.grad._data.T)
            out._backward = _bw
        return out

    @property
    def mT(self) -> "Tensor":
        if self._data.ndim < 2:
            return self
        perm = list(range(self._data.ndim))
        perm[-2], perm[-1] = perm[-1], perm[-2]
        out = Tensor(np.transpose(self._data, perm), device=self._device, requires_grad=self.requires_grad and _GRAD_ENABLED, _children=(self,))
        if out.requires_grad:
            def _bw():
                if self.requires_grad and out.grad is not None:
                    self._accum_grad(np.transpose(out.grad._data, perm))
            out._backward = _bw
        return out

    def _accum_grad(self, g_arr: np.ndarray) -> None:
        g_arr = np.asarray(g_arr, dtype=self._data.dtype if np.issubdtype(self._data.dtype, np.floating) else np.float32)
        if self.grad is None:
            self.grad = Tensor(g_arr.copy(), device=self._device)
        else:
            self.grad._data = self.grad._data + g_arr

    def backward(self, gradient: "Tensor | None" = None) -> None:
        topo: list[Tensor] = []
        visited: set[int] = set()

        def build(v: Tensor) -> None:
            vid = id(v)
            if vid not in visited:
                visited.add(vid)
                for child in v._prev:
                    build(child)
                topo.append(v)

        build(self)
        if gradient is None:
            if self._data.size != 1:
                raise RuntimeError("grad can be implicitly created only for scalar outputs")
            self._accum_grad(np.ones_like(self._data, dtype=np.float32))
        else:
            self._accum_grad(_to_numpy(gradient))

        for v in reversed(topo):
            v._backward()

    def detach(self) -> "Tensor":
        return Tensor(self._data.copy(), device=self._device, requires_grad=False)

    def numpy(self) -> np.ndarray:
        if self.requires_grad:
            raise RuntimeError("Can't call numpy() on Tensor that requires grad. Use tensor.detach().numpy() instead.")
        return self._data

    def cpu(self) -> "Tensor":
        return Tensor(self._data.copy(), device="cpu", requires_grad=self.requires_grad)

    def to(self, dev) -> "Tensor":
        if isinstance(dev, (str, globals()["device"])):
            return Tensor(self._data.copy(), device=dev, requires_grad=self.requires_grad)
        return Tensor(self._data.astype(dev), device=self._device, requires_grad=self.requires_grad)

    def float(self) -> "Tensor":
        return Tensor(self._data.astype(np.float32), device=self._device, requires_grad=self.requires_grad)

    def long(self) -> "Tensor":
        return Tensor(self._data.astype(np.int64), device=self._device, requires_grad=False)

    def bool(self) -> "Tensor":
        return Tensor(self._data.astype(np.bool_), device=self._device, requires_grad=False)

    def item(self):
        return self._data.item()

    def numel(self) -> int:
        return int(self._data.size)

    def size(self, dim: int | None = None):
        if dim is None:
            return self.shape
        return self._data.shape[dim]

    def view(self, *shape) -> "Tensor":
        if len(shape) == 1 and isinstance(shape[0], (tuple, list)):
            shape = tuple(shape[0])
        out = Tensor(self._data.reshape(shape), device=self._device, requires_grad=self.requires_grad and _GRAD_ENABLED, _children=(self,))
        if out.requires_grad:
            orig_shape = self._data.shape
            def _bw():
                if self.requires_grad and out.grad is not None:
                    self._accum_grad(out.grad._data.reshape(orig_shape))
            out._backward = _bw
        return out

    def reshape(self, *shape) -> "Tensor":
        return self.view(*shape)

    def unsqueeze(self, dim: int) -> "Tensor":
        out_arr = np.expand_dims(self._data, axis=dim)
        out = Tensor(out_arr, device=self._device, requires_grad=self.requires_grad and _GRAD_ENABLED, _children=(self,))
        if out.requires_grad:
            orig_shape = self._data.shape
            def _bw():
                if self.requires_grad and out.grad is not None:
                    self._accum_grad(out.grad._data.reshape(orig_shape))
            out._backward = _bw
        return out

    def squeeze(self, dim: int | None = None) -> "Tensor":
        out_arr = np.squeeze(self._data, axis=dim)
        out = Tensor(out_arr, device=self._device, requires_grad=self.requires_grad and _GRAD_ENABLED, _children=(self,))
        if out.requires_grad:
            orig_shape = self._data.shape
            def _bw():
                if self.requires_grad and out.grad is not None:
                    self._accum_grad(out.grad._data.reshape(orig_shape))
            out._backward = _bw
        return out

    def sum(self, dim=None, keepdim: builtins.bool = False) -> "Tensor":
        arr = self._data.sum(axis=dim, keepdims=keepdim)
        out = Tensor(arr, device=self._device, requires_grad=self.requires_grad and _GRAD_ENABLED, _children=(self,))
        if out.requires_grad:
            orig_shape = self._data.shape
            def _bw():
                if self.requires_grad and out.grad is not None:
                    g = out.grad._data
                    if not keepdim and dim is not None:
                        axes = (dim,) if isinstance(dim, int) else tuple(dim)
                        for ax in sorted(a % len(orig_shape) for a in axes):
                            g = np.expand_dims(g, axis=ax)
                    self._accum_grad(np.broadcast_to(g, orig_shape).copy())
            out._backward = _bw
        return out

    def mean(self, dim=None, keepdim: builtins.bool = False) -> "Tensor":
        arr = self._data.astype(np.float32).mean(axis=dim, keepdims=keepdim)
        out = Tensor(arr, device=self._device, requires_grad=self.requires_grad and _GRAD_ENABLED, _children=(self,))
        if out.requires_grad:
            orig_shape = self._data.shape
            n = self._data.size if dim is None else int(np.prod([orig_shape[a] for a in ((dim,) if isinstance(dim, int) else dim)]))
            def _bw():
                if self.requires_grad and out.grad is not None:
                    g = out.grad._data / builtins.max(1, n)
                    if not keepdim and dim is not None:
                        axes = (dim,) if isinstance(dim, int) else tuple(dim)
                        for ax in sorted(a % len(orig_shape) for a in axes):
                            g = np.expand_dims(g, axis=ax)
                    self._accum_grad(np.broadcast_to(g, orig_shape).copy())
            out._backward = _bw
        return out

    def argmax(self, dim=None, keepdim: builtins.bool = False) -> "Tensor":
        arr = np.argmax(self._data, axis=dim)
        if keepdim and dim is not None:
            arr = np.expand_dims(arr, axis=dim)
        return Tensor(arr, dtype=np.int64, device=self._device)

    def masked_fill(self, mask: "Tensor", value: float) -> "Tensor":
        m = _to_numpy(mask).astype(np.bool_)
        arr = np.where(m, value, self._data)
        out = Tensor(arr, device=self._device, requires_grad=self.requires_grad and _GRAD_ENABLED, _children=(self,))
        if out.requires_grad:
            orig_shape = self._data.shape
            def _bw():
                if self.requires_grad and out.grad is not None:
                    self._accum_grad(_unbroadcast(np.where(m, 0.0, out.grad._data), orig_shape))
            out._backward = _bw
        return out

    def tolist(self):
        return self._data.tolist()

    def __array__(self, dtype=None, copy=None):
        arr = self._data if dtype is None else self._data.astype(dtype)
        return arr.copy() if copy else arr

    def __bool__(self) -> builtins.bool:
        if self._data.size == 1:
            return builtins.bool(self._data.item())
        raise RuntimeError("Boolean value of Tensor with more than one value is ambiguous")

    def clone(self) -> "Tensor":
        out = Tensor(self._data.copy(), device=self._device, requires_grad=self.requires_grad and _GRAD_ENABLED, _children=(self,))
        if out.requires_grad:
            def _bw():
                if self.requires_grad and out.grad is not None:
                    self._accum_grad(out.grad._data.copy())
            out._backward = _bw
        return out

    def sin(self) -> "Tensor":
        return sin(self)

    def cos(self) -> "Tensor":
        return cos(self)

    def tanh(self) -> "Tensor":
        return tanh(self)

    def pow(self, exponent) -> "Tensor":
        return self ** exponent

    def clamp(self, min=None, max=None) -> "Tensor":
        return clamp(self, min=min, max=max)

    def clamp_(self, min=None, max=None) -> "Tensor":
        min_v = min._data if isinstance(min, Tensor) else min
        max_v = max._data if isinstance(max, Tensor) else max
        np.clip(self._data, min_v, max_v, out=self._data)
        return self

    def max(self, dim=None, keepdim: builtins.bool = False):
        if dim is None:
            arr = self._data.max()
            out = Tensor(arr, device=self._device, requires_grad=self.requires_grad and _GRAD_ENABLED, _children=(self,))
            if out.requires_grad:
                orig_shape = self._data.shape
                mask = (self._data == arr).astype(np.float32)
                mask = mask / builtins.max(1.0, float(mask.sum()))
                def _bw():
                    if self.requires_grad and out.grad is not None:
                        self._accum_grad(mask * out.grad._data)
                out._backward = _bw
            return out
        vals = np.max(self._data, axis=dim, keepdims=keepdim)
        idxs = np.argmax(self._data, axis=dim)
        if keepdim:
            idxs = np.expand_dims(idxs, axis=dim)
        return _MaxMinResult(Tensor(vals, device=self._device), Tensor(idxs, dtype=np.int64, device=self._device))

    def min(self, dim=None, keepdim: builtins.bool = False):
        if dim is None:
            arr = self._data.min()
            out = Tensor(arr, device=self._device, requires_grad=self.requires_grad and _GRAD_ENABLED, _children=(self,))
            if out.requires_grad:
                mask = (self._data == arr).astype(np.float32)
                mask = mask / builtins.max(1.0, float(mask.sum()))
                def _bw():
                    if self.requires_grad and out.grad is not None:
                        self._accum_grad(mask * out.grad._data)
                out._backward = _bw
            return out
        vals = np.min(self._data, axis=dim, keepdims=keepdim)
        idxs = np.argmin(self._data, axis=dim)
        if keepdim:
            idxs = np.expand_dims(idxs, axis=dim)
        return _MaxMinResult(Tensor(vals, device=self._device), Tensor(idxs, dtype=np.int64, device=self._device))

    def zero_(self) -> "Tensor":
        self._data.fill(0)
        return self

    def __len__(self) -> int:
        return len(self._data)

    def __getitem__(self, idx):
        if isinstance(idx, Tensor):
            raw_idx = idx._data
        elif isinstance(idx, tuple):
            raw_idx = tuple(i._data if isinstance(i, Tensor) else i for i in idx)
        else:
            raw_idx = idx
        res = self._data[raw_idx]
        req_grad = self.requires_grad and _GRAD_ENABLED and np.issubdtype(self._data.dtype, np.floating)
        out = Tensor(
            res if isinstance(res, np.ndarray) else np.asarray(res),
            device=self._device,
            requires_grad=req_grad,
            _children=(self,) if req_grad else (),
        )
        if out.requires_grad:
            orig_shape = self._data.shape
            def _bw():
                if self.requires_grad and out.grad is not None:
                    grad_in = np.zeros(orig_shape, dtype=np.float32)
                    np.add.at(grad_in, raw_idx, out.grad._data)
                    self._accum_grad(grad_in)
            out._backward = _bw
        return out

    def __setitem__(self, idx, val):
        if isinstance(idx, Tensor):
            idx = idx._data
        self._data[idx] = _to_numpy(val)

    def __add__(self, other) -> "Tensor":
        o = _ensure_tensor(other, self)
        try:
            arr = self._data + o._data
        except ValueError as exc:
            raise RuntimeError(str(exc)) from exc
        out = Tensor(arr, device=self._device, requires_grad=(self.requires_grad or o.requires_grad) and _GRAD_ENABLED, _children=(self, o))
        if out.requires_grad:
            def _bw():
                if out.grad is None:
                    return
                if self.requires_grad:
                    self._accum_grad(_unbroadcast(out.grad._data, self._data.shape))
                if o.requires_grad:
                    o._accum_grad(_unbroadcast(out.grad._data, o._data.shape))
            out._backward = _bw
        return out

    def __radd__(self, other) -> "Tensor":
        return self.__add__(other)

    def __sub__(self, other) -> "Tensor":
        o = _ensure_tensor(other, self)
        try:
            arr = self._data - o._data
        except ValueError as exc:
            raise RuntimeError(str(exc)) from exc
        out = Tensor(arr, device=self._device, requires_grad=(self.requires_grad or o.requires_grad) and _GRAD_ENABLED, _children=(self, o))
        if out.requires_grad:
            def _bw():
                if out.grad is None:
                    return
                if self.requires_grad:
                    self._accum_grad(_unbroadcast(out.grad._data, self._data.shape))
                if o.requires_grad:
                    o._accum_grad(_unbroadcast(-out.grad._data, o._data.shape))
            out._backward = _bw
        return out

    def __rsub__(self, other) -> "Tensor":
        return _ensure_tensor(other, self).__sub__(self)

    def __neg__(self) -> "Tensor":
        return self * -1.0

    def __mul__(self, other) -> "Tensor":
        o = _ensure_tensor(other, self)
        try:
            arr = self._data * o._data
        except ValueError as exc:
            raise RuntimeError(str(exc)) from exc
        out = Tensor(arr, device=self._device, requires_grad=(self.requires_grad or o.requires_grad) and _GRAD_ENABLED, _children=(self, o))
        if out.requires_grad:
            def _bw():
                if out.grad is None:
                    return
                if self.requires_grad:
                    self._accum_grad(_unbroadcast(out.grad._data * o._data, self._data.shape))
                if o.requires_grad:
                    o._accum_grad(_unbroadcast(out.grad._data * self._data, o._data.shape))
            out._backward = _bw
        return out

    def __rmul__(self, other) -> "Tensor":
        return self.__mul__(other)

    def __truediv__(self, other) -> "Tensor":
        o = _ensure_tensor(other, self)
        try:
            arr = self._data / o._data
        except ValueError as exc:
            raise RuntimeError(str(exc)) from exc
        out = Tensor(arr, device=self._device, requires_grad=(self.requires_grad or o.requires_grad) and _GRAD_ENABLED, _children=(self, o))
        if out.requires_grad:
            def _bw():
                if out.grad is None:
                    return
                if self.requires_grad:
                    self._accum_grad(_unbroadcast(out.grad._data / o._data, self._data.shape))
                if o.requires_grad:
                    o._accum_grad(_unbroadcast(-out.grad._data * self._data / (o._data ** 2), o._data.shape))
            out._backward = _bw
        return out

    def __rtruediv__(self, other) -> "Tensor":
        return _ensure_tensor(other, self).__truediv__(self)

    def __pow__(self, power: float | int) -> "Tensor":
        p = float(power._data.item() if isinstance(power, Tensor) else power)
        out = Tensor(self._data ** p, device=self._device, requires_grad=self.requires_grad and _GRAD_ENABLED, _children=(self,))
        if out.requires_grad:
            def _bw():
                if self.requires_grad and out.grad is not None:
                    self._accum_grad(out.grad._data * p * (self._data ** (p - 1.0)))
            out._backward = _bw
        return out

    def __matmul__(self, other) -> "Tensor":
        o = _ensure_tensor(other, self)
        try:
            arr = self._data @ o._data
        except ValueError as exc:
            raise RuntimeError(str(exc)) from exc
        out = Tensor(arr, device=self._device, requires_grad=(self.requires_grad or o.requires_grad) and _GRAD_ENABLED, _children=(self, o))
        if out.requires_grad:
            def _bw():
                if out.grad is None:
                    return
                g = out.grad._data
                if self._data.ndim == 2 and o._data.ndim == 2:
                    if self.requires_grad:
                        self._accum_grad(g @ o._data.T)
                    if o.requires_grad:
                        o._accum_grad(self._data.T @ g)
                elif self._data.ndim == 2 and o._data.ndim == 1:
                    if self.requires_grad:
                        self._accum_grad(np.outer(g, o._data))
                    if o.requires_grad:
                        o._accum_grad(self._data.T @ g)
                elif self._data.ndim == 1 and o._data.ndim == 2:
                    if self.requires_grad:
                        self._accum_grad(g @ o._data.T)
                    if o.requires_grad:
                        o._accum_grad(np.outer(self._data, g))
            out._backward = _bw
        return out

    def __isub__(self, other):
        o = _ensure_tensor(other, self)
        self._data = self._data - o._data
        return self

    def __iadd__(self, other):
        o = _ensure_tensor(other, self)
        self._data = self._data + o._data
        return self

    def __eq__(self, other) -> "Tensor":
        return Tensor(self._data == _to_numpy(other), dtype=np.bool_, device=self._device)

    def __ne__(self, other) -> "Tensor":
        return Tensor(self._data != _to_numpy(other), dtype=np.bool_, device=self._device)

    def __lt__(self, other) -> "Tensor":
        return Tensor(self._data < _to_numpy(other), dtype=np.bool_, device=self._device)

    def __le__(self, other) -> "Tensor":
        return Tensor(self._data <= _to_numpy(other), dtype=np.bool_, device=self._device)

    def __gt__(self, other) -> "Tensor":
        return Tensor(self._data > _to_numpy(other), dtype=np.bool_, device=self._device)

    def __ge__(self, other) -> "Tensor":
        return Tensor(self._data >= _to_numpy(other), dtype=np.bool_, device=self._device)

    def __repr__(self) -> str:
        s = np.array2string(self._data, precision=4, suppress_small=True)
        suffix = f", grad_fn=<...>" if self._prev and self.requires_grad else (", requires_grad=True" if self.requires_grad else "")
        dev_str = f", device='{self._device}'" if self._device.type != "cpu" else ""
        return f"tensor({s}{dev_str}{suffix})"


def tensor(data, dtype=None, device: str | "device" = "cpu", requires_grad: builtins.bool = False) -> Tensor:
    return Tensor(data, dtype=dtype, device=device, requires_grad=requires_grad)


def randn(*size, dtype=np.float32, device: str | "device" = "cpu", requires_grad: builtins.bool = False) -> Tensor:
    if len(size) == 1 and isinstance(size[0], (tuple, list)):
        size = tuple(size[0])
    return Tensor(np.random.randn(*size).astype(dtype), device=device, requires_grad=requires_grad)


def rand(*size, dtype=np.float32, device: str | "device" = "cpu", requires_grad: builtins.bool = False) -> Tensor:
    if len(size) == 1 and isinstance(size[0], (tuple, list)):
        size = tuple(size[0])
    return Tensor(np.random.rand(*size).astype(dtype), device=device, requires_grad=requires_grad)


def ones(*size, dtype=np.float32, device: str | "device" = "cpu", requires_grad: builtins.bool = False) -> Tensor:
    if len(size) == 1 and isinstance(size[0], (tuple, list)):
        size = tuple(size[0])
    return Tensor(np.ones(size, dtype=dtype), device=device, requires_grad=requires_grad)


def zeros(*size, dtype=np.float32, device: str | "device" = "cpu", requires_grad: builtins.bool = False) -> Tensor:
    if len(size) == 1 and isinstance(size[0], (tuple, list)):
        size = tuple(size[0])
    return Tensor(np.zeros(size, dtype=dtype), device=device, requires_grad=requires_grad)


def zeros_like(input: Tensor) -> Tensor:
    return Tensor(np.zeros_like(input._data), device=input._device)


def ones_like(input: Tensor) -> Tensor:
    return Tensor(np.ones_like(input._data), device=input._device)


def eye(n: int, m: int | None = None, dtype=np.float32, device: str | "device" = "cpu") -> Tensor:
    return Tensor(np.eye(n, M=m, dtype=dtype), device=device)


def arange(start, end=None, step=1, dtype=None, device: str | "device" = "cpu") -> Tensor:
    arr = np.arange(start, end, step) if end is not None else np.arange(0, start, step)
    return Tensor(arr, dtype=dtype, device=device)


def linspace(start: float, end: float, steps: int, dtype=np.float32, device: str | "device" = "cpu") -> Tensor:
    return Tensor(np.linspace(start, end, int(steps), dtype=dtype), device=device)


def stack(tensors: list[Tensor] | tuple[Tensor, ...], dim: int = 0) -> Tensor:
    for t in tensors[1:]:
        _check_devices(tensors[0], t)
    req_grad = any(t.requires_grad for t in tensors) and _GRAD_ENABLED
    out = Tensor(
        np.stack([t._data for t in tensors], axis=dim),
        device=tensors[0]._device,
        requires_grad=req_grad,
        _children=tuple(tensors) if req_grad else (),
    )
    if out.requires_grad:
        def _bw():
            if out.grad is None:
                return
            g = out.grad._data
            for i, t in enumerate(tensors):
                if t.requires_grad:
                    t._accum_grad(np.take(g, i, axis=dim))
        out._backward = _bw
    return out


def cat(tensors: list[Tensor] | tuple[Tensor, ...], dim: int = 0) -> Tensor:
    for t in tensors[1:]:
        _check_devices(tensors[0], t)
    req_grad = any(t.requires_grad for t in tensors) and _GRAD_ENABLED
    out = Tensor(
        np.concatenate([t._data for t in tensors], axis=dim),
        device=tensors[0]._device,
        requires_grad=req_grad,
        _children=tuple(tensors) if req_grad else (),
    )
    if out.requires_grad:
        sizes = [t._data.shape[dim] for t in tensors]
        splits = np.cumsum(sizes)[:-1]
        def _bw():
            if out.grad is None:
                return
            grads = np.split(out.grad._data, splits, axis=dim)
            for t, g in zip(tensors, grads):
                if t.requires_grad:
                    t._accum_grad(g)
        out._backward = _bw
    return out


def triu(input: Tensor, diagonal: int = 0) -> Tensor:
    return Tensor(np.triu(input._data, k=diagonal), device=input._device)


def sqrt(input: Tensor) -> Tensor:
    out = Tensor(np.sqrt(input._data), device=input._device, requires_grad=input.requires_grad and _GRAD_ENABLED, _children=(input,))
    if out.requires_grad:
        def _bw():
            if input.requires_grad and out.grad is not None:
                input._accum_grad(out.grad._data / (2.0 * out._data + 1e-12))
        out._backward = _bw
    return out


def exp(input: Tensor) -> Tensor:
    val = np.exp(input._data)
    out = Tensor(val, device=input._device, requires_grad=input.requires_grad and _GRAD_ENABLED, _children=(input,))
    if out.requires_grad:
        def _bw():
            if input.requires_grad and out.grad is not None:
                input._accum_grad(out.grad._data * val)
        out._backward = _bw
    return out


def log(input: Tensor) -> Tensor:
    out = Tensor(np.log(input._data), device=input._device, requires_grad=input.requires_grad and _GRAD_ENABLED, _children=(input,))
    if out.requires_grad:
        def _bw():
            if input.requires_grad and out.grad is not None:
                input._accum_grad(out.grad._data / input._data)
        out._backward = _bw
    return out


def abs(input: Tensor) -> Tensor:
    out = Tensor(np.abs(input._data), device=input._device, requires_grad=input.requires_grad and _GRAD_ENABLED, _children=(input,))
    if out.requires_grad:
        def _bw():
            if input.requires_grad and out.grad is not None:
                input._accum_grad(out.grad._data * np.sign(input._data))
        out._backward = _bw
    return out


def sum(input: Tensor, dim=None, keepdim: builtins.bool = False) -> Tensor:
    return input.sum(dim=dim, keepdim=keepdim)


def mean(input: Tensor, dim=None, keepdim: builtins.bool = False) -> Tensor:
    return input.mean(dim=dim, keepdim=keepdim)


def max(input: Tensor, dim=None, keepdim: builtins.bool = False):
    return input.max(dim=dim, keepdim=keepdim)


def min(input: Tensor, dim=None, keepdim: builtins.bool = False):
    return input.min(dim=dim, keepdim=keepdim)


def pow(input: Tensor, exponent) -> Tensor:
    return input ** exponent


def sin(input: Tensor) -> Tensor:
    val = np.sin(input._data)
    out = Tensor(val, device=input._device, requires_grad=input.requires_grad and _GRAD_ENABLED, _children=(input,))
    if out.requires_grad:
        def _bw():
            if input.requires_grad and out.grad is not None:
                input._accum_grad(out.grad._data * np.cos(input._data))
        out._backward = _bw
    return out


def cos(input: Tensor) -> Tensor:
    val = np.cos(input._data)
    out = Tensor(val, device=input._device, requires_grad=input.requires_grad and _GRAD_ENABLED, _children=(input,))
    if out.requires_grad:
        def _bw():
            if input.requires_grad and out.grad is not None:
                input._accum_grad(out.grad._data * (-np.sin(input._data)))
        out._backward = _bw
    return out


def tanh(input: Tensor) -> Tensor:
    val = np.tanh(input._data)
    out = Tensor(val, device=input._device, requires_grad=input.requires_grad and _GRAD_ENABLED, _children=(input,))
    if out.requires_grad:
        def _bw():
            if input.requires_grad and out.grad is not None:
                input._accum_grad(out.grad._data * (1.0 - val ** 2))
        out._backward = _bw
    return out


def clamp(input: Tensor, min=None, max=None) -> Tensor:
    min_v = min._data if isinstance(min, Tensor) else min
    max_v = max._data if isinstance(max, Tensor) else max
    out = Tensor(np.clip(input._data, min_v, max_v), device=input._device, requires_grad=input.requires_grad and _GRAD_ENABLED, _children=(input,))
    if out.requires_grad:
        def _bw():
            if input.requires_grad and out.grad is not None:
                mask = np.ones_like(input._data, dtype=np.float32)
                if min_v is not None:
                    mask = mask * (input._data >= min_v)
                if max_v is not None:
                    mask = mask * (input._data <= max_v)
                input._accum_grad(out.grad._data * mask)
        out._backward = _bw
    return out


def sigmoid(input: Tensor) -> Tensor:
    return nn.functional.sigmoid(input)


def relu(input: Tensor) -> Tensor:
    return nn.functional.relu(input)


def softmax(input: Tensor, dim: int = -1) -> Tensor:
    return nn.functional.softmax(input, dim=dim)


def log_softmax(input: Tensor, dim: int = -1) -> Tensor:
    return nn.functional.log_softmax(input, dim=dim)


from . import linalg, nn, optim  # noqa: E402, F401
