# SEMT20003 Handwritten A4 Cheat Sheet Blueprint (Double-Sided)

**Exam Rules:** One A4 sheet, **handwritten on both sides** (do NOT print or stick anything onto it), plus a **non-programmable calculator**.  
**Why This Blueprint Matters:** In 2025/26, the exam included a short "Helpful Formulas" page at the front. This year you bring your own double-sided handwritten A4 sheet—so copy **every** formula from that sheet PLUS all high-yield derivations, tensor dimensions, and PyTorch bug checklists below!

---

## SIDE 1 — Foundations, Linear Models, Backprop, Optimization & PyTorch

### Box 1: 2025/26 Exam "Helpful Formulas" (Must Include!)
- **Normal Equation:** $\mathbf{w}^* = (\mathbf{X}^T\mathbf{X})^{-1}\mathbf{X}^T\mathbf{y}$  *(Ridge/L2: $(\mathbf{X}^T\mathbf{X} + \lambda\mathbf{I})^{-1}\mathbf{X}^T\mathbf{y}$)*
- **$2 \times 2$ Inverse:** $\begin{pmatrix} a & b \\ c & d \end{pmatrix}^{-1} = \frac{1}{ad - bc}\begin{pmatrix} d & -b \\ -c & a \end{pmatrix}$ *(exists iff $ad - bc \neq 0$)*
- **Sigmoid:** $\sigma(z) = \frac{1}{1+e^{-z}}$, $\sigma(0) = 0.5$, $1-\sigma(z)=\sigma(-z)$, $\sigma'(z) = \sigma(z)\sigma(-z) = \sigma(z)(1-\sigma(z))$, $\sigma'(0) = 0.25$
- **Jacobian ($f:\mathbb{R}^N \to \mathbb{R}^M$):** $(J_f)_{ij} = \frac{\partial f_i}{\partial x_j}$ (shape $M \times N$; for scalar loss, $J_f = \nabla f^T$)
- **Multivariate Chain Rule:** $J_{g \circ h}(\mathbf{x}) = J_g(h(\mathbf{x})) \cdot J_h(\mathbf{x})$; elementwise $\frac{\partial f_i}{\partial x_j} = \sum_{k=1}^K \frac{\partial g_i}{\partial h_k}\frac{\partial h_k}{\partial x_j}$

### Box 2: Regression & Classification (Lectures 1–2)
- **1D Closed Forms (SSE):** Constant $w_0^* = \bar{y} = \frac{1}{N}\sum y_i$; Through origin $w_1^* = \frac{\langle \mathbf{y}, \mathbf{x} \rangle}{\langle \mathbf{x}, \mathbf{x} \rangle}$
- **Compute Order:** Form $\mathbf{X}^T\mathbf{X}$ ($D \times D$) first, invert, then multiply $(\mathbf{X}^T\mathbf{X})^{-1}(\mathbf{X}^T\mathbf{y})$ — NEVER form $N \times N$!
- **Coin MLE:** $\mathbb{P}(y|p)=p^y(1-p)^{1-y}$, $\mathcal{L}(p)=a\log p + b\log(1-p) \implies p^* = \frac{a}{N}$
- **Softmax:** $p_c = \frac{e^{\ell_c}}{\sum_{c'} e^{\ell_{c'}}}$ (shift invariant: $\text{softmax}(\boldsymbol{\ell}+k) = \text{softmax}(\boldsymbol{\ell})$)
- **Cross-Entropy:** $-\log p_y = -\ell_y + \log\sum_c e^{\ell_c}$; **Binary:** $-[y\log\hat{p}+(1-y)\log(1-\hat{p})]$ ($\log(1+e^{-\ell})$ if $y=1$, $\log(1+e^{\ell})$ if $y=0$)

### Box 3: Gradient Descent & Backprop (Lecture 3)
- **GD Update:** $\mathbf{w}_{t+1} = \mathbf{w}_t - \eta \nabla_{\mathbf{w}}\mathcal{L}$
- **1D Step-Size Bounds ($\mathcal{L}_{\text{const}}$):** $0 < \eta < \frac{1}{N}$ converges; $\eta = \frac{1}{2N}$ 1-step exact; $\eta = \frac{1}{N}$ oscillates; $\eta > \frac{1}{N}$ diverges *(for $w_1 x$: replace $N$ with $\langle \mathbf{x}, \mathbf{x}\rangle$)*
- **Exact Gradients:** Linear $\nabla_{\mathbf{w}}\mathcal{L} = 2(\mathbf{X}^T\mathbf{X}\mathbf{w}-\mathbf{X}^T\mathbf{y})$; Logistic BCE $\nabla_{\mathbf{w}}\mathcal{L} = \mathbf{X}^T(\hat{\mathbf{y}}-\mathbf{y})$
- **ReLU Jacobian:** $(J_{\text{ReLU}})_{ij} = \delta_{ij}\chi_{\{z_i > 0\}}$
- **Linear Block Backprop ($\boldsymbol{\ell} = \mathbf{W}\mathbf{x} + \mathbf{b}$, $\mathbf{W} \in \mathbb{R}^{K \times N}$, $\boldsymbol{\delta} = \nabla_{\boldsymbol{\ell}}\mathcal{L} \in \mathbb{R}^K$):**
  $$\nabla_{\mathbf{x}}\mathcal{L} = \mathbf{W}^T\boldsymbol{\delta}\;(N\times 1), \qquad \nabla_{\mathbf{b}}\mathcal{L} = \boldsymbol{\delta}\;(K\times 1), \qquad d\mathbf{W} = \boldsymbol{\delta}\mathbf{x}^T\;(K\times N)$$

### Box 4: Neural Networks & Optimization (Lectures 5–6)
- **Linear Collapse:** $\mathbf{W}_1(\mathbf{W}_0\mathbf{x}+\mathbf{b}_0)+\mathbf{b}_1 = (\mathbf{W}_1\mathbf{W}_0)\mathbf{x} + (\mathbf{W}_1\mathbf{b}_0+\mathbf{b}_1)$ (no activation $\implies$ 1 linear layer)
- **1D ReLU Regions:** $H$ hidden units $\implies$ up to $H + 1$ linear regions
- **`nn.Linear(D_in, D_out)`:** `.weight` is `(D_out, D_in)`; params $= D_{\text{out}}(D_{\text{in}} + 1)$
- **Minibatch SGD:** $\mathbb{E}[\mathbf{g}_{\text{mb}}] = \mathbf{g}_{\text{fb}}$ (unbiased); $\text{Var}[\Delta\mathbf{w}] = \eta\,\text{Var}[\mathbf{g}_{\text{mb}}]$ for $T(\eta)=1/\eta$
- **Momentum Equivalence:** $\mu = \beta_1$, $\eta_{\text{avg}} = \frac{1}{1-\beta_1}\eta_{\text{trad}}$ ($\beta_1=0.9 \implies \eta_{\text{avg}}=10\eta_{\text{trad}}$)
- **Nesterov:** Gradient evaluated at lookahead $\mathbf{w}_t - \eta\beta_1\langle\mathbf{g}\rangle_t$
- **RMSProp:** $\langle g^2\rangle_{t+1,i} = \beta_2\langle g^2\rangle_{t,i} + (1-\beta_2)g_{\text{mb};t,i}^2$; $w_{t+1,i} = w_{t,i} - \frac{\eta}{\sqrt{\langle g^2\rangle_{t+1,i}+\epsilon}}g_{\text{mb};t,i}$
- **Adam (0-indexed $t$):** $\hat{m}_{t+1} = \frac{\langle g\rangle_{t+1}}{1-\beta_1^{t+1}}$, $\hat{v}_{t+1} = \frac{\langle g^2\rangle_{t+1}}{1-\beta_2^{t+1}}$, $w_{t+1} = w_t - \frac{\eta}{\sqrt{\hat{v}_{t+1}+\epsilon}}\hat{m}_{t+1}$
- **Gradient Clipping:** Nonlinear $\implies \mathbb{E}[\text{clip}(g_{\text{mb}})] \neq g_{\text{fb}}$ (**biased** unless all $g_{\text{mb}} \in [x_{\min}, x_{\max}]$)

### Box 5: PyTorch Bug Checklist (Lecture 4–5)
- **5-Step Loop:** `optimizer.zero_grad()` $\to$ `out = model(x)` $\to$ `loss = criterion(out, y)` $\to$ `loss.backward()` $\to$ `optimizer.step()`
- **Broadcasting:** Align from **RIGHT**; compatible if equal or one is `1`. Use `keepdim=True` on `.mean(dim=1)`!
- **Copy vs Alias:** `b = a.clone()` (not `b = a`); **Device:** `x = x.to(device)` (returns new tensor)
- **Logits:** Do NOT put `Softmax` before `nn.CrossEntropyLoss()`, nor `Sigmoid` before `nn.BCEWithLogitsLoss()`

---

## SIDE 2 — Generalization, Metrics, CNNs & Exam Pacing

### Box 6: Generalization & Regularization (Lecture 7)
- **Bias-Variance-Noise Decomposition:**
  $$\mathbb{E}_{\mathcal{D}}\big[\mathbb{E}_y[\mathcal{L}(\mathbf{x})]\big] = \underbrace{\mathbb{E}_{\mathcal{D}}[(f - f_\mu)^2]}_{\text{Variance}} + \underbrace{(f_\mu - \mu)^2}_{\text{Bias}^2} + \underbrace{\sigma^2}_{\text{Noise}}$$
- **Double Descent:** Under-parameterized ($P < N$) $\to$ Critical peak ($P \approx N$) $\to$ Over-parameterized ($P \gg N$, smooth interpolation)
- **$k$-Fold CV:** Split **train** into $k$ folds; tune hyperparameters on val folds; evaluate **once** on test set
- **Weight Decay (L2):** $\mathcal{L}_{\text{reg}} = \mathcal{L}_{\text{unreg}} + \frac{\lambda}{2}\sum w_i^2$ (biases $b$ excluded); SGD: $\Delta w_i = -\eta g_{\text{unreg},i} - \eta\lambda w_i$
- **AdamW (Decoupled):** $\Delta w_i = -\eta\frac{\hat{m}_{\text{unreg},i}}{\sqrt{\hat{v}_{\text{unreg},i}+\epsilon}} - \eta\lambda w_i$ (not divided by $\sqrt{\hat{v}}$!)
- **Inverted Dropout:** Train (`model.train()`): $\frac{1}{1-p}m_i h_i$, $m_i \sim \text{Bernoulli}(1-p)$, $\mathbb{E}=h_i$; Eval (`model.eval()`): $h_i$

### Box 7: Metrics & Focal Loss (Lecture 7)
- **Accuracy:** $\frac{\text{TP}+\text{TN}}{\text{TP}+\text{FP}+\text{FN}+\text{TN}}$ | **Precision:** $\frac{\text{TP}}{\text{TP}+\text{FP}}$ | **Recall:** $\frac{\text{TP}}{\text{TP}+\text{FN}}$ | **$F_1$:** $\frac{2PR}{P+R}$
- **Threshold $\tau\uparrow$:** Recall never increases; Precision *usually* increases (not guaranteed!)
- **Focal Loss:** $\text{FL}(p_t) = -(1-p_t)^\gamma \log(p_t)$; $\alpha$-balanced: $-\alpha_t(1-p_t)^\gamma\log(p_t)$ ($p_t=p$ if $y=1$ else $1-p$)

### Box 8: CNNs — Dimensions, Parameters & ResNets (Lecture 8)
- **Batch Shape:** `(N, C, H, W)`
- **Output Size (Conv2d & Pool):**
  $$H_{\text{out}} = \left\lfloor \frac{H_{\text{in}} + 2p - k}{S} \right\rfloor + 1, \qquad W_{\text{out}} = \left\lfloor \frac{W_{\text{in}} + 2p - k}{S} \right\rfloor + 1$$
- **Same Padding ($S=1$, odd $k$):** $p = \frac{k-1}{2}$ ($p=1$ for $3\times 3$, $p=2$ for $5\times 5$)
- **`Conv2d` Params:** $C_{\text{out}}(C_{\text{in}}k^2 + 1)$ (`bias=False` before BatchNorm $\implies C_{\text{out}}C_{\text{in}}k^2$); weight shape `(C_out, C_in, k, k)`
- **Pooling (`MaxPool2d`, `AvgPool2d`, `AdaptiveAvgPool2d(1)`):** **0 learnable parameters**, applied per channel ($C_{\text{out}}=C_{\text{in}}$)
- **Pipeline Order:** `Conv2d(bias=False)` $\to$ `BatchNorm2d` $\to$ `ReLU` $\to$ `Pool` $\to$ `Flatten` / `AdaptiveAvgPool2d(1)` $\to$ `Linear`
- **BatchNorm2d:** Normalizes per channel $c$ across $(N, H, W)$; `train()` uses batch stats, `eval()` uses running stats
- **ResNet:** $\mathbf{y} = F(\mathbf{x}) + \mathbf{x}$, $\frac{\partial\mathcal{L}}{\partial\mathbf{x}} = \frac{\partial\mathcal{L}}{\partial\mathbf{y}}(1 + \frac{\partial F}{\partial\mathbf{x}})$ (solves **degradation** / optimization, NOT overfitting)

### Box 9: 2-Hour Exam Pacing & Trap Checklist (100 Marks)
- **Part I (~25–30 min):** 1–3 correct options per question (never 0, never all 4). Circle **NOT / FALSE** in stems!
- **Part II (~40–45 min):** Check `keepdim=True`, `zero_grad()`, `backward()` before `step()`, `model.eval()` + `torch.no_grad()`, `.to(device)`.
- **Part III (~45–50 min):** Write every intermediate step; check $2\times 2$ inverse signs, $\sigma'(0)=0.25$, and CNN floor `⌊ ⌋ + 1`.
