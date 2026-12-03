# Day 4 — Python & PyTorch Fundamentals (Lecture 4)

**SEMT20003 Lecture 4** | **Examinable:** Yes | **Estimated Study Time:** 3–4 hours

**Course Materials:** [Lecture4_Python_Pytorch.pdf](../course_materials/04_Python_and_PyTorch/Lecture4_Python_Pytorch.pdf) | [Lecture4_companion.ipynb](../course_materials/04_Python_and_PyTorch/Lecture4_companion.ipynb) | [intro_to_pytorch.ipynb](../course_materials/04_Python_and_PyTorch/intro_to_pytorch.ipynb)

---

## 1. Zero-Prerequisite Intuition: Why PyTorch?

If you know basic Python lists, you might wonder why we do not just use Python `for`-loops for neural networks.
1. **Speed:** A Python `for`-loop processes one number at a time in slow interpreted Python. PyTorch **tensors** store numbers in contiguous C/CUDA memory and execute millions of operations in parallel.
2. **GPU Acceleration:** Tensors can live on a GPU (`cuda`) instead of the CPU, giving $10\times$–$100\times$ speedups on matrix multiplications.
3. **Autograd:** PyTorch automatically tracks operations on tensors and computes exact gradients via `.backward()` (no manual chain rule needed in code!).

---

## 2. ML-Style Python Essentials

Before touching tensors, Part II of the exam tests core Python mechanics that cause subtle bugs:

- **Variable binding vs. copying (Mutability Trap!):**
  - Integers/floats are **immutable**: `x = 10; y = x; x = 5` leaves `y == 10`.
  - Lists and PyTorch tensors are **mutable**: `b = a` does **NOT** copy data—both `a` and `b` point to the *exact same* memory! Modifying `b[0] = 99` silently mutates `a[0]`.
  - **Fix:** Use `a.copy()` for Python lists and `a.clone()` for PyTorch tensors.
- **Containers:**
  - `list`: `[1, 2, 3]` (ordered, mutable).
  - `tuple`: `(32, 32, 3)` (ordered, immutable — used for tensor shapes).
  - `dict`: `{"lr": 0.01, "epochs": 10}` (key-value pairs).
- **Iteration helpers:** `enumerate(items)` yields `(index, value)`; `zip(xs, ys)` pairs two sequences element-by-element.
- **Classes:** `__init__(self, ...)` runs when an object is created; `self` refers to the instance. Every PyTorch model (`nn.Module`) and optimizer is a Python class.

---

## 3. PyTorch Tensors: `shape`, `dtype`, `device`

Always inspect the **Big Three** properties of any tensor `x`:

| Property | Meaning | Common Exam Values |
|---|---|---|
| `x.shape` | Dimensions of the tensor | `()` (0D scalar), `(3,)` (1D), `(N, D)` (2D), `(N, C, H, W)` (4D image batch) |
| `x.dtype` | Data type of every element | `torch.float32` (weights/features), `torch.int64` / `Long` (class labels), `torch.bool` |
| `x.device` | Where memory lives | `cpu` or `cuda:0` |

### Common Tensor Initializers
- `torch.tensor([[1.0, 2.0], [3.0, 4.0]])`: from Python list (note: `[1, 2]` defaults to `int64`, `[1.0, 2.0]` defaults to `float32`!).
- `torch.zeros(3, 4)`, `torch.ones(3, 4)`, `torch.eye(4)` (identity matrix).
- `torch.arange(7)` (`0..6`), `torch.linspace(0, 1, 5)` (5 evenly spaced points).
- `torch.rand(3, 4)` (uniform on $[0, 1)$), `torch.randn(3, 4)` (standard normal $\mathcal{N}(0, 1)$).

---

## 4. Broadcasting Rules (Right-to-Left!)

**Broadcasting** lets PyTorch add, subtract, or multiply tensors of different shapes without writing loops or copying memory. The algorithm has **three strict rules**:

1. **Align shapes from the RIGHT.** If one tensor has fewer dimensions, prepend `1`s on the **left** until both have the same number of dimensions.
2. **Check compatibility** dimension-by-dimension: two dimensions are compatible if:
   - they are **equal**, OR
   - **one of them is `1`**.
3. **Output shape** along each axis is `max(dim_A, dim_B)`.

```text
  Valid: (3, 1, 5) + (2, 5)          Invalid: (3, 4) + (3,)
  Align right:                       Align right:
    A: (3, 1, 5)                       A: (3, 4)
    B: (1, 2, 5)  <- prepended 1       B: (1, 3)  <- prepended 1
       ---------                          ------
  Out: (3, 2, 5)  [OK!]                   4 != 3 (neither is 1) -> RuntimeError!
```

---

## 5. Reductions, `keepdim=True`, and `*` vs `@`

### Reductions & The `keepdim=True` Exam Classic
Functions like `.mean(dim=...)`, `.sum(dim=...)`, and `.max(dim=...)` **collapse** the specified dimension by default:
- Let `A = torch.randn(2, 3)` (2 rows, 3 columns).
- `mu = A.mean(dim=1)` averages across columns $\to$ shape `(2,)`.
- Now `A - mu` **CRASHES**! Why? Right-aligning `(2, 3)` and `(2,)` compares `3` with `2` $\to$ `RuntimeError`!
- **Fix:** `mu = A.mean(dim=1, keepdim=True)` $\to$ shape `(2, 1)`. Right-aligning `(2, 3)` and `(2, 1)` matches `1` with `3` and broadcasts cleanly to `(2, 3)`!

### Elementwise `*` vs. Matrix Multiplication `@`

| Operator | Meaning | Shape Rule | Example `(2, 3)` and `(3, 2)` |
|---|---|---|---|
| `*` | **Elementwise** product | Must be broadcastable | **CRASHES** (`3 != 2`, `2 != 3`) |
| `@` | **Matrix** product | Inner dims must match: `(M, N) @ (N, P) -> (M, P)` | **SUCCEEDS** $\to$ `(2, 2)` |
| `.mT` | Matrix transpose | Swaps last two dims (safe for batched 3D+ tensors) | `(N, 2, 3).mT -> (N, 3, 2)` |

---

## 6. CPU vs GPU (`device`) & Common `RuntimeError`s

**The Device Rule:** PyTorch **never** automatically moves tensors between CPU and GPU. Every operation requires all participating tensors to be on the **same device**.
- `w.to(device)` is **NOT in-place**—it returns a new tensor! Always write `w = w.to(device)` and `model = model.to(device)`.
- **Performance:** GPUs excel at large parallel tensor ops. Avoid Python `for`-loops of tiny GPU ops and avoid calling `.item()` or `.cpu()` inside tight inner loops (each forces CPU-GPU synchronization). Prefer `torch.randn(1000, 1000, device=device)`.

### The 3 Classic Exam `RuntimeError`s
1. `Expected all tensors to be on the same device, but found at least two devices, cuda:0 and cpu!` $\to$ Forgot `.to(device)` on inputs, targets, or model.
2. `The size of tensor a (3) must match the size of tensor b (4) at non-singleton dimension 1` $\to$ Shape mismatch / broadcasting failure (often missing `keepdim=True`).
3. `result type Float can't be cast to the desired output type Long` $\to$ Writing floats into an integer (`int64`) tensor, or missing `.float()`.

---

## 7. Complete Worked Numerical Examples

### Worked Example 1: Predicting Broadcast Shapes by Hand
Determine the output shape (or `RuntimeError`) for each pair:
1. `A` of shape `(4, 1, 6)` and `B` of shape `(3, 6)`:
   - Right-align `B` by prepending `1`: `(1, 3, 6)`.
   - Compare: `(4 vs 1 -> 4)`, `(1 vs 3 -> 3)`, `(6 vs 6 -> 6)`.
   - **Output:** `(4, 3, 6)`.
2. `A` of shape `(5, 3)` and `B` of shape `(5,)`:
   - Right-align `B` by prepending `1`: `(1, 5)`.
   - Compare last dim: `3` vs `5` (neither is `1`, not equal).
   - **Output:** `RuntimeError`! (Fix: reshape `B` to `(5, 1)` via `B[:, None]` or `B.unsqueeze(1)`.)

### Worked Example 2: Tracing Row-Wise Normalization (`keepdim=True`)
Let $A = \begin{pmatrix} 1.0 & 3.0 \\ 2.0 & 6.0 \end{pmatrix}$ of shape `(2, 2)`.
1. `mu = A.mean(dim=1, keepdim=True)` $\to$ $\begin{pmatrix} 2.0 \\ 4.0 \end{pmatrix}$ of shape `(2, 1)`.
2. `A - mu` broadcasts `(2, 1)` across columns $\to$ $\begin{pmatrix} -1.0 & 1.0 \\ -2.0 & 2.0 \end{pmatrix}$ of shape `(2, 2)`.
*(Without `keepdim=True`, `mu` would be `[2.0, 4.0]` of shape `(2,)`, which would subtract `2.0` from column 0 and `4.0` from column 1 — a silent bug when $A$ is square $2 \times 2$!)*

---

## 8. Runnable PyTorch Examples

### Example A: Mutability Trap & `.clone()`
```python
import torch as t

a = t.tensor([1.0, 2.0, 3.0])
b = a              # alias! shares memory with a
b[0] = 99.0
print("After b[0]=99, a is:", a.numpy())

c = t.tensor(a)    # independent copy (in full PyTorch, a.clone() is idiomatic)
c[1] = -50.0
print("After c[1]=-50, a is:", a.numpy(), "| c is:", c.numpy())
```

### Example B: Broadcasting, `keepdim=True`, and `*` vs `@`
```python
import torch as t

A = t.tensor([[1.0, 3.0], [2.0, 6.0]])
mu_keep = A.mean(dim=1, keepdim=True)
centered = A - mu_keep

print("A shape:", A.shape, "| mu_keep shape:", mu_keep.shape)
print("Row-centered A:\n", centered.numpy())

# Elementwise * vs Matrix @
X = t.tensor([[1.0, 2.0], [3.0, 4.0]])
Y = t.tensor([[2.0, 0.0], [1.0, 2.0]])
print("Elementwise X * Y:\n", (X * Y).numpy())
print("Matrix X @ Y:\n", (X @ Y).numpy())
```

### Example C: Autograd Basics (`requires_grad=True`)
```python
import torch as t

w = t.tensor([2.0, -3.0], requires_grad=True)
x = t.tensor([4.0, 1.0])
loss = ((w * x).sum() - 1.0) ** 2   # ((8 - 3) - 1)^2 = 16
loss.backward()

print("Loss:", loss.item())
print("w.grad (2 * 4 * x):", w.grad.numpy())  # [32.0, 8.0]
```

---

## 9. Common Exam Traps & Self-Check Checklist

- **Trap 1 — Square matrix silent bug:** For a square `(N, N)` matrix `A`, `A - A.mean(dim=1)` does **NOT** crash! Because `(N,)` broadcasts as `(1, N)`, it subtracts row means from **columns** silently. Always use `keepdim=True`!
- **Trap 2 — `x.to(device)` without reassignment:** Calling `x.to("cuda")` on its own line does nothing to `x`; you must write `x = x.to("cuda")`.
- **Trap 3 — Integer tensor traps:** `torch.tensor([1, 2])` creates `int64`, which cannot hold gradients (`requires_grad=True` fails on integer tensors!). Use `1.0` or `dtype=torch.float32`.
- **Trap 4 — `b = a` aliasing:** Always use `.clone()` when you need an independent copy of a tensor.

**Self-Check:**
- [ ] Can I predict the exact broadcast output shape (or spot a `RuntimeError`) for any two tensor shapes?
- [ ] Can I explain why `A.mean(dim=1, keepdim=True)` prevents both crashes and silent bugs?
- [ ] Can I identify the 3 classic PyTorch `RuntimeError`s from their error messages?
