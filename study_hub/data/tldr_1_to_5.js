/* ==========================================================================
   SEMT20003 Methods of Artificial Intelligence — TL;DR Cards (Days 1 to 5)
   Defines window.TLDR_CARDS[1..5] = { title, mustKnow, shapes, traps }
   ========================================================================== */

(function (global) {
  'use strict';

  global.TLDR_CARDS = global.TLDR_CARDS || {};

  global.TLDR_CARDS[1] = {
    title: "Day 1: Foundations, Linear Algebra & Linear Regression",
    mustKnow: [
      {
        label: "Best Constant Predictor (SSE)",
        formula: "$w_0^* = \\frac{1}{N}\\sum_{i=1}^N y_i = \\bar{y}$"
      },
      {
        label: "1D Linear Predictor (through origin)",
        formula: "$w_1^* = \\frac{\\langle \\mathbf{y}, \\mathbf{x} \\rangle}{\\langle \\mathbf{x}, \\mathbf{x} \\rangle} = \\frac{\\sum_{i=1}^N y_i x_i}{\\sum_{i=1}^N x_i^2}$"
      },
      {
        label: "Multivariate Normal Equation",
        formula: "$\\mathbf{w}^* = (\\mathbf{X}^T\\mathbf{X})^{-1}(\\mathbf{X}^T\\mathbf{y})$"
      },
      {
        label: "2x2 Matrix Inverse",
        formula: "$\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}^{-1} = \\frac{1}{ad - bc}\\begin{pmatrix} d & -b \\\\ -c & a \\end{pmatrix}$ ($ad - bc \\neq 0$)"
      },
      {
        label: "SSE vs MSE",
        formula: "$\\text{SSE} = \\sum_{i=1}^N (\\hat{y}_i - y_i)^2, \\quad \\text{MSE} = \\frac{1}{N}\\text{SSE}$"
      }
    ],
    shapes: [
      "Design matrix $\\mathbf{X}$: $(N \\times D)$ where $N$ = samples, $D$ = features.",
      "Target vector $\\mathbf{y}$: $(N \\times 1)$; Weight vector $\\mathbf{w}^*$: $(D \\times 1)$.",
      "$\\mathbf{X}^T\\mathbf{X}$: $(D \\times D)$ symmetric; $\\mathbf{X}^T\\mathbf{y}$: $(D \\times 1)$.",
      "Matrix product $\\mathbf{A}_{M\\times N}\\mathbf{B}_{N\\times P} \\to (M\\times P)$ (inner dims must match).",
      "Transpose reverses products: $(\\mathbf{A}\\mathbf{B})^T = \\mathbf{B}^T\\mathbf{A}^T$."
    ],
    traps: [
      "Compute $\\mathbf{X}^T\\mathbf{y}$ FIRST, then $(\\mathbf{X}^T\\mathbf{X})^{-1}(\\mathbf{X}^T\\mathbf{y})$ — never form the huge $D \\times N$ matrix $(\\mathbf{X}^T\\mathbf{X})^{-1}\\mathbf{X}^T$.",
      "Sign trap in basis functions: for $\\hat{y}(x) = w_1 x^4 - w_2 x$, row $i$ of $\\mathbf{X}$ is $[x_i^4,\\,-x_i]$ (no column of $1$s unless $w_0$ is present!).",
      "Singularity: $\\mathbf{X}^T\\mathbf{X}$ is non-invertible if features are collinear or $N < D$ (depends only on $\\mathbf{X}$, never on $\\mathbf{y}$).",
      "Normal Equation fails for deep nets because inversion costs $O(D^3)$ and neural networks are nonlinear in weights."
    ]
  };

  global.TLDR_CARDS[2] = {
    title: "Day 2: Classification, Sigmoid, Softmax & Cross-Entropy",
    mustKnow: [
      {
        label: "Bernoulli MLE (Biased Coin)",
        formula: "$p^* = \\frac{1}{N}\\sum_{i=1}^N y_i = \\frac{a}{a + b}$"
      },
      {
        label: "Sigmoid & Symmetry",
        formula: "$\\sigma(a) = \\frac{1}{1 + e^{-a}}, \\quad 1 - \\sigma(a) = \\sigma(-a)$"
      },
      {
        label: "Sigmoid Derivative Identity",
        formula: "$\\frac{\\partial \\sigma(a)}{\\partial a} = \\sigma(a)\\sigma(-a) = \\sigma(a)(1 - \\sigma(a))$"
      },
      {
        label: "Softmax & Shift Invariance",
        formula: "$p_k = \\frac{e^{\\ell_k}}{\\sum_{c=1}^C e^{\\ell_c}}, \\quad \\text{softmax}(\\boldsymbol{\\ell} + c) = \\text{softmax}(\\boldsymbol{\\ell})$"
      },
      {
        label: "Binary & Multi-Class Cross-Entropy",
        formula: "$\\mathcal{L}_{\\text{CE}}(\\boldsymbol{\\ell}, y) = -\\ell_y + \\log\\sum_{c=1}^C e^{\\ell_c}$"
      }
    ],
    shapes: [
      "Binary logits $\\boldsymbol{\\ell} = \\mathbf{X}\\mathbf{w}$: $(N,)$ or $(N, 1)$; probabilities $\\hat{\\mathbf{y}} = \\sigma(\\boldsymbol{\\ell}) \\in (0, 1)$.",
      "Multi-class logits: $(N, C)$; `nn.CrossEntropyLoss` targets: $(N,)$ with `int64` (`Long`) class indices $0 \\dots C-1$.",
      "For $C=2$ classes, $\\text{softmax}([\\ell_1, \\ell_2])_1 = \\sigma(\\ell_1 - \\ell_2)$."
    ],
    traps: [
      "Heaviside 0-1 error has zero gradient almost everywhere and jumps at boundaries, so GD cannot train it.",
      "Softmax is shift invariant ($\\boldsymbol{\\ell} + c$) but NOT scale invariant ($\\alpha\\boldsymbol{\\ell}$ sharpens or flattens).",
      "Double-Softmax bug: `nn.CrossEntropyLoss` and `nn.BCEWithLogitsLoss` expect RAW logits — never pass `softmax` or `sigmoid` outputs!",
      "Underflow trap: `torch.log(torch.sigmoid(-100.0))` returns `-inf` in float32; use `F.logsigmoid(-100.0)` ($= -100.0$).",
      "Valid logit-to-prob maps must be non-negative summing to 1, continuous, and non-decreasing in $\\ell_y$ ($\\ell^2$ fails for $\\ell_y < 0$)."
    ]
  };

  global.TLDR_CARDS[3] = {
    title: "Day 3: Gradient Descent & Backpropagation",
    mustKnow: [
      {
        label: "Gradient Descent Update",
        formula: "$\\mathbf{w}_{t+1} = \\mathbf{w}_t - \\eta \\nabla_{\\mathbf{w}}\\mathcal{L}(\\mathbf{w}_t)$"
      },
      {
        label: "1D Linear GD Error Recurrence",
        formula: "$w_{t+1} - w^* = (1 - 2\\eta\\langle \\mathbf{x}, \\mathbf{x} \\rangle)^{t+1}(w_0 - w^*)$"
      },
      {
        label: "1D GD Convergence & 1-Step Rate",
        formula: "Converges iff $0 < \\eta < \\frac{1}{\\langle \\mathbf{x}, \\mathbf{x} \\rangle}$; 1-step at $\\eta = \\frac{1}{2\\langle \\mathbf{x}, \\mathbf{x} \\rangle}$"
      },
      {
        label: "Logistic Regression Gradient",
        formula: "$\\nabla_{\\mathbf{w}}\\mathcal{L}_{\\text{BCE}} = \\mathbf{X}^T(\\hat{\\mathbf{y}} - \\mathbf{y})$"
      },
      {
        label: "Linear Layer Backprop ($\\boldsymbol{\\ell} = \\mathbf{W}\\mathbf{x} + \\mathbf{b}$)",
        formula: "$\\nabla_{\\mathbf{x}}\\mathcal{L} = \\mathbf{W}^T\\nabla_{\\boldsymbol{\\ell}}\\mathcal{L}, \\quad \\nabla_{\\mathbf{b}}\\mathcal{L} = \\nabla_{\\boldsymbol{\\ell}}\\mathcal{L}, \\quad d\\mathbf{W} = (\\nabla_{\\boldsymbol{\\ell}}\\mathcal{L})\\,\\mathbf{x}^T$"
      }
    ],
    shapes: [
      "For $\\boldsymbol{\\ell} = \\mathbf{W}\\mathbf{x} + \\mathbf{b}$: $\\mathbf{W} \\in \\mathbb{R}^{K\\times N}$, $\\mathbf{x} \\in \\mathbb{R}^N$, $\\mathbf{b}, \\boldsymbol{\\ell}, \\nabla_{\\boldsymbol{\\ell}}\\mathcal{L} \\in \\mathbb{R}^K$.",
      "$\\nabla_{\\mathbf{x}}\\mathcal{L} = \\mathbf{W}^T \\nabla_{\\boldsymbol{\\ell}}\\mathcal{L}$: $(N\\times K)(K\\times 1) \\to (N\\times 1)$.",
      "$d\\mathbf{W} = (\\nabla_{\\boldsymbol{\\ell}}\\mathcal{L})\\,\\mathbf{x}^T$: $(K\\times 1)(1\\times N) \\to (K\\times N)$ (matches $\\mathbf{W}$!)."
    ],
    traps: [
      "Too-fast LR decay $\\eta_t = \\frac{2^{-t-2}}{\\langle \\mathbf{x}, \\mathbf{x} \\rangle}$ stalls before $w^*$ because $\\sum \\eta_t < \\infty$ ($\\prod(1 - 2^{-s-1}) \\neq 0$).",
      "PyTorch `.backward()` ACCUMULATES (`+=`) into `.grad` — always call `optimizer.zero_grad()` before each step!",
      "Multi-branch fan-out: if variable $x$ feeds two branches, sum the gradients from both branches.",
      "Do not confuse $d\\mathbf{W} = \\mathbf{g}\\mathbf{x}^T$ ($K\\times N$) with $\\mathbf{x}\\mathbf{g}^T$ ($N\\times K$)."
    ]
  };

  global.TLDR_CARDS[4] = {
    title: "Day 4: Python & PyTorch: Tensors, Broadcasting & Devices",
    mustKnow: [
      {
        label: "Right-to-Left Broadcasting",
        formula: "Align trailing axes: dims match iff equal or one is $1$ (or missing on the left)."
      },
      {
        label: "Safe Reductions",
        formula: "`mu = A.mean(dim=1, keepdim=True)` before `A - mu`"
      },
      {
        label: "Elementwise vs Matrix Product",
        formula: "`A * B` = Hadamard (broadcasted); `A @ B` = matmul; `A.mT` = transpose last 2 dims"
      },
      {
        label: "Portable Device Setup",
        formula: "`device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')`"
      }
    ],
    shapes: [
      "`torch.zeros(()).shape == ()` (scalar) vs `torch.zeros(1).shape == (1,)` vs `(1, 1)`.",
      "`points[None]` or `points.unsqueeze(0)` prepends a size-$1$ axis: `(N, D)` $\\to$ `(1, N, D)`.",
      "Broadcasting example: `(3, 1, 5) + (2, 5)` $\\to$ `(3, 2, 5)`.",
      "`A = (5, 4)`: `A.mean(dim=0)` is `(4,)` (broadcasts with `(5, 4)`), `A.mean(dim=1)` is `(5,)` (FAILS `A - mu` without `keepdim=True`!)."
    ],
    traps: [
      "Aliasing: `b = a` shares memory (`b[0] = 9` mutates `a`); use `a.copy()` (lists) or `a.clone()` (tensors).",
      "`x.to(device)` is NOT in-place — you MUST assign `x = x.to(device)` (or pass `device=device` at creation).",
      "All tensors in an op must be on the SAME device (`cpu` vs `cuda`), otherwise `RuntimeError`.",
      "Vectorize on GPU (`torch.sqrt((X**2).sum(dim=1))`) instead of Python `for` loops or `.cpu()` transfers."
    ]
  };

  global.TLDR_CARDS[5] = {
    title: "Day 5: Neural Networks, ReLU Regions & PyTorch Loops",
    mustKnow: [
      {
        label: "Shallow 1D ReLU Network",
        formula: "$y(x) = w_0^{(2)} + \\sum_{i=1}^H w_i^{(2)}\\,\\text{ReLU}(w_{i0}^{(1)} + w_{i1}^{(1)}x)$"
      },
      {
        label: "Joints, Regions & Slopes",
        formula: "Joint at $x = -w_{i0}^{(1)}/w_{i1}^{(1)}$; $\\le H+1$ regions; slope $= \\sum_{i \\in \\mathcal{A}} w_i^{(2)} w_{i1}^{(1)}$"
      },
      {
        label: "Deep MLP Forward Pass",
        formula: "$\\mathbf{h}_{\\ell+1} = \\mathbf{a}[\\boldsymbol{\\beta}_\\ell + \\mathbf{W}_\\ell \\mathbf{h}_\\ell], \\quad \\mathbf{y} = \\boldsymbol{\\beta}_L + \\mathbf{W}_L \\mathbf{h}_L$"
      },
      {
        label: "Trainable Parameter Count",
        formula: "$\\text{Params} = \\sum_{\\ell} (D_\\ell D_{\\ell+1} + D_{\\ell+1})$"
      },
      {
        label: "5-Step PyTorch Training Loop",
        formula: "`zero_grad()` $\\to$ `model(x)` $\\to$ `criterion(logits, y)` $\\to$ `backward()` $\\to$ `step()`"
      }
    ],
    shapes: [
      "`nn.Linear(in_f, out_f)`: `.weight` has shape `(out_f, in_f)`, `.bias` has shape `(out_f,)`.",
      "Batched forward: input `(N, D_in)` $\\to$ output `(N, D_out)`; single sample `(D_in,)` needs `.unsqueeze(0)` $\\to$ `(1, D_in)`.",
      "Images `(N, C, H, W)` must be flattened via `x.view(x.size(0), -1)` before `nn.Linear`."
    ],
    traps: [
      "Removing nonlinearities collapses any deep linear stack to ONE affine map $\\mathbf{W}_{\\text{eff}}\\mathbf{x} + \\boldsymbol{\\beta}_{\\text{eff}}$ (cannot solve XOR).",
      "Forgetting biases when counting parameters! Each layer $\\ell$ adds $+D_{\\ell+1}$ bias params.",
      "`model.eval()` switches Dropout/BatchNorm to test mode, but does NOT disable autograd — always pair with `with torch.no_grad():`!",
      "Universal Approximation guarantees *existence* of weights, NOT that gradient descent will find the global optimum."
    ]
  };
})(window);
