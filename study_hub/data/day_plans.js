/* ==========================================================================
   SEMT20003 Study Hub — Day-by-Day Recommended Study Order & Jump Guide
   Defines window.DAY_STUDY_PLANS = { 1: {...}, ..., 10: {...} }
   ========================================================================== */

(function (global) {
  'use strict';

  global.DAY_STUDY_PLANS = {
    1: {
      strategy: "Build calculus and matrix intuition from Video 3 and Video 2 first, then tackle Linear Regression and solve the Normal Equation by hand.",
      totalTime: "3.5–4 hrs",
      steps: [
        {
          id: "d1-step-1",
          phase: "Watch",
          title: "Watch Video 3 FIRST: The paradox of the derivative (17 min)",
          detail: "Starting from zero? Watch **Video 3** (*3Blue1Brown*) before Video 1 so derivatives and slopes feel natural.",
          time: "17 min",
          optional: false,
          action: { label: "Watch Video →", type: "day-tab", tab: "notes", targetId: "inline-video-2" }
        },
        {
          id: "d1-step-2",
          phase: "Read & Check",
          title: "Read Section 1 (Calculus from Zero) + inline checks",
          detail: "Lock in the power rule, $\\log(x)$ derivative, and chain rule, then pass both Concept Checks right below it.",
          time: "20 min",
          optional: false,
          action: { label: "Read Section 1 →", type: "day-tab", tab: "notes", targetId: "sec-d1-s1" }
        },
        {
          id: "d1-step-3",
          phase: "Watch",
          title: "Watch Video 2: Matrix multiplication as composition (10 min)",
          detail: "Get the visual picture of matrix shapes and dot products before doing $2\\times 2$ inverses.",
          time: "10 min",
          optional: false,
          action: { label: "Watch Video →", type: "day-tab", tab: "notes", targetId: "inline-video-1" }
        },
        {
          id: "d1-step-4",
          phase: "Read & Check",
          title: "Read Section 2 (Linear Algebra from Zero) + inline checks",
          detail: "Practice matrix multiplication and $2\\times 2$ inversion by hand.",
          time: "20 min",
          optional: false,
          action: { label: "Read Section 2 →", type: "day-tab", tab: "notes", targetId: "sec-d1-s2" }
        },
        {
          id: "d1-step-5",
          phase: "Watch",
          title: "Watch Video 1: Linear Regression, Clearly Explained!!! (27 min)",
          detail: "Now that you know slopes and matrices, watch how least squares fits a line to data.",
          time: "27 min",
          optional: false,
          action: { label: "Watch Video →", type: "day-tab", tab: "notes", targetId: "inline-video-0" }
        },
        {
          id: "d1-step-6",
          phase: "Read & Check",
          title: "Read Sections 3–6 (Normal Equation & Feature Engineering)",
          detail: "Work through the constant predictor, $\\mathbf{w}^* = (\\mathbf{X}^T\\mathbf{X})^{-1}\\mathbf{X}^T\\mathbf{y}$, sign traps like $-w_2 x$, and singularity.",
          time: "40 min",
          optional: false,
          action: { label: "Read Section 3 →", type: "day-tab", tab: "notes", targetId: "sec-d1-s3" }
        },
        {
          id: "d1-step-7",
          phase: "Lab & Code",
          title: "Experiment with the Normal Equation Lab & run CodeEx 1–2",
          detail: "Try the **Ex 1.4** and **Ex 1.5** presets in the visualizer, then press **▶ Run** on both Python examples.",
          time: "25 min",
          optional: false,
          action: { label: "Open Interactive & Code →", type: "day-tab", tab: "lab", targetId: "lab-visualizer" }
        },
        {
          id: "d1-step-8",
          phase: "Practice",
          title: "Do End-of-Day Practice (Part I MCQs, Part II Code, Part III Math)",
          detail: "Solve Part III function-fitting problems on paper with a calculator before revealing hints, then skim **⚡ TL;DR** and **Exercise Sheet 1**.",
          time: "45 min",
          optional: false,
          action: { label: "Start Practice →", type: "day-tab", tab: "practice", targetId: null }
        },
        {
          id: "d1-step-9",
          phase: "Wrap-Up",
          title: "Skim Day 1 TL;DR & try Exercise Sheet 1 on paper",
          detail: "Review the must-know formulas and common sign traps on the TL;DR tab.",
          time: "20 min",
          optional: false,
          action: { label: "Open TL;DR →", type: "day-tab", tab: "tldr", targetId: null }
        }
      ]
    },

    2: {
      strategy: "Warm up on Day 1 mistakes, learn binary Logistic Regression first (Video 1 → Sections 1–3), then extend to Softmax & Cross-Entropy (Videos 2–3 → Sections 4–6).",
      totalTime: "3–4 hrs",
      steps: [
        {
          id: "d2-step-1",
          phase: "Warm-Up",
          title: "Morning Warm-Up: Review My Mistakes (10 min)",
          detail: "Clear any due/incorrect Day 1 items before adding classification concepts.",
          time: "10 min",
          optional: false,
          action: { label: "Open Review →", type: "view", view: "review" }
        },
        {
          id: "d2-step-2",
          phase: "Watch",
          title: "Watch Video 1: Logistic Regression (9 min)",
          detail: "Focus on how logits map through the sigmoid curve into probabilities in $(0,1)$.",
          time: "9 min",
          optional: false,
          action: { label: "Watch Video →", type: "day-tab", tab: "notes", targetId: "inline-video-0" }
        },
        {
          id: "d2-step-3",
          phase: "Read & Check",
          title: "Read Sections 1–3 (Heaviside, Bernoulli MLE & Sigmoid Derivative)",
          detail: "Derive $\\sigma'(a) = \\sigma(a)\\sigma(-a)$ step-by-step and pass the inline Concept Checks.",
          time: "35 min",
          optional: false,
          action: { label: "Read Section 1 →", type: "day-tab", tab: "notes", targetId: "sec-d2-s1" }
        },
        {
          id: "d2-step-4",
          phase: "Watch",
          title: "Watch Video 2 (ArgMax & SoftMax, 9m) then Video 3 (Cross Entropy, 15m)",
          detail: "Watch in order: **Video 2** explains turning multi-class logits into probabilities, and **Video 3** explains why Cross-Entropy penalizes confident wrong predictions.",
          time: "24 min",
          optional: false,
          action: { label: "Watch Video →", type: "day-tab", tab: "notes", targetId: "inline-video-1" }
        },
        {
          id: "d2-step-5",
          phase: "Read & Check",
          title: "Read Sections 4–6 (Softmax, Validity Proof & Numerical Stability)",
          detail: "Pay extra attention to the **3 validity requirements** (non-negative summing to 1, continuous, monotonic) and `log(sigmoid(-100))` underflow.",
          time: "35 min",
          optional: false,
          action: { label: "Read Section 4 →", type: "day-tab", tab: "notes", targetId: "sec-d2-s4" }
        },
        {
          id: "d2-step-6",
          phase: "Lab & Code",
          title: "Explore Classification Visualizer (both tabs) & run CodeEx 1–2",
          detail: "Drag the logit slider to $-100$ to watch naive `log(sigmoid)` underflow while `F.logsigmoid` stays exact, then test Softmax shift invariance.",
          time: "25 min",
          optional: false,
          action: { label: "Open Interactive & Code →", type: "day-tab", tab: "lab", targetId: "lab-visualizer" }
        },
        {
          id: "d2-step-7",
          phase: "Practice",
          title: "Complete Day 2 Practice & Exercise Sheet 2",
          detail: "Practice proving/disproving logit-to-probability functions on paper before checking solutions.",
          time: "45 min",
          optional: false,
          action: { label: "Start Practice →", type: "day-tab", tab: "practice", targetId: null }
        },
        {
          id: "d2-step-8",
          phase: "Wrap-Up",
          title: "Skim Day 2 TL;DR",
          detail: "Verify you know $\\sigma'(a) = \\sigma(a)\\sigma(-a)$ and Softmax shift invariance cold.",
          time: "10 min",
          optional: false,
          action: { label: "Open TL;DR →", type: "day-tab", tab: "tldr", targetId: null }
        }
      ]
    },

    3: {
      strategy: "Split Day 3 into two clean halves: first 1D Gradient Descent convergence (Video 3/1 → Sections 1–3 → Lab Tab 1), then Matrix Backpropagation (Video 2 → Sections 4–6 → Lab Tab 2).",
      totalTime: "3.5–4 hrs",
      steps: [
        {
          id: "d3-step-1",
          phase: "Warm-Up",
          title: "Warm-Up: Review My Mistakes + 5 min Formula Flashcards",
          detail: "Refresh Days 1–2 before starting derivatives and chain-rule backprop.",
          time: "15 min",
          optional: false,
          action: { label: "Open Review →", type: "view", view: "review" }
        },
        {
          id: "d3-step-2",
          phase: "Watch",
          title: "Watch Video 3 (StatQuest GD, 24m) then Video 1 (3Blue1Brown GD, 21m)",
          detail: "If starting from zero, **Video 3** walks through every arithmetic step slowly; **Video 1** gives the big geometric picture. (Leave Video 2 for Step 5!)",
          time: "45 min",
          optional: false,
          action: { label: "Watch Video →", type: "day-tab", tab: "notes", targetId: "inline-video-2" }
        },
        {
          id: "d3-step-3",
          phase: "Read & Check",
          title: "Read Sections 1–3 (GD Update, 1D Convergence & Logistic Gradient)",
          detail: "Understand why $0 < \\eta < \\frac{1}{\\langle\\mathbf{x},\\mathbf{x}\\rangle}$ converges and $\\eta = \\frac{1}{2\\langle\\mathbf{x},\\mathbf{x}\\rangle}$ solves 1D regression in 1 step.",
          time: "30 min",
          optional: false,
          action: { label: "Read Section 1 →", type: "day-tab", tab: "notes", targetId: "sec-d3-s1" }
        },
        {
          id: "d3-step-4",
          phase: "Lab & Code",
          title: "Lab Part A: 1D GD Convergence Explorer + CodeEx 1",
          detail: "Click all 4 presets (*Slow*, *Exact 1-Step*, *Damped Oscillation*, *Divergence*) and run **CodeEx 1**.",
          time: "15 min",
          optional: false,
          action: { label: "Open Lab Part A →", type: "day-tab", tab: "lab", targetId: "lab-visualizer" }
        },
        {
          id: "d3-step-5",
          phase: "Watch",
          title: "Watch Video 2: Backpropagation, intuitively (14 min)",
          detail: "Focus on how upstream error signals flow backward layer by layer.",
          time: "14 min",
          optional: false,
          action: { label: "Watch Video →", type: "day-tab", tab: "notes", targetId: "inline-video-1" }
        },
        {
          id: "d3-step-6",
          phase: "Read & Check",
          title: "Read Sections 4–6 (Computation Graphs, Matrix Backprop & Autograd)",
          detail: "Master the 3 linear-layer backprop formulas: $\\nabla_{\\mathbf{x}}\\mathcal{L} = \\mathbf{W}^T\\nabla_{\\boldsymbol{\\ell}}\\mathcal{L}$, $\\nabla_{\\mathbf{b}}\\mathcal{L} = \\nabla_{\\boldsymbol{\\ell}}\\mathcal{L}$, $d\\mathbf{W} = \\nabla_{\\boldsymbol{\\ell}}\\mathcal{L}\\cdot \\mathbf{x}^T$.",
          time: "35 min",
          optional: false,
          action: { label: "Read Section 4 →", type: "day-tab", tab: "notes", targetId: "sec-d3-s4" }
        },
        {
          id: "d3-step-7",
          phase: "Lab & Code",
          title: "Lab Part B: 2-Layer Backprop Graph Tab + CodeEx 2",
          detail: "Switch to Tab 2 of the visualizer to trace every forward/backward number, then run **CodeEx 2** to compare manual backprop vs PyTorch autograd.",
          time: "20 min",
          optional: false,
          action: { label: "Open CodeEx 2 →", type: "day-tab", tab: "lab", targetId: "code-ex-1" }
        },
        {
          id: "d3-step-8",
          phase: "Practice",
          title: "Do Day 3 Practice + Exercise Sheet 3 + TL;DR",
          detail: "Write out the full 2-layer gradient descent step by hand without skipping shapes.",
          time: "45 min",
          optional: false,
          action: { label: "Start Practice →", type: "day-tab", tab: "practice", targetId: null }
        }
      ]
    },

    4: {
      strategy: "Do NOT watch the full 10–25h videos! Watch only the first ~30 min of Video 1 on tensors & broadcasting, then spend your time interactively testing shapes and fixing PyTorch bugs.",
      totalTime: "3–3.5 hrs",
      steps: [
        {
          id: "d4-step-1",
          phase: "Warm-Up",
          title: "Warm-Up: Review My Mistakes (10 min)",
          detail: "Quick spaced-repetition check on Days 1–3.",
          time: "10 min",
          optional: false,
          action: { label: "Open Review →", type: "view", view: "review" }
        },
        {
          id: "d4-step-2",
          phase: "Watch",
          title: "Watch ONLY Tensor Basics chapters of Video 1 (~30 min)",
          detail: "Video 1 is 10 hours long and Video 2 is 25 hours — **only watch the first ~30 min on Tensor creation, shapes, and indexing** (use Video 2 strictly as a reference).",
          time: "30 min",
          optional: false,
          action: { label: "Watch Video →", type: "day-tab", tab: "notes", targetId: "inline-video-0" }
        },
        {
          id: "d4-step-3",
          phase: "Read & Check",
          title: "Read Sections 1–3 (Python Mutability, Tensors & Broadcasting)",
          detail: "Learn right-aligned broadcasting rules and why `dim=1` without `keepdim=True` breaks row centering.",
          time: "35 min",
          optional: false,
          action: { label: "Read Section 1 →", type: "day-tab", tab: "notes", targetId: "sec-d4-s1" }
        },
        {
          id: "d4-step-4",
          phase: "Lab & Code",
          title: "Test shapes in the Broadcasting Validator",
          detail: "Run all presets and type your own shapes to see right-aligned matching and exact error fixes.",
          time: "20 min",
          optional: false,
          action: { label: "Open Broadcasting Lab →", type: "day-tab", tab: "lab", targetId: "lab-visualizer" }
        },
        {
          id: "d4-step-5",
          phase: "Read & Check",
          title: "Read Sections 4–5 (`*` vs `@`, CPU vs CUDA, Vectorization) + run CodeEx 1–2",
          detail: "Distinguish elementwise `*` from matrix multiply `@` and see why Python loops on GPU tensors are slow.",
          time: "35 min",
          optional: false,
          action: { label: "Read Section 4 →", type: "day-tab", tab: "notes", targetId: "sec-d4-s4" }
        },
        {
          id: "d4-step-6",
          phase: "Practice",
          title: "Do Day 4 Practice (run the buggy starter code!) + TL;DR",
          detail: "In Part II, press **▶ Run** on the broken starter code first to see the real `RuntimeError`, then edit and fix it in-place.",
          time: "40 min",
          optional: false,
          action: { label: "Start Practice →", type: "day-tab", tab: "practice", targetId: null }
        }
      ]
    },

    5: {
      strategy: "Watch Videos 1 & 2 to see how layers bend space, test Linear Collapse in the MLP visualizer (Sections 1–3), then master PyTorch `nn.Module` and the 4 classic training-loop bugs (Sections 4–6).",
      totalTime: "3.5–4 hrs",
      steps: [
        {
          id: "d5-step-1",
          phase: "Warm-Up",
          title: "Warm-Up: Review My Mistakes + Formula Flashcards",
          detail: "Keep broadcasting and backprop formulas sharp.",
          time: "15 min",
          optional: false,
          action: { label: "Open Review →", type: "view", view: "review" }
        },
        {
          id: "d5-step-2",
          phase: "Watch",
          title: "Watch Video 1 (3Blue1Brown, 19m) then Video 2 (StatQuest, 18m)",
          detail: "Video 1 builds visual intuition for layers and weights; Video 2 shows how ReLUs combine into curved decision boundaries. *(Video 3 is optional recap.)*",
          time: "37 min",
          optional: false,
          action: { label: "Watch Video →", type: "day-tab", tab: "notes", targetId: "inline-video-0" }
        },
        {
          id: "d5-step-3",
          phase: "Read & Check",
          title: "Read Sections 1–3 (ReLU Regions, Linear Collapse & Parameter Counting)",
          detail: "Learn how to prove two linear layers without activation collapse to one, and memorize $D_{\\text{out}}(D_{\\text{in}} + 1)$.",
          time: "35 min",
          optional: false,
          action: { label: "Read Section 1 →", type: "day-tab", tab: "notes", targetId: "sec-d5-s1" }
        },
        {
          id: "d5-step-4",
          phase: "Lab & Code",
          title: "Toggle ReLU ON vs OFF in the MLP Visualizer + run CodeEx 1",
          detail: "Watch a deep network collapse to a straight line when ReLU is turned OFF, then run **CodeEx 1**.",
          time: "20 min",
          optional: false,
          action: { label: "Open MLP Visualizer →", type: "day-tab", tab: "lab", targetId: "lab-visualizer" }
        },
        {
          id: "d5-step-5",
          phase: "Read & Check",
          title: "Read Sections 4–6 (`nn.Module`, Training Loop & 4 Classic Bugs) + CodeEx 2",
          detail: "Master `super().__init__()`, raw logits into `CrossEntropyLoss`, `optimizer.zero_grad()` placement, and `loss.backward()` before `optimizer.step()`.",
          time: "40 min",
          optional: false,
          action: { label: "Read Section 4 →", type: "day-tab", tab: "notes", targetId: "sec-d5-s4" }
        },
        {
          id: "d5-step-6",
          phase: "Practice",
          title: "Do Day 5 Practice + Exercise Sheet 5 + TL;DR",
          detail: "Run and fix the Part II `nn.Module` and training-loop bugs live, then review the **⚡ TL;DR** shape cheat sheet.",
          time: "45 min",
          optional: false,
          action: { label: "Start Practice →", type: "day-tab", tab: "practice", targetId: null }
        }
      ]
    },

    6: {
      strategy: "Master Minibatch SGD & Momentum first (Sections 1–3), then watch Video 2 (8 min) for Adam before reading RMSProp, Bias Correction & Gradient Clipping (Sections 4–6).",
      totalTime: "3.5 hrs",
      steps: [
        {
          id: "d6-step-1",
          phase: "Warm-Up",
          title: "Warm-Up: Review My Mistakes (10 min)",
          detail: "Review any weak items from Days 1–5.",
          time: "10 min",
          optional: false,
          action: { label: "Open Review →", type: "view", view: "review" }
        },
        {
          id: "d6-step-2",
          phase: "Watch",
          title: "Watch Video 1 (StatQuest GD recap) — skip if fresh from Day 3",
          detail: "Optional quick refresher on gradient descent before adding minibatch noise and momentum.",
          time: "15–24 min",
          optional: true,
          action: { label: "Watch Video →", type: "day-tab", tab: "notes", targetId: "inline-video-0" }
        },
        {
          id: "d6-step-3",
          phase: "Read & Check",
          title: "Read Sections 1–3 (Minibatch SGD, Momentum Equivalence & Nesterov)",
          detail: "Learn the unbiasedness proof $\\mathbb{E}[\\mathbf{g}_{\\text{mb}}] = \\mathbf{g}_{\\text{fb}}$ and the equivalence $\\mu = \\beta_1,\\; \\eta_{\\text{avg}} = \\frac{\\eta_{\\text{trad}}}{1-\\beta_1}$.",
          time: "40 min",
          optional: false,
          action: { label: "Read Section 1 →", type: "day-tab", tab: "notes", targetId: "sec-d6-s1" }
        },
        {
          id: "d6-step-4",
          phase: "Watch",
          title: "Watch Video 2: Adam Optimization Algorithm (8 min)",
          detail: "Short, crystal-clear explanation of how Adam combines Momentum + RMSProp + bias correction. *(Video 3 Karpathy micrograd is optional deep coding.)*",
          time: "8 min",
          optional: false,
          action: { label: "Watch Video →", type: "day-tab", tab: "notes", targetId: "inline-video-1" }
        },
        {
          id: "d6-step-5",
          phase: "Read & Check",
          title: "Read Sections 4–6 (RMSProp, Adam Debiasing, Clipping & `torch.optim`)",
          detail: "Derive the bias-correction factor $\\frac{1}{1-\\beta^{t+1}}$ (Exercise 6.1) and understand why clipping biases $\\mathbb{E}[\\mathbf{g}_{\\text{mb}}]$.",
          time: "40 min",
          optional: false,
          action: { label: "Read Section 4 →", type: "day-tab", tab: "notes", targetId: "sec-d6-s4" }
        },
        {
          id: "d6-step-6",
          phase: "Lab & Code",
          title: "Run the Optimizer Trajectory Visualizer + CodeEx 1–3",
          detail: "Compare SGD vs Momentum vs RMSProp vs Adam in a narrow valley, then run all 3 Python scripts (loss plot, momentum equivalence, Adam debiasing).",
          time: "25 min",
          optional: false,
          action: { label: "Open Optimizer Lab →", type: "day-tab", tab: "lab", targetId: "lab-visualizer" }
        },
        {
          id: "d6-step-7",
          phase: "Practice",
          title: "Do Day 6 Practice + Exercise Sheet 6 + TL;DR",
          detail: "Practice the geometric-series debiasing proof on paper without peeking.",
          time: "45 min",
          optional: false,
          action: { label: "Start Practice →", type: "day-tab", tab: "practice", targetId: null }
        }
      ]
    },

    7: {
      strategy: "Two quick halves with short StatQuest videos: Videos 1–2 → Generalization & Regularization (Sections 1–4), then Videos 3–4 → Classification Metrics & Focal Loss (Sections 5–6).",
      totalTime: "3.5–4 hrs",
      steps: [
        {
          id: "d7-step-1",
          phase: "Warm-Up",
          title: "Warm-Up: Review My Mistakes + Formula Flashcards",
          detail: "Refresh optimizer update rules before generalization and metrics.",
          time: "15 min",
          optional: false,
          action: { label: "Open Review →", type: "view", view: "review" }
        },
        {
          id: "d7-step-2",
          phase: "Watch",
          title: "Watch Video 1 (Bias & Variance, 7m) & Video 2 (Cross Validation, 6m)",
          detail: "Both are quick StatQuest animations that make Sections 1–2 effortless.",
          time: "13 min",
          optional: false,
          action: { label: "Watch Video →", type: "day-tab", tab: "notes", targetId: "inline-video-0" }
        },
        {
          id: "d7-step-3",
          phase: "Read & Check",
          title: "Read Sections 1–4 (Bias-Variance, Double Descent, AdamW & Dropout)",
          detail: "Master the 3-term error decomposition, Double Descent regimes, decoupled AdamW vs L2, and Dropout $\\frac{1}{1-p}$ scaling.",
          time: "45 min",
          optional: false,
          action: { label: "Read Section 1 →", type: "day-tab", tab: "notes", targetId: "sec-d7-s1" }
        },
        {
          id: "d7-step-4",
          phase: "Lab & Code",
          title: "Lab Part A: Explore Double Descent tab + run CodeEx 1–2",
          detail: "Slide capacity past the interpolation threshold with label noise ON, then run Ridge regression and `Dropout` `train()`/`eval()` code.",
          time: "20 min",
          optional: false,
          action: { label: "Open Lab Part A →", type: "day-tab", tab: "lab", targetId: "lab-visualizer" }
        },
        {
          id: "d7-step-5",
          phase: "Watch",
          title: "Watch Video 3 (Confusion Matrix, 4m) & Video 4 (Sensitivity/Recall, 8m)",
          detail: "Lock in TP/FP/FN/TN before computing Precision, Recall, $F_1$, and Focal Loss.",
          time: "12 min",
          optional: false,
          action: { label: "Watch Video →", type: "day-tab", tab: "notes", targetId: "inline-video-2" }
        },
        {
          id: "d7-step-6",
          phase: "Read & Check",
          title: "Read Sections 5–6 (Precision/Recall/F1 & Focal Loss) + Lab Part B",
          detail: "Test threshold effects in the **Confusion Matrix & Focal Loss Playground** and run **CodeEx 3**.",
          time: "35 min",
          optional: false,
          action: { label: "Read Section 5 →", type: "day-tab", tab: "notes", targetId: "sec-d7-s5" }
        },
        {
          id: "d7-step-7",
          phase: "Practice",
          title: "Do Day 7 Practice + Exercise Sheet 7 + TL;DR",
          detail: "Work through the threshold and Focal Loss minibatch share calculations with a calculator.",
          time: "45 min",
          optional: false,
          action: { label: "Start Practice →", type: "day-tab", tab: "practice", targetId: null }
        }
      ]
    },

    8: {
      strategy: "Watch Video 2 (7 min) FIRST for instant image-kernel intuition, then Video 1; read Conv/Pooling math, step through the Conv/Pool Grid Stepper by hand, and finish with BatchNorm & ResNets.",
      totalTime: "3.5–4 hrs",
      steps: [
        {
          id: "d8-step-1",
          phase: "Warm-Up",
          title: "Warm-Up: Review My Mistakes (10 min)",
          detail: "Keep regularization and metrics fresh.",
          time: "10 min",
          optional: false,
          action: { label: "Open Review →", type: "view", view: "review" }
        },
        {
          id: "d8-step-2",
          phase: "Watch",
          title: "Watch Video 2 FIRST (Computerphile, 7m), then Video 1 (3Blue1Brown, 23m)",
          detail: "**Video 2** is the shortest, clearest intro to 2D image filters; **Video 1** deepens the sliding-kernel intuition (focus on the 2D image section). *(Video 3 Stanford CS231n 1h15m is optional.)*",
          time: "30 min",
          optional: false,
          action: { label: "Watch Video →", type: "day-tab", tab: "notes", targetId: "inline-video-1" }
        },
        {
          id: "d8-step-3",
          phase: "Read & Check",
          title: "Read Sections 1–3 (CNNs vs MLPs, Conv Math, Pooling & Pipeline Order)",
          detail: "Memorize $H_{\\text{out}} = \\lfloor (H_{\\text{in}} + 2p - k)/S \\rfloor + 1$, parameter count $C_{\\text{out}}(C_{\\text{in}}k^2 + 1)$, and the Conv → Pool → Flatten → Dense order.",
          time: "40 min",
          optional: false,
          action: { label: "Read Section 1 →", type: "day-tab", tab: "notes", targetId: "sec-d8-s1" }
        },
        {
          id: "d8-step-4",
          phase: "Lab & Code",
          title: "Step through the Conv & Pooling Grid Stepper + run CodeEx 1–2",
          detail: "Switch between **2D Convolution**, **Max Pool**, and **Average Pool** with padding and stride, and verify every cell's arithmetic!",
          time: "25 min",
          optional: false,
          action: { label: "Open Conv/Pool Lab →", type: "day-tab", tab: "lab", targetId: "lab-visualizer" }
        },
        {
          id: "d8-step-5",
          phase: "Read & Check",
          title: "Read Sections 4–5 (Augmentation, BatchNorm & ResNets) + run CodeEx 3",
          detail: "Understand `bias=False` before `BatchNorm2d`, train vs eval running stats, and how skip connections fix the degradation problem.",
          time: "30 min",
          optional: false,
          action: { label: "Read Section 4 →", type: "day-tab", tab: "notes", targetId: "sec-d8-s4" }
        },
        {
          id: "d8-step-6",
          phase: "Practice",
          title: "Do Day 8 Practice + Exercise Sheet 9 + TL;DR",
          detail: "Practice hand-computed 2D convolution and padded average pooling until you get 100% accuracy.",
          time: "45 min",
          optional: false,
          action: { label: "Start Practice →", type: "day-tab", tab: "practice", targetId: null }
        }
      ]
    },

    9: {
      strategy: "Focus on your first full 2-hour timed exam simulation BEFORE peeking at solutions; save the non-examinable LLM bonus for the end.",
      totalTime: "3.5–4 hrs",
      steps: [
        {
          id: "d9-step-1",
          phase: "Read & Check",
          title: "Read Sections 1–2 (2-Hour Exam Format & Pacing Strategy)",
          detail: "Lock in the 1–3 MCQ rule, negative-stem trap check, and time split (25m / 40m / 45m / 10m).",
          time: "15 min",
          optional: false,
          action: { label: "Read Section 1 →", type: "day-tab", tab: "notes", targetId: "sec-d9-s1" }
        },
        {
          id: "d9-step-2",
          phase: "Lab & Code",
          title: "Start the 2-Hour Exam Timer & sit Exam_Prep.pdf / exam.pdf blind",
          detail: "Open the paper from Course Materials (via Bristol OneDrive if online) and solve it on paper with only a non-programmable calculator and draft A4 notes.",
          time: "2 hrs",
          optional: false,
          action: { label: "Open Exam Timer →", type: "day-tab", tab: "lab", targetId: "lab-visualizer" }
        },
        {
          id: "d9-step-3",
          phase: "Practice",
          title: "Self-grade, do Day 9 Practice & run a 20-MCQ Random Mixed Mock",
          detail: "Check your work against the official solutions PDF, log weak topics in Day 9 Practice, then test your speed on a **Random Mixed Mock**.",
          time: "45 min",
          optional: false,
          action: { label: "Open Mixed Mock →", type: "view", view: "mock" }
        },
        {
          id: "d9-step-4",
          phase: "Watch",
          title: "[Optional Non-Examinable Bonus] Video 1 + Sections 3–4 + CodeEx 1 (LLMs)",
          detail: "Lecture 9 is formally **non-examinable** — watch 3Blue1Brown on Transformers and run the causal attention example only after your mock exam.",
          time: "35 min",
          optional: true,
          action: { label: "Watch Video →", type: "day-tab", tab: "notes", targetId: "inline-video-0" }
        }
      ]
    },

    10: {
      strategy: "Clear all SRS reviews and flashcards first, sit your final 2-hour mock under real conditions, then hand-copy your final double-sided A4 exam sheet.",
      totalTime: "3.5–4 hrs",
      steps: [
        {
          id: "d10-step-1",
          phase: "Warm-Up",
          title: "Clear Review My Mistakes & Formula Flashcards",
          detail: "Empty your due queue so weak spots from Days 1–9 are fresh before your final mock.",
          time: "20 min",
          optional: false,
          action: { label: "Open Review →", type: "view", view: "review" }
        },
        {
          id: "d10-step-2",
          phase: "Lab & Code",
          title: "Start the 2-Hour Exam Timer & sit the Reassessment paper (retake.pdf)",
          detail: "Attempt `retake.pdf` strictly under 2-hour exam rules on paper, then self-grade against `retake-solutions.pdf`.",
          time: "2 hrs",
          optional: false,
          action: { label: "Open Exam Timer →", type: "day-tab", tab: "lab", targetId: "lab-visualizer" }
        },
        {
          id: "d10-step-3",
          phase: "Read & Check",
          title: "Read Sections 1–4, run CodeEx 1 (5-Check Sanity Suite) & Day 10 Practice",
          detail: "Drill the high-yield PyTorch & analytic traps and verify all 5 sanity checks run cleanly.",
          time: "35 min",
          optional: false,
          action: { label: "Start Practice →", type: "day-tab", tab: "practice", targetId: null }
        },
        {
          id: "d10-step-4",
          phase: "Wrap-Up",
          title: "Hand-write your double-sided A4 Exam Sheet & skim TL;DR Sheets",
          detail: "Use the **A4 Cheat Sheet** checklist to check off every formula as you hand-write it (no printing or sticking!). Finish with a quick **Random Mixed Mock**.",
          time: "40 min",
          optional: false,
          action: { label: "Open A4 Blueprint →", type: "view", view: "cheatsheet" }
        }
      ]
    }
  };
})(window);
