# Day 3 — Gradient Descent & Backpropagation (Lecture 3)

**SEMT20003 Lecture 3** | **Examinable:** Yes | **Estimated Study Time:** 3–4 hours

**Course Materials:** [lecture3-gradientdescent.pdf](../course_materials/03_Gradient_Descent_Backprop/lecture3-gradientdescent.pdf) | [notes3-gradientdescent.pdf](../course_materials/03_Gradient_Descent_Backprop/notes3-gradientdescent.pdf) | [exercises3-gradientdescent.pdf](../course_materials/03_Gradient_Descent_Backprop/exercises3-gradientdescent.pdf) | [exercises3-gradientdescent_solution_hints.pdf](../course_materials/03_Gradient_Descent_Backprop/exercises3-gradientdescent_solution_hints.pdf)

---

## 1. Zero-Prerequisite Intuition: Walking Downhill in Fog

Suppose you are standing on a hilly landscape in thick fog, trying to reach the lowest valley ($\min_{\mathbf{w}} \mathcal{L}(\mathbf{w})$). You cannot see the whole map, so you feel the slope beneath your feet:
- The **gradient** $\nabla_{\mathbf{w}}\mathcal{L}$ points **straight uphill** (direction of steepest ascent).
- To go **downhill**, you step in the **opposite** direction: $-\nabla_{\mathbf{w}}\mathcal{L}$.
- How big a step do you take? That is controlled by the **learning rate** (step size) $\eta > 0$:
  - Too small $\eta$: you inch forward and never reach the bottom in time.
  - Too large $\eta$: you leap right across the valley and climb the opposite wall higher than where you started (**divergence**)!

```text
  Loss L(w)
    \           /
     \  *--->  /    (eta too large: overshoots & diverges!)
      \  \   /
       \  * /       (eta just right: steps smoothly to w*)
        \__/
         w*
```

Formally, for $g: \mathbb{R}^D \to \mathbb{R}$, the gradient is the **column vector** of partial derivatives:
$$\nabla_{\mathbf{w}} g = \begin{pmatrix} \frac{\partial g}{\partial w_1} \\ \vdots \\ \frac{\partial g}{\partial w_D} \end{pmatrix}$$
And the **Gradient Descent (GD)** update rule is:
$$\mathbf{w}_{t+1} = \mathbf{w}_t - \eta \nabla_{\mathbf{w}}\mathcal{L}(\mathbf{w}_t), \qquad \Delta \mathbf{w} = -\eta \nabla_{\mathbf{w}}\mathcal{L}(\mathbf{w}_t)$$

---

## 2. Step-Size Convergence Analysis (1D Exact Proof)

Why does $\eta$ have a strict upper bound? SEMT20003 proves this on the 1D constant predictor $\mathcal{L}_{\text{const}}(w_0) = \sum_{i=1}^N (w_0 - y_i)^2$:

1. Its derivative is $\frac{\partial \mathcal{L}_{\text{const}}}{\partial w_0} = 2\sum_{i=1}^N (w_0 - y_i) = 2N(w_0 - \bar{y})$.
2. Plugging into GD:
   $$w_0^{t+1} = w_0^t - 2\eta N(w_0^t - \bar{y})$$
3. Subtract $\bar{y}$ from both sides to track the error $e_t = w_0^t - \bar{y}$:
   $$w_0^{t+1} - \bar{y} = (1 - 2\eta N)(w_0^t - \bar{y}) = (1 - 2\eta N)^{t+1}(w_0^0 - \bar{y})$$

This geometric factor $(1 - 2\eta N)$ tells us **everything**:

| Learning Rate $\eta$ | Factor $r = 1 - 2\eta N$ | Behavior |
|---|---|---|
| $0 < \eta < \frac{1}{2N}$ | $0 < r < 1$ | **Monotonic convergence** from one side toward $\bar{y}$ |
| $\eta = \frac{1}{2N}$ | $r = 0$ | **One-step exact convergence** ($w_0^1 = \bar{y}$) |
| $\frac{1}{2N} < \eta < \frac{1}{N}$ | $-1 < r < 0$ | **Damped oscillation** back and forth across $\bar{y}$, still converges |
| $\eta = \frac{1}{N}$ | $r = -1$ | **Perpetual oscillation** (mirrors around $\bar{y}$ forever, never converges) |
| $\eta > \frac{1}{N}$ | $|r| > 1$ | **Divergence** ($|w_0^t - \bar{y}| \to \infty$) |

### Linear Predictor Through the Origin
For $f_{\text{lin}}(x, w_1) = w_1 x$ with $\mathcal{L}_{\text{lin}}(w_1) = \sum_{i=1}^N (w_1 x_i - y_i)^2$, replacing $N$ with $\langle \mathbf{x}, \mathbf{x} \rangle = \sum_{i=1}^N x_i^2$ gives:
- **Convergence:** $0 < \eta < \frac{1}{\langle \mathbf{x}, \mathbf{x} \rangle}$
- **One-step convergence:** $\eta = \frac{1}{2\langle \mathbf{x}, \mathbf{x} \rangle}$
- **Exercise 3.1.3 Trap:** If $\eta_t$ decays *too fast*, e.g. $\eta_t = \frac{2^{-t-2}}{\langle \mathbf{x}, \mathbf{x} \rangle}$, then $w_1^t - w_1^* = \left(\prod_{s=0}^{t-1}(1 - 2^{-s-1})\right)(w_1^0 - w_1^*)$. Because $\prod_{s=0}^\infty (1 - 2^{-s-1}) \approx 0.289 > 0$, GD **stalls** before ever reaching $w_1^*$!

---

## 3. Exact Gradients for Linear & Logistic Regression

### Multivariate Linear Regression
For $\mathcal{L}(\mathbf{w}) = \sum_{i=1}^N (\langle \mathbf{x}_i, \mathbf{w} \rangle - y_i)^2 = \|\mathbf{X}\mathbf{w} - \mathbf{y}\|^2$:
$$\nabla_{\mathbf{w}}\mathcal{L}(\mathbf{w}) = 2(\mathbf{X}^T\mathbf{X}\mathbf{w} - \mathbf{X}^T\mathbf{y}) = 2\mathbf{X}^T(\hat{\mathbf{y}} - \mathbf{y})$$
*(Setting this to $\mathbf{0}$ recovers the Normal Equation $\mathbf{w}^* = (\mathbf{X}^T\mathbf{X})^{-1}\mathbf{X}^T\mathbf{y}$!)*

### Logistic Regression (Negative Log-Likelihood)
For $\hat{y}_i = \sigma(\ell_i)$ where $\ell_i = \langle \mathbf{x}_i, \mathbf{w} \rangle$, and binary cross-entropy $\mathcal{L}(\mathbf{w}) = -\sum_{i=1}^N [y_i \log(\hat{y}_i) + (1 - y_i)\log(1 - \hat{y}_i)]$:
1. $\frac{\partial \mathcal{L}_i}{\partial \hat{y}_i} = -\frac{y_i}{\hat{y}_i} + \frac{1 - y_i}{1 - \hat{y}_i}$
2. $\frac{\partial \hat{y}_i}{\partial \ell_i} = \sigma(\ell_i)\sigma(-\ell_i) = \hat{y}_i(1 - \hat{y}_i)$
3. $\frac{\partial \ell_i}{\partial w_j} = x_{ij}$

Multiplying (1) $\times$ (2) cancels the denominators cleanly:
$$\frac{\partial \mathcal{L}_i}{\partial \ell_i} = \left(-\frac{y_i}{\hat{y}_i} + \frac{1 - y_i}{1 - \hat{y}_i}\right)\hat{y}_i(1 - \hat{y}_i) = -y_i(1 - \hat{y}_i) + (1 - y_i)\hat{y}_i = \hat{y}_i - y_i$$
Summing over $i = 1, \dots, N$ in matrix-vector form:
$$\nabla_{\mathbf{w}}\mathcal{L}(\mathbf{w}) = \mathbf{X}^T(\hat{\mathbf{y}} - \mathbf{y})$$
Notice the remarkable symmetry: both linear regression (with $\frac{1}{2}$ factor) and logistic regression have gradient $\mathbf{X}^T(\hat{\mathbf{y}} - \mathbf{y})$!

---

## 4. Jacobians & Multivariate Chain Rule

In deep networks, layers map **vectors to vectors** ($\mathbb{R}^N \to \mathbb{R}^M$). The generalization of the derivative is the **Jacobian matrix** $J_f \in \mathbb{R}^{M \times N}$:
$$(J_f)_{ij} = \frac{\partial f_i}{\partial x_j}$$
- Row $i$ holds all partial derivatives of output $f_i$.
- Column $j$ holds all partial derivatives with respect to input $x_j$.
- Special case: for a scalar loss $f: \mathbb{R}^N \to \mathbb{R}$ ($M=1$), $J_f = \nabla f^T$ is a $1 \times N$ **row** vector.

### Multivariate Chain Rule
For a composition $f(\mathbf{x}) = g(h(\mathbf{x}))$ where $h: \mathbb{R}^N \to \mathbb{R}^K$ and $g: \mathbb{R}^K \to \mathbb{R}^M$:
$$J_f(\mathbf{x}) = J_g(h(\mathbf{x})) \cdot J_h(\mathbf{x})$$
Checking shapes: $(M \times K) \cdot (K \times N) = (M \times N)$.
Element-wise: $\frac{\partial f_i}{\partial x_j} = \sum_{k=1}^K \frac{\partial g_i}{\partial h_k}\frac{\partial h_k}{\partial x_j}$.

### ReLU Jacobian
For elementwise $\mathbf{a}(\mathbf{z}) = \text{ReLU}(\mathbf{z})$ where $a_i = \max(0, z_i)$, output $i$ depends *only* on input $z_i$:
$$\frac{\partial a_i}{\partial z_j} = \delta_{i,j} \cdot \chi_{\{z_i > 0\}}$$
So $J_{\text{ReLU}}(\mathbf{z})$ is a **diagonal matrix** with $1$ where $z_i > 0$ and $0$ where $z_i \le 0$.

---

## 5. Backpropagation Through a Linear Block (Exercise 3.2)

Backpropagation is simply the multivariate chain rule applied **right-to-left** (from the scalar loss $\mathcal{L}$ back toward the inputs and parameters), reusing upstream gradients so we never recompute shared paths.

Consider a single linear layer $\boldsymbol{\ell}(\mathbf{W}, \mathbf{x}, \mathbf{b}) = \mathbf{W}\mathbf{x} + \mathbf{b}$ with $\mathbf{W} \in \mathbb{R}^{K \times N}$, $\mathbf{x} \in \mathbb{R}^N$, $\mathbf{b} \in \mathbb{R}^K$, $\boldsymbol{\ell} \in \mathbb{R}^K$, and incoming upstream gradient $\boldsymbol{\delta} = \nabla_{\boldsymbol{\ell}}\mathcal{L} \in \mathbb{R}^K$:

| Target | Component Derivative | Compact Backward Formula | Shape |
|---|---|---|---|
| **Input $\mathbf{x}$** | $\frac{\partial \ell_j}{\partial x_i} = W_{ji} \implies J_{\mathbf{x}} = \mathbf{W}$ | $\nabla_{\mathbf{x}}\mathcal{L} = \mathbf{W}^T \nabla_{\boldsymbol{\ell}}\mathcal{L}$ | $N \times 1$ |
| **Bias $\mathbf{b}$** | $\frac{\partial \ell_j}{\partial b_i} = \delta_{i,j} \implies J_{\mathbf{b}} = \mathbb{1}$ | $\nabla_{\mathbf{b}}\mathcal{L} = \nabla_{\boldsymbol{\ell}}\mathcal{L}$ | $K \times 1$ |
| **Weights $\mathbf{W}$** | $\frac{\partial \ell_j}{\partial W_{\alpha\beta}} = x_\beta \delta_{\alpha, j}$ | $d\mathbf{W} = \nabla_{\boldsymbol{\ell}}\mathcal{L} \cdot \mathbf{x}^T$ | $K \times N$ |

*Dimension check:* $\nabla_{\boldsymbol{\ell}}\mathcal{L}$ is $(K \times 1)$ and $\mathbf{x}^T$ is $(1 \times N)$, so their outer product $\nabla_{\boldsymbol{\ell}}\mathcal{L} \cdot \mathbf{x}^T$ has shape $(K \times N)$—matching $\mathbf{W}$!

---

## 6. Complete Worked Numerical Examples

### Worked Example 1: Step-Size Convergence & Oscillation
Let $y = [2, 6]$ ($N = 2$, so $\bar{y} = 4$), and start at $w_0^0 = 0$.
- **Critical step sizes:** One-step optimum is $\eta = \frac{1}{2N} = \frac{1}{4} = 0.25$. Oscillation boundary is $\eta = \frac{1}{N} = 0.5$.
- **Case A ($\eta = 0.25$):** $r = 1 - 2(0.25)(2) = 0 \implies w_0^1 = 0 - 0.25 \cdot 2(2)(0 - 4) = 4 = \bar{y}$ in 1 step!
- **Case B ($\eta = 0.4$):** $r = 1 - 2(0.4)(2) = -0.6$.
  $w_0^1 = 4 + (-0.6)(0 - 4) = 6.4$, then $w_0^2 = 4 + (-0.6)(6.4 - 4) = 2.56$ (oscillates, shrinking toward $4$).
- **Case C ($\eta = 0.5$):** $r = 1 - 2(0.5)(2) = -1$.
  $w_0^1 = 8$, $w_0^2 = 0$, $w_0^3 = 8, \dots$ (mirrors around $4$ forever!).

### Worked Example 2: Linear Block Backward Pass by Hand
Let $\mathbf{W} = \begin{pmatrix} 1 & -2 \\ 0 & 3 \end{pmatrix}$, $\mathbf{x} = \begin{pmatrix} 2 \\ -1 \end{pmatrix}$, $\mathbf{b} = \begin{pmatrix} 1 \\ 1 \end{pmatrix}$, and upstream gradient $\nabla_{\boldsymbol{\ell}}\mathcal{L} = \begin{pmatrix} 4 \\ -2 \end{pmatrix}$.
1. **Forward:** $\boldsymbol{\ell} = \mathbf{W}\mathbf{x} + \mathbf{b} = \begin{pmatrix} 2+2+1 \\ 0-3+1 \end{pmatrix} = \begin{pmatrix} 5 \\ -2 \end{pmatrix}$.
2. **Gradient w.r.t. $\mathbf{x}$:**
   $$\nabla_{\mathbf{x}}\mathcal{L} = \mathbf{W}^T \nabla_{\boldsymbol{\ell}}\mathcal{L} = \begin{pmatrix} 1 & 0 \\ -2 & 3 \end{pmatrix}\begin{pmatrix} 4 \\ -2 \end{pmatrix} = \begin{pmatrix} 4 \\ -14 \end{pmatrix}$$
3. **Gradient w.r.t. $\mathbf{b}$:** $\nabla_{\mathbf{b}}\mathcal{L} = \begin{pmatrix} 4 \\ -2 \end{pmatrix}$.
4. **Gradient w.r.t. $\mathbf{W}$:**
   $$d\mathbf{W} = \nabla_{\boldsymbol{\ell}}\mathcal{L} \cdot \mathbf{x}^T = \begin{pmatrix} 4 \\ -2 \end{pmatrix}\begin{pmatrix} 2 & -1 \end{pmatrix} = \begin{pmatrix} 8 & -4 \\ -4 & 2 \end{pmatrix}$$

---

## 7. Runnable PyTorch Examples

### Example A: Step-Size Regimes on 1D Constant Predictor
```python
import torch as t

y = t.tensor([2.0, 6.0])
N = len(y)

for eta, label in [(0.1, "converges"), (0.25, "1-step"), (0.5, "oscillates"), (0.6, "diverges")]:
    w = 0.0
    traj = [w]
    for _ in range(4):
        grad = 2.0 * (w - y).sum().item()
        w = w - eta * grad
        traj.append(round(w, 3))
    print(f"eta={eta:4.2f} ({label:10s}): {traj}")
```

### Example B: Verifying Manual Linear Block Backprop Against Autograd
```python
import torch as t

W = t.tensor([[1.0, -2.0], [0.0, 3.0]], requires_grad=True)
x = t.tensor([[2.0], [-1.0]], requires_grad=True)
b = t.tensor([[1.0], [1.0]], requires_grad=True)
upstream = t.tensor([[4.0], [-2.0]])

ell = W @ x + b
loss = (ell * upstream).sum()  # dot product so d(loss)/d(ell) == upstream
loss.backward()

print("Autograd dW:\n", W.grad.detach().numpy())
print("Manual dW:\n", (upstream @ x.mT).detach().numpy())
print("Autograd dx:", x.grad.squeeze().detach().numpy(), "| Manual dx:", (W.mT @ upstream).squeeze().detach().numpy())
```

---

## 8. Common Exam Traps & Self-Check Checklist

- **Trap 1 — Sign of GD update:** $\mathbf{w} \leftarrow \mathbf{w} - \eta \nabla_{\mathbf{w}}\mathcal{L}$ (minus sign!). Adding $+\eta\nabla\mathcal{L}$ performs gradient *ascent*.
- **Trap 2 — Transpose in $d\mathbf{x}$ vs $d\mathbf{W}$:** For $\boldsymbol{\ell} = \mathbf{W}\mathbf{x} + \mathbf{b}$, $d\mathbf{x} = \mathbf{W}^T \boldsymbol{\delta}$ (note the transpose!) and $d\mathbf{W} = \boldsymbol{\delta}\mathbf{x}^T$ (outer product).
- **Trap 3 — Step-size bound factor of 2:** For $\mathcal{L} = \sum (w_0 - y_i)^2$, the gradient has a factor of $2N$, so one-step convergence is $\eta = \frac{1}{2N}$ and divergence starts at $\eta > \frac{1}{N}$ (NOT $\frac{2}{N}$).
- **Trap 4 — Decaying learning rate:** $\eta_t \to 0$ is NOT enough for convergence if $\sum \eta_t < \infty$ (like $2^{-t-2}$), because GD can freeze short of $w^*$.

**Self-Check:**
- [ ] Can I derive $\nabla_{\mathbf{w}}\mathcal{L}_{\text{BCE}} = \mathbf{X}^T(\hat{\mathbf{y}} - \mathbf{y})$ using $\sigma'(a) = \sigma(a)(1-\sigma(a))$?
- [ ] Can I compute $d\mathbf{x}$, $d\mathbf{b}$, and $d\mathbf{W}$ for a $2\times 2$ linear layer by hand?
- [ ] Can I state the exact $\eta$ thresholds for 1-step convergence, oscillation, and divergence?
