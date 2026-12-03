"""torch.optim compatibility submodule."""

from __future__ import annotations

import numpy as np


class Optimizer:
    def __init__(self, params):
        self.params = list(params)

    def zero_grad(self) -> None:
        for p in self.params:
            p.grad = None


class SGD(Optimizer):
    def __init__(self, params, lr: float = 1e-3, momentum: float = 0.0, weight_decay: float = 0.0):
        super().__init__(params)
        self.lr = lr
        self.momentum = momentum
        self.weight_decay = weight_decay
        self._v = [np.zeros_like(p._data) for p in self.params]

    def step(self) -> None:
        for idx, p in enumerate(self.params):
            if p.grad is None:
                continue
            g = p.grad._data
            if self.weight_decay != 0.0:
                g = g + self.weight_decay * p._data
            if self.momentum != 0.0:
                self._v[idx] = self.momentum * self._v[idx] + g
                upd = self._v[idx]
            else:
                upd = g
            p._data = p._data - self.lr * upd


class RMSprop(Optimizer):
    def __init__(self, params, lr: float = 1e-2, alpha: float = 0.99, eps: float = 1e-8, weight_decay: float = 0.0):
        super().__init__(params)
        self.lr = lr
        self.alpha = alpha
        self.eps = eps
        self.weight_decay = weight_decay
        self._sq = [np.zeros_like(p._data) for p in self.params]

    def step(self) -> None:
        for idx, p in enumerate(self.params):
            if p.grad is None:
                continue
            g = p.grad._data
            if self.weight_decay != 0.0:
                g = g + self.weight_decay * p._data
            self._sq[idx] = self.alpha * self._sq[idx] + (1.0 - self.alpha) * (g ** 2)
            p._data = p._data - self.lr * g / (np.sqrt(self._sq[idx]) + self.eps)


class Adam(Optimizer):
    def __init__(self, params, lr: float = 1e-3, betas=(0.9, 0.999), eps: float = 1e-8, weight_decay: float = 0.0):
        super().__init__(params)
        self.lr = lr
        self.beta1, self.beta2 = betas
        self.eps = eps
        self.weight_decay = weight_decay
        self.t = 0
        self._m = [np.zeros_like(p._data) for p in self.params]
        self._v = [np.zeros_like(p._data) for p in self.params]

    def step(self) -> None:
        self.t += 1
        for idx, p in enumerate(self.params):
            if p.grad is None:
                continue
            g = p.grad._data
            if self.weight_decay != 0.0:
                g = g + self.weight_decay * p._data
            self._m[idx] = self.beta1 * self._m[idx] + (1.0 - self.beta1) * g
            self._v[idx] = self.beta2 * self._v[idx] + (1.0 - self.beta2) * (g ** 2)
            m_hat = self._m[idx] / (1.0 - self.beta1 ** self.t)
            v_hat = self._v[idx] / (1.0 - self.beta2 ** self.t)
            p._data = p._data - self.lr * m_hat / (np.sqrt(v_hat) + self.eps)


class AdamW(Adam):
    def step(self) -> None:
        self.t += 1
        for idx, p in enumerate(self.params):
            if p.grad is None:
                continue
            g = p.grad._data
            if self.weight_decay != 0.0:
                p._data = p._data - self.lr * self.weight_decay * p._data
            self._m[idx] = self.beta1 * self._m[idx] + (1.0 - self.beta1) * g
            self._v[idx] = self.beta2 * self._v[idx] + (1.0 - self.beta2) * (g ** 2)
            m_hat = self._m[idx] / (1.0 - self.beta1 ** self.t)
            v_hat = self._v[idx] / (1.0 - self.beta2 ** self.t)
            p._data = p._data - self.lr * m_hat / (np.sqrt(v_hat) + self.eps)
