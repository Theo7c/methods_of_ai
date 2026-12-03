"""torch.linalg compatibility submodule."""

from __future__ import annotations

import numpy as np
from . import Tensor


def inv(A: Tensor) -> Tensor:
    return Tensor(np.linalg.inv(A._data), device=A._device)
