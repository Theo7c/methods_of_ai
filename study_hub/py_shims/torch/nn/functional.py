"""torch.nn.functional compatibility submodule."""

from __future__ import annotations

import numpy as np
from .. import Tensor, is_grad_enabled, _check_devices


def relu(input: Tensor) -> Tensor:
    arr = np.maximum(0.0, input._data)
    out = Tensor(arr, device=input._device, requires_grad=input.requires_grad and is_grad_enabled(), _children=(input,))
    if out.requires_grad:
        def _bw():
            if input.requires_grad and out.grad is not None:
                input._accum_grad(out.grad._data * (input._data > 0).astype(np.float32))
        out._backward = _bw
    return out


def sigmoid(input: Tensor) -> Tensor:
    x = input._data.astype(np.float32)
    with np.errstate(over="ignore", under="ignore"):
        s = (1.0 / (1.0 + np.exp(-x))).astype(np.float32)
    out = Tensor(s, device=input._device, requires_grad=input.requires_grad and is_grad_enabled(), _children=(input,))
    if out.requires_grad:
        def _bw():
            if input.requires_grad and out.grad is not None:
                input._accum_grad(out.grad._data * s * (1.0 - s))
        out._backward = _bw
    return out


def logsigmoid(input: Tensor) -> Tensor:
    x = input._data.astype(np.float32)
    val = -np.logaddexp(0.0, -x)
    out = Tensor(val, device=input._device, requires_grad=input.requires_grad and is_grad_enabled(), _children=(input,))
    if out.requires_grad:
        def _bw():
            if input.requires_grad and out.grad is not None:
                s = 1.0 / (1.0 + np.exp(-np.clip(x, -80.0, 80.0)))
                input._accum_grad(out.grad._data * (1.0 - s))
        out._backward = _bw
    return out


def softmax(input: Tensor, dim: int = -1) -> Tensor:
    x = input._data.astype(np.float32)
    m = np.max(x, axis=dim, keepdims=True)
    e = np.exp(x - m)
    probs = e / np.sum(e, axis=dim, keepdims=True)
    out = Tensor(probs, device=input._device, requires_grad=input.requires_grad and is_grad_enabled(), _children=(input,))
    if out.requires_grad:
        def _bw():
            if input.requires_grad and out.grad is not None:
                g = out.grad._data.astype(np.float32)
                dot = np.sum(g * probs, axis=dim, keepdims=True)
                input._accum_grad(probs * (g - dot))
        out._backward = _bw
    return out


def log_softmax(input: Tensor, dim: int = -1) -> Tensor:
    x = input._data.astype(np.float32)
    m = np.max(x, axis=dim, keepdims=True)
    lse = m + np.log(np.sum(np.exp(x - m), axis=dim, keepdims=True))
    log_probs = x - lse
    out = Tensor(log_probs, device=input._device, requires_grad=input.requires_grad and is_grad_enabled(), _children=(input,))
    if out.requires_grad:
        def _bw():
            if input.requires_grad and out.grad is not None:
                g = out.grad._data.astype(np.float32)
                probs = np.exp(log_probs)
                input._accum_grad(g - probs * np.sum(g, axis=dim, keepdims=True))
        out._backward = _bw
    return out


def mse_loss(input: Tensor, target: Tensor) -> Tensor:
    _check_devices(input, target)
    diff = input - target
    return (diff * diff).mean()


def cross_entropy(input: Tensor, target: Tensor) -> Tensor:
    _check_devices(input, target)
    x = input._data.astype(np.float32)
    m = np.max(x, axis=1, keepdims=True)
    lse = m + np.log(np.sum(np.exp(x - m), axis=1, keepdims=True))
    log_probs = x - lse
    probs = np.exp(log_probs)
    N = x.shape[0]
    y = target._data.astype(np.int64)
    loss_val = -np.mean(log_probs[np.arange(N), y])
    out = Tensor(np.array(loss_val, dtype=np.float32), device=input._device, requires_grad=input.requires_grad and is_grad_enabled(), _children=(input,))
    if out.requires_grad:
        def _bw():
            if input.requires_grad and out.grad is not None:
                grad = probs.copy()
                grad[np.arange(N), y] -= 1.0
                grad = (grad / N) * out.grad._data
                input._accum_grad(grad)
        out._backward = _bw
    return out


def binary_cross_entropy_with_logits(input: Tensor, target: Tensor) -> Tensor:
    _check_devices(input, target)
    x = input._data.astype(np.float32)
    y = target._data.astype(np.float32)
    loss = np.maximum(x, 0.0) - x * y + np.log1p(np.exp(-np.abs(x)))
    req_grad = (input.requires_grad or target.requires_grad) and is_grad_enabled()
    out = Tensor(np.array(np.mean(loss), dtype=np.float32), device=input._device, requires_grad=req_grad, _children=(input, target))
    if out.requires_grad:
        n = max(1, x.size)
        def _bw():
            if out.grad is None:
                return
            g = out.grad._data / n
            if input.requires_grad:
                s = np.where(x >= 0.0, 1.0 / (1.0 + np.exp(-np.clip(x, -80.0, 80.0))), np.exp(np.clip(x, -80.0, 80.0)) / (1.0 + np.exp(np.clip(x, -80.0, 80.0))))
                input._accum_grad((s - y) * g)
            if target.requires_grad:
                target._accum_grad(-x * g)
        out._backward = _bw
    return out
