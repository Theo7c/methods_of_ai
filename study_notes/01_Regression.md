# Day 1 — Foundations, Linear Algebra & Linear Regression (Lecture 1)

**SEMT20003 Lecture 1** | **Examinable:** Yes | **Estimated Study Time:** 3–4 hours

**Course Materials:** [lecture1-introduction.pdf](../course_materials/01_Regression/lecture1-introduction.pdf) | [notes1-regression.pdf](../course_materials/01_Regression/notes1-regression.pdf) | [exercises1-regression.pdf](../course_materials/01_Regression/exercises1-regression.pdf) | [exercises1-regression_solution_hints.pdf](../course_materials/01_Regression/exercises1-regression_solution_hints.pdf) | [linear_regression.ipynb](../course_materials/01_Regression/linear_regression.ipynb)

---

## 1. Zero-Prerequisite Intuition: What Is Linear Regression?

Imagine you are trying to predict a house's price ($y$) from its floor area ($x$). You collect past sales and plot them on a graph: floor area on the horizontal axis, price on the vertical axis. The points form a rough upward cloud. **Regression** means predicting a continuous number ($y \in \mathbb{R}$) from input features ($x$). **Linear regression** means fitting a straight line (or flat plane in higher dimensions) through that cloud of points so that the predictions $\hat{y}$ are as close as possible to the true targets $y$.

```text
  Price (y)
    ^         *   / (fitted line y_hat = w0 + w1*x)
    |       *   / |
    |     *   /   | residual = y_i - y_hat_i
    |   *   /  *  |
    | *   /  *
    +-----------------> Area (x)
```

How do we measure "as close as possible"? For each data point $i$, the vertical gap between the true value $y_i$ and our prediction $\hat{y}_i$ is the **residual** $(\hat{y}_i - y_i)$. If we simply added residuals together, positive and negative errors would cancel out. Instead, we square each residual and sum them up to get the **Sum-Squared Error (SSE)** loss:
$$\mathcal{L} = \sum_{i=1}^{N} (\hat{y}_i - y_i)^2$$

Training the model means choosing the parameters (weights) $\mathbf{w}$ that **minimize** $\mathcal{L}$. At the bottom of a smooth U-shaped loss bowl, the slope is zero:
$$\frac{d\mathcal{L}}{dw} = 0$$

---

## 2. Calculus from Zero: Derivatives, Partial Derivatives & Chain Rule

If you have never seen calculus—or have not touched it in years—you only need five core rules for all of SEMT20003:

| Rule | Function $f(x)$ | Derivative $\frac{df}{dx}$ | Exam Example |
|---|---|---|---|
| **Constant** | $c$ | $0$ | $\frac{d}{dx}(7) = 0$ |
| **Power** | $x^p$ | $p x^{p-1}$ | $\frac{d}{dx}(x^3) = 3x^2$, $\frac{d}{dx}(x^{-1}) = -x^{-2}$ |
| **Linear** | $cx$ | $c$ | $\frac{d}{dx}(5x) = 5$ |
| **Natural Log** | $\log(x)$ | $\frac{1}{x}$ | In ML, $\log$ always means $\ln$ (base $e$) |
| **Exponential** | $e^x$ | $e^x$ | $\frac{d}{dx}(e^{-x}) = -e^{-x}$ |

### Partial Derivatives
When a function depends on multiple variables, e.g., $f(x, y) = 3x^2 + 2xy + y^2$, a **partial derivative** $\frac{\partial f}{\partial x}$ treats every other variable ($y$) as a frozen constant:
$$\frac{\partial f}{\partial x} = 6x + 2y + 0 = 6x + 2y, \qquad \frac{\partial f}{\partial y} = 0 + 2x + 2y = 2x + 2y$$

### The Chain Rule
When functions are nested like Russian dolls, $f(u(x))$, multiply the derivative of the outer function (evaluated at the inner function) by the derivative of the inner function:
$$\frac{df}{dx} = \frac{df}{du} \cdot \frac{du}{dx}$$

**Worked Example 1 (Chain Rule — Exercise 1.1):** Differentiate $g(x) = \log(x^2 + 1)$ with respect to $x$.
1. Identify the inner function: $u(x) = x^2 + 1$, so $\frac{du}{dx} = 2x$.
2. Identify the outer function: $g(u) = \log(u)$, so $\frac{dg}{du} = \frac{1}{u}$.
3. Multiply them together and substitute $u$ back:
   $$\frac{dg}{dx} = \frac{1}{u} \cdot 2x = \frac{2x}{x^2 + 1}$$

---

## 3. Linear Algebra from Zero: Vectors, Matrices & $2 \times 2$ Inverses

SEMT20003 uses strict typographical conventions—pay close attention to bolding:
- **Scalars:** non-bold lowercase ($a$, $w_0$, $y_i$)
- **Vectors:** bold lowercase ($\mathbf{x}, \mathbf{w}, \mathbf{y}$), treated as **column** vectors by default
- **Matrices:** bold uppercase ($\mathbf{A}, \mathbf{X}, \mathbf{W}$), where $A_{ij}$ means **row $i$, column $j$**

### Dot Product (Inner Product)
Given two vectors $\mathbf{x}, \mathbf{w} \in \mathbb{R}^D$, their dot product multiplies matching entries and sums them:
$$\langle \mathbf{x}, \mathbf{w} \rangle = \sum_{j=1}^{D} x_j w_j = \mathbf{x}^T \mathbf{w}$$

### Matrix Transposition & Multiplication
- **Transpose ($\mathbf{A}^T$):** Flips rows into columns: $(\mathbf{A}^T)_{ij} = A_{ji}$. If $\mathbf{X}$ has shape $N \times D$, then $\mathbf{X}^T$ has shape $D \times N$.
- **Matrix Multiplication ($\mathbf{C} = \mathbf{A}\mathbf{B}$):** $\mathbf{A}_{M \times N}$ multiplied by $\mathbf{B}_{N \times P}$ produces $\mathbf{C}_{M \times P}$. The inner dimension $N$ must match and disappears:
  $$C_{ik} = \sum_{j=1}^{N} A_{ij} B_{jk}$$

### Identity Matrix & $2 \times 2$ Matrix Inverse
The identity matrix $\mathbb{1} = (\delta_{ij})$ has $1$s on the main diagonal and $0$s elsewhere (using the **Kronecker delta** $\delta_{ij} = 1$ if $i=j$, else $0$). Multiplying by $\mathbb{1}$ leaves any matrix or vector unchanged.

For a $2 \times 2$ matrix $\mathbf{A} = \begin{pmatrix} a & b \\ c & d \end{pmatrix}$, the **determinant** is $\det(\mathbf{A}) = ad - bc$. The inverse $\mathbf{A}^{-1}$ exists if and only if $ad - bc \neq 0$:
$$\mathbf{A}^{-1} = \frac{1}{ad - bc} \begin{pmatrix} d & -b \\ -c & a \end{pmatrix}$$
*Memory trick:* **Swap** the main diagonal ($a \leftrightarrow d$), **negate** the off-diagonal ($b \to -b, c \to -c$), and **divide** by $ad - bc$.

---

## 4. Constant & Univariate Linear Predictors

Before tackling multiple features, SEMT20003 derives two 1D predictors from scratch using SSE loss $\mathcal{L} = \sum_{i=1}^N (\hat{y}_i - y_i)^2$:

1. **Best Constant Predictor** $f_{\text{const}}(x, w_0) = w_0$:
   $$\frac{\partial \mathcal{L}_{\text{const}}}{\partial w_0} = 2\sum_{i=1}^N (w_0 - y_i) = 0 \implies N w_0 = \sum_{i=1}^N y_i \implies w_0^* = \frac{1}{N}\sum_{i=1}^N y_i = \bar{y}$$
   *Intuition:* The single best constant guess for a dataset under squared error is simply the **sample mean** $\bar{y}$.

2. **Best Linear Predictor Through the Origin** $f_{\text{lin}}(x, w_1) = w_1 x$:
   $$\frac{\partial \mathcal{L}_{\text{lin}}}{\partial w_1} = 2\sum_{i=1}^N (w_1 x_i - y_i)x_i = 0 \implies w_1 \sum_{i=1}^N x_i^2 = \sum_{i=1}^N y_i x_i \implies w_1^* = \frac{\sum_{i=1}^N y_i x_i}{\sum_{i=1}^N x_i^2} = \frac{\langle \mathbf{y}, \mathbf{x} \rangle}{\langle \mathbf{x}, \mathbf{x} \rangle}$$

---

## 5. Multivariate Linear Regression & The Normal Equation

Suppose we have $N$ data points, each with $D$ features. We stack all input vectors as rows of the **design matrix** $\mathbf{X} \in \mathbb{R}^{N \times D}$ and all targets into $\mathbf{y} \in \mathbb{R}^N$. Our predictions are:
$$\hat{\mathbf{y}} = \mathbf{X}\mathbf{w}$$
To include an intercept (bias) $w_0$, we simply prepend a column of $1$s to $\mathbf{X}$!

Minimizing $\mathcal{L}(\mathbf{w}) = \sum_{i=1}^N ((\mathbf{X}\mathbf{w})_i - y_i)^2 = (\mathbf{X}\mathbf{w} - \mathbf{y})^T(\mathbf{X}\mathbf{w} - \mathbf{y})$ by setting its gradient to zero:
$$\nabla_{\mathbf{w}}\mathcal{L}(\mathbf{w}) = 2(\mathbf{X}^T\mathbf{X}\mathbf{w} - \mathbf{X}^T\mathbf{y}) = \mathbf{0} \implies \mathbf{X}^T\mathbf{X}\mathbf{w} = \mathbf{X}^T\mathbf{y}$$
Assuming $\mathbf{X}^T\mathbf{X}$ is invertible, multiplying both sides on the left by $(\mathbf{X}^T\mathbf{X})^{-1}$ yields the **Normal Equation**:
$$\mathbf{w}^* = (\mathbf{X}^T\mathbf{X})^{-1}\mathbf{X}^T\mathbf{y}$$

### Comparison: Exact Normal Equation vs. Gradient Descent

| Property | Normal Equation $\mathbf{w}^* = (\mathbf{X}^T\mathbf{X})^{-1}\mathbf{X}^T\mathbf{y}$ | Gradient Descent (Day 3) |
|---|---|---|
| **Solution type** | Closed-form exact minimum in 1 step | Iterative approximation |
| **Learning rate $\eta$** | None needed | Must tune $\eta$ carefully |
| **Cost in $D$ (features)** | $\mathcal{O}(D^3)$ to invert $D \times D$ matrix — slow if $D > 10{,}000$ | $\mathcal{O}(ND)$ per step — scales to millions of features |
| **Invertibility** | Fails if $\mathbf{X}^T\mathbf{X}$ is singular (collinear features or $D > N$) | Still works without matrix inversion |

### Computation Order Matters!
Since $N \gg D$ in typical datasets (e.g., $N = 100{,}000$, $D = 10$):
1. Compute $\mathbf{X}^T\mathbf{X}$ first $\to$ tiny $D \times D$ matrix.
2. Invert $(\mathbf{X}^T\mathbf{X})^{-1}$ $\to$ $D \times D$.
3. Compute $\mathbf{X}^T\mathbf{y}$ $\to$ $D \times 1$ vector.
4. Multiply $(\mathbf{X}^T\mathbf{X})^{-1}(\mathbf{X}^T\mathbf{y})$ $\to$ $D \times 1$.

**Never** form the $N \times N$ matrix $\mathbf{X}(\mathbf{X}^T\mathbf{X})^{-1}\mathbf{X}^T$ or $(\mathbf{X}^T\mathbf{X})^{-1}\mathbf{X}^T$ ($D \times N$) unnecessarily—if $N = 100{,}000$, an $N \times N$ matrix takes ~40 GB of RAM!

---

## 6. Fitting Nonlinear Curves with Linear Regression

A classic exam trap: *"Linear regression can only fit straight lines."* **False!**
Linear regression means **linear in the parameters $\mathbf{w}$**, NOT linear in the raw input $x$.

To fit a curve like $\hat{y}(x) = w_0 + w_1 x + w_2 x^2$, define **basis/feature functions** $\phi_1(x) = 1$, $\phi_2(x) = x$, $\phi_3(x) = x^2$, and build the $N \times 3$ design matrix $\mathbf{X}$ whose $i$-th row is $[1, x_i, x_i^2]$. Then $\hat{\mathbf{y}} = \mathbf{X}\mathbf{w}$ is still linear in $\mathbf{w}$, so the exact same Normal Equation $\mathbf{w}^* = (\mathbf{X}^T\mathbf{X})^{-1}\mathbf{X}^T\mathbf{y}$ works!

**Sign Trap:** If the model is $\hat{y}(x) = w_1 x^4 - w_2 x$, rewrite it as $w_1 x^4 + w_2(-x)$ so the feature columns are $f_1(x) = x^4$ and $f_2(x) = -x$ (or keep $+x$ and remember $w_2$ carries the minus sign).

---

## 7. Complete Worked Numerical Examples

### Worked Example 2: Solving the Normal Equation by Hand ($2 \times 2$)
Fit $\hat{y}(x) = w_0 + w_1 x$ to the $N = 3$ points $(0, 1)$, $(1, 3)$, $(2, 7)$.

1. **Build $\mathbf{X}$ and $\mathbf{y}$:**
   $$\mathbf{X} = \begin{pmatrix} 1 & 0 \\ 1 & 1 \\ 1 & 2 \end{pmatrix}, \qquad \mathbf{y} = \begin{pmatrix} 1 \\ 3 \\ 7 \end{pmatrix}$$
2. **Compute $\mathbf{X}^T\mathbf{X}$:**
   $$\mathbf{X}^T\mathbf{X} = \begin{pmatrix} 1 & 1 & 1 \\ 0 & 1 & 2 \end{pmatrix} \begin{pmatrix} 1 & 0 \\ 1 & 1 \\ 1 & 2 \end{pmatrix} = \begin{pmatrix} 1+1+1 & 0+1+2 \\ 0+1+2 & 0+1+4 \end{pmatrix} = \begin{pmatrix} 3 & 3 \\ 3 & 5 \end{pmatrix}$$
3. **Invert $\mathbf{X}^T\mathbf{X}$:**
   Determinant: $ad - bc = (3)(5) - (3)(3) = 15 - 9 = 6 \neq 0$.
   $$(\mathbf{X}^T\mathbf{X})^{-1} = \frac{1}{6} \begin{pmatrix} 5 & -3 \\ -3 & 3 \end{pmatrix}$$
4. **Compute $\mathbf{X}^T\mathbf{y}$:**
   $$\mathbf{X}^T\mathbf{y} = \begin{pmatrix} 1 & 1 & 1 \\ 0 & 1 & 2 \end{pmatrix} \begin{pmatrix} 1 \\ 3 \\ 7 \end{pmatrix} = \begin{pmatrix} 1 + 3 + 7 \\ 0 + 3 + 14 \end{pmatrix} = \begin{pmatrix} 11 \\ 17 \end{pmatrix}$$
5. **Multiply to get $\mathbf{w}^*$:**
   $$\mathbf{w}^* = \frac{1}{6} \begin{pmatrix} 5 & -3 \\ -3 & 3 \end{pmatrix} \begin{pmatrix} 11 \\ 17 \end{pmatrix} = \frac{1}{6} \begin{pmatrix} 55 - 51 \\ -33 + 51 \end{pmatrix} = \frac{1}{6} \begin{pmatrix} 4 \\ 18 \end{pmatrix} = \begin{pmatrix} 2/3 \\ 3 \end{pmatrix}$$
   So the best-fit line is $\hat{y}(x) = \frac{2}{3} + 3x$.

### Worked Example 3: Nonlinear Feature Fit
Suppose we fit $\hat{y}(x) = w_0 + w_1 x^2$ to the same $3$ points $(0, 1)$, $(1, 3)$, $(2, 7)$.
1. **Build $\mathbf{X}$ with features $[1, x^2]$:**
   $$\mathbf{X} = \begin{pmatrix} 1 & 0 \\ 1 & 1 \\ 1 & 4 \end{pmatrix}, \qquad \mathbf{X}^T\mathbf{X} = \begin{pmatrix} 3 & 5 \\ 5 & 17 \end{pmatrix}, \qquad \det = 3(17) - 25 = 26$$
2. **Inverse and $\mathbf{X}^T\mathbf{y}$:**
   $$(\mathbf{X}^T\mathbf{X})^{-1} = \frac{1}{26}\begin{pmatrix} 17 & -5 \\ -5 & 3 \end{pmatrix}, \qquad \mathbf{X}^T\mathbf{y} = \begin{pmatrix} 11 \\ 0 + 3 + 28 \end{pmatrix} = \begin{pmatrix} 11 \\ 31 \end{pmatrix}$$
3. **Solve $\mathbf{w}^*$:**
   $$\mathbf{w}^* = \frac{1}{26}\begin{pmatrix} 187 - 155 \\ -55 + 93 \end{pmatrix} = \frac{1}{26}\begin{pmatrix} 32 \\ 38 \end{pmatrix} = \begin{pmatrix} 16/13 \\ 19/13 \end{pmatrix} \approx \begin{pmatrix} 1.231 \\ 1.462 \end{pmatrix}$$

---

## 8. Runnable PyTorch Examples

### Example A: Normal Equation Verification (Matches Worked Example 2)
```python
import torch as t

x = t.tensor([0.0, 1.0, 2.0])
y = t.tensor([1.0, 3.0, 7.0])

X = t.stack([t.ones(len(x)), x], dim=-1)      # shape: (3, 2)
w = t.linalg.inv(X.mT @ X) @ (X.mT @ y)       # Normal Equation
y_hat = X @ w
sse = ((y_hat - y) ** 2).sum()

print("Design matrix X shape:", X.shape)
print("Optimal w*:", w)                     # [0.6667, 3.0]
print("Predictions:", y_hat)
print("SSE:", round(sse.item(), 4))
```

### Example B: Nonlinear Polynomial Fit ($w_0 + w_1 x + w_2 x^2$)
```python
import torch as t

t.manual_seed(42)
x = t.linspace(-2.0, 2.0, 20)
y_true = 1.5 - 0.8 * x + 2.0 * (x ** 2)
y = y_true + 0.1 * t.randn(len(x))

X = t.stack([t.ones(len(x)), x, x ** 2], dim=-1)  # shape: (20, 3)
w = t.linalg.inv(X.mT @ X) @ (X.mT @ y)
mse = ((X @ w - y) ** 2).mean()

print("True weights:      [1.5, -0.8, 2.0]")
print("Recovered weights:", [round(float(v), 3) for v in w.numpy()])
print("Mean Squared Error:", round(mse.item(), 5))
```

---

## 9. Common Exam Traps & Self-Check Checklist

- **Trap 1 — Missing column of ones:** Forgetting the column of $1$s in $\mathbf{X}$ forces the line through the origin $(0, 0)$!
- **Trap 2 — Determinant sign error:** In $\begin{pmatrix} a & b \\ c & d \end{pmatrix}^{-1}$, the off-diagonals $b, c$ are negated, NOT swapped; the diagonals $a, d$ are swapped, NOT negated.
- **Trap 3 — Singular $\mathbf{X}^T\mathbf{X}$:** If two features are exact multiples of each other (collinear) or $D > N$, then $ad - bc = 0$ and $(\mathbf{X}^T\mathbf{X})^{-1}$ does not exist (Ridge regression adds $\lambda\mathbf{I}$ to fix this).
- **Trap 4 — Nonlinearity misconception:** Linear regression *can* fit polynomials, sines, or exponentials of $x$, as long as the model is linear in the weights $\mathbf{w}$.

**Self-Check:**
- [ ] Can I compute $(\mathbf{X}^T\mathbf{X})^{-1}\mathbf{X}^T\mathbf{y}$ for a $3 \times 2$ design matrix by hand without a calculator?
- [ ] Can I explain why computing $\mathbf{X}^T\mathbf{X}$ before multiplying by $\mathbf{X}^T\mathbf{y}$ avoids an $N \times N$ memory blow-up?
- [ ] Can I differentiate $\log(x^2 + 1)$ and $e^{-3x}$ using the chain rule?
