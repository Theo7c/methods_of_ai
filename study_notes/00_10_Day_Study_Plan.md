# SEMT20003 Methods of Artificial Intelligence — 10-Day Zero-to-Exam Study Plan

**Course:** SEMT20003 Methods of Artificial Intelligence (University of Bristol)  
**Target Student:** Starting from zero in calculus/linear algebra and zero in Python/PyTorch  
**Exam Format (2 Hours, 100 Marks Total):**
- **Part I — Multi-Select MCQs:** 4 options (`A`–`D`), **1 to 3** options are correct (never 0, never all 4). Full marks require the exact set of correct letters. Watch for negative stems (*"Which statement is FALSE?"*).
- **Part II — Programming (PyTorch):** Tensor shapes, right-to-left broadcasting, `keepdim=True`, CPU vs GPU (`device`), autograd, `nn.Module` / `nn.Linear` / `nn.Conv2d`, and training loop debugging (`zero_grad()`, `backward()`, `step()`, `train()`/`eval()`).
- **Part III — Analytic Math by Hand:** Step-by-step derivations, $2 \times 2$ matrix inverses, Normal Equation $\mathbf{w}^* = (\mathbf{X}^T\mathbf{X})^{-1}\mathbf{X}^T\mathbf{y}$, gradients, backpropagation, optimizer updates, and CNN output dimensions.
- **Allowed Materials:** **1 double-sided handwritten A4 sheet** (no printing/sticking) + **non-programmable calculator**.
- **Examinable Scope:** Lectures 1–8 are examinable. **Lecture 9 (LLMs)** in [09_LLMs_Non_Examinable](../course_materials/09_LLMs_Non_Examinable/Lecture9-LLMs.pdf) is formally non-examinable.

---

## Hour-by-Hour Daily Blueprint (3.5–4 Hours/Day)

| Block | Duration | Activity | Tools & Materials |
|---|---|---|---|
| **Hour 1** | 60 min | **Intuition & Guided Reading** | Read the day's `study_notes/0X_*.md` textbook from top to bottom; sketch diagrams on paper |
| **Hour 2** | 60 min | **Interactive Visualizers & Runnable Code** | Run every ```` ```python ```` cell in the Study Hub Markdown Note Reader + experiment with the day's interactive visualizer |
| **Hour 3** | 60 min | **Analytic Math & Lab Exercises** | Solve the official `exercises*.pdf` problems on paper with a non-programmable calculator, then check `*_solution_hints.pdf` |
| **Hour 4** | 45 min | **Exam Quiz & A4 Cheat Sheet** | Complete the Study Hub day quiz (aim $\ge 80\%$) and add missed formulas/traps to your draft A4 sheet |

---

## 10-Day Schedule, Visualizer/Lab Tasks & Mastery Targets

### Day 1 — Foundations, Linear Algebra & Linear Regression
- **Materials:** [01_Regression.md](01_Regression.md) | [lecture1-introduction.pdf](../course_materials/01_Regression/lecture1-introduction.pdf) | [exercises1-regression.pdf](../course_materials/01_Regression/exercises1-regression.pdf) | [linear_regression.ipynb](../course_materials/01_Regression/linear_regression.ipynb)
- **Hour 1:** Derivative rules, chain rule ($\log(x^2+1)$), dot products, $2\times 2$ inverse, Normal Equation $\mathbf{w}^* = (\mathbf{X}^T\mathbf{X})^{-1}\mathbf{X}^T\mathbf{y}$.
- **Hour 2:** Visualizer: adjust $w_0, w_1$ to minimize SSE; run both Python cells in `01_Regression.md` and inspect `X.mT @ X` shapes.
- **Hour 3:** Solve `exercises1-regression.pdf` by hand (constant predictor $\bar{y}$, $2\times 2$ Normal Equation, nonlinear feature matrix).
- **Mastery Target:** Solve a $3\times 2$ Normal Equation by hand in under 5 minutes with zero sign errors.

### Day 2 — Classification, Sigmoid, Softmax & Cross-Entropy
- **Materials:** [02_Classification.md](02_Classification.md) | [lecture2-classification.pdf](../course_materials/02_Classification/lecture2-classification.pdf) | [exercises2-classification.pdf](../course_materials/02_Classification/exercises2-classification.pdf) | [linear_classification.ipynb](../course_materials/02_Classification/linear_classification.ipynb)
- **Hour 1:** Why Heaviside fails; coin-toss MLE $p^* = \bar{y}$; sigmoid $\sigma'(a) = \sigma(a)\sigma(-a)$; Softmax shift invariance; Cross-Entropy.
- **Hour 2:** Visualizer: explore sigmoid slope and Softmax temperature/shift invariance; run `log(sigmoid(-100))` underflow demo.
- **Hour 3:** Complete `exercises2-classification.pdf` (especially Exercise 2.2 $\sigma'$ derivation and 3-class Softmax by hand).
- **Mastery Target:** Derive $\sigma'(a) = \sigma(a)(1-\sigma(a))$ from scratch and explain why `CrossEntropyLoss` takes raw logits.

### Day 3 — Gradient Descent & Backpropagation
- **Materials:** [03_Gradient_Descent_Backprop.md](03_Gradient_Descent_Backprop.md) | [lecture3-gradientdescent.pdf](../course_materials/03_Gradient_Descent_Backprop/lecture3-gradientdescent.pdf) | [exercises3-gradientdescent.pdf](../course_materials/03_Gradient_Descent_Backprop/exercises3-gradientdescent.pdf)
- **Hour 1:** GD update $\mathbf{w} - \eta\nabla\mathcal{L}$; 1D step-size bounds ($\frac{1}{2N}, \frac{1}{N}$); logistic grad $\mathbf{X}^T(\hat{\mathbf{y}}-\mathbf{y})$; Jacobians; linear block backprop.
- **Hour 2:** Visualizer: test $\eta < \frac{1}{2N}$, $\eta = \frac{1}{2N}$, $\eta = \frac{1}{N}$, $\eta > \frac{1}{N}$; run Autograd vs manual $d\mathbf{W}$ verification.
- **Hour 3:** Complete `exercises3-gradientdescent.pdf` (Exercise 3.1.3 decaying $\eta_t$ stall + Exercise 3.2 linear block backward pass).
- **Mastery Target:** Compute $d\mathbf{x} = \mathbf{W}^T\boldsymbol{\delta}$, $d\mathbf{b} = \boldsymbol{\delta}$, $d\mathbf{W} = \boldsymbol{\delta}\mathbf{x}^T$ by hand with exact dimensions.

### Day 4 — Python & PyTorch Fundamentals
- **Materials:** [04_Python_and_PyTorch.md](04_Python_and_PyTorch.md) | [Lecture4_Python_Pytorch.pdf](../course_materials/04_Python_and_PyTorch/Lecture4_Python_Pytorch.pdf) | [Lecture4_companion.ipynb](../course_materials/04_Python_and_PyTorch/Lecture4_companion.ipynb) | [intro_to_pytorch.ipynb](../course_materials/04_Python_and_PyTorch/intro_to_pytorch.ipynb)
- **Hour 1:** Mutability (`.clone()`), `shape`/`dtype`/`device`, right-to-left broadcasting, `keepdim=True`, `*` vs `@`, GPU transfers.
- **Hour 2:** Visualizer: interactive broadcasting shape checker; run all 3 Python cells in `04_Python_and_PyTorch.md`.
- **Hour 3:** Trace `Lecture4_companion.ipynb` and practice debugging the 3 classic `RuntimeError`s.
- **Mastery Target:** 100% accuracy predicting broadcast output shapes and spotting square-matrix `keepdim=True` silent bugs.

### Day 5 — Neural Networks & PyTorch Training Loop
- **Materials:** [05_Neural_Networks.md](05_Neural_Networks.md) | [lecture5-nn.pdf](../course_materials/05_Neural_Networks/lecture5-nn.pdf) | [exercises5-pytorch-nn.pdf](../course_materials/05_Neural_Networks/exercises5-pytorch-nn.pdf) | [lecture_5_lab.ipynb](../course_materials/05_Neural_Networks/lecture_5_lab.ipynb)
- **Hour 1:** Linear layer collapse, ReLU joints ($H+1$ regions), Universal Approximation, `nn.Linear(in, out)` weight shapes, 5-step loop.
- **Hour 2:** Visualizer: build 1D ReLU piecewise-linear curves; run XOR `nn.Module` training loop in `05_Neural_Networks.md`.
- **Hour 3:** Complete `exercises5-pytorch-nn.pdf` (Exercise 5.7 parameter counts + MNIST flattening `view(N, -1)`).
- **Mastery Target:** Count parameters of any MLP and write a bug-free 5-step training + `eval()` loop from memory.

### Day 6 — Optimization Algorithms
- **Materials:** [06_Optimization.md](06_Optimization.md) | [Lecture6-optimization.pdf](../course_materials/06_Optimization/Lecture6-optimization.pdf) | [exercises6-optimisation-in-ai.pdf](../course_materials/06_Optimization/exercises6-optimisation-in-ai.pdf) | [7_1_torchoptim.ipynb](../course_materials/06_Optimization/7_1_torchoptim.ipynb)
- **Hour 1:** Minibatch SGD unbiasedness, Momentum equivalence ($\eta_{\text{avg}} = \frac{1}{1-\beta_1}\eta_{\text{trad}}$), Nesterov, RMSProp, Adam debiasing, clipping bias.
- **Hour 2:** Visualizer: compare SGD vs Momentum vs RMSProp vs Adam on narrow valley; run Adam step-1 verification cell.
- **Hour 3:** Complete `exercises6-optimisation-in-ai.pdf` (Exercise 6.1 debiasing proof, Exercise 6.2 equivalence, Exercise 6.6 clipping).
- **Mastery Target:** Compute 1 full step of Adam ($\hat{m}_1, \hat{v}_1, w_1$) by hand and explain why gradient clipping is biased.

### Day 7 — Overfitting, Generalization, Regularization & Metrics
- **Materials:** [07_Overfitting_Generalization.md](07_Overfitting_Generalization.md) | [lecture7-overfitting-and-generalization.pdf](../course_materials/07_Overfitting_Generalization/lecture7-overfitting-and-generalization.pdf) | [exercises7-overfitting-and-generalization.pdf](../course_materials/07_Overfitting_Generalization/exercises7-overfitting-and-generalization.pdf) | [8_overfitting.ipynb](../course_materials/07_Overfitting_Generalization/8_overfitting.ipynb)
- **Hour 1:** Bias-Variance-Noise proof, Double Descent, $k$-fold CV, L2 vs AdamW, Inverted Dropout ($\frac{1}{1-p}$), Precision/Recall/$F_1$, Focal Loss.
- **Hour 2:** Visualizer: polynomial degree vs train/test error + threshold $\tau$ Precision/Recall slider; run Dropout & Ridge Python cells.
- **Hour 3:** Complete `exercises7-overfitting-and-generalization.pdf` (Exercises 7.1, 7.5, 7.6).
- **Mastery Target:** Prove Bias-Variance-Noise from scratch and compute Precision, Recall, $F_1$, and Focal Loss by hand.

### Day 8 — Convolutional Neural Networks (CNNs)
- **Materials:** [08_CNNs.md](08_CNNs.md) | [Lecture8_CNN.pdf](../course_materials/08_CNNs/Lecture8_CNN.pdf) | [exercises9-convolutional-neural-networks.pdf](../course_materials/08_CNNs/exercises9-convolutional-neural-networks.pdf)
- **Hour 1:** Local connectivity & weight sharing, $\lfloor(H_{\text{in}}+2p-k)/S\rfloor+1$, Conv2d params, Pooling (0 params), BatchNorm, ResNet $+1$ gradient.
- **Hour 2:** Visualizer: interactive 2D convolution & output-dimension calculator; run CNN shape trace & ResBlock Python cells.
- **Hour 3:** Complete `exercises9-convolutional-neural-networks.pdf` (hand convolution + full CNN shape/param trace).
- **Mastery Target:** Trace `(N, C, H, W)` shapes and parameter counts through any Conv2d/Pool/BatchNorm/Flatten/Linear architecture.

### Day 9 — Full Timed Mock Exam 1 (+ Optional LLM Overview)
- **Hour 1–2 (120 min strict):** Sit [Exam_Prep.pdf](../course_materials/00_Exam_Prep/Exam_Prep.pdf) or [exam.pdf](../course_materials/00_Exam_Prep/exam.pdf) under real exam conditions (draft A4 sheet + non-programmable calculator only).
- **Hour 3 (60 min):** Self-grade rigorously against [Exam_Prep_Solution.pdf](../course_materials/00_Exam_Prep/Exam_Prep_Solution.pdf) / [exam-solutions.pdf](../course_materials/00_Exam_Prep/exam-solutions.pdf). Log every lost mark by topic.
- **Hour 4 (30 min):** Re-drill your 2 weakest topics; optionally skim [Lecture9-LLMs.pdf](../course_materials/09_LLMs_Non_Examinable/Lecture9-LLMs.pdf) for context.

### Day 10 — Full Timed Mock Exam 2 & Final Handwritten A4 Sheet
- **Hour 1–2 (120 min strict):** Sit [retake.pdf](../course_materials/00_Exam_Prep/retake.pdf) under exam conditions.
- **Hour 3 (60 min):** Grade against [retake-solutions.pdf](../course_materials/00_Exam_Prep/retake-solutions.pdf). Check [Exam_Information.pdf](../course_materials/00_Exam_Prep/Exam_Information.pdf) for logistics.
- **Hour 4 (60 min):** Neatly handwrite your final double-sided A4 sheet using [A4_Handwritten_Cheat_Sheet_Guide.md](A4_Handwritten_Cheat_Sheet_Guide.md), then rest!
