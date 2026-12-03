/* SEMT20003 Study Hub — TL;DR Cards for Days 6 to 8 */
(function (global) {
  "use strict";

  global.TLDR_CARDS = global.TLDR_CARDS || {};

  global.TLDR_CARDS[6] = {
    title: "Day 6: Optimization, Momentum, RMSProp & Adam",
    mustKnow: [
      {
        label: "Minibatch SGD & Unbiasedness",
        formula: "$\\mathbf{g}_{\\text{mb}} = \\frac{1}{M}\\sum_{i\\in\\text{mb}}\\mathbf{g}_i,\\quad \\mathbb{E}[\\mathbf{g}_{\\text{mb}}] = \\mathbf{g}_{\\text{fb}},\\quad T(\\eta)=\\frac{1}{\\eta} \\implies \\text{Var}[\\Delta\\mathbf{w}] = \\eta\\,\\text{Var}[\\mathbf{g}_{\\text{mb}}] \\to 0$"
      },
      {
        label: "Traditional vs EMA Momentum",
        formula: "$\\mu = \\beta_1,\\qquad \\eta_{\\text{avg}} = \\frac{1}{1 - \\beta_1}\\eta_{\\text{trad}} \\quad\\Longleftrightarrow\\quad \\eta_{\\text{trad}} = (1 - \\beta_1)\\eta_{\\text{avg}}$"
      },
      {
        label: "Nesterov Lookahead Momentum",
        formula: "$\\langle\\mathbf{g}\\rangle_{t+1} = \\beta_1\\langle\\mathbf{g}\\rangle_t + (1-\\beta_1)\\frac{1}{M}\\sum_{i\\in\\text{mb}}\\nabla_{\\mathbf{w}}\\mathcal{L}_i(\\mathbf{w}_t - \\eta\\beta_1\\langle\\mathbf{g}\\rangle_t)$"
      },
      {
        label: "RMSProp & Adam Bias Correction",
        formula: "$\\hat{m}_{t+1} = \\frac{\\langle g\\rangle_{t+1}}{1-\\beta_1^{t+1}},\\quad \\hat{v}_{t+1} = \\frac{\\langle g^2\\rangle_{t+1}}{1-\\beta_2^{t+1}},\\quad w_{t+1} = w_t - \\frac{\\eta}{\\sqrt{\\hat{v}_{t+1}+\\epsilon}}\\hat{m}_{t+1}$"
      },
      {
        label: "Gradient Clipping Bias",
        formula: "$\\mathbb{E}[\\text{clip}(g_{\\text{mb},i}, x_{\\min}, x_{\\max})] \\neq g_{\\text{fb},i} \\quad \\text{(nonlinear unless never triggered)}$"
      }
    ],
    shapes: [
      "Full-batch loss averages over $N$; minibatch loss averages over $M$ (updates/epoch $= N/M$)",
      "Per-coordinate RMSProp/Adam tracks $\\langle g\\rangle_{t,i}$ and $\\langle g^2\\rangle_{t,i}$ for each scalar weight $w_i$",
      "PyTorch 5-step loop: `opt.zero_grad()` $\\to$ `out = model(x)` $\\to$ `loss = loss_fn(out, y)` $\\to$ `loss.backward()` $\\to$ `opt.step()`"
    ],
    traps: [
      "Increasing PyTorch `momentum=mu` while keeping `lr` fixed silently scales up $\\eta_{\\text{avg}} = \\eta_{\\text{trad}}/(1-\\mu)$",
      "Forgetting `optimizer.zero_grad()` accumulates gradients; calling `step()` before `backward()` updates with zero/stale `.grad`",
      "With $\\beta_2=0.999$ and zero init, $\\langle g^2\\rangle_1$ is $1000\\times$ too small without $1/(1-\\beta_2^{t+1})$ bias correction",
      "Using `DataLoader(..., shuffle=False)` repeats the exact same minibatches every epoch"
    ]
  };

  global.TLDR_CARDS[7] = {
    title: "Day 7: Overfitting, Regularization, Metrics & Focal Loss",
    mustKnow: [
      {
        label: "Noise-Bias-Variance Decomposition",
        formula: "$\\mathbb{E}_{\\mathcal{D}}[\\mathbb{E}_y[(f(\\mathbf{x};\\mathbf{w}(\\mathcal{D}))-y(\\mathbf{x}))^2]] = \\underbrace{\\mathbb{E}_{\\mathcal{D}}[(f-f_\\mu)^2]}_{\\text{Variance}} + \\underbrace{(f_\\mu-\\mu)^2}_{\\text{Bias}^2} + \\underbrace{\\sigma^2}_{\\text{Noise}}$"
      },
      {
        label: "Ridge & Decoupled AdamW",
        formula: "$\\mathbf{w}^* = (\\mathbf{X}^T\\mathbf{X} + \\lambda\\mathbf{I})^{-1}\\mathbf{X}^T\\mathbf{y}; \\qquad \\Delta w_i^{\\text{AdamW}} = -\\eta\\frac{g_{\\text{unreg},i}}{\\sqrt{\\langle g_{\\text{unreg},i}^2\\rangle + \\epsilon}} - \\eta\\lambda w_i$"
      },
      {
        label: "Inverted Dropout",
        formula: "$\\text{train: } \\frac{1}{1-p} m_i h_i \\;\\big(m_i\\sim\\text{Bernoulli}(1-p)\\big), \\qquad \\text{test: } h_i$"
      },
      {
        label: "Precision, Recall & F1",
        formula: "$P = \\frac{\\text{TP}}{\\text{TP}+\\text{FP}},\\quad R = \\frac{\\text{TP}}{\\text{TP}+\\text{FN}},\\quad F_1 = \\frac{2PR}{P+R},\\quad \\text{Acc} = \\frac{\\text{TP}+\\text{TN}}{N}$"
      },
      {
        label: "Focal Loss",
        formula: "$\\text{FL}(p_t) = -(1-p_t)^\\gamma\\log(p_t),\\qquad \\text{FL}_{\\alpha}(p_t) = -\\alpha_t(1-p_t)^\\gamma\\log(p_t)$"
      }
    ],
    shapes: [
      "Double Descent regimes: Classical ($P < N$) $\\to$ Critical peak ($P \\approx N$) $\\to$ Modern over-parameterized ($P \\gg N$)",
      "$k$-fold CV splits the training set into $k$ disjoint folds; test set is evaluated ONLY once at the end",
      "Dropout Taylor expansion adds effective penalty $\\propto \\frac{p}{1-p}\\sum_j \\text{Var}[x_j] w_{ij}^2$"
    ],
    traps: [
      "Raising threshold $\\tau$ can NEVER increase Recall, but Precision is NOT guaranteed to increase (denominator $\\text{TP}+\\text{FP}$ also shrinks)",
      "Forgetting `model.eval()` leaves `nn.Dropout` active at validation/test time, making predictions stochastic",
      "Bias parameters $b$ are normally excluded from L2 weight decay",
      "Focal Loss does NOT resample the dataset, does NOT change inference threshold $\\tau$, and does NOT guarantee calibrated probabilities"
    ]
  };

  global.TLDR_CARDS[8] = {
    title: "Day 8: Convolutional Neural Networks (CNNs) & ResNets",
    mustKnow: [
      {
        label: "Conv2d & Pooling Output Size",
        formula: "$H_{\\text{out}} = \\left\\lfloor \\frac{H_{\\text{in}} + 2p - k}{S} \\right\\rfloor + 1, \\qquad \\text{Same padding }(S=1,\\text{ odd }k):\\; p = \\frac{k-1}{2}$"
      },
      {
        label: "Conv2d & BatchNorm2d Params",
        formula: "$\\text{Conv2d params} = C_{\\text{out}}(C_{\\text{in}}k^2 + 1)\\;(\\text{or } C_{\\text{out}}C_{\\text{in}}k^2 \\text{ if bias=False}); \\quad \\text{BN2d} = 2C; \\quad \\text{Pool} = 0$"
      },
      {
        label: "2D Convolution",
        formula: "$O_{i,j} = \\sum_{m=0}^{k-1}\\sum_{n=0}^{k-1} I_{iS+m,\\,jS+n}\\,K_{m,n} + b$"
      },
      {
        label: "ResNet Skip Connection",
        formula: "$\\mathbf{y} = F(\\mathbf{x}) + \\mathbf{x}, \\qquad \\frac{\\partial\\mathcal{L}}{\\partial\\mathbf{x}} = \\frac{\\partial\\mathcal{L}}{\\partial\\mathbf{y}}\\left(1 + \\frac{\\partial F}{\\partial\\mathbf{x}}\\right)$"
      }
    ],
    shapes: [
      "`nn.Conv2d(C_in, C_out, k)` weight shape: `(C_out, C_in, k, k)`; input/output tensor: `(N, C, H, W)`",
      "Canonical CNN pipeline: `Conv2d` $\\to$ `BatchNorm2d` $\\to$ `ReLU` $\\to$ `Pooling` $\\to$ `Flatten` / `AdaptiveAvgPool2d(1)` $\\to$ `Linear`",
      "`BatchNorm2d` normalizes each channel $c$ across `(N, H, W)` with learnable $\\gamma_c, \\beta_c$"
    ],
    traps: [
      "A single early conv layer only sees a local $k\\times k$ patch — it CANNOT directly relate distant non-adjacent pixels",
      "When padding with 0s before `MaxPool2d`, negative inputs next to padding yield $\\max(\\text{neg}, 0) = 0$",
      "ResNet skip connections solve the **degradation** problem (higher *training* error in deep plain nets), NOT overfitting",
      "Data augmentation applies ONLY to training data and must preserve labels (don't flip MNIST `6` or `2`!)"
    ]
  };
})(window);
