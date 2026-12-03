# Day 6 — Optimization: SGD, Momentum, RMSProp, Adam & Gradient Clipping (Lecture 6)

**SEMT20003 Lecture 6** | **Examinable:** Yes | **Estimated Study Time:** 3–4 hours

**Course Materials:** [Lecture6-optimization.pdf](../course_materials/06_Optimization/Lecture6-optimization.pdf) | [notes6-optimization-in-ai.pdf](../course_materials/06_Optimization/notes6-optimization-in-ai.pdf) | [exercises6-optimisation-in-ai.pdf](../course_materials/06_Optimization/exercises6-optimisation-in-ai.pdf) | [exercises6-optimisation-in-ai_solution_hints.pdf](../course_materials/06_Optimization/exercises6-optimisation-in-ai_solution_hints.pdf) | [7_1_torchoptim.ipynb](../course_materials/06_Optimization/7_1_torchoptim.ipynb)

---

## 1. Zero-Prerequisite Intuition: Why Plain Gradient Descent Isn't Enough

Imagine training a neural network on $60{,}000$ images. Computing the exact full-batch gradient $\mathbf{g}_{\text{fb}} = \frac{1}{N}\sum_{i=1}^N \mathbf{g}_i$ requires evaluating all $60{,}000$ images before taking **one** tiny step—too slow and too much GPU memory.

Instead, we sample a small **minibatch** of $M$ examples (e.g., $M = 128$) at each step. This gives a **noisy estimate** $\mathbf{g}_{\text{mb}}$ of the true gradient, which is much faster—and as a bonus, the noise helps escape shallow local traps.

Even with minibatches, real neural network loss surfaces look like **narrow, steep-walled canyons**: steep across the canyon walls, almost flat along the valley floor.
- A large learning rate $\eta$ bounces wildly from wall to wall.
- A small $\eta$ crawls along the valley floor.
Modern optimizers (**Momentum**, **RMSProp**, **Adam**) fix both problems!

---

## 2. Minibatch SGD & Unbiasedness Proof

For a minibatch of size $M$:
$$\mathcal{L}_{\text{mb}}(\mathbf{w}) = \frac{1}{M}\sum_{i \in \text{mb}} \mathcal{L}_i(\mathbf{w}), \qquad \mathbf{g}_{\text{mb}} = \frac{1}{M}\sum_{i \in \text{mb}} \mathbf{g}_i, \qquad \mathbf{w}_{t+1} = \mathbf{w}_t - \eta \mathbf{g}_{\text{mb};t}$$

### Why Minibatch SGD Converges (Unbiasedness Proof)
If we pick a single datapoint uniformly at random, $\mathbb{E}[\mathbf{g}_{\text{sd}}] = \frac{1}{N}\sum_{i=1}^N \mathbf{g}_i = \mathbf{g}_{\text{fb}}$. Since $\mathbf{g}_{\text{mb}}$ averages $M$ such terms:
$$\mathbb{E}[\mathbf{g}_{\text{mb}}] = \mathbf{g}_{\text{fb}}$$
So $\mathbf{g}_{\text{mb}}$ is an **unbiased estimator** of the full-batch gradient.

With a fixed $\eta$, SGD bounces around the minimum due to minibatch variance. If we shrink $\eta \to 0$ while taking $T(\eta) = 1/\eta$ steps (over a small region where $\mathbf{g}_{\text{fb}}$ is nearly constant):
$$\Delta \mathbf{w} = -\eta \sum_{t=1}^{T(\eta)} \mathbf{g}_{\text{mb};t} = -\frac{1}{T(\eta)} \sum_{t=1}^{T(\eta)} \mathbf{g}_{\text{mb};t}$$
$$\mathbb{E}[\Delta \mathbf{w}] = -\mathbf{g}_{\text{fb}}, \qquad \text{Var}[\Delta \mathbf{w}] = \frac{1}{T(\eta)}\text{Var}[\mathbf{g}_{\text{mb}}] = \eta\,\text{Var}[\mathbf{g}_{\text{mb}}] \xrightarrow{\eta \to 0} 0$$

- **Epoch:** One full pass over all $N$ training examples ($N/M$ minibatches).
- **`shuffle=True`:** Randomizing minibatches every epoch prevents cycling through the exact same biased subsets.

---

## 3. Momentum & Nesterov Accelerated Gradient

Think of a heavy ball rolling downhill: it builds **velocity** along consistent slopes, while back-and-forth oscillations across canyon walls **cancel out**.

### Traditional Momentum (PyTorch `torch.optim.SGD(..., momentum=mu)`)
$$\mathbf{v}_{t+1} = \mu \mathbf{v}_t - \eta_{\text{trad}} \mathbf{g}_{\text{mb};t}, \qquad \mathbf{w}_{t+1} = \mathbf{w}_t + \mathbf{v}_{t+1}$$
where $\mu \in [0, 1)$ (typically $\mu = 0.9$) acts like friction.

### Exponential Moving Average (EMA) Momentum
$$\langle \mathbf{g} \rangle_{t+1} = \beta_1 \langle \mathbf{g} \rangle_t + (1 - \beta_1)\mathbf{g}_{\text{mb};t}, \qquad \mathbf{w}_{t+1} = \mathbf{w}_t - \eta_{\text{avg}} \langle \mathbf{g} \rangle_{t+1}$$

### Exact Equivalence (High-Yield Exam Proof — Exercise 6.2)
Substitute $\mathbf{v}_t = -\eta_{\text{avg}} \langle \mathbf{g} \rangle_t$ into Traditional Momentum and compare coefficients:
$$-\eta_{\text{avg}} \langle \mathbf{g} \rangle_{t+1} = -\mu \eta_{\text{avg}} \langle \mathbf{g} \rangle_t - \eta_{\text{trad}} \mathbf{g}_{\text{mb};t}$$
Dividing by $-\eta_{\text{avg}}$ and matching to $\langle \mathbf{g} \rangle_{t+1} = \beta_1 \langle \mathbf{g} \rangle_t + (1 - \beta_1)\mathbf{g}_{\text{mb};t}$ gives:
$$\mu = \beta_1, \qquad \frac{\eta_{\text{trad}}}{\eta_{\text{avg}}} = 1 - \beta_1 \implies \eta_{\text{avg}} = \frac{1}{1 - \beta_1}\eta_{\text{trad}}$$
For $\beta_1 = 0.9$, $\eta_{\text{avg}} = 10\,\eta_{\text{trad}}$! Increasing $\mu$ with fixed $\eta_{\text{trad}}$ silently multiplies the effective step size.

### Nesterov Momentum (Exercises 6.4 & 6.5)
Near a minimum, gradients shrink, so standard momentum's velocity carries it **past** the bottom (overshoot). **Nesterov** first takes a "lookahead" step along the current velocity, and evaluates the gradient *there*:
$$\langle \mathbf{g} \rangle_{t+1} = \beta_1 \langle \mathbf{g} \rangle_t + (1 - \beta_1)\nabla_{\mathbf{w}}\mathcal{L}_{\text{mb}}(\mathbf{w}_t - \eta \beta_1 \langle \mathbf{g} \rangle_t)$$

---

## 4. RMSProp & Adam (Per-Coordinate Adaptive Learning Rates)

### RMSProp
Momentum uses one global $\eta$ for all weights. **RMSProp** adapts the learning rate **per coordinate** $i$ by dividing by the root-mean-square of recent squared gradients:
$$\langle g^2 \rangle_{t+1,i} = \beta_2 \langle g^2 \rangle_{t,i} + (1 - \beta_2) g_{\text{mb};t,i}^2$$
$$w_{t+1,i} = w_{t,i} - \frac{\eta}{\sqrt{\langle g^2 \rangle_{t+1,i} + \epsilon}}\, g_{\text{mb};t,i}$$
where $\epsilon \approx 10^{-8}$ prevents division by zero.
*Intuition:* In a region with constant gradient $g_{\text{fb},i}$ and $\epsilon \approx 0$, $\sqrt{\langle g^2 \rangle} = |g_{\text{fb},i}|$, so the update becomes $w_{t+1,i} \approx w_{t,i} - \eta\,\text{sign}(g_{\text{fb},i})$—every coordinate moves at a steady speed $\eta$!

### Adam = Momentum + RMSProp + Bias Correction
Because both EMAs start at $\mathbf{0}$, early estimates are biased toward $0$! For $\beta_2 = 0.999$, at step 1: $\langle g^2 \rangle_{1,i} = 0.001\, g_{\text{mb};0,i}^2$—**$1000\times$ too small**, making the first step explode!

**Debiasing Derivation (Exercise 6.1):** If $\langle X \rangle_{t+1} = \beta \langle X \rangle_t + (1 - \beta) X_{t+1}$ with $\langle X \rangle_0 = 0$ and $\mathbb{E}[X_\tau] = \mu$:
$$\mathbb{E}[\langle X \rangle_{t+1}] = (1 - \beta)\mu \sum_{\tau=0}^{t} \beta^\tau = (1 - \beta^{t+1})\mu$$
Dividing by $(1 - \beta^{t+1})$ removes the bias!

**Full Adam Update Equations (0-indexed step $t = 0, 1, \dots$):**
$$\langle g \rangle_{t+1,i} = \beta_1 \langle g \rangle_{t,i} + (1 - \beta_1) g_{\text{mb};t,i}, \qquad \hat{m}_{t+1,i} = \frac{\langle g \rangle_{t+1,i}}{1 - \beta_1^{t+1}}$$
$$\langle g^2 \rangle_{t+1,i} = \beta_2 \langle g^2 \rangle_{t,i} + (1 - \beta_2) g_{\text{mb};t,i}^2, \qquad \hat{v}_{t+1,i} = \frac{\langle g^2 \rangle_{t+1,i}}{1 - \beta_2^{t+1}}$$
$$w_{t+1,i} = w_{t,i} - \frac{\eta}{\sqrt{\hat{v}_{t+1,i} + \epsilon}}\, \hat{m}_{t+1,i}$$
*(Defaults: $\beta_1 = 0.9$, $\beta_2 = 0.999$, $\epsilon = 10^{-8}$.)*

### Comparison Table: All 5 Optimizers

| Optimizer | Gradient Smoothing (1st Moment) | Per-Coord Scaling (2nd Moment) | Bias Correction | Weight Decay (Day 7) |
|---|---|---|---|---|
| **SGD** | No | No | N/A | Coupled ($\mathcal{L} + \frac{\lambda}{2}\|\mathbf{w}\|^2$) |
| **SGD + Momentum** | Yes ($\mu = \beta_1$) | No | No | Coupled |
| **RMSProp** | No | Yes ($\beta_2$) | No | Coupled |
| **Adam** | Yes ($\beta_1$) | Yes ($\beta_2$) | Yes ($1-\beta^{t+1}$) | Coupled (distorted by $\sqrt{\hat{v}}$) |
| **AdamW** | Yes ($\beta_1$) | Yes ($\beta_2$) | Yes ($1-\beta^{t+1}$) | **Decoupled** ($-\eta\lambda w_i$) |

---

## 5. Gradient Clipping & The Bias Warning

$$\text{clip}(x, x_{\min}, x_{\max}) = \begin{cases} x_{\max} & \text{if } x > x_{\max} \\ x_{\min} & \text{if } x < x_{\min} \\ x & \text{otherwise} \end{cases}$$
Usually $x_{\min} = -x_{\max}$. Clipping prevents occasional huge gradient spikes from destabilizing training.
- **Health Warning:** Because `clip` is **nonlinear**, $\mathbb{E}[\text{clip}(g_{\text{mb},i})] \neq g_{\text{fb},i}$—clipping **introduces bias**!
- **Exception (Exercise 6.6):** If *every* minibatch gradient already lies inside $[x_{\min}, x_{\max}]$, `clip` acts as the identity function and introduces **zero** bias.

---

## 6. Complete Worked Numerical Examples

### Worked Example 1: 1 Step of Adam by Hand ($t = 0 \to 1$)
Let $w_0 = 1.0$, $\eta = 0.1$, $\beta_1 = 0.9$, $\beta_2 = 0.999$, $\epsilon = 10^{-8}$, $\langle g \rangle_0 = 0$, $\langle g^2 \rangle_0 = 0$, and suppose the first gradient is $g_0 = 2.0$.
1. **Update EMAs:**
   $$\langle g \rangle_1 = 0.9(0) + 0.1(2.0) = 0.2, \qquad \langle g^2 \rangle_1 = 0.999(0) + 0.001(2.0^2) = 0.004$$
2. **Bias correction ($t+1 = 1$):**
   $$\hat{m}_1 = \frac{0.2}{1 - 0.9^1} = \frac{0.2}{0.1} = 2.0, \qquad \hat{v}_1 = \frac{0.004}{1 - 0.999^1} = \frac{0.004}{0.001} = 4.0$$
3. **Parameter update:**
   $$w_1 = 1.0 - \frac{0.1}{\sqrt{4.0 + 10^{-8}}}(2.0) \approx 1.0 - \frac{0.1}{2.0}(2.0) = 1.0 - 0.1 = 0.9$$
   *(Notice how bias correction gave an exact step of $-\eta = -0.1$ on step 1, instead of blowing up!)*

### Worked Example 2: Traditional vs. EMA Momentum Equivalence
Suppose a PyTorch user runs `torch.optim.SGD(params, lr=0.02, momentum=0.9)`. What is the equivalent EMA momentum learning rate $\eta_{\text{avg}}$?
$$\beta_1 = \mu = 0.9, \qquad \eta_{\text{avg}} = \frac{\eta_{\text{trad}}}{1 - \beta_1} = \frac{0.02}{1 - 0.9} = \frac{0.02}{0.1} = 0.2$$

---

## 7. Runnable PyTorch Examples

### Example A: Comparing SGD, Momentum, RMSProp & Adam on a Narrow Valley
```python
import torch as t

def valley_loss(w):
    # Steep in w[0] (coeff 20), flat in w[1] (coeff 0.2)
    return 20.0 * (w[0] ** 2) + 0.2 * (w[1] ** 2)

configs = [
    ("SGD",      lambda p: t.optim.SGD(p, lr=0.04)),
    ("Momentum", lambda p: t.optim.SGD(p, lr=0.02, momentum=0.9)),
    ("RMSprop",  lambda p: t.optim.RMSprop(p, lr=0.05)),
    ("Adam",     lambda p: t.optim.Adam(p, lr=0.1)),
]

for name, make_opt in configs:
    w = t.tensor([1.0, 2.0], requires_grad=True)
    opt = make_opt([w])
    for _ in range(40):
        opt.zero_grad()
        loss = valley_loss(w)
        loss.backward()
        opt.step()
    print(f"{name:8s} -> final loss: {valley_loss(w).item():.6f}, w: {[round(float(v), 3) for v in w.detach().numpy()]}")
```

### Example B: Verifying Worked Example 1 (Adam Step 1) in PyTorch
```python
import torch as t

w = t.tensor([1.0], requires_grad=True)
opt = t.optim.Adam([w], lr=0.1, betas=(0.9, 0.999), eps=1e-8)

opt.zero_grad()
loss = 2.0 * w.sum()   # d(loss)/dw = 2.0
loss.backward()
opt.step()

print("PyTorch Adam w_1:", round(w.item(), 6))  # Matches 0.900000!
```

---

## 8. Common Exam Traps & Self-Check Checklist

- **Trap 1 — `eta_trad` vs `eta_avg`:** In PyTorch `SGD(lr=eta, momentum=mu)`, `lr` is $\eta_{\text{trad}}$, NOT $\eta_{\text{avg}}$. Increasing `momentum` from $0.9$ to $0.99$ multiplies $\eta_{\text{avg}}$ by $10\times$!
- **Trap 2 — Why bias correction matters:** Without $1 - \beta_2^{t+1}$, $\langle g^2 \rangle_1$ is too **small**, which makes $\frac{1}{\sqrt{\langle g^2 \rangle}}$ too **large** (exploding early steps).
- **Trap 3 — Gradient clipping bias:** Clipping is biased in general because $\text{clip}$ is nonlinear, *not* because it changes the learning rate.
- **Trap 4 — `shuffle=False`:** Repeating identical minibatches every epoch slows convergence and introduces ordering bias.

**Self-Check:**
- [ ] Can I prove $\mathbb{E}[\mathbf{g}_{\text{mb}}] = \mathbf{g}_{\text{fb}}$ and $\text{Var}[\Delta \mathbf{w}] = \eta\,\text{Var}[\mathbf{g}_{\text{mb}}]$?
- [ ] Can I derive $\eta_{\text{avg}} = \frac{1}{1-\beta_1}\eta_{\text{trad}}$ from the traditional and EMA momentum equations?
- [ ] Can I compute step 1 of Adam ($\langle g \rangle_1, \langle g^2 \rangle_1, \hat{m}_1, \hat{v}_1, w_1$) by hand?
