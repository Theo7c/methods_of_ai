# Day 7 — Overfitting, Generalization, Regularization & Metrics (Lecture 7)

**SEMT20003 Lecture 7** | **Examinable:** Yes | **Estimated Study Time:** 3–4 hours

**Course Materials:** [lecture7-overfitting-and-generalization.pdf](../course_materials/07_Overfitting_Generalization/lecture7-overfitting-and-generalization.pdf) | [notes7-overfitting-and-generalization.pdf](../course_materials/07_Overfitting_Generalization/notes7-overfitting-and-generalization.pdf) | [exercises7-overfitting-and-generalization.pdf](../course_materials/07_Overfitting_Generalization/exercises7-overfitting-and-generalization.pdf) | [exercises7-overfitting-and-generalization_solution.pdf](../course_materials/07_Overfitting_Generalization/exercises7-overfitting-and-generalization_solution.pdf) | [8_overfitting.ipynb](../course_materials/07_Overfitting_Generalization/8_overfitting.ipynb)

---

## 1. Zero-Prerequisite Intuition: Memorizing vs. Generalizing

Imagine two students preparing for an exam:
- **Underfitting (High Bias):** Student A only skims the chapter titles. They score poorly on *both* practice questions and the real exam—the model is too simple to capture the true pattern.
- **Overfitting (High Variance):** Student B memorizes the exact wording of 20 practice answers. They get 100% on the practice set, but fail when the real exam changes a single number—the model memorized **noise** in the finite training set $\mathcal{D}$!
- **Generalization:** Learning the underlying rule so performance stays strong on **unseen test data**.

---

## 2. Test Error: Bias-Variance-Noise Decomposition (Exercise 7.1)

For a squared-error loss $\mathcal{L}(\mathbf{x}) = (f(\mathbf{x}; \mathbf{w}(\mathcal{D})) - y(\mathbf{x}))^2$, define:
- **True mean target:** $\mu(\mathbf{x}) = \mathbb{E}_y[y(\mathbf{x})]$
- **Irreducible noise:** $\sigma^2 = \mathbb{E}_y[(y(\mathbf{x}) - \mu(\mathbf{x}))^2]$
- **Average model across datasets:** $f_\mu(\mathbf{x}) = \mathbb{E}_{\mathcal{D}}[f(\mathbf{x}; \mathbf{w}(\mathcal{D}))]$

### Exact 2-Step Proof (Exam Classic!)
1. **Average over label noise $y$:** Add and subtract $\mu(\mathbf{x})$:
   $$\mathbb{E}_y[(f - y)^2] = \mathbb{E}_y[(f - \mu + \mu - y)^2] = (f - \mu)^2 + \underbrace{2(f - \mu)\mathbb{E}_y[\mu - y]}_{= 0} + \sigma^2$$
2. **Average over random training sets $\mathcal{D}$:** Add and subtract $f_\mu(\mathbf{x})$:
   $$\mathbb{E}_{\mathcal{D}}[(f - \mu)^2] = \underbrace{\mathbb{E}_{\mathcal{D}}[(f - f_\mu)^2]}_{\text{Variance}} + \underbrace{2\mathbb{E}_{\mathcal{D}}[f - f_\mu](f_\mu - \mu)}_{= 0} + \underbrace{(f_\mu - \mu)^2}_{\text{Bias}^2}$$
3. **Combined:**
   $$\mathbb{E}_{\mathcal{D}}\big[\mathbb{E}_y[\mathcal{L}(\mathbf{x})]\big] = \text{Variance} + \text{Bias}^2 + \sigma^2$$

- **Noise ($\sigma^2$):** Unavoidable fundamental floor (mislabeled data, random sensor noise).
- **Bias$^2$:** Systematic error from insufficient model capacity.
- **Variance:** Sensitivity to which finite training set $\mathcal{D}$ was sampled.

---

## 3. Double Descent & $k$-Fold Cross-Validation

### Double Descent
Classical statistics says test error forms a single U-shape as parameters $P$ grow. Modern deep learning reveals **Double Descent**:
1. **Under-parameterized ($P < N$):** Classical U-shape—test error falls, then rises as the model starts fitting noise.
2. **Critical Regime / Interpolation Threshold ($P \approx N$):** Test error **peaks** because the model has *just enough* parameters to force a wildly wiggly curve through every noisy point.
3. **Over-parameterized ($P \gg N$):** Test error **drops again**! Among all curves that fit the data, gradient descent finds smooth, low-norm interpolations.

```text
  Test Error
    ^   \          /\
    |    \        /  \        (Modern over-parameterized:
    |     \______/    \____    drops again for P >> N!)
    +-------------------------> Parameters P
            P ≈ N (Interpolation Peak)
```

### $k$-Fold Cross-Validation
**Golden Rule:** Never use the **test set** to tune hyperparameters (learning rate, depth, $\lambda$, dropout $p$).
1. Split the **training set** into $k$ disjoint equal folds.
2. For each fold $j = 1, \dots, k$: train on the other $k-1$ folds and evaluate on fold $j$.
3. Average the $k$ validation scores to choose the best hyperparameters.
4. Retrain on the **full training set** and evaluate **once** on the untouched test set.

---

## 4. Regularization: Weight Decay, AdamW & Dropout

### Weight Decay (L2 Regularization)
Add a penalty on large weights (bias $b$ is usually **excluded**):
$$\mathcal{L}_{\text{reg}}(\mathbf{w}) = \mathcal{L}_{\text{unreg}}(\mathbf{w}) + \frac{\lambda}{2}\sum_i w_i^2 \implies g_{\text{reg},i} = g_{\text{unreg},i} + \lambda w_i$$
Under SGD, $\Delta w_i = -\eta g_{\text{unreg},i} - \eta \lambda w_i$, shrinking weights toward $0$ (lower variance, slightly higher bias).
In Ridge Linear Regression (`8_overfitting.ipynb`): $\mathbf{w}^* = (\mathbf{X}^T\mathbf{X} + \lambda \mathbf{I})^{-1}\mathbf{X}^T\mathbf{y}$ (which also makes singular $\mathbf{X}^T\mathbf{X}$ invertible!).

### Why AdamW ("Decoupled Weight Decay")?
Plugging $g_{\text{reg},i}$ into Adam divides the decay term $\lambda w_i$ by $\sqrt{\hat{v}_i}$, distorting regularization strength across weights. **AdamW** decouples weight decay from the adaptive denominator:
$$\Delta w_i = -\eta \frac{\hat{m}_{\text{unreg},i}}{\sqrt{\hat{v}_{\text{unreg},i} + \epsilon}} - \eta \lambda w_i$$

### Inverted Dropout: Train vs. Eval Comparison
During training, Dropout randomly zeroes each activation with drop probability $p$ ($m_i \sim \text{Bernoulli}(1-p)$, so $\mathbb{E}[m_i] = 1-p$, $\text{Var}[m_i] = p(1-p)$) and scales survivors by $\frac{1}{1-p}$:

| Mode | Formula | Expected Output | Behavior |
|---|---|---|---|
| **Training (`model.train()`)** | $\frac{1}{1-p} m_i h_i$ | $\frac{1}{1-p}(1-p)h_i = h_i$ | Stochastic; prevents co-adaptation of neurons |
| **Eval (`model.eval()`)** | $h_i$ (identity) | $h_i$ | Deterministic; no scaling needed because train time already scaled by $\frac{1}{1-p}$ |

---

## 5. Classification Metrics & Focal Loss (Exercises 7.5 & 7.6)

For binary predictions thresholded at $\tau$ ($\hat{y}=1$ if $\hat{p} \ge \tau$):
$$\text{Accuracy} = \frac{\text{TP} + \text{TN}}{\text{TP} + \text{FP} + \text{FN} + \text{TN}}, \qquad \text{Precision} = \frac{\text{TP}}{\text{TP} + \text{FP}}, \qquad \text{Recall} = \frac{\text{TP}}{\text{TP} + \text{FN}}, \qquad F_1 = \frac{2PR}{P + R}$$
- **Threshold $\tau \uparrow$:** Recall **never increases** ($\text{TP}$ can only drop, $\text{TP}+\text{FN}$ is fixed). Precision *usually* increases, but is **not guaranteed** to (both $\text{TP}$ and $\text{TP}+\text{FP}$ shrink!).
- **Imbalanced data:** Accuracy is misleading when negatives dominate ($\text{TN}$ is huge). When missing positives ($\text{FN}$) is dangerous (e.g. cancer screening), prioritize **Recall** (lower $\tau$).

### Focal Loss (for Severe Class Imbalance)
Let $p_t = p$ if $y=1$ and $p_t = 1-p$ if $y=0$. Standard cross-entropy is $-\log(p_t)$.
$$\text{FL}(p_t) = -(1 - p_t)^\gamma \log(p_t), \qquad \text{FL}_\alpha(p_t) = -\alpha_t (1 - p_t)^\gamma \log(p_t)$$
where $\gamma \ge 0$ is the focusing parameter and $\alpha_t = \alpha$ if $y=1$ else $1-\alpha$.
- Easy examples ($p_t \to 1$) have $(1 - p_t)^\gamma \to 0$, down-weighting thousands of easy negatives so rare hard positives drive learning!
- **Exam facts:** Focal loss does **not** resample data, does **not** change inference threshold $\tau$, does **not** guarantee calibrated probabilities, and **can** be combined with $\alpha$-balancing.

---

## 6. Complete Worked Numerical Examples

### Worked Example 1: Confusion Matrix & Metrics
A fraud detector flags 100 transactions: $\text{TP} = 18$, $\text{FP} = 2$, $\text{FN} = 6$, $\text{TN} = 74$.
- **Accuracy:** $\frac{18 + 74}{100} = 0.92$ (92%).
- **Precision:** $\frac{18}{18 + 2} = \frac{18}{20} = 0.90$ (90% of flagged cases are actual fraud).
- **Recall:** $\frac{18}{18 + 6} = \frac{18}{24} = 0.75$ (75% of all fraud was caught).
- **$F_1$ Score:** $\frac{2 \times 0.90 \times 0.75}{0.90 + 0.75} = \frac{1.35}{1.65} \approx 0.818$.

### Worked Example 2: Focal Loss Down-Weighting ($\gamma = 2$)
Compare standard CE ($\gamma = 0$) vs. Focal Loss ($\gamma = 2$) on:
- **Easy negative** ($p_t = 0.9$):
  - $\text{CE} = -\log(0.9) \approx 0.1054$
  - $\text{FL} = -(1 - 0.9)^2 \log(0.9) = 0.01 \times 0.1054 \approx 0.00105$ (**$100\times$ smaller!**)
- **Hard positive** ($p_t = 0.2$):
  - $\text{CE} = -\log(0.2) \approx 1.6094$
  - $\text{FL} = -(1 - 0.2)^2 \log(0.2) = 0.64 \times 1.6094 \approx 1.0300$ (only $1.56\times$ smaller)

---

## 7. Runnable PyTorch Examples

### Example A: Inverted Dropout in `train()` vs `eval()` Mode
```python
import torch as t
import torch.nn as nn

t.manual_seed(0)
drop = nn.Dropout(p=0.5)
h = t.ones(1, 8)

drop.train()
out_train = drop(h)
print("Train mode (scaled by 1/(1-p)=2):", out_train.numpy(), "| mean:", out_train.mean().item())

drop.eval()
out_eval = drop(h)
print("Eval mode (deterministic identity): ", out_eval.numpy(), "| mean:", out_eval.mean().item())
```

### Example B: Ridge Regression ($\lambda > 0$) vs Unregularized Normal Equation
```python
import torch as t

# Nearly collinear features -> unregularized (X^T X)^-1 explodes!
X = t.tensor([[1.0, 1.00], [2.0, 2.01], [3.0, 2.99]])
y = t.tensor([2.0, 4.0, 6.0])

w_unreg = t.linalg.inv(X.mT @ X) @ (X.mT @ y)
lam = 0.1
w_ridge = t.linalg.inv(X.mT @ X + lam * t.eye(2)) @ (X.mT @ y)

print("Unregularized weights (unstable):", [round(float(v), 2) for v in w_unreg.numpy()])
print("Ridge weights (lam=0.1, stable):", [round(float(v), 2) for v in w_ridge.numpy()])
```

---

## 8. Common Exam Traps & Self-Check Checklist

- **Trap 1 — Dropout $p$ definition:** In PyTorch `nn.Dropout(p)`, $p$ is the probability of **dropping** (zeroing) a unit, NOT keeping it! Expected mask value is $1 - p$.
- **Trap 2 — Tuning on the test set:** Using the test set to pick $\lambda$, epochs, or architecture leaks test info and invalidates generalization estimates. Always use validation / $k$-fold CV.
- **Trap 3 — Precision monotonicity:** Raising $\tau$ guarantees Recall is non-increasing, but does **NOT** guarantee Precision increases.
- **Trap 4 — Biases in weight decay:** Weight decay regularizes weights $\mathbf{w}$, typically excluding biases $\mathbf{b}$.

**Self-Check:**
- [ ] Can I derive $\mathbb{E}_{\mathcal{D}}[\mathbb{E}_y[\mathcal{L}]] = \text{Variance} + \text{Bias}^2 + \sigma^2$ showing why both cross-terms vanish?
- [ ] Can I explain why AdamW decouples weight decay from $\sqrt{\hat{v}}$?
- [ ] Can I compute Accuracy, Precision, Recall, $F_1$, and Focal Loss by hand?
