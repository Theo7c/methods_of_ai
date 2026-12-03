# Day 2 — Classification, Sigmoid, Softmax & Cross-Entropy (Lecture 2)

**SEMT20003 Lecture 2** | **Examinable:** Yes | **Estimated Study Time:** 3–4 hours

**Course Materials:** [lecture2-classification.pdf](../course_materials/02_Classification/lecture2-classification.pdf) | [notes2-classification.pdf](../course_materials/02_Classification/notes2-classification.pdf) | [exercises2-classification.pdf](../course_materials/02_Classification/exercises2-classification.pdf) | [exercises2-classification_solution_hints.pdf](../course_materials/02_Classification/exercises2-classification_solution_hints.pdf) | [linear_classification.ipynb](../course_materials/02_Classification/linear_classification.ipynb)

---

## 1. Zero-Prerequisite Intuition: Regression vs. Classification

In Day 1 (Regression), the target $y$ was a continuous number (like house price). In **Classification**, the target $y$ is a **discrete category** (e.g., spam vs. not-spam $y \in \{0, 1\}$, or handwritten digits $y \in \{0, 1, \dots, 9\}$).

Why not just use linear regression and round the output?
1. A linear output $\ell = \langle \mathbf{x}, \mathbf{w} \rangle$ (called a **logit**) ranges from $-\infty$ to $+\infty$, whereas probabilities must live in $[0, 1]$.
2. If an example is *very* confidently positive ($\ell = +50$), squared error $(\ell - 1)^2 = 49^2$ would **punish** the model for being too confident and drag the decision boundary away!

Instead, we want a smooth function that turns raw scores (logits) into **probabilities**, and a loss function that rewards high probability on the true class.

### Why the Heaviside Step Function Fails
Suppose we threshold the logit with the **Heaviside step function**:
$$\Theta(a) = \begin{cases} 1 & \text{if } a \ge 0 \\ 0 & \text{if } a < 0 \end{cases}$$
and count misclassifications $\mathcal{L}(\mathbf{w}) = \sum_{i=1}^N \text{diff}(y_i, \hat{y}_i)$.
- The loss is a **staircase** (integer-valued): it is **not differentiable** at the jumps, and its **gradient is $0$ everywhere else**!
- Because gradient descent relies on $\nabla_{\mathbf{w}}\mathcal{L}$ to know which way to step, it gets **zero signal** and cannot learn.

```text
  Heaviside Theta(a)               Sigmoid sigma(a)
  1 |      +---------              1 |         .----
    |      |                         |       .'
  0 +------o---------              0 +-----.'-------
           0  (jump: grad=0!)               0  (smooth everywhere!)
```

---

## 2. Maximum Likelihood Estimation (MLE) for a Biased Coin

Before building logistic regression, SEMT20003 introduces **Maximum Likelihood Estimation (MLE)** using a biased coin.

Suppose we observe $N$ independent coin tosses $y_1, \dots, y_N \in \{0, 1\}$, where $1$ = Heads with unknown probability $p = \mathbb{P}(y = 1 \mid p)$, and $0$ = Tails with probability $1 - p$.

We can write the probability of a single toss compactly in one formula:
$$\mathbb{P}(y \mid p) = p^y (1 - p)^{1 - y}$$
*(Check: if $y=1$, this is $p^1(1-p)^0 = p$; if $y=0$, this is $p^0(1-p)^1 = 1-p$.)*

By independence, the joint likelihood of all $N$ tosses is the product:
$$\mathbb{P}(y_1, \dots, y_N \mid p) = \prod_{i=1}^{N} p^{y_i}(1 - p)^{1 - y_i}$$
Products of tiny probabilities underflow to $0$ and are painful to differentiate. Since $\log$ is strictly increasing, maximizing the likelihood is identical to maximizing the **log-likelihood** $\mathcal{L}(p)$:
$$\mathcal{L}(p) = \log \mathbb{P}(y_1, \dots, y_N \mid p) = a \log p + b \log(1 - p)$$
where $a = \sum_{i=1}^N y_i$ (number of Heads) and $b = N - a$ (number of Tails).

Setting the derivative to zero:
$$\frac{\partial \mathcal{L}(p)}{\partial p} = \frac{a}{p} - \frac{b}{1 - p} = 0 \implies a(1 - p) = b p \implies a = (a + b)p = N p \implies p^* = \frac{a}{N} = \frac{1}{N}\sum_{i=1}^N y_i$$
**Takeaway:** MLE recovers the intuitive empirical frequency (fraction of Heads)!

---

## 3. Logistic Regression & The Sigmoid Derivative

In **Logistic Regression**, we compute a linear logit $\ell = \langle \mathbf{x}, \mathbf{w} \rangle \in \mathbb{R}$ and squash it into $(0, 1)$ using the **sigmoid** (logistic) function:
$$\hat{y} = \sigma(\ell) = \frac{1}{1 + e^{-\ell}}$$

### Key Properties of Sigmoid
- $\sigma(0) = \frac{1}{1 + 1} = 0.5$
- As $\ell \to +\infty$, $\sigma(\ell) \to 1$; as $\ell \to -\infty$, $\sigma(\ell) \to 0$.
- **Symmetry:**
  $$1 - \sigma(\ell) = 1 - \frac{1}{1 + e^{-\ell}} = \frac{e^{-\ell}}{1 + e^{-\ell}} = \frac{1}{1 + e^{\ell}} = \sigma(-\ell)$$

### Crucial SEMT20003 Derivative Identity (Exercise 2.2)
$$\frac{\partial \sigma(a)}{\partial a} = \sigma(a)\sigma(-a) = \sigma(a)\big(1 - \sigma(a)\big)$$
*Full derivation (memorize for Part III):* Let $u = 1 + e^{-a}$, so $\sigma(a) = u^{-1}$ and $\frac{du}{da} = -e^{-a}$. By the chain rule:
$$\frac{\partial \sigma(a)}{\partial a} = -u^{-2} \cdot (-e^{-a}) = \frac{e^{-a}}{(1 + e^{-a})^2} = \frac{1}{1 + e^{-a}} \cdot \frac{e^{-a}}{1 + e^{-a}} = \sigma(a)\sigma(-a)$$
At $a = 0$, $\sigma'(0) = 0.5 \times 0.5 = 0.25$ (its maximum possible slope).

---

## 4. Multi-Class Classification & Softmax

When there are $C > 2$ classes, we compute one logit per class: $\ell_c = \langle \mathbf{x}, \mathbf{w}_c \rangle$, written in matrix form for a row input $\mathbf{x}$ as $\boldsymbol{\ell} = \mathbf{x}\mathbf{W}$ (shape $1 \times C$).

To convert a vector of logits $\boldsymbol{\ell} = (\ell_1, \dots, \ell_C)$ into a valid probability distribution, we apply **Softmax**:
$$p_c(\mathbf{x}) = \text{softmax}_c(\boldsymbol{\ell}) = \frac{e^{\ell_c}}{\sum_{c'=1}^C e^{\ell_{c'}}}$$

### Four Properties of Softmax (Exam Favorite)
1. **Valid probability distribution:** Every $p_c \in (0, 1)$ and $\sum_{c=1}^C p_c = 1$.
2. **Smooth & differentiable:** Enables gradient-based learning.
3. **Order-preserving (monotonic):** Larger logits produce larger probabilities.
4. **Shift invariance:** Adding any constant $k$ to every logit leaves Softmax completely unchanged:
   $$\frac{e^{\ell_c + k}}{\sum_{c'} e^{\ell_{c'} + k}} = \frac{e^k e^{\ell_c}}{e^k \sum_{c'} e^{\ell_{c'}}} = \frac{e^{\ell_c}}{\sum_{c'} e^{\ell_{c'}}}$$
   *Why this matters:* PyTorch subtracts $k = -\max_{c'} \ell_{c'}$ before calling $\exp(\cdot)$ so the largest exponent is $e^0 = 1$, preventing `exp(1000) = inf` overflow!

### Comparison: Binary Sigmoid vs. Multi-Class Softmax

| Feature | Binary Classification (Sigmoid) | Multi-Class Classification (Softmax) |
|---|---|---|
| **Logit shape (batch $N$)** | `(N,)` or `(N, 1)` | `(N, C)` |
| **Output probabilities** | $\hat{p} = \sigma(\ell) \in (0, 1)$ | $p_c = \frac{e^{\ell_c}}{\sum_{c'} e^{\ell_{c'}}}$, $\sum_c p_c = 1$ |
| **Target format** | `float32` in `{0.0, 1.0}` | `int64` (`Long`) class index in `{0, ..., C-1}` |
| **PyTorch stable loss** | `nn.BCEWithLogitsLoss()` | `nn.CrossEntropyLoss()` |

---

## 5. Cross-Entropy Loss & Numerical Stability

In classification, minimizing negative log-likelihood is equivalent to minimizing **Cross-Entropy** between the true distribution $q$ and predicted distribution $p$:
$$H(q, p) := -\sum_{c=1}^C q_c \log(p_c)$$
For a one-hot target $q_c = \delta_{c, y_i}$ (1 on the true class $y_i$, 0 elsewhere), the sum collapses to a single term:
$$\mathcal{L}_{\text{CE}}(\boldsymbol{\ell}, y) = -\log\big(p_y(\mathbf{x})\big)$$

- **Binary Cross-Entropy (BCE)** for $y \in \{0, 1\}$ and probability $\hat{p} = \sigma(\ell)$:
  $$\mathcal{L}_{\text{BCE}} = -\big[y \log(\hat{p}) + (1 - y)\log(1 - \hat{p})\big] = \begin{cases} \log(1 + e^{-\ell}) & \text{if } y = 1 \\ \log(1 + e^{\ell}) & \text{if } y = 0 \end{cases}$$
- **Multi-Class Cross-Entropy (in terms of logits):**
  $$\mathcal{L}_{\text{CE}}(\boldsymbol{\ell}, y) = -\ell_y + \log\sum_{c=1}^C e^{\ell_c}$$

### Numerical Underflow Pitfall (`linear_classification.ipynb`)
If a logit is very negative, say $\ell = -100$, then in 32-bit floating point $\sigma(-100)$ rounds to `0.0`. Computing `torch.log(torch.sigmoid(-100))` gives `log(0.0) = -inf`, which poisons the loss with `nan`!
**Fix:** Never apply `sigmoid` or `softmax` before the loss! Pass **raw logits** directly into `F.logsigmoid(l)`, `nn.BCEWithLogitsLoss()`, or `nn.CrossEntropyLoss()`, which use the log-sum-exp / shift trick internally.

---

## 6. Complete Worked Numerical Examples

### Worked Example 1: Binary Logit, Sigmoid & BCE Loss
Suppose a binary classifier outputs logit $\ell = 2.0$ for an example with true label $y = 0$ (a confident mistake!).
1. **Predicted probability:**
   $$\hat{p} = \sigma(2.0) = \frac{1}{1 + e^{-2}} \approx \frac{1}{1 + 0.1353} \approx 0.8808$$
2. **Sigmoid derivative at $\ell = 2.0$:**
   $$\sigma'(2.0) = \hat{p}(1 - \hat{p}) \approx 0.8808 \times 0.1192 \approx 0.1050$$
3. **BCE Loss:**
   Since $y = 0$, $\mathcal{L}_{\text{BCE}} = -\log(1 - \hat{p}) = \log(1 + e^{2}) \approx \log(8.3891) \approx 2.1269$.
   *(Notice how a confident wrong prediction incurs a large loss $> 2$, whereas predicting $\ell = -2$ for $y=0$ would give $\log(1 + e^{-2}) \approx 0.1269$.)*

### Worked Example 2: 3-Class Softmax & Cross-Entropy
A 3-class model outputs logits $\boldsymbol{\ell} = [2.0, 1.0, 0.0]$ and the true class is $y = 1$ (0-indexed).
1. **Exponentials:** $e^2 \approx 7.389$, $e^1 \approx 2.718$, $e^0 = 1.000$.
2. **Sum:** $Z = 7.389 + 2.718 + 1.000 = 11.107$.
3. **Softmax probabilities:**
   $$p_0 = \frac{7.389}{11.107} \approx 0.665, \quad p_1 = \frac{2.718}{11.107} \approx 0.245, \quad p_2 = \frac{1.000}{11.107} \approx 0.090$$
   *(Check: $0.665 + 0.245 + 0.090 = 1.000$.)*
4. **Cross-Entropy Loss for $y = 1$:**
   $$\mathcal{L}_{\text{CE}} = -\log(p_1) = -\log(0.245) \approx 1.408$$
   Or via logits: $-\ell_1 + \log(11.107) = -1.0 + 2.408 = 1.408$.

---

## 7. Runnable PyTorch Examples

### Example A: Sigmoid Derivative & Numerical Stability Pitfall
```python
import torch as t
import torch.nn.functional as F

a = t.tensor([0.0, 2.0, -100.0])
sig = t.sigmoid(a)
sig_deriv = sig * (1.0 - sig)

print("sigmoid([0, 2, -100]):", [round(float(v), 4) for v in sig.numpy()])
print("sigma'(0) and sigma'(2):", [round(float(v), 4) for v in sig_deriv[:2].numpy()])

# Naive log(sigmoid(-100)) underflows to -inf; F.logsigmoid(-100) stays finite!
naive_log = t.log(t.sigmoid(t.tensor(-100.0)))
stable_log = F.logsigmoid(t.tensor(-100.0))
print("Naive log(sigmoid(-100)):", naive_log.item())
print("Stable F.logsigmoid(-100):", stable_log.item())
```

### Example B: Softmax Shift Invariance & `CrossEntropyLoss`
```python
import torch as t
import torch.nn as nn
import torch.nn.functional as F

logits = t.tensor([[2.0, 1.0, 0.0]])
target = t.tensor([1])

probs = F.softmax(logits, dim=-1)
probs_shifted = F.softmax(logits + 1000.0, dim=-1)  # shift invariance!

ce_loss = nn.CrossEntropyLoss()(logits, target)
manual_ce = -t.log(probs[0, 1])

print("Softmax probs:", [round(float(v), 4) for v in probs[0].numpy()])
print("Shifted probs:", [round(float(v), 4) for v in probs_shifted[0].numpy()])
print("CrossEntropyLoss:", round(ce_loss.item(), 4), "| Manual -log(p_y):", round(manual_ce.item(), 4))
```

---

## 8. Common Exam Traps & Self-Check Checklist

- **Trap 1 — Applying Softmax before `nn.CrossEntropyLoss()`:** `nn.CrossEntropyLoss` applies `log_softmax` internally. Passing probabilities instead of raw logits applies Softmax *twice* and breaks training!
- **Trap 2 — Target dtype for `CrossEntropyLoss` vs `BCEWithLogitsLoss`:** `CrossEntropyLoss` expects `int64` (`Long`) class indices of shape `(N,)`; `BCEWithLogitsLoss` expects `float32` targets of shape `(N,)` or `(N, 1)` matching the logits.
- **Trap 3 — Confusing $\sigma'(a)$:** $\sigma'(a) = \sigma(a)(1 - \sigma(a)) = \sigma(a)\sigma(-a)$, NOT $\sigma(a)^2$. At $a=0$, $\sigma'(0) = 0.25$.
- **Trap 4 — Heaviside gradient:** The Heaviside step function has $0$ gradient everywhere it is differentiable, not "negative gradient".

**Self-Check:**
- [ ] Can I derive $\sigma'(a) = \sigma(a)\sigma(-a)$ from $\sigma(a) = (1+e^{-a})^{-1}$ without notes?
- [ ] Can I derive the coin-toss MLE $p^* = \frac{1}{N}\sum y_i$ by differentiating $a\log p + b\log(1-p)$?
- [ ] Can I compute 3-class Softmax probabilities and Cross-Entropy loss by hand with a calculator?
