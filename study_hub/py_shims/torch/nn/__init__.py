"""torch.nn compatibility submodule."""

from __future__ import annotations

import numpy as np
from .. import Tensor, is_grad_enabled, _unbroadcast
from . import functional as F


class Parameter(Tensor):
    def __init__(self, data: Tensor, requires_grad: bool = True):
        super().__init__(data._data.copy(), device=data._device, requires_grad=requires_grad)


class Module:
    def __init__(self):
        self._modules: dict[str, Module] = {}
        self._parameters: dict[str, Parameter] = {}
        self.training: bool = True

    def __setattr__(self, name: str, value) -> None:
        if isinstance(value, Parameter):
            if "_parameters" not in self.__dict__:
                raise AttributeError("cannot assign parameters before Module.__init__() call")
            self.__dict__["_parameters"][name] = value
        elif isinstance(value, Module):
            if "_modules" not in self.__dict__:
                raise AttributeError("cannot assign module before Module.__init__() call")
            self.__dict__["_modules"][name] = value
        super().__setattr__(name, value)

    def parameters(self) -> list[Parameter]:
        params = list(self._parameters.values())
        for m in self._modules.values():
            params.extend(m.parameters())
        return params

    def train(self, mode: bool = True) -> "Module":
        self.training = bool(mode)
        for m in self._modules.values():
            m.train(mode)
        return self

    def eval(self) -> "Module":
        return self.train(False)

    def __call__(self, *args, **kwargs):
        return self.forward(*args, **kwargs)


class Linear(Module):
    def __init__(self, in_features: int, out_features: int, bias: bool = True):
        super().__init__()
        self.in_features = in_features
        self.out_features = out_features
        scale = np.sqrt(1.0 / max(1, in_features))
        self.weight = Parameter(Tensor(np.random.uniform(-scale, scale, (out_features, in_features)).astype(np.float32)))
        self.bias = Parameter(Tensor(np.zeros(out_features, dtype=np.float32))) if bias else None

    def forward(self, x: Tensor) -> Tensor:
        out = x @ self.weight.T
        if self.bias is not None:
            out = out + self.bias
        return out


class ReLU(Module):
    def forward(self, x: Tensor) -> Tensor:
        return F.relu(x)


class Sigmoid(Module):
    def forward(self, x: Tensor) -> Tensor:
        return F.sigmoid(x)


class Dropout(Module):
    def __init__(self, p: float = 0.5):
        super().__init__()
        self.p = float(p)

    def forward(self, x: Tensor) -> Tensor:
        if not self.training or self.p <= 0.0:
            return x
        keep = 1.0 - self.p
        mask = (np.random.rand(*x._data.shape) >= self.p).astype(np.float32) / keep
        return x * Tensor(mask, device=x._device)


class Flatten(Module):
    def __init__(self, start_dim: int = 1):
        super().__init__()
        self.start_dim = start_dim

    def forward(self, x: Tensor) -> Tensor:
        shape = x._data.shape
        head = shape[: self.start_dim]
        tail = int(np.prod(shape[self.start_dim :]))
        return x.view(*head, tail)


class Sequential(Module):
    def __init__(self, *layers: Module):
        super().__init__()
        for idx, layer in enumerate(layers):
            setattr(self, str(idx), layer)

    def forward(self, x: Tensor) -> Tensor:
        for m in self._modules.values():
            x = m(x)
        return x


class Conv2d(Module):
    def __init__(
        self,
        in_channels: int,
        out_channels: int,
        kernel_size: int | tuple[int, int],
        stride: int | tuple[int, int] = 1,
        padding: int | tuple[int, int] = 0,
        bias: bool = True,
    ):
        super().__init__()
        kH, kW = (kernel_size, kernel_size) if isinstance(kernel_size, int) else kernel_size
        sH, sW = (stride, stride) if isinstance(stride, int) else stride
        pH, pW = (padding, padding) if isinstance(padding, int) else padding
        self.k = kH
        self.kernel_size = (kH, kW)
        self.stride = (sH, sW)
        self.padding = (pH, pW)
        scale = np.sqrt(1.0 / max(1, in_channels * kH * kW))
        self.weight = Parameter(
            Tensor(np.random.uniform(-scale, scale, (out_channels, in_channels, kH, kW)).astype(np.float32))
        )
        self.bias = Parameter(Tensor(np.zeros(out_channels, dtype=np.float32))) if bias else None

    def forward(self, x: Tensor) -> Tensor:
        N, C_in, H, W = x._data.shape
        C_out = self.weight._data.shape[0]
        kH, kW = self.kernel_size
        sH, sW = self.stride
        pH, pW = self.padding
        H_out = (H + 2 * pH - kH) // sH + 1
        W_out = (W + 2 * pW - kW) // sW + 1
        xp = np.pad(x._data, ((0, 0), (0, 0), (pH, pH), (pW, pW)), mode="constant") if (pH > 0 or pW > 0) else x._data
        out = np.zeros((N, C_out, H_out, W_out), dtype=np.float32)
        for i in range(H_out):
            for j in range(W_out):
                patch = xp[:, :, i * sH : i * sH + kH, j * sW : j * sW + kW]  # (N, C_in, kH, kW)
                out[:, :, i, j] = np.einsum("nchw,ochw->no", patch, self.weight._data)
        if self.bias is not None:
            out += self.bias._data[None, :, None, None]

        children = [x, self.weight] + ([self.bias] if self.bias is not None else [])
        req_grad = any(c.requires_grad for c in children) and is_grad_enabled()
        res = Tensor(out, device=x._device, requires_grad=req_grad, _children=tuple(children) if req_grad else ())
        if res.requires_grad:
            w_data = self.weight._data.copy()
            xp_saved = xp.copy()
            def _bw():
                if res.grad is None:
                    return
                dout = res.grad._data
                if self.bias is not None and self.bias.requires_grad:
                    self.bias._accum_grad(dout.sum(axis=(0, 2, 3)))
                if self.weight.requires_grad:
                    dw = np.zeros_like(w_data, dtype=np.float32)
                    for i in range(H_out):
                        for j in range(W_out):
                            patch = xp_saved[:, :, i * sH : i * sH + kH, j * sW : j * sW + kW]
                            dw += np.einsum("no,nchw->ochw", dout[:, :, i, j], patch)
                    self.weight._accum_grad(dw)
                if x.requires_grad:
                    dxp = np.zeros_like(xp_saved, dtype=np.float32)
                    for i in range(H_out):
                        for j in range(W_out):
                            dxp[:, :, i * sH : i * sH + kH, j * sW : j * sW + kW] += np.einsum(
                                "no,ochw->nchw", dout[:, :, i, j], w_data
                            )
                    h_end = dxp.shape[2] - pH if pH > 0 else dxp.shape[2]
                    w_end = dxp.shape[3] - pW if pW > 0 else dxp.shape[3]
                    x._accum_grad(dxp[:, :, pH:h_end, pW:w_end])
            res._backward = _bw
        return res


class MaxPool2d(Module):
    def __init__(self, kernel_size: int | tuple[int, int], stride: int | tuple[int, int] | None = None, padding: int | tuple[int, int] = 0):
        super().__init__()
        kH, kW = (kernel_size, kernel_size) if isinstance(kernel_size, int) else kernel_size
        if stride is None:
            sH, sW = kH, kW
        elif isinstance(stride, int):
            sH, sW = stride, stride
        else:
            sH, sW = stride
        pH, pW = (padding, padding) if isinstance(padding, int) else padding
        self.k = kH
        self.kernel_size = (kH, kW)
        self.stride = (sH, sW)
        self.padding = (pH, pW)

    def forward(self, x: Tensor) -> Tensor:
        N, C, H, W = x._data.shape
        kH, kW = self.kernel_size
        sH, sW = self.stride
        pH, pW = self.padding
        H_out = (H + 2 * pH - kH) // sH + 1
        W_out = (W + 2 * pW - kW) // sW + 1
        xp = np.pad(x._data, ((0, 0), (0, 0), (pH, pH), (pW, pW)), constant_values=-np.inf) if (pH > 0 or pW > 0) else x._data
        out = np.zeros((N, C, H_out, W_out), dtype=np.float32)
        argmax_idx = np.zeros((N, C, H_out, W_out), dtype=np.int64)
        for i in range(H_out):
            for j in range(W_out):
                window = xp[:, :, i * sH : i * sH + kH, j * sW : j * sW + kW]
                flat = window.reshape(N, C, kH * kW)
                idx = flat.argmax(axis=2)
                argmax_idx[:, :, i, j] = idx
                out[:, :, i, j] = np.take_along_axis(flat, idx[:, :, None], axis=2)[:, :, 0]
        req_grad = x.requires_grad and is_grad_enabled()
        res = Tensor(out, device=x._device, requires_grad=req_grad, _children=(x,) if req_grad else ())
        if res.requires_grad:
            xp_shape = xp.shape
            n_idx = np.arange(N)[:, None]
            c_idx = np.arange(C)[None, :]
            def _bw():
                if x.requires_grad and res.grad is not None:
                    dout = res.grad._data
                    dxp = np.zeros(xp_shape, dtype=np.float32)
                    for i in range(H_out):
                        for j in range(W_out):
                            mask = np.zeros((N, C, kH * kW), dtype=np.float32)
                            mask[n_idx, c_idx, argmax_idx[:, :, i, j]] = dout[:, :, i, j]
                            dxp[:, :, i * sH : i * sH + kH, j * sW : j * sW + kW] += mask.reshape(N, C, kH, kW)
                    h_end = dxp.shape[2] - pH if pH > 0 else dxp.shape[2]
                    w_end = dxp.shape[3] - pW if pW > 0 else dxp.shape[3]
                    x._accum_grad(dxp[:, :, pH:h_end, pW:w_end])
            res._backward = _bw
        return res


class AvgPool2d(Module):
    def __init__(self, kernel_size: int | tuple[int, int], stride: int | tuple[int, int] | None = None, padding: int | tuple[int, int] = 0):
        super().__init__()
        kH, kW = (kernel_size, kernel_size) if isinstance(kernel_size, int) else kernel_size
        if stride is None:
            sH, sW = kH, kW
        elif isinstance(stride, int):
            sH, sW = stride, stride
        else:
            sH, sW = stride
        pH, pW = (padding, padding) if isinstance(padding, int) else padding
        self.k = kH
        self.kernel_size = (kH, kW)
        self.stride = (sH, sW)
        self.padding = (pH, pW)

    def forward(self, x: Tensor) -> Tensor:
        N, C, H, W = x._data.shape
        kH, kW = self.kernel_size
        sH, sW = self.stride
        pH, pW = self.padding
        H_out = (H + 2 * pH - kH) // sH + 1
        W_out = (W + 2 * pW - kW) // sW + 1
        xp = np.pad(x._data, ((0, 0), (0, 0), (pH, pH), (pW, pW)), mode="constant") if (pH > 0 or pW > 0) else x._data
        out = np.zeros((N, C, H_out, W_out), dtype=np.float32)
        for i in range(H_out):
            for j in range(W_out):
                out[:, :, i, j] = xp[:, :, i * sH : i * sH + kH, j * sW : j * sW + kW].mean(axis=(2, 3))
        req_grad = x.requires_grad and is_grad_enabled()
        res = Tensor(out, device=x._device, requires_grad=req_grad, _children=(x,) if req_grad else ())
        if res.requires_grad:
            xp_shape = xp.shape
            area = float(kH * kW)
            def _bw():
                if x.requires_grad and res.grad is not None:
                    dout = res.grad._data
                    dxp = np.zeros(xp_shape, dtype=np.float32)
                    for i in range(H_out):
                        for j in range(W_out):
                            dxp[:, :, i * sH : i * sH + kH, j * sW : j * sW + kW] += dout[:, :, i, j][:, :, None, None] / area
                    h_end = dxp.shape[2] - pH if pH > 0 else dxp.shape[2]
                    w_end = dxp.shape[3] - pW if pW > 0 else dxp.shape[3]
                    x._accum_grad(dxp[:, :, pH:h_end, pW:w_end])
            res._backward = _bw
        return res


class AdaptiveAvgPool2d(Module):
    def __init__(self, output_size: int | tuple[int, int]):
        super().__init__()
        self.out = (output_size, output_size) if isinstance(output_size, int) else output_size

    def forward(self, x: Tensor) -> Tensor:
        if self.out == (1, 1):
            req_grad = x.requires_grad and is_grad_enabled()
            res = Tensor(x._data.mean(axis=(2, 3), keepdims=True), device=x._device, requires_grad=req_grad, _children=(x,) if req_grad else ())
            if res.requires_grad:
                orig_shape = x._data.shape
                area = float(orig_shape[2] * orig_shape[3])
                def _bw():
                    if x.requires_grad and res.grad is not None:
                        x._accum_grad(np.broadcast_to(res.grad._data / area, orig_shape).copy())
                res._backward = _bw
            return res
        raise NotImplementedError("AdaptiveAvgPool2d shim supports output_size=1 or (1,1)")


class BatchNorm2d(Module):
    def __init__(self, num_features: int, eps: float = 1e-5, momentum: float = 0.1):
        super().__init__()
        self.eps = eps
        self.momentum = momentum
        self.weight = Parameter(Tensor(np.ones(num_features, dtype=np.float32)))
        self.bias = Parameter(Tensor(np.zeros(num_features, dtype=np.float32)))
        self.running_mean = np.zeros(num_features, dtype=np.float32)
        self.running_var = np.ones(num_features, dtype=np.float32)

    def forward(self, x: Tensor) -> Tensor:
        arr = x._data.astype(np.float32)
        N, C, H, W = arr.shape
        M = N * H * W
        if self.training:
            mean = arr.mean(axis=(0, 2, 3))
            var = arr.var(axis=(0, 2, 3))
            var_unbiased = arr.var(axis=(0, 2, 3), ddof=1) if M > 1 else var
            self.running_mean = (1 - self.momentum) * self.running_mean + self.momentum * mean
            self.running_var = (1 - self.momentum) * self.running_var + self.momentum * var_unbiased
        else:
            mean = self.running_mean
            var = self.running_var
        inv_std = 1.0 / np.sqrt(var[None, :, None, None] + self.eps)
        x_hat = (arr - mean[None, :, None, None]) * inv_std
        out = x_hat * self.weight._data[None, :, None, None] + self.bias._data[None, :, None, None]

        children = (x, self.weight, self.bias)
        req_grad = any(c.requires_grad for c in children) and is_grad_enabled()
        res = Tensor(out.astype(np.float32), device=x._device, requires_grad=req_grad, _children=children if req_grad else ())
        if res.requires_grad:
            w_data = self.weight._data.copy()
            is_train = self.training
            def _bw():
                if res.grad is None:
                    return
                dout = res.grad._data
                if self.weight.requires_grad:
                    self.weight._accum_grad((dout * x_hat).sum(axis=(0, 2, 3)))
                if self.bias.requires_grad:
                    self.bias._accum_grad(dout.sum(axis=(0, 2, 3)))
                if x.requires_grad:
                    dx_hat = dout * w_data[None, :, None, None]
                    if is_train:
                        sum_dx_hat = dx_hat.sum(axis=(0, 2, 3), keepdims=True)
                        sum_dx_hat_x_hat = (dx_hat * x_hat).sum(axis=(0, 2, 3), keepdims=True)
                        dx = (1.0 / M) * inv_std * (M * dx_hat - sum_dx_hat - x_hat * sum_dx_hat_x_hat)
                    else:
                        dx = dx_hat * inv_std
                    x._accum_grad(dx)
            res._backward = _bw
        return res


class MSELoss(Module):
    def forward(self, input: Tensor, target: Tensor) -> Tensor:
        return F.mse_loss(input, target)


class CrossEntropyLoss(Module):
    def forward(self, input: Tensor, target: Tensor) -> Tensor:
        return F.cross_entropy(input, target)


class BCEWithLogitsLoss(Module):
    def forward(self, input: Tensor, target: Tensor) -> Tensor:
        return F.binary_cross_entropy_with_logits(input, target)
