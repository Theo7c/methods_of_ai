/* SEMT20003 Study Hub — Days 6 to 10 & Double-Sided A4 Cheat Sheet */
(function (global) {
  "use strict";

  var day6 = {
    day: 6,
    slug: "day-6",
    title: "Optimization: Minibatch SGD, Momentum, RMSProp & Adam",
    shortTitle: "Optimization & Adam",
    lecture: "Lecture 6",
    examinable: true,
    estimatedHours: "3-4 hrs",
    examWeight: "High (Part I MCQs, Part II loop, Part III derivations)",
    summary: "Understand why full-batch GD fails at scale, prove minibatch SGD unbiasedness, derive the Traditional vs EMA Momentum equivalence, see why Adam needs bias correction, and watch out for gradient clipping bias.",
    learningGoals: [
      "Prove that minibatch gradient $\\mathbf{g}_{\\text{mb}}$ is an unbiased estimator of $\\mathbf{g}_{\\text{fb}}$ and show $\\text{Var}[\\Delta\\mathbf{w}] \\to 0$ as $\\eta \\to 0$ with $T(\\eta)=1/\\eta$.",
      "Convert between Traditional Momentum ($\\mu, \\eta_{\\text{trad}}$) and EMA Momentum ($\\beta_1, \\eta_{\\text{avg}}$) using $\\mu=\\beta_1$ and $\\eta_{\\text{avg}}=\\eta_{\\text{trad}}/(1-\\beta_1)$.",
      "Explain Nesterov lookahead momentum, RMSProp per-coordinate scaling, and Adam's bias correction $c_{t+1}=1/(1-\\beta^{t+1})$.",
      "Explain why gradient clipping introduces bias ($\\mathbb{E}[\\text{clip}(g_{\\text{mb}})] \\neq g_{\\text{fb}}$) and implement PyTorch optimizers cleanly."
    ],
    resources: [
      { label: "Lecture 6 Slides", path: "../course_materials/06_Optimization/Lecture6-optimization.pdf", type: "pdf" },
      { label: "Lecture 6 Derivation Notes", path: "../course_materials/06_Optimization/notes6-optimization-in-ai.pdf", type: "pdf" },
      { label: "Exercise Sheet 6", path: "../course_materials/06_Optimization/exercises6-optimisation-in-ai.pdf", type: "pdf" },
      { label: "Exercise 6 Solution Hints", path: "../course_materials/06_Optimization/exercises6-optimisation-in-ai_solution_hints.pdf", type: "pdf" },
      { label: "PyTorch Optimizers Lab", path: "../course_materials/06_Optimization/7_1_torchoptim.ipynb", type: "ipynb" },
      { label: "MNIST Optimizer Tuning Lab (SGD vs Adam)", path: "../course_materials/05_Neural_Networks/6_2_nns_for_mnist.ipynb", type: "ipynb" },
      { label: "Day 6 Study Notes", path: "../study_notes/06_Optimization.md", type: "md" }
    ],
    visualizer: "optimizers",
    videos: [
      {
        title: "Gradient Descent, Step-by-Step",
        channel: "StatQuest with Josh Starmer",
        youtubeId: "sDv4f4s2SB8",
        duration: "23:53",
        whatToFocusOn: "How gradient descent steps downhill and how Stochastic Gradient Descent (towards the end) trades noisy steps for massive speedups."
      },
      {
        title: "Adam Optimization Algorithm (C2W2L08)",
        channel: "DeepLearningAI",
        youtubeId: "JXQT_vxqwIs",
        duration: "7:52",
        whatToFocusOn: "How Adam combines Momentum (first moment) and RMSProp (second moment) with bias correction."
      },
      {
        title: "The spelled-out intro to neural networks and backpropagation: building micrograd",
        channel: "Andrej Karpathy",
        youtubeId: "VMj-3S1tku0",
        duration: "2:25:47",
        whatToFocusOn: "The final 30 minutes showing the zero_grad -> backward -> step training loop in action."
      }
    ],
    sections: [
      {
        id: "d6-s1",
        title: "1. Minibatch SGD & Unbiasedness Proof",
        intuition: "Instead of reading all 60,000 images before taking one step, sample a small random subset (minibatch of size $M$, e.g. 128). On average, the minibatch gradient points in the exact same direction as the full-batch gradient.",
        content:
          "Full-batch loss averages over all $N$ examples: $\\mathcal{L}_{\\text{fb}}(\\mathbf{w}) = \\frac{1}{N}\\sum_{i=1}^N \\mathcal{L}_i(\\mathbf{w})$. A minibatch loss averages over $M$ sampled examples:\n" +
          "$$\\mathcal{L}_{\\text{mb}}(\\mathbf{w}) = \\frac{1}{M}\\sum_{i \\in \\text{mb}} \\mathcal{L}_i(\\mathbf{w}), \\qquad \\mathbf{g}_{\\text{mb}} = \\nabla_{\\mathbf{w}}\\mathcal{L}_{\\text{mb}}(\\mathbf{w}) = \\frac{1}{M}\\sum_{i \\in \\text{mb}} \\mathbf{g}_i$$\n" +
          "**SGD update:** $\\mathbf{w}_{t+1} = \\mathbf{w}_t - \\eta \\mathbf{g}_{\\text{mb};t}$.\n\n" +
          "**Unbiasedness Proof:** For a single randomly chosen datapoint, $\\mathbb{E}[\\mathbf{g}_{\\text{sd}}] = \\frac{1}{N}\\sum_{i=1}^N \\mathbf{g}_i = \\mathbf{g}_{\\text{fb}}$. By linearity of expectation, since $\\mathbf{g}_{\\text{mb}}$ averages $M$ realizations, $\\mathbb{E}[\\mathbf{g}_{\\text{mb}}] = \\mathbf{g}_{\\text{fb}}$.\n\n" +
          "**Convergence as $\\eta \\to 0$:** With $T(\\eta) = 1/\\eta$ steps in a small region where $\\mathbf{g}_{\\text{fb}}$ is nearly constant:\n" +
          "$$\\Delta\\mathbf{w} = -\\eta\\sum_{t=1}^{T(\\eta)} \\mathbf{g}_{\\text{mb};t} = -\\frac{1}{T(\\eta)}\\sum_{t=1}^{T(\\eta)} \\mathbf{g}_{\\text{mb};t} \\implies \\mathbb{E}[\\Delta\\mathbf{w}] = -\\mathbf{g}_{\\text{fb}}, \\quad \\text{Var}[\\Delta\\mathbf{w}] = \\eta\\,\\text{Var}[\\mathbf{g}_{\\text{mb}}(t)] \\xrightarrow{\\eta\\to 0} 0$$\n\n" +
          "**Practical Vocabulary:** One full pass through all $N/M$ minibatches is an **epoch**. Always set `shuffle=True` in `DataLoader` so minibatches are randomized every epoch.",
        workedExample:
          "Suppose $N=4$ datapoints have scalar gradients $g_1=1, g_2=3, g_3=5, g_4=7$.\n" +
          "1. **Full-batch gradient:** $g_{\\text{fb}} = \\frac{1+3+5+7}{4} = 4.0$.\n" +
          "2. **All $\\binom{4}{2}=6$ minibatches of size $M=2$:**\n" +
          "   - $\\{1,2\\}: (1+3)/2 = 2$, $\\{1,3\\}: 3$, $\\{1,4\\}: 4$, $\\{2,3\\}: 4$, $\\{2,4\\}: 5$, $\\{3,4\\}: 6$.\n" +
          "3. **Expected minibatch gradient:** $\\mathbb{E}[g_{\\text{mb}}] = \\frac{2+3+4+4+5+6}{6} = \\frac{24}{6} = 4.0 = g_{\\text{fb}}$ (exact match!).",
        diagram:
          '<svg viewBox="0 0 420 170" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Full-batch vs Minibatch SGD path">' +
          '<ellipse cx="310" cy="85" rx="90" ry="62" fill="none" stroke="currentColor" stroke-opacity="0.25" stroke-width="1.5"/>' +
          '<ellipse cx="310" cy="85" rx="56" ry="38" fill="none" stroke="currentColor" stroke-opacity="0.3" stroke-width="1.5"/>' +
          '<ellipse cx="310" cy="85" rx="24" ry="16" fill="none" stroke="currentColor" stroke-opacity="0.4" stroke-width="1.5"/>' +
          '<circle cx="310" cy="85" r="4" fill="#22c55e"/>' +
          '<text x="318" y="89" font-size="11" fill="#22c55e" font-weight="600">w*</text>' +
          '<path d="M 45 120 Q 170 105 304 86" fill="none" stroke="#38bdf8" stroke-width="2.5"/>' +
          '<polyline points="45,120 95,92 140,115 190,78 235,98 280,74 308,89 298,80" fill="none" stroke="#f59e0b" stroke-width="2" stroke-dasharray="4 2"/>' +
          '<circle cx="45" cy="120" r="4" fill="currentColor"/>' +
          '<text x="34" y="138" font-size="11" fill="currentColor">w_0</text>' +
          '<text x="20" y="22" font-size="11" fill="#38bdf8" font-weight="600">— Full-Batch GD (smooth, expensive)</text>' +
          '<text x="20" y="38" font-size="11" fill="#f59e0b" font-weight="600">-- Minibatch SGD (noisy, fast, unbiased)</text>' +
          '</svg>',
        diagramCaption: "Full-batch GD marches smoothly toward w*, whereas Minibatch SGD takes noisy steps that average to the same direction and bounce near w* unless eta shrinks.",
        examTip: "Exam MCQs love asking what a minibatch is and why shuffle=True matters. Remember: fixed-subset minibatches every epoch hurt optimization and generalization.",
        inlineQuizzes: [
          {
            id: "d6-q1",
            type: "single",
            topic: "Minibatch SGD",
            prompt: "If we set the number of steps $T(\\eta) = 1/\\eta$ in a small region where $\\mathbf{g}_{\\text{fb}}$ is roughly constant, what happens to $\\text{Var}[\\Delta\\mathbf{w}]$ as $\\eta \\to 0$?",
            options: [
              { id: "A", text: "It grows like $1/\\eta$" },
              { id: "B", text: "It stays constant at $\\text{Var}[\\mathbf{g}_{\\text{mb}}]$" },
              { id: "C", text: "It shrinks to $0$ proportionally to $\\eta$" },
              { id: "D", text: "It becomes negative" }
            ],
            correct: ["C"],
            hint: "Check Equation (4) in Lecture 6 notes: $\\text{Var}[\\Delta\\mathbf{w}] = \\frac{1}{T(\\eta)}\\text{Var}[\\mathbf{g}_{\\text{mb}}]$.",
            explanation: "Because $T(\\eta) = 1/\\eta$, we have $\\text{Var}[\\Delta\\mathbf{w}] = \\eta\\,\\text{Var}[\\mathbf{g}_{\\text{mb}}] \\to 0$ as $\\eta \\to 0$."
          },
          {
            id: "d6-q1b",
            type: "input",
            topic: "Epochs & Minibatches",
            prompt: "A dataset has $N = 60{,}000$ training images and we use minibatch size $M = 120$. How many minibatch updates occur in 1 epoch?",
            acceptedAnswers: ["500"],
            placeholder: "Enter an integer",
            hint: "Divide dataset size $N$ by minibatch size $M$.",
            explanation: "One epoch is one full pass: $60{,}000 / 120 = 500$ minibatch updates."
          }
        ]
      },
      {
        id: "d6-s2",
        title: "2. Narrow Valleys & Momentum: Traditional vs EMA Equivalence",
        intuition: "In a narrow valley, steep walls cause SGD to zig-zag violently while the valley floor barely moves. Momentum averages recent gradients so opposing zig-zags cancel out while consistent downhill progress builds speed.",
        content:
          "**Traditional Momentum (Physics / PyTorch `SGD(momentum=mu)`):**\n" +
          "$$\\mathbf{v}_{t+1} = \\mu \\mathbf{v}_t - \\eta_{\\text{trad}} \\mathbf{g}_{\\text{mb};t}, \\qquad \\mathbf{w}_{t+1} = \\mathbf{w}_t + \\mathbf{v}_{t+1}$$\n" +
          "**Exponential Moving Average (EMA) Momentum:**\n" +
          "$$\\langle\\mathbf{g}\\rangle_{t+1} = \\beta_1 \\langle\\mathbf{g}\\rangle_t + (1-\\beta_1)\\mathbf{g}_{\\text{mb};t}, \\qquad \\mathbf{w}_{t+1} = \\mathbf{w}_t - \\eta_{\\text{avg}} \\langle\\mathbf{g}\\rangle_{t+1}$$\n" +
          "**Exact Equivalence (Exercise 6.2):** Substitute $\\mathbf{v}_t = -\\eta_{\\text{avg}}\\langle\\mathbf{g}\\rangle_t$ into the traditional update and match coefficients of $\\langle\\mathbf{g}\\rangle_t$ and $\\mathbf{g}_{\\text{mb};t}$:\n" +
          "$$\\mu = \\beta_1, \\qquad \\eta_{\\text{avg}} = \\frac{1}{1 - \\beta_1}\\eta_{\\text{trad}} \\quad \\Longleftrightarrow \\quad \\eta_{\\text{trad}} = (1 - \\beta_1)\\eta_{\\text{avg}}$$\n" +
          "With $\\beta_1 = 0.9$, $\\eta_{\\text{avg}} = 10\\,\\eta_{\\text{trad}}$! Increasing $\\mu$ while keeping $\\eta_{\\text{trad}}$ fixed silently scales up the effective learning rate $\\eta_{\\text{avg}}$.",
        workedExample:
          "Let $w_0 = 5.0$, $v_0 = \\langle g\\rangle_0 = 0$, $\\mu = \\beta_1 = 0.9$, $\\eta_{\\text{trad}} = 0.02$, and $\\eta_{\\text{avg}} = \\frac{0.02}{1-0.9} = 0.20$. Suppose $g_0 = 2.0$ and $g_1 = -1.5$.\n" +
          "- **Step 1 (Traditional):** $v_1 = 0.9(0) - 0.02(2.0) = -0.04 \\implies w_1 = 5.0 - 0.04 = 4.960$.\n" +
          "- **Step 1 (EMA):** $\\langle g\\rangle_1 = 0.9(0) + 0.1(2.0) = 0.20 \\implies w_1 = 5.0 - 0.20(0.20) = 4.960$.\n" +
          "- **Step 2 (Traditional):** $v_2 = 0.9(-0.04) - 0.02(-1.5) = -0.006 \\implies w_2 = 4.960 - 0.006 = 4.954$.\n" +
          "- **Step 2 (EMA):** $\\langle g\\rangle_2 = 0.9(0.20) + 0.1(-1.5) = 0.03 \\implies w_2 = 4.960 - 0.20(0.03) = 4.954$.\n" +
          "Both formulations produce the **exact** same trajectory!",
        diagram:
          '<svg viewBox="0 0 420 155" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Plain SGD zig-zag vs Momentum in a narrow valley">' +
          '<ellipse cx="215" cy="78" rx="175" ry="58" fill="none" stroke="currentColor" stroke-opacity="0.22" stroke-width="1.5"/>' +
          '<ellipse cx="215" cy="78" rx="125" ry="36" fill="none" stroke="currentColor" stroke-opacity="0.28" stroke-width="1.5"/>' +
          '<ellipse cx="215" cy="78" rx="68" ry="18" fill="none" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.5"/>' +
          '<circle cx="330" cy="78" r="4.5" fill="#22c55e"/>' +
          '<text x="338" y="82" font-size="11" fill="#22c55e" font-weight="600">min</text>' +
          '<polyline points="60,48 95,112 135,44 175,108 215,52" fill="none" stroke="#f59e0b" stroke-width="2"/>' +
          '<path d="M 60 48 Q 165 86 325 78" fill="none" stroke="#a855f7" stroke-width="2.5"/>' +
          '<text x="18" y="18" font-size="11" fill="#f59e0b" font-weight="600">Plain SGD: steep-wall zig-zag</text>' +
          '<text x="18" y="34" font-size="11" fill="#a855f7" font-weight="600">Momentum: cancels +/- walls, glides along valley</text>' +
          '</svg>',
        diagramCaption: "In an elongated valley, alternating vertical gradients cancel in the EMA while consistent horizontal components accumulate.",
        examTip: "Know how to derive $\\mu = \\beta_1$ and $\\eta_{\\text{avg}} = \\eta_{\\text{trad}}/(1-\\beta_1)$ by substituting $\\mathbf{v}_t = -\\eta_{\\text{avg}}\\langle\\mathbf{g}\\rangle_t$.",
        inlineQuizzes: [
          {
            id: "d6-q2",
            type: "input",
            topic: "Momentum Equivalence",
            prompt: "In PyTorch traditional momentum with $\\mu = 0.9$ and $\\eta_{\\text{trad}} = 0.02$, what is the equivalent EMA learning rate $\\eta_{\\text{avg}}$?",
            acceptedAnswers: ["0.2", "0.20", ".2"],
            placeholder: "Enter a decimal",
            hint: "Use $\\eta_{\\text{avg}} = \\frac{1}{1 - \\beta_1}\\eta_{\\text{trad}}$ with $\\beta_1 = \\mu = 0.9$.",
            explanation: "$\\eta_{\\text{avg}} = \\frac{0.02}{1 - 0.9} = \\frac{0.02}{0.1} = 0.2$."
          },
          {
            id: "d6-q2b",
            type: "single",
            topic: "Momentum Hyperparameters",
            prompt: "In PyTorch `torch.optim.SGD(params, lr=0.01, momentum=mu)`, if you increase `mu` from `0.9` to `0.95` while keeping `lr=0.01` fixed, what happens to the equivalent EMA learning rate $\\eta_{\\text{avg}}$?",
            options: [
              { id: "A", text: "It halves from $0.10$ to $0.05$" },
              { id: "B", text: "It doubles from $0.10$ to $0.20$" },
              { id: "C", text: "It stays unchanged at $0.01$" },
              { id: "D", text: "It becomes negative" }
            ],
            correct: ["B"],
            hint: "Compute $\\eta_{\\text{trad}}/(1-\\mu)$ for $\\mu=0.9$ and $\\mu=0.95$.",
            explanation: "At $\\mu=0.9$, $\\eta_{\\text{avg}} = 0.01/0.1 = 0.10$. At $\\mu=0.95$, $\\eta_{\\text{avg}} = 0.01/0.05 = 0.20$ (doubles!)."
          }
        ]
      },
      {
        id: "d6-s3",
        title: "3. Nesterov Momentum: Lookahead Braking",
        intuition: "Standard momentum can carry too much speed from past steep slopes and overshoot a flat minimum. Nesterov looks ahead to where momentum is about to carry the weights and computes the gradient there.",
        content:
          "Near an optimum, the current gradient is small, so $\\langle\\mathbf{g}\\rangle_t$ is dominated by older, larger gradients and can **overshoot** the minimum.\n\n" +
          "**Nesterov Momentum (Exercise 6.5):** Evaluate the gradient at the lookahead position $\\mathbf{w}_t - \\eta \\beta_1 \\langle\\mathbf{g}\\rangle_t$:\n" +
          "$$\\langle\\mathbf{g}\\rangle_{t+1} = \\beta_1 \\langle\\mathbf{g}\\rangle_t + (1 - \\beta_1)\\left(\\frac{1}{M}\\sum_{i \\in \\text{mb}} \\nabla_{\\mathbf{w}}\\mathcal{L}_i(\\mathbf{w}_t - \\eta \\beta_1 \\langle\\mathbf{g}\\rangle_t)\\right), \\qquad \\mathbf{w}_{t+1} = \\mathbf{w}_t - \\eta\\langle\\mathbf{g}\\rangle_{t+1}$$\n" +
          "If the lookahead position overshoots past the valley floor, the gradient there points **back** toward the minimum and automatically brakes the update.",
        workedExample:
          "Consider $L(w) = \\frac{1}{2}w^2$ (minimum at $w^*=0$, gradient $g(w)=w$). Suppose we are near the minimum at $w_t = 0.2$, but past steep slopes left a large EMA $\\langle g\\rangle_t = 2.0$, with $\\beta_1 = 0.9, \\eta = 0.2$.\n" +
          "- **Standard Momentum:** evaluates gradient at $w_t = 0.2$, so $\\langle g\\rangle_{t+1} = 0.9(2.0) + 0.1(0.2) = 1.82$, giving $w_{t+1} = 0.2 - 0.2(1.82) = -0.164$ (overshoots!).\n" +
          "- **Nesterov Momentum:** looks ahead to $w_{\\text{look}} = 0.2 - 0.2(0.9)(2.0) = -0.16$. The gradient there is $-0.16$ (negative!), giving $\\langle g\\rangle_{t+1} = 0.9(2.0) + 0.1(-0.16) = 1.784$, which brakes the overshoot.",
        examTip: "Be ready to explain *why* standard momentum overshoots near a minimum (old gradients dominate the EMA) and how Nesterov fixes it.",
        inlineQuizzes: [
          {
            id: "d6-q3",
            type: "single",
            topic: "Nesterov Momentum",
            prompt: "Why does Nesterov momentum help prevent overshooting the optimum compared to standard momentum?",
            options: [
              { id: "A", text: "It sets $\\beta_1 = 0$ near the optimum" },
              { id: "B", text: "It computes the gradient at the lookahead position $\\mathbf{w}_t - \\eta\\beta_1\\langle\\mathbf{g}\\rangle_t$" },
              { id: "C", text: "It divides by the squared gradient" },
              { id: "D", text: "It clips all gradients to $[-1, 1]$" }
            ],
            correct: ["B"],
            hint: "Check where $\\nabla_{\\mathbf{w}}\\mathcal{L}_i$ is evaluated in Exercise 6.5.",
            explanation: "Nesterov evaluates the gradient at the upcoming lookahead position, so if that step would overshoot, the opposing gradient brakes the update."
          }
        ]
      },
      {
        id: "d6-s4",
        title: "4. RMSProp, Adam & Bias Correction",
        intuition: "RMSProp gives each parameter coordinate its own adaptive step size by dividing by the root-mean-square of recent gradients. Adam = RMSProp + Momentum + Bias Correction (fixing the cold-start 0 initialization).",
        content:
          "**RMSProp (per-coordinate $i$):**\n" +
          "$$\\langle g^2\\rangle_{t+1,i} = \\beta_2 \\langle g^2\\rangle_{t,i} + (1-\\beta_2)g_{\\text{mb};t,i}^2, \\qquad w_{t+1,i} = w_{t,i} - \\frac{\\eta}{\\sqrt{\\langle g^2\\rangle_{t+1,i} + \\epsilon}} g_{\\text{mb};t,i}$$\n" +
          "In a constant-gradient region ($\\epsilon \\approx 0$), $w_{t+1,i} \\approx w_{t,i} - \\eta\\,\\text{sign}(g_{\\text{fb},i})$, so every coordinate moves by roughly $\\pm\\eta$ regardless of gradient scale!\n\n" +
          "**Adam & Bias Correction (Exercise 6.1):** Because $\\langle g\\rangle_0 = 0$ and $\\langle g^2\\rangle_0 = 0$ with $\\beta_2 = 0.999$, at step 1 $\\langle g^2\\rangle_{1,i} = 0.001\\,g_{\\text{mb};0,i}^2$ is **1000x too small**! Unrolling the geometric series for $\\mathbb{E}[X_\\tau]=\\mu$ gives $\\mathbb{E}[\\langle X\\rangle_{t+1}] = (1-\\beta)\\mu\\sum_{\\tau=0}^t \\beta^\\tau = (1 - \\beta^{t+1})\\mu$, so we divide by $(1 - \\beta^{t+1})$:\n" +
          "$$\\hat{m}_{t+1,i} = \\frac{\\langle g\\rangle_{t+1,i}}{1 - \\beta_1^{t+1}}, \\qquad \\hat{v}_{t+1,i} = \\frac{\\langle g^2\\rangle_{t+1,i}}{1 - \\beta_2^{t+1}}, \\qquad w_{t+1,i} = w_{t,i} - \\frac{\\eta}{\\sqrt{\\hat{v}_{t+1,i} + \\epsilon}}\\hat{m}_{t+1,i}$$",
        workedExample:
          "Let $\\beta_1 = 0.9, \\beta_2 = 0.999, \\eta = 0.01, \\epsilon = 0$, initialized at $\\langle g\\rangle_0 = 0, \\langle g^2\\rangle_0 = 0$, with first gradient $g_0 = 10$.\n" +
          "1. **Raw EMAs:** $\\langle g\\rangle_1 = 0.1(10) = 1.0$; $\\langle g^2\\rangle_1 = 0.001(100) = 0.1$.\n" +
          "2. **Without bias correction:** step $= \\eta\\frac{1.0}{\\sqrt{0.1}} = 0.01 \\times 3.162 = 0.0316$ (over $3\\times$ too large!).\n" +
          "3. **With bias correction:** $\\hat{m}_1 = \\frac{1.0}{1-0.9} = 10$, $\\hat{v}_1 = \\frac{0.1}{1-0.999} = 100$. Step $= 0.01\\frac{10}{\\sqrt{100}} = 0.01 = \\eta$ (exact!).",
        diagram:
          '<svg viewBox="0 0 420 150" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Adam optimizer dataflow">' +
          '<rect x="12" y="52" width="58" height="36" rx="6" fill="none" stroke="currentColor" stroke-width="1.5"/>' +
          '<text x="41" y="74" text-anchor="middle" font-size="11" fill="currentColor" font-weight="600">g_mb</text>' +
          '<path d="M 70 62 L 110 34" fill="none" stroke="#38bdf8" stroke-width="1.8"/>' +
          '<path d="M 70 78 L 110 110" fill="none" stroke="#a855f7" stroke-width="1.8"/>' +
          '<rect x="110" y="14" width="95" height="38" rx="6" fill="none" stroke="#38bdf8" stroke-width="1.8"/>' +
          '<text x="157" y="37" text-anchor="middle" font-size="11" fill="#38bdf8" font-weight="600">EMA &lt;g&gt; (B1)</text>' +
          '<rect x="110" y="92" width="95" height="38" rx="6" fill="none" stroke="#a855f7" stroke-width="1.8"/>' +
          '<text x="157" y="115" text-anchor="middle" font-size="11" fill="#a855f7" font-weight="600">EMA &lt;g^2&gt; (B2)</text>' +
          '<path d="M 205 33 L 235 33" fill="none" stroke="#38bdf8" stroke-width="1.8"/>' +
          '<path d="M 205 111 L 235 111" fill="none" stroke="#a855f7" stroke-width="1.8"/>' +
          '<rect x="235" y="14" width="78" height="38" rx="6" fill="none" stroke="#22c55e" stroke-width="1.8"/>' +
          '<text x="274" y="37" text-anchor="middle" font-size="10.5" fill="#22c55e" font-weight="600">/ (1 - B1^t)</text>' +
          '<rect x="235" y="92" width="78" height="38" rx="6" fill="none" stroke="#22c55e" stroke-width="1.8"/>' +
          '<text x="274" y="115" text-anchor="middle" font-size="10.5" fill="#22c55e" font-weight="600">/ (1 - B2^t)</text>' +
          '<path d="M 313 33 L 342 62" fill="none" stroke="#22c55e" stroke-width="1.8"/>' +
          '<path d="M 313 111 L 342 78" fill="none" stroke="#22c55e" stroke-width="1.8"/>' +
          '<rect x="342" y="48" width="68" height="44" rx="6" fill="none" stroke="#f59e0b" stroke-width="2"/>' +
          '<text x="376" y="67" text-anchor="middle" font-size="10.5" fill="#f59e0b" font-weight="600">w - eta*</text>' +
          '<text x="376" y="81" text-anchor="middle" font-size="10.5" fill="#f59e0b" font-weight="600">m^/sqrt(v^)</text>' +
          '</svg>',
        diagramCaption: "Adam tracks first and second moments, debiases both for cold-start 0 initialization, and updates each weight adaptively.",
        examTip: "Exercise 6.1's geometric series proof for $c_{t+1} = 1/(1 - \\beta^{t+1})$ is a prime Part III derivation.",
        inlineQuizzes: [
          {
            id: "d6-q4",
            type: "multi",
            topic: "Adam & RMSProp",
            prompt: "Which of the following statements about RMSProp and Adam are TRUE? (Select 1 to 3)",
            options: [
              { id: "A", text: "Adam combines Momentum (EMA of gradients) and RMSProp (EMA of squared gradients) with bias correction." },
              { id: "B", text: "Without bias correction, $\\langle g^2\\rangle_1$ with $\\beta_2=0.999$ and zero init is 1000 times too small." },
              { id: "C", text: "In RMSProp with constant gradient and $\\epsilon=0$, the update magnitude is approximately $\\eta$ regardless of gradient scale." },
              { id: "D", text: "Bias correction is only needed as $t \\to \\infty$, not in early steps." }
            ],
            correct: ["A", "B", "C"],
            hint: "Remember $\\lim_{t\\to\\infty} (1 - \\beta^{t+1}) = 1$, so bias correction matters most at small $t$.",
            explanation: "A, B, and C are all core facts from Lecture 6. D is backwards: bias correction matters in early steps and vanishes as $t \\to \\infty$."
          },
          {
            id: "d6-q4b",
            type: "input",
            topic: "Bias Correction Factor",
            prompt: "For $\\beta_1 = 0.8$, what is the bias correction multiplier $c_2 = \\frac{1}{1 - \\beta_1^2}$ at the second update? (Enter as decimal or fraction)",
            acceptedAnswers: ["25/9", "2.78", "2.778", "1/(1-0.64)", "1/0.36"],
            placeholder: "Enter a fraction or decimal",
            hint: "Compute $1 - 0.8^2 = 1 - 0.64 = 0.36$, then invert.",
            explanation: "$1 - 0.8^2 = 0.36 = 9/25$, so $c_2 = 1/0.36 = 25/9 \\approx 2.778$."
          }
        ]
      },
      {
        id: "d6-s5",
        title: "5. Gradient Clipping & The Bias Warning",
        intuition: "Clipping caps huge gradients to $[-x_{\\max}, x_{\\max}]$ to stop explosions, but because clipping is nonlinear, it breaks $\\mathbb{E}[\\mathbf{g}_{\\text{mb}}] = \\mathbf{g}_{\\text{fb}}$ whenever gradients actually get clipped.",
        content:
          "The clip function caps values outside $[x_{\\min}, x_{\\max}]$ (usually $x_{\\min} = -x_{\\max}$):\n" +
          "$$\\text{clip}(x, x_{\\max}, x_{\\min}) = \\begin{cases} x_{\\max} & x > x_{\\max} \\\\ x_{\\min} & x < x_{\\min} \\\\ x & \\text{otherwise} \\end{cases}$$\n" +
          "**Health Warning:** Because `clip` is **nonlinear**, expectation does not commute with it:\n" +
          "$$\\mathbb{E}[\\text{clip}(g_{\\text{mb},i}, x_{\\min}, x_{\\max})] \\neq g_{\\text{fb},i}$$\n" +
          "So clipping introduces **bias** into the gradient estimator! However, if all minibatch gradients lie strictly inside $[x_{\\min}, x_{\\max}]$ (Exercise 6.6), `clip` acts as the identity function and introduces zero bias.",
        workedExample:
          "Suppose two equally likely minibatches produce gradients $g_1 = -1$ and $g_2 = +5$.\n" +
          "- **True full-batch gradient:** $g_{\\text{fb}} = \\frac{-1 + 5}{2} = +2.0$.\n" +
          "- **Clipped to $[-2, 2]$:** $\\text{clip}(-1) = -1$ and $\\text{clip}(5) = +2$.\n" +
          "- **Expected clipped gradient:** $\\mathbb{E}[\\text{clip}(g_{\\text{mb}})] = \\frac{-1 + 2}{2} = +0.5 \\neq +2.0$ (biased!).",
        examTip: "Always mention *nonlinearity* when explaining why gradient clipping biases the expected minibatch gradient.",
        inlineQuizzes: [
          {
            id: "d6-q5",
            type: "single",
            topic: "Gradient Clipping",
            prompt: "Why does gradient clipping violate the unbiasedness condition $\\mathbb{E}[\\mathbf{g}_{\\text{mb}}] = \\mathbf{g}_{\\text{fb}}$ in general?",
            options: [
              { id: "A", text: "Because clipping multiplies the learning rate by $\\beta_2$" },
              { id: "B", text: "Because clip is a nonlinear function, so $\\mathbb{E}[\\text{clip}(g_{\\text{mb}})] \\neq \\text{clip}(\\mathbb{E}[g_{\\text{mb}}])$" },
              { id: "C", text: "Because clipping sets all biases to zero" },
              { id: "D", text: "Because clipping only works on full-batch gradients" }
            ],
            correct: ["B"],
            hint: "Expectation $\\mathbb{E}[\\cdot]$ is linear; it only commutes with linear functions.",
            explanation: "Expectation does not commute with nonlinear functions like clip, so $\\mathbb{E}[\\text{clip}(g_{\\text{mb},i})] \\neq g_{\\text{fb},i}$ when clipping triggers."
          }
        ]
      },
      {
        id: "d6-s6",
        title: "6. PyTorch Optimizers & The 5-Step Training Loop",
        intuition: "In PyTorch, `loss.backward()` ADDS gradients onto `.grad` rather than overwriting them. That is why `optimizer.zero_grad()` must run before every minibatch step.",
        content:
          "From `7_1_torchoptim.ipynb`, the canonical 5-step minibatch training loop is:\n" +
          "1. `optimizer.zero_grad()` — clears accumulated `.grad` buffers from the previous batch.\n" +
          "2. `output = model(data)` — forward pass.\n" +
          "3. `loss = loss_fn(output, target)` — scalar minibatch average loss.\n" +
          "4. `loss.backward()` — backpropagation populates `p.grad` for all `requires_grad=True` parameters.\n" +
          "5. `optimizer.step()` — updates parameters using `p.grad` (and momentum/Adam state).\n\n" +
          "**Common Exam Bugs:**\n" +
          "- Omitting `optimizer.zero_grad()` causes gradients to accumulate across batches.\n" +
          "- Calling `optimizer.step()` *before* `loss.backward()` updates weights with zeroed/stale gradients, so the model never learns.",
        workedExample:
          "Suppose batch 1 gives $g_1 = 2.0$ and batch 2 gives $g_2 = 3.0$.\n" +
          "- **With `zero_grad()`:** Batch 1 uses `p.grad = 2.0`; Batch 2 clears to `0.0` then uses `p.grad = 3.0`.\n" +
          "- **Without `zero_grad()`:** Batch 1 uses `2.0`; Batch 2 adds `3.0` onto `2.0`, stepping with `p.grad = 5.0`!",
        examTip: "In Part II debugging questions, check the exact line order: `zero_grad()` -> `forward` -> `loss` -> `backward()` -> `step()`.",
        inlineQuizzes: [
          {
            id: "d6-q6",
            type: "multi",
            topic: "PyTorch Training Loop",
            prompt: "Which of the following are TRUE about the PyTorch `torch.optim` training loop? (Select 1 to 3)",
            options: [
              { id: "A", text: "`loss.backward()` accumulates gradients into `p.grad` rather than overwriting them." },
              { id: "B", text: "`optimizer.zero_grad()` must be called before `loss.backward()` on each minibatch." },
              { id: "C", text: "`optimizer.step()` must be called before `loss.backward()` so the optimizer is ready." },
              { id: "D", text: "`DataLoader(..., shuffle=True)` randomizes minibatch composition each epoch." }
            ],
            correct: ["A", "B", "D"],
            hint: "What happens if `step()` runs before `backward()`?",
            explanation: "A, B, and D are true. C is a classic Part II bug: `backward()` must populate `.grad` before `step()` uses it."
          }
        ]
      }
    ],
    codeExamples: [
      {
        title: "PyTorch Optimizer Loop & Loss Plot (Lab 7_1)",
        badge: "Lab 7_1",
        description: "Standard minibatch training loop from 7_1_torchoptim.ipynb showing zero_grad(), backward(), step(), and a live matplotlib loss curve.",
        code:
          "import torch\n" +
          "import torch.nn as nn\n" +
          "import matplotlib.pyplot as plt\n\n" +
          "torch.manual_seed(0)\n" +
          "model = nn.Sequential(nn.Linear(4, 8), nn.ReLU(), nn.Linear(8, 1))\n" +
          "loss_fn = nn.MSELoss()\n" +
          "opt = torch.optim.Adam(model.parameters(), lr=1e-2)\n\n" +
          "train_loader = [(torch.randn(16, 4), torch.randn(16, 1)) for _ in range(6)]\n" +
          "losses = []\n" +
          "for step, (data, target) in enumerate(train_loader, 1):\n" +
          "    opt.zero_grad()\n" +
          "    output = model(data)\n" +
          "    loss = loss_fn(output, target)\n" +
          "    loss.backward()\n" +
          "    opt.step()\n" +
          "    losses.append(loss.item())\n" +
          "    print(f'Step {step}: loss = {loss.item():.4f}')\n\n" +
          "plt.figure(figsize=(5, 3))\n" +
          "plt.plot(range(1, len(losses) + 1), losses, marker='o', color='#38bdf8')\n" +
          "plt.title('Adam Minibatch Loss')\n" +
          "plt.xlabel('Step'); plt.ylabel('MSE Loss')\n" +
          "plt.grid(alpha=0.3)",
        walkthrough: [
          "opt.zero_grad() prevents gradients from accumulating across minibatches.",
          "loss_fn averages over the minibatch (1/M sum L_i), matching Lecture 6 Eq. (1).",
          "loss.backward() must run BEFORE opt.step() so .grad holds the current batch's gradients."
        ]
      },
      {
        title: "Traditional vs EMA Momentum Equivalence Check",
        badge: "Exercise 6.2",
        description: "Numerically verify that mu = beta_1 and eta_avg = eta_trad / (1 - beta_1) produce identical weights at every step.",
        code:
          "import numpy as np\n\n" +
          "grads = [2.0, -1.5, 3.0, 0.5, -0.5]\n" +
          "beta1 = 0.9\n" +
          "eta_trad = 0.02\n" +
          "eta_avg = eta_trad / (1.0 - beta1)\n\n" +
          "w_trad, v = 5.0, 0.0\n" +
          "w_ema, g_ema = 5.0, 0.0\n\n" +
          "for t, g in enumerate(grads, 1):\n" +
          "    v = beta1 * v - eta_trad * g\n" +
          "    w_trad = w_trad + v\n" +
          "    g_ema = beta1 * g_ema + (1.0 - beta1) * g\n" +
          "    w_ema = w_ema - eta_avg * g_ema\n" +
          "    print(f't={t}: w_trad={w_trad:.6f}, w_ema={w_ema:.6f}, diff={abs(w_trad - w_ema):.2e}')",
        walkthrough: [
          "Traditional momentum uses v_t = mu * v_{t-1} - eta_trad * g_t.",
          "EMA momentum uses g_ema = beta1 * g_ema + (1 - beta1) * g_t with eta_avg = eta_trad / (1 - beta1).",
          "The difference between w_trad and w_ema is 0.00e+00 (exact mathematical equivalence)."
        ]
      },
      {
        title: "Adam Bias Correction: Uncorrected vs Debiased",
        badge: "Exercise 6.1",
        description: "Plot why skipping bias correction in Adam causes an oversized step at t=1 when beta2=0.999.",
        code:
          "import numpy as np\n" +
          "import matplotlib.pyplot as plt\n\n" +
          "beta1, beta2, eta, eps = 0.9, 0.999, 0.01, 1e-8\n" +
          "m, v = 0.0, 0.0\n" +
          "steps = range(1, 21)\n" +
          "raw_steps, corr_steps = [], []\n\n" +
          "for t in steps:\n" +
          "    g = 10.0\n" +
          "    m = beta1 * m + (1 - beta1) * g\n" +
          "    v = beta2 * v + (1 - beta2) * (g ** 2)\n" +
          "    dw_raw = eta * m / (np.sqrt(v) + eps)\n" +
          "    m_hat = m / (1 - beta1 ** t)\n" +
          "    v_hat = v / (1 - beta2 ** t)\n" +
          "    dw_corr = eta * m_hat / (np.sqrt(v_hat) + eps)\n" +
          "    raw_steps.append(dw_raw)\n" +
          "    corr_steps.append(dw_corr)\n\n" +
          "print(f'Step 1 step size: uncorrected={raw_steps[0]:.4f}, corrected={corr_steps[0]:.4f} (target eta={eta})')\n" +
          "plt.figure(figsize=(5, 3))\n" +
          "plt.plot(list(steps), raw_steps, 'o--', label='Uncorrected (huge early step)', color='#f59e0b')\n" +
          "plt.plot(list(steps), corr_steps, 's-', label='Bias-Corrected (steady eta=0.01)', color='#22c55e')\n" +
          "plt.legend(); plt.xlabel('Step t'); plt.ylabel('Step magnitude')\n" +
          "plt.title('Adam Bias Correction')\n" +
          "plt.grid(alpha=0.3)",
        walkthrough: [
          "At t=1, raw <g^2> = 0.001 * g^2 is 1000x too small, inflating the step to 0.0316 (>3x eta).",
          "Dividing by (1 - beta1^t) and (1 - beta2^t) keeps the step steady at eta = 0.01."
        ]
      }
    ],
    practice: {
      mcqs: [
        {
          id: "d6-mcq1",
          topic: "Minibatch SGD",
          isNegativeStem: false,
          prompt: "Which of the following statements about minibatch Stochastic Gradient Descent (SGD) are **correct**?",
          options: [
            { id: "A", text: "The minibatch gradient $\\mathbf{g}_{\\text{mb}}$ is an unbiased estimator of the full-batch gradient $\\mathbf{g}_{\\text{fb}}$.", why: "True: $\\mathbb{E}[\\mathbf{g}_{\\text{mb}}] = \\mathbf{g}_{\\text{fb}}$." },
            { id: "B", text: "With a fixed non-zero learning rate $\\eta$, SGD converges to the exact minimum and stops moving completely.", why: "False: it bounces around the optimum forever due to minibatch noise." },
            { id: "C", text: "Shuffling the dataset each epoch (`shuffle=True`) avoids repeating the exact same fixed minibatches.", why: "True: standard practice in Lecture 6 notes." },
            { id: "D", text: "An epoch equals one single minibatch update.", why: "False: an epoch is one full pass over all $N/M$ minibatches." }
          ],
          correct: ["A", "C"],
          explanation: "SGD is unbiased ($\\mathbb{E}[\\mathbf{g}_{\\text{mb}}]=\\mathbf{g}_{\\text{fb}}$) and benefits from shuffling each epoch, but bounces with fixed $\\eta$."
        },
        {
          id: "d6-mcq2",
          topic: "Optimizers",
          isNegativeStem: true,
          prompt: "Which of the following statements about Momentum, RMSProp, and Adam is **NOT** correct?",
          options: [
            { id: "A", text: "In the EMA formulation, $\\eta_{\\text{avg}} = \\frac{1}{1-\\beta_1}\\eta_{\\text{trad}}$.", why: "True: exact equivalence from Lecture 6." },
            { id: "B", text: "RMSProp adapts the learning rate per coordinate using an EMA of squared gradients.", why: "True: scalar-wise normalization." },
            { id: "C", text: "Gradient clipping preserves unbiasedness because clip is a piecewise linear function.", why: "NOT correct (trap!): clip is nonlinear overall, so $\\mathbb{E}[\\text{clip}(g_{\\text{mb}})] \\neq g_{\\text{fb}}$." },
            { id: "D", text: "Adam applies bias correction factors $1/(1-\\beta_1^{t+1})$ and $1/(1-\\beta_2^{t+1})$ to counter zero initialization.", why: "True: prevents tiny initial $\\langle g^2\\rangle$ estimates." }
          ],
          correct: ["C"],
          explanation: "Option C is false: `clip` is nonlinear, so it biases the expected gradient whenever any minibatch gradient is clipped."
        },
        {
          id: "d6-mcq3",
          topic: "Momentum & Nesterov",
          isNegativeStem: false,
          prompt: "Which of the following are **true** when using Momentum with $\\mu = \\beta_1 = 0.9$?",
          options: [
            { id: "A", text: "Increasing $\\mu$ from $0.9$ to $0.99$ while keeping $\\eta_{\\text{trad}}$ fixed increases the effective $\\eta_{\\text{avg}}$ by a factor of $10$.", why: "True: $1/(1-0.99)=100$ vs $1/(1-0.9)=10$." },
            { id: "B", text: "Oscillating gradients with alternating signs partially cancel in the EMA $\\langle\\mathbf{g}\\rangle$.", why: "True: this is why momentum stabilizes steep directions." },
            { id: "C", text: "Nesterov momentum evaluates the gradient at $\\mathbf{w}_t - \\eta\\beta_1\\langle\\mathbf{g}\\rangle_t$ to reduce overshooting.", why: "True: lookahead gradient." },
            { id: "D", text: "Momentum guarantees zero variance in minibatch updates even at large $\\eta$.", why: "False: variance shrinks only as $\\eta \\to 0$." }
          ],
          correct: ["A", "B", "C"],
          explanation: "A, B, and C are all directly from Lecture 6 and Exercises 6.2-6.5."
        },
        {
          id: "d6-mcq4",
          topic: "RMSProp Behavior",
          isNegativeStem: false,
          prompt: "Suppose a parameter coordinate $i$ has a nearly constant gradient $g_{\\text{fb},i} \\neq 0$ and $\\epsilon \\approx 0$. Which statements about RMSProp are **true**?",
          options: [
            { id: "A", text: "After warmup, $\\sqrt{\\langle g^2\\rangle_{t+1,i}} \\approx |g_{\\text{fb},i}|$.", why: "True: the EMA of a constant equals that constant." },
            { id: "B", text: "The update is approximately $-\\eta\\,\\text{sign}(g_{\\text{fb},i})$, so its magnitude is roughly $\\eta$.", why: "True: dividing $g$ by $|g|$ leaves $\\text{sign}(g)$." },
            { id: "C", text: "RMSProp uses a single global scalar $\\langle g^2\\rangle$ shared across all parameters.", why: "False: RMSProp tracks $\\langle g^2\\rangle_{t,i}$ per coordinate $i$." },
            { id: "D", text: "Tiny $\\epsilon$ (e.g. $10^{-8}$) prevents division by zero.", why: "True: numerical stability guard." }
          ],
          correct: ["A", "B", "D"],
          explanation: "RMSProp normalizes each coordinate independently, giving roughly $\\pm\\eta$ steps in constant-gradient regions."
        },
        {
          id: "d6-mcq5",
          topic: "Gradient Clipping & PyTorch",
          isNegativeStem: true,
          prompt: "Which of the following statements about gradient clipping and `torch.optim` is **NOT** correct?",
          options: [
            { id: "A", text: "If all minibatch gradients lie strictly inside $[x_{\\min}, x_{\\max}]$, clipping introduces zero bias.", why: "True: clip acts as the identity function on $[x_{\\min}, x_{\\max}]$ (Ex 6.6)." },
            { id: "B", text: "Calling `loss.backward()` twice without `zero_grad()` sums the two gradients into `.grad`.", why: "True: PyTorch accumulates gradients." },
            { id: "C", text: "Using `shuffle=False` on a sorted dataset is ideal because it keeps minibatches deterministic.", why: "NOT correct (trap!): sorted non-shuffled minibatches produce biased, oscillating updates." },
            { id: "D", text: "In Adam, as $t \\to \\infty$, the bias correction factor $1/(1-\\beta^{t+1}) \\to 1$.", why: "True: since $0 < \\beta < 1$, $\\beta^{t+1} \\to 0$." }
          ],
          correct: ["C"],
          explanation: "Option C is false: `shuffle=True` is essential so minibatches are randomized each epoch."
        }
      ],
      codeQuestions: [
        {
          id: "d6-code1",
          title: "Custom Optimizer Step & Momentum Equivalence",
          topic: "PyTorch Optimizers",
          marks: 10,
          prompt: "A student writes a custom SGD loop below. State two bugs in the loop, and configure `torch.optim.SGD` to match an EMA momentum optimizer with $\\beta_1 = 0.9$ and $\\eta_{\\text{avg}} = 0.1$.",
          starterCode:
            "for data, target in train_loader:\n" +
            "    loss = loss_fn(model(data), target)\n" +
            "    loss.backward()\n" +
            "    for p in model.parameters():\n" +
            "        p.data -= 0.01 * p.grad",
          hints: [
            "Check whether old gradients are cleared before loss.backward().",
            "Use $\\eta_{\\text{trad}} = (1 - \\beta_1)\\eta_{\\text{avg}}$ and $\\mu = \\beta_1$."
          ],
          solution: "1) `zero_grad()` is missing before `loss.backward()`, so `p.grad` accumulates gradients across batches.\n2) Modifying parameters manually should be inside `with torch.no_grad():` (or use `torch.optim.SGD`).\n3) To match $\\beta_1 = 0.9, \\eta_{\\text{avg}} = 0.1$: set $\\mu = 0.9$ and $\\eta_{\\text{trad}} = (1 - 0.9) \\times 0.1 = 0.01$.",
          solutionCode:
            "import torch\n" +
            "import torch.nn as nn\n" +
            "model = nn.Linear(4, 1)\n" +
            "opt = torch.optim.SGD(model.parameters(), lr=0.01, momentum=0.9)\n" +
            "loss_fn = nn.MSELoss()\n" +
            "x, y = torch.randn(8, 4), torch.randn(8, 1)\n" +
            "opt.zero_grad()\n" +
            "loss = loss_fn(model(x), y)\n" +
            "loss.backward()\n" +
            "opt.step()\n" +
            "print('Step ok, loss:', round(loss.item(), 4))"
        },
        {
          id: "d6-code2",
          title: "Implementing Clipped Minibatch SGD in PyTorch",
          topic: "Gradient Clipping",
          marks: 8,
          prompt: "Write a PyTorch snippet that clips every parameter gradient element-wise to $[-1.0, 1.0]$ after `loss.backward()` and before `opt.step()`. Explain when this introduces bias.",
          starterCode:
            "opt.zero_grad()\n" +
            "loss = loss_fn(model(x), y)\n" +
            "loss.backward()\n" +
            "# TODO: clip gradients to [-1.0, 1.0]\n" +
            "opt.step()",
          hints: [
            "Loop over `model.parameters()` inside `with torch.no_grad():` or use `p.grad.data.clamp_(-1.0, 1.0)`.",
            "Bias occurs whenever any minibatch gradient exceeds $[-1.0, 1.0]$."
          ],
          solution: "Clip each `p.grad` after `loss.backward()` and before `opt.step()`. Clipping introduces bias whenever at least some minibatch gradients fall outside $[-1.0, 1.0]$ because `clip` is nonlinear.",
          solutionCode:
            "import torch\n" +
            "import torch.nn as nn\n" +
            "model = nn.Linear(4, 1)\n" +
            "opt = torch.optim.SGD(model.parameters(), lr=0.01)\n" +
            "x, y = torch.randn(8, 4), torch.randn(8, 1)\n" +
            "opt.zero_grad()\n" +
            "loss = nn.MSELoss()(model(x), y)\n" +
            "loss.backward()\n" +
            "with torch.no_grad():\n" +
            "    for p in model.parameters():\n" +
            "        if p.grad is not None:\n" +
            "            p.grad.clamp_(-1.0, 1.0)\n" +
            "opt.step()\n" +
            "print('Clipped step complete')"
        }
      ],
      analyticQuestions: [
        {
          id: "d6-ana1",
          title: "Warmup: Minibatch Unbiasedness & Variance (Lecture 6)",
          topic: "Minibatch SGD",
          marks: 8,
          prompt: "Let $\\mathbf{g}_{\\text{fb}} = \\frac{1}{N}\\sum_{i=1}^N \\mathbf{g}_i$ and $\\mathbf{g}_{\\text{mb}} = \\frac{1}{M}\\sum_{i\\in\\text{mb}} \\mathbf{g}_i$ where $M$ datapoints are sampled uniformly.\n1. Show that $\\mathbb{E}[\\mathbf{g}_{\\text{mb}}] = \\mathbf{g}_{\\text{fb}}$.\n2. If $\\Delta\\mathbf{w} = -\\eta\\sum_{t=1}^{T(\\eta)} \\mathbf{g}_{\\text{mb};t}$ with $T(\\eta) = 1/\\eta$ independent steps in a region of constant $\\mathbf{g}_{\\text{fb}}$, find $\\text{Var}[\\Delta\\mathbf{w}]$ as a function of $\\eta$.",
          hints: [
            "Use linearity of expectation: $\\mathbb{E}[\\frac{1}{M}\\sum \\mathbf{g}_i] = \\frac{1}{M}\\sum \\mathbb{E}[\\mathbf{g}_i]$.",
            "Use $\\text{Var}(\\sum_{t=1}^T c X_t) = T c^2 \\text{Var}(X)$ for independent steps."
          ],
          solution:
            "1. For each randomly sampled index $i$, $\\mathbb{E}[\\mathbf{g}_i] = \\frac{1}{N}\\sum_{k=1}^N \\mathbf{g}_k = \\mathbf{g}_{\\text{fb}}$. By linearity of expectation, $\\mathbb{E}[\\mathbf{g}_{\\text{mb}}] = \\frac{1}{M}\\sum_{i\\in\\text{mb}} \\mathbb{E}[\\mathbf{g}_i] = \\mathbf{g}_{\\text{fb}}$.\n" +
            "2. Since $T(\\eta) = 1/\\eta$, $\\text{Var}[\\Delta\\mathbf{w}] = \\eta^2 \\cdot T(\\eta)\\,\\text{Var}[\\mathbf{g}_{\\text{mb}}] = \\eta\\,\\text{Var}[\\mathbf{g}_{\\text{mb}}] \\to 0$ as $\\eta \\to 0$."
        },
        {
          id: "d6-ana2",
          title: "Standard: EMA Bias Correction Derivation (Clone of Ex 6.1)",
          topic: "Adam Debiasing",
          marks: 12,
          prompt: "Let $\\langle X \\rangle_{t+1} = \\beta \\langle X \\rangle_t + (1-\\beta)X_{t+1}$ with $\\langle X \\rangle_0 = 0$ and $\\mathbb{E}[X_\\tau] = \\mu$ for all $\\tau \\ge 1$, where $0 < \\beta < 1$.\n1. Derive $\\mathbb{E}[\\langle X \\rangle_{t+1}]$ in closed form.\n2. Find the multiplier $c_{t+1}$ such that $d_{t+1} = c_{t+1}\\langle X \\rangle_{t+1}$ satisfies $\\mathbb{E}[d_{t+1}] = \\mu$.",
          hints: [
            "Let $a_t = \\mathbb{E}[\\langle X \\rangle_t]$, unroll $a_{t+1} = \\beta a_t + (1-\\beta)\\mu$ down to $a_0 = 0$.",
            "Use the geometric series identity $(1-\\beta)\\sum_{\\tau=0}^t \\beta^\\tau = 1 - \\beta^{t+1}$."
          ],
          solution:
            "1. Taking expectations: $a_{t+1} = \\beta a_t + (1-\\beta)\\mu$. Unrolling to $a_0 = 0$:\n" +
            "$$a_{t+1} = \\beta^{t+1}a_0 + (1-\\beta)\\mu\\sum_{\\tau=0}^t \\beta^\\tau = (1-\\beta)\\mu \\cdot \\frac{1-\\beta^{t+1}}{1-\\beta} = (1-\\beta^{t+1})\\mu.$$\n" +
            "2. Choose $c_{t+1} = \\frac{1}{1-\\beta^{t+1}}$. Then $\\mathbb{E}[d_{t+1}] = c_{t+1}a_{t+1} = \\mu$."
        },
        {
          id: "d6-ana3",
          title: "Hard: Momentum Equivalence & Clipping Bias Proof",
          topic: "Momentum & Clipping",
          marks: 14,
          prompt: "1. Starting from $\\mathbf{v}_{t+1} = \\mu\\mathbf{v}_t - \\eta_{\\text{trad}}\\mathbf{g}_{\\text{mb};t}$, $\\mathbf{w}_{t+1} = \\mathbf{w}_t + \\mathbf{v}_{t+1}$, substitute $\\mathbf{v}_t = -\\eta_{\\text{avg}}\\langle\\mathbf{g}\\rangle_t$ to prove $\\mu = \\beta_1$ and $\\eta_{\\text{avg}} = \\frac{\\eta_{\\text{trad}}}{1-\\beta_1}$.\n2. Give a concrete two-point distribution for $g_{\\text{mb}}$ with $g_{\\text{fb}} = 1$ where clipping to $[-2, 2]$ creates non-zero bias, and compute the exact bias.",
          hints: [
            "Divide the substituted velocity equation by $-\\eta_{\\text{avg}}$ and compare coefficients with $\\langle\\mathbf{g}\\rangle_{t+1} = \\beta_1\\langle\\mathbf{g}\\rangle_t + (1-\\beta_1)\\mathbf{g}_{\\text{mb};t}$.",
            "Choose one value $>2$ and one value inside $[-2, 2]$ whose average is $1$."
          ],
          solution:
            "1. Substituting $\\mathbf{v}_t = -\\eta_{\\text{avg}}\\langle\\mathbf{g}\\rangle_t$ gives $-\\eta_{\\text{avg}}\\langle\\mathbf{g}\\rangle_{t+1} = -\\mu\\eta_{\\text{avg}}\\langle\\mathbf{g}\\rangle_t - \\eta_{\\text{trad}}\\mathbf{g}_{\\text{mb};t}$. Dividing by $-\\eta_{\\text{avg}}$:\n" +
            "$$\\langle\\mathbf{g}\\rangle_{t+1} = \\mu\\langle\\mathbf{g}\\rangle_t + \\frac{\\eta_{\\text{trad}}}{\\eta_{\\text{avg}}}\\mathbf{g}_{\\text{mb};t}.$$\n" +
            "Matching coefficients with $\\beta_1\\langle\\mathbf{g}\\rangle_t + (1-\\beta_1)\\mathbf{g}_{\\text{mb};t}$ gives $\\mu = \\beta_1$ and $\\frac{\\eta_{\\text{trad}}}{\\eta_{\\text{avg}}} = 1 - \\beta_1 \\implies \\eta_{\\text{avg}} = \\frac{\\eta_{\\text{trad}}}{1-\\beta_1}$.\n" +
            "2. Take $g_1 = -2, g_2 = 4$ with equal probability $1/2$. Then $g_{\\text{fb}} = (-2+4)/2 = 1$. After clipping to $[-2,2]$: $\\mathbb{E}[\\text{clip}(g_{\\text{mb}})] = (-2+2)/2 = 0$, so the bias is $0 - 1 = -1$."
        }
      ]
    }
  };

  var day7 = {
    day: 7,
    slug: "day-7",
    title: "Overfitting, Generalization, Regularization & Metrics",
    shortTitle: "Generalization & Metrics",
    lecture: "Lecture 7",
    examinable: true,
    estimatedHours: "3-4 hrs",
    examWeight: "Very High (Bias-Variance proof, Double Descent, Focal Loss, Metrics)",
    summary: "Master the Noise/Bias/Variance proof, Double Descent regimes, k-fold cross-validation, Weight Decay vs AdamW, Dropout 1/(1-p) scaling, Precision/Recall/F1 threshold behaviour, and Focal Loss.",
    learningGoals: [
      "Derive $\\mathbb{E}_{\\mathcal{D}}[\\mathbb{E}_y[\\mathcal{L}(\\mathbf{x})]] = \\text{Variance} + \\text{Bias}^2 + \\sigma^2$ step-by-step.",
      "Distinguish the Under-parameterized, Critical (interpolation threshold), and Over-parameterized regimes of Double Descent.",
      "Compare L2 Weight Decay vs AdamW (decoupled weight decay) and explain Dropout's $\\frac{1}{1-p}$ scaling and `train()`/`eval()` modes.",
      "Compute Accuracy, Precision, Recall, $F_1$, and Focal Loss $\\text{FL}(p_t) = -(1-p_t)^\\gamma\\log(p_t)$ (and $\\alpha$-balanced)."
    ],
    resources: [
      { label: "Lecture 7 Slides", path: "../course_materials/07_Overfitting_Generalization/lecture7-overfitting-and-generalization.pdf", type: "pdf" },
      { label: "Lecture 7 Derivation Notes", path: "../course_materials/07_Overfitting_Generalization/notes7-overfitting-and-generalization.pdf", type: "pdf" },
      { label: "Exercise Sheet 7", path: "../course_materials/07_Overfitting_Generalization/exercises7-overfitting-and-generalization.pdf", type: "pdf" },
      { label: "Exercise 7 Solutions", path: "../course_materials/07_Overfitting_Generalization/exercises7-overfitting-and-generalization_solution.pdf", type: "pdf" },
      { label: "Overfitting Lab Notebook", path: "../course_materials/07_Overfitting_Generalization/8_overfitting.ipynb", type: "ipynb" },
      { label: "Day 7 Study Notes", path: "../study_notes/07_Overfitting_Generalization.md", type: "md" }
    ],
    visualizer: "focal-metrics",
    videos: [
      {
        title: "Machine Learning Fundamentals: Bias and Variance",
        channel: "StatQuest with Josh Starmer",
        youtubeId: "EuBBz3bI-aA",
        duration: "6:35",
        whatToFocusOn: "Visual intuition for why simple models have high bias and overly flexible models have high variance."
      },
      {
        title: "Machine Learning Fundamentals: Cross Validation",
        channel: "StatQuest with Josh Starmer",
        youtubeId: "fSytzGwwBVw",
        duration: "6:05",
        whatToFocusOn: "How k-fold cross-validation tunes hyperparameters without touching the test set."
      },
      {
        title: "Machine Learning Fundamentals: The Confusion Matrix",
        channel: "StatQuest with Josh Starmer",
        youtubeId: "Kdsp6soqA7o",
        duration: "4:18",
        whatToFocusOn: "TP, FP, FN, TN definitions and how they map to precision and recall."
      },
      {
        title: "Machine Learning Fundamentals: Sensitivity and Specificity",
        channel: "StatQuest with Josh Starmer",
        youtubeId: "vP06aMoz4v8",
        duration: "8:07",
        whatToFocusOn: "Sensitivity = Recall = TP / (TP + FN) and threshold trade-offs."
      }
    ],
    sections: [
      {
        id: "d7-s1",
        title: "1. Noise, Bias & Variance Decomposition",
        intuition: "Test error comes from three distinct places: unavoidable randomness in the data (Noise), a model that is too simple (Bias), and a model that memorizes the specific training sample (Variance).",
        content:
          "Let $\\mu(\\mathbf{x}) = \\mathbb{E}_y[y(\\mathbf{x})]$, $\\sigma^2 = \\mathbb{E}_y[(y(\\mathbf{x})-\\mu(\\mathbf{x}))^2]$, and $f_\\mu(\\mathbf{x}) = \\mathbb{E}_{\\mathcal{D}}[f(\\mathbf{x};\\mathbf{w}(\\mathcal{D}))]$.\n\n" +
          "1. **Expectation over test label noise $y$** (adding and subtracting $\\mu(\\mathbf{x})$):\n" +
          "$$\\mathbb{E}_y[(f(\\mathbf{x};\\mathbf{w}) - y(\\mathbf{x}))^2] = (f(\\mathbf{x};\\mathbf{w}) - \\mu(\\mathbf{x}))^2 + \\sigma^2$$\n" +
          "*(Cross-term $2(f-\\mu)\\mathbb{E}_y[\\mu - y] = 0$.)*\n\n" +
          "2. **Expectation over training datasets $\\mathcal{D}$** (adding and subtracting $f_\\mu(\\mathbf{x})$, Exercise 7.1):\n" +
          "$$\\mathbb{E}_{\\mathcal{D}}[\\mathbb{E}_y[\\mathcal{L}(\\mathbf{x})]] = \\underbrace{\\mathbb{E}_{\\mathcal{D}}[(f(\\mathbf{x};\\mathbf{w}(\\mathcal{D})) - f_\\mu(\\mathbf{x}))^2]}_{\\text{Variance}} + \\underbrace{(f_\\mu(\\mathbf{x}) - \\mu(\\mathbf{x}))^2}_{\\text{Bias}^2} + \\underbrace{\\sigma^2}_{\\text{Noise}}$$\n" +
          "*(Cross-term $2\\mathbb{E}_{\\mathcal{D}}[f - f_\\mu](f_\\mu - \\mu) = 0$.)*",
        workedExample:
          "At input $x$, suppose true mean $\\mu(x) = 3.0$ and label noise variance $\\sigma^2 = 0.25$. Two training sets $\\mathcal{D}_1, \\mathcal{D}_2$ yield predictions $f_1 = 2.2$ and $f_2 = 2.6$.\n" +
          "1. **Average model:** $f_\\mu(x) = (2.2 + 2.6)/2 = 2.4$.\n" +
          "2. **Variance:** $\\frac{(2.2-2.4)^2 + (2.6-2.4)^2}{2} = 0.04$.\n" +
          "3. **Bias$^2$:** $(2.4 - 3.0)^2 = 0.36$.\n" +
          "4. **Expected test MSE:** $0.04 + 0.36 + 0.25 = 0.65$.",
        diagram:
          '<svg viewBox="0 0 420 155" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Classical Bias-Variance Trade-off">' +
          '<line x1="40" y1="130" x2="395" y2="130" stroke="currentColor" stroke-width="1.5"/>' +
          '<line x1="40" y1="130" x2="40" y2="15" stroke="currentColor" stroke-width="1.5"/>' +
          '<line x1="40" y1="112" x2="390" y2="112" stroke="currentColor" stroke-opacity="0.4" stroke-dasharray="4 3"/>' +
          '<text x="330" y="108" font-size="10.5" fill="currentColor" opacity="0.7">Noise (sigma^2)</text>' +
          '<path d="M 50 32 Q 160 95 380 108" fill="none" stroke="#38bdf8" stroke-width="2.2"/>' +
          '<path d="M 50 108 Q 250 100 380 30" fill="none" stroke="#f59e0b" stroke-width="2.2"/>' +
          '<path d="M 50 24 Q 200 112 380 22" fill="none" stroke="#a855f7" stroke-width="2.6"/>' +
          '<text x="215" y="146" text-anchor="middle" font-size="11" fill="currentColor">Model Capacity</text>' +
          '<text x="60" y="20" font-size="10.5" fill="#a855f7" font-weight="600">Total Test Error</text>' +
          '<text x="60" y="48" font-size="10.5" fill="#38bdf8" font-weight="600">Bias^2</text>' +
          '<text x="315" y="45" font-size="10.5" fill="#f59e0b" font-weight="600">Variance</text>' +
          '</svg>',
        diagramCaption: "In the classical regime, increasing capacity lowers Bias^2 but raises Variance; irreducible noise sigma^2 sets the absolute floor.",
        examTip: "In the proof, remember to explicitly show why the cross-terms vanish: $\\mu - \\mathbb{E}_y[y]=0$ and $\\mathbb{E}_{\\mathcal{D}}[f] - f_\\mu = 0$.",
        inlineQuizzes: [
          {
            id: "d7-q1",
            type: "single",
            topic: "Bias-Variance-Noise",
            prompt: "Which source of test error CANNOT be reduced by collecting more training data or changing the model architecture?",
            options: [
              { id: "A", text: "Bias" },
              { id: "B", text: "Variance" },
              { id: "C", text: "Noise ($\\sigma^2$)" },
              { id: "D", text: "Generalization gap" }
            ],
            correct: ["C"],
            hint: "Check which term depends only on $P(y|\\mathbf{x})$ and not on $f(\\mathbf{x};\\mathbf{w})$.",
            explanation: "Inherent noise $\\sigma^2$ is a property of the data-generating process $P(y|\\mathbf{x})$ and is a fundamental lower bound on test error."
          },
          {
            id: "d7-q1b",
            type: "input",
            topic: "Bias-Variance Calculation",
            prompt: "If $\\text{Variance} = 0.12$, $\\text{Bias}^2 = 0.08$, and $\\sigma^2 = 0.30$, what is the expected test MSE?",
            acceptedAnswers: ["0.5", "0.50", ".5"],
            placeholder: "Enter a decimal",
            hint: "Sum Variance + Bias^2 + Noise.",
            explanation: "$0.12 + 0.08 + 0.30 = 0.50$."
          }
        ]
      },
      {
        id: "d7-s2",
        title: "2. Double Descent & k-Fold Cross-Validation",
        intuition: "Classical statistics predicts a U-shaped test error curve, but deep networks show a second descent: once parameters far exceed training points, the network interpolates smoothly instead of wiggly.",
        content:
          "**Three Regimes of Double Descent:**\n" +
          "- **Classical (under-parameterized, $P < N$):** Follows the U-shaped bias-variance trade-off.\n" +
          "- **Critical regime (interpolation threshold, $P \\approx N$):** Model has just enough capacity to memorize training noise; test error **peaks**.\n" +
          "- **Modern (over-parameterized, $P \\gg N$):** Test error **drops again** as the network finds smooth minimum-norm interpolators.\n\n" +
          "**$k$-Fold Cross-Validation:** Never tune hyperparameters on the test set! Split the **training** set into $k$ equal disjoint folds, train on $k-1$ and validate on $1$ (repeating $k$ times), average validation scores to pick hyperparameters, then retrain on all training data and evaluate **once** on the test set.",
        workedExample:
          "Suppose we tune $\\lambda \\in \\{0.01, 0.1\\}$ using 3-fold CV on 300 training points (100 per fold):\n" +
          "- $\\lambda = 0.01$: fold val losses $= [0.42, 0.38, 0.40] \\implies$ mean $= 0.40$.\n" +
          "- $\\lambda = 0.1$: fold val losses $= [0.31, 0.29, 0.33] \\implies$ mean $= 0.31$ (winner!).\n" +
          "We select $\\lambda = 0.1$, retrain on all 300 training points, and report test loss **once**.",
        diagram:
          '<svg viewBox="0 0 420 155" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Double Descent curve">' +
          '<line x1="35" y1="130" x2="395" y2="130" stroke="currentColor" stroke-width="1.5"/>' +
          '<line x1="35" y1="130" x2="35" y2="15" stroke="currentColor" stroke-width="1.5"/>' +
          '<line x1="205" y1="18" x2="205" y2="130" stroke="#f59e0b" stroke-dasharray="4 3" stroke-width="1.5"/>' +
          '<path d="M 45 40 Q 115 112 175 68 Q 195 46 205 22 Q 218 52 255 92 Q 315 114 385 116" fill="none" stroke="#38bdf8" stroke-width="2.6"/>' +
          '<text x="115" y="145" text-anchor="middle" font-size="10" fill="currentColor">Classical (P &lt; N)</text>' +
          '<text x="205" y="14" text-anchor="middle" font-size="10" fill="#f59e0b" font-weight="600">Critical (P = N)</text>' +
          '<text x="315" y="145" text-anchor="middle" font-size="10" fill="#22c55e" font-weight="600">Modern (P &gt;&gt; N)</text>' +
          '<text x="14" y="75" font-size="10" fill="currentColor" transform="rotate(-90 14 75)">Test Error</text>' +
          '</svg>',
        diagramCaption: "Test error follows the classical U-curve, spikes at the interpolation threshold (P approx N), then descends again in the over-parameterized regime.",
        examTip: "Remember: Double Descent does NOT invalidate the classical trade-off in the under-parameterized regime.",
        inlineQuizzes: [
          {
            id: "d7-q2",
            type: "single",
            topic: "Double Descent",
            prompt: "Where does the test-error peak (critical regime) occur in Double Descent?",
            options: [
              { id: "A", text: "When the model has 1 parameter" },
              { id: "B", text: "At the interpolation threshold, where model capacity is just enough to fit the training data" },
              { id: "C", text: "Only when weight decay $\\lambda$ is very large" },
              { id: "D", text: "When parameters are 100x larger than the dataset size" }
            ],
            correct: ["B"],
            hint: "Look at the vertical dashed line in Lecture 7 notes Section 5.",
            explanation: "Test error peaks at the interpolation threshold (parameters $\\approx$ training points) before descending again in the over-parameterized regime."
          },
          {
            id: "d7-q2b",
            type: "multi",
            topic: "k-Fold Cross-Validation",
            prompt: "Which of the following are TRUE about $k$-fold cross-validation? (Select 1 to 3)",
            options: [
              { id: "A", text: "It splits the training set into $k$ disjoint folds." },
              { id: "B", text: "Each fold serves as the validation set once while the other $k-1$ folds train." },
              { id: "C", text: "It uses the test set inside every fold to pick the best learning rate." },
              { id: "D", text: "After picking hyperparameters, you retrain on the full training set before testing once." }
            ],
            correct: ["A", "B", "D"],
            hint: "Never touch the test set during hyperparameter tuning.",
            explanation: "A, B, and D are the exact $k$-fold CV protocol; C leaks the test set."
          }
        ]
      },
      {
        id: "d7-s3",
        title: "3. Weight Decay (L2), Ridge & AdamW",
        intuition: "Weight decay shrinks large weights toward zero so the model cannot wiggle wildly to fit noise. In Adam, standard L2 gets distorted by dividing by the RMS gradient, so AdamW decouples the decay step.",
        content:
          "**L2 Regularization (Weight Decay):** $\\mathcal{L}_{\\text{reg}} = \\mathcal{L}_{\\text{unreg}} + \\frac{\\lambda}{2}\\sum_i w_i^2 \\implies g_{\\text{reg},i} = g_{\\text{unreg},i} + \\lambda w_i$.\n" +
          "In SGD, $\\Delta w_i = -\\eta g_{\\text{unreg},i} - \\eta\\lambda w_i$. Note that **bias parameters $b$ are usually excluded** from weight decay.\n\n" +
          "**Ridge Normal Equation (`8_overfitting.ipynb`):** $\\mathbf{w}^* = (\\mathbf{X}^T\\mathbf{X} + \\lambda\\mathbf{I})^{-1}\\mathbf{X}^T\\mathbf{y}$.\n\n" +
          "**Why AdamW?** Differentiating $\\mathcal{L}_{\\text{reg}}$ inside Adam divides $\\lambda w_i$ by $\\sqrt{\\langle g_{\\text{reg},i}^2\\rangle}$, distorting decay strength across coordinates. **AdamW** decouples weight decay from the adaptive normalizer:\n" +
          "$$\\Delta w_i = -\\eta\\frac{g_{\\text{unreg},i}}{\\sqrt{\\langle g_{\\text{unreg},i}^2\\rangle + \\epsilon}} - \\eta\\lambda w_i$$",
        workedExample:
          "Let $w_i = 2.0$, $g_{\\text{unreg},i} = 0.1$, $\\sqrt{\\langle g^2\\rangle} \\approx 0.1$, $\\eta = 0.01$, and $\\lambda = 0.5$.\n" +
          "- **AdamW:** $\\Delta w_i = -0.01\\frac{0.1}{0.1} - 0.01(0.5)(2.0) = -0.01 - 0.01 = -0.02$.\n" +
          "- **Naive Adam + L2:** $g_{\\text{reg}} = 0.1 + 1.0 = 1.1$, which gets normalized by $\\sqrt{\\langle g_{\\text{reg}}^2\\rangle}$ so the decay is no longer proportional to $\\eta\\lambda w_i$.",
        examTip: "In `8_overfitting.ipynb`, Ridge regression modifies the normal equation to $\\mathbf{w}^* = (\\mathbf{X}^T\\mathbf{X} + \\lambda\\mathbf{I})^{-1}\\mathbf{X}^T\\mathbf{y}$.",
        inlineQuizzes: [
          {
            id: "d7-q3",
            type: "single",
            topic: "Weight Decay & AdamW",
            prompt: "What does AdamW decouple from the adaptive gradient normalizer $\\sqrt{\\langle g^2\\rangle}$?",
            options: [
              { id: "A", text: "The learning rate $\\eta$" },
              { id: "B", text: "The weight decay term $-\\eta\\lambda w_i$" },
              { id: "C", text: "The momentum $\\beta_1$" },
              { id: "D", text: "The dropout mask" }
            ],
            correct: ["B"],
            hint: "Compare Eq. (9) and the AdamW equation in Lecture 7 notes Section 7.2.",
            explanation: "AdamW applies $-\\eta\\lambda w_i$ directly to the weights instead of dividing $\\lambda w_i$ by $\\sqrt{\\langle g^2\\rangle}$."
          },
          {
            id: "d7-q3b",
            type: "single",
            topic: "Ridge Regression",
            prompt: "In Ridge (L2-regularized) linear regression, what is the closed-form solution $\\mathbf{w}^*$?",
            options: [
              { id: "A", text: "$(\\mathbf{X}^T\\mathbf{X} + \\lambda\\mathbf{I})^{-1}\\mathbf{X}^T\\mathbf{y}$" },
              { id: "B", text: "$(\\mathbf{X}^T\\mathbf{X} - \\lambda\\mathbf{I})^{-1}\\mathbf{X}^T\\mathbf{y}$" },
              { id: "C", text: "$(\\mathbf{X}\\mathbf{X}^T + \\lambda\\mathbf{I})^{-1}\\mathbf{y}$" },
              { id: "D", text: "$\\lambda(\\mathbf{X}^T\\mathbf{X})^{-1}\\mathbf{X}^T\\mathbf{y}$" }
            ],
            correct: ["A"],
            hint: "Check `8_overfitting.ipynb` and the A4 cheat sheet.",
            explanation: "Adding $\\frac{\\lambda}{2}\\|\\mathbf{w}\\|_2^2$ adds $\\lambda\\mathbf{I}$ to $\\mathbf{X}^T\\mathbf{X}$, which also makes the matrix invertible."
          }
        ]
      },
      {
        id: "d7-s4",
        title: "4. Dropout: 1/(1-p) Scaling & train()/eval()",
        intuition: "Dropout randomly turns off neurons with probability $p$ during training so the network cannot rely on any single neuron. We scale surviving neurons by $1/(1-p)$ so the average signal matches test time.",
        content:
          "With binary mask $m_i \\sim \\text{Bernoulli}(1-p)$ (so $p$ is the **drop** probability, $\\mathbb{E}[m_i] = 1-p$, $\\text{Var}[m_i] = p(1-p)$):\n" +
          "$$\\text{dropout}_i^{\\text{train}}(\\mathbf{h}) = \\frac{1}{1-p} m_i h_i, \\qquad \\text{dropout}^{\\text{test}}(\\mathbf{h}) = \\mathbf{h}$$\n" +
          "Taking expectation: $\\mathbb{E}[\\text{dropout}_i^{\\text{train}}(\\mathbf{h})] = \\frac{1}{1-p}(1-p)h_i = h_i$.\n\n" +
          "**PyTorch requirement:** Always call `model.train()` during training and `model.eval()` (with `with torch.no_grad():`) during evaluation/testing!",
        workedExample:
          "Let $\\mathbf{h} = [2.0, 4.0, 6.0, 8.0]$ with drop probability $p = 0.5$ (so scale $= \\frac{1}{1-0.5} = 2$).\n" +
          "- If mask is $\\mathbf{m} = [1, 0, 1, 0]$ during `model.train()`: output is $2 \\cdot [2, 0, 6, 0] = [4.0, 0.0, 12.0, 0.0]$.\n" +
          "- During `model.eval()`: output is $[2.0, 4.0, 6.0, 8.0]$. Averaged over all random masks, $\\mathbb{E}[\\text{train}] = [2.0, 4.0, 6.0, 8.0]$.",
        examTip: "Exercise 7.4 proves via a 2nd-order Taylor expansion that dropout adds a penalty proportional to $\\frac{p}{1-p}\\sum_j \\text{Var}[x_j] w_{ij}^2$, encouraging smaller weights just like L2 weight decay.",
        inlineQuizzes: [
          {
            id: "d7-q4",
            type: "input",
            topic: "Dropout Scaling",
            prompt: "If a dropout layer has drop probability $p = 0.25$, by what factor are the surviving activations multiplied during training?",
            acceptedAnswers: ["4/3", "1.33", "1.333", "1/(1-0.25)"],
            placeholder: "Enter a fraction or decimal",
            hint: "Use $\\frac{1}{1 - p}$ with $p = 0.25$.",
            explanation: "$\\frac{1}{1 - 0.25} = \\frac{1}{0.75} = \\frac{4}{3} \\approx 1.333$."
          },
          {
            id: "d7-q4b",
            type: "single",
            topic: "train() vs eval()",
            prompt: "What happens if you forget to call `model.eval()` before running validation on a network with `nn.Dropout(0.5)`?",
            options: [
              { id: "A", text: "PyTorch raises a RuntimeError" },
              { id: "B", text: "Dropout stays active, making validation predictions stochastic and noisy" },
              { id: "C", text: "All weights are reset to zero" },
              { id: "D", text: "Validation accuracy becomes 100%" }
            ],
            correct: ["B"],
            hint: "Dropout only disables itself when `model.eval()` sets `training=False`.",
            explanation: "Without `model.eval()`, Dropout keeps randomly zeroing activations and scaling by $1/(1-p)$."
          }
        ]
      },
      {
        id: "d7-s5",
        title: "5. Confusion Matrix, Precision, Recall & F1",
        intuition: "On imbalanced data (e.g. 95% negative), accuracy is misleading because predicting 'negative' for everything scores 95%. Precision and Recall measure quality on the rare positive class.",
        content:
          "$$\\text{Accuracy} = \\frac{\\text{TP}+\\text{TN}}{\\text{TP}+\\text{FP}+\\text{FN}+\\text{TN}}, \\quad \\text{Precision} = \\frac{\\text{TP}}{\\text{TP}+\\text{FP}}, \\quad \\text{Recall} = \\frac{\\text{TP}}{\\text{TP}+\\text{FN}}, \\quad F_1 = \\frac{2PR}{P+R}$$\n" +
          "**Threshold $\\tau$ Monotonicity (Exercise 7.5):**\n" +
          "- Raising $\\tau$ **never increases Recall** (numerator $\\text{TP}$ cannot increase; denominator $\\text{TP}+\\text{FN}$ is constant).\n" +
          "- Raising $\\tau$ *usually* increases Precision, **but NOT always** — because the denominator $\\text{TP}+\\text{FP}$ also shrinks!",
        workedExample:
          "Suppose 4 test examples have predicted probabilities $p = [0.9, 0.7, 0.6, 0.3]$ and true labels $y = [0, 1, 1, 0]$.\n" +
          "- At $\\tau = 0.5$: predictions $[1, 1, 1, 0] \\implies \\text{TP}=2, \\text{FP}=1, \\text{FN}=0$. Precision $= 2/3 \\approx 0.67$, Recall $= 2/2 = 1.0$.\n" +
          "- Raise to $\\tau = 0.8$: predictions $[1, 0, 0, 0] \\implies \\text{TP}=0, \\text{FP}=1, \\text{FN}=2$. Recall drops to $0$, and Precision ALSO drops from $0.67$ to $0/1 = 0$!",
        diagram:
          '<svg viewBox="0 0 380 140" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="2x2 Confusion Matrix">' +
          '<rect x="105" y="30" width="110" height="44" fill="#22c55e" fill-opacity="0.18" stroke="#22c55e" stroke-width="1.5"/>' +
          '<rect x="215" y="30" width="110" height="44" fill="#f59e0b" fill-opacity="0.18" stroke="#f59e0b" stroke-width="1.5"/>' +
          '<rect x="105" y="74" width="110" height="44" fill="#a855f7" fill-opacity="0.18" stroke="#a855f7" stroke-width="1.5"/>' +
          '<rect x="215" y="74" width="110" height="44" fill="#38bdf8" fill-opacity="0.15" stroke="#38bdf8" stroke-width="1.5"/>' +
          '<text x="160" y="20" text-anchor="middle" font-size="11" fill="currentColor" font-weight="600">Actual Pos</text>' +
          '<text x="270" y="20" text-anchor="middle" font-size="11" fill="currentColor" font-weight="600">Actual Neg</text>' +
          '<text x="96" y="56" text-anchor="end" font-size="11" fill="currentColor" font-weight="600">Pred Pos</text>' +
          '<text x="96" y="100" text-anchor="end" font-size="11" fill="currentColor" font-weight="600">Pred Neg</text>' +
          '<text x="160" y="56" text-anchor="middle" font-size="12" fill="#22c55e" font-weight="700">TP</text>' +
          '<text x="270" y="56" text-anchor="middle" font-size="12" fill="#f59e0b" font-weight="700">FP</text>' +
          '<text x="160" y="100" text-anchor="middle" font-size="12" fill="#a855f7" font-weight="700">FN</text>' +
          '<text x="270" y="100" text-anchor="middle" font-size="12" fill="#38bdf8" font-weight="700">TN</text>' +
          '</svg>',
        diagramCaption: "Precision = TP / (TP + FP) (top row); Recall = TP / (TP + FN) (left column).",
        examTip: "When missing a positive (FN) is far costlier than a false alarm (FP), prioritize Recall by lowering $\\tau$.",
        inlineQuizzes: [
          {
            id: "d7-q5",
            type: "multi",
            topic: "Metrics & Thresholds",
            prompt: "Which statements about classification thresholds $\\tau$ are TRUE? (Select 1 to 3)",
            options: [
              { id: "A", text: "Increasing the decision threshold $\\tau$ can never increase Recall." },
              { id: "B", text: "Increasing the decision threshold $\\tau$ is guaranteed to never decrease Precision." },
              { id: "C", text: "On a dataset with 99% negatives, a model predicting all-negative gets 99% Accuracy." },
              { id: "D", text: "$F_1$ is the harmonic mean $\\frac{2PR}{P+R}$, penalizing extreme imbalance between Precision and Recall." }
            ],
            correct: ["A", "C", "D"],
            hint: "Remember the counterexample where Precision dropped to 0 at higher $\\tau$.",
            explanation: "A, C, and D are true. B is false because raising $\\tau$ shrinks $\\text{TP}+\\text{FP}$, so Precision can drop."
          },
          {
            id: "d7-q5b",
            type: "input",
            topic: "F1 Score",
            prompt: "If Precision $= 0.6$ and Recall $= 0.4$, what is the $F_1$ score?",
            acceptedAnswers: ["0.48", ".48", "12/25"],
            placeholder: "Enter a decimal or fraction",
            hint: "Compute $\\frac{2 \\times 0.6 \\times 0.4}{0.6 + 0.4}$.",
            explanation: "$F_1 = \\frac{2(0.6)(0.4)}{1.0} = 0.48$."
          }
        ]
      },
      {
        id: "d7-s6",
        title: "6. Focal Loss & Alpha-Balancing",
        intuition: "When 5,000 easy negatives each contribute a tiny Cross-Entropy loss, their sum still overwhelms 20 rare positives. Focal loss multiplies CE by $(1-p_t)^\\gamma$ so easy negatives contribute almost zero.",
        content:
          "Define $p_t = p$ if $y=1$ and $p_t = 1-p$ if $y=0$. Standard cross-entropy is $\\text{CE}(p_t) = -\\log(p_t)$.\n\n" +
          "**Focal Loss (Exercise 7.6):**\n" +
          "$$\\text{FL}(p_t) = -(1 - p_t)^\\gamma \\log(p_t), \\qquad \\text{FL}_{\\alpha}(p_t) = -\\alpha_t (1 - p_t)^\\gamma \\log(p_t), \\quad \\alpha_t = \\begin{cases} \\alpha & y=1 \\\\ 1-\\alpha & y=0 \\end{cases}$$\n" +
          "- Easy examples ($p_t \\to 1$) have $(1-p_t)^\\gamma \\to 0$, letting rare hard positives drive gradient updates.\n" +
          "- **What Focal Loss does NOT do:** It does **not** resample the dataset, does **not** change the inference threshold $\\tau$, and does **not** guarantee calibrated probabilities.",
        workedExample:
          "Compare $\\gamma=0$ (CE) vs $\\gamma=2$ (FL) for an easy negative ($p_t = 0.95$) vs a hard positive ($p_t = 0.30$):\n" +
          "- **Easy negative ($p_t=0.95$):** $(1 - 0.95)^2 = 0.05^2 = 0.0025$ — loss is down-weighted by **400x**!\n" +
          "- **Hard positive ($p_t=0.30$):** $(1 - 0.30)^2 = 0.7^2 = 0.49$ — only reduced by ~2x.\n" +
          "With 5,000 easy negatives and 20 hard positives, the negatives' share of total batch loss drops from **91.4%** (CE) to **5.2%** (FL)!",
        examTip: "Practice the Focal Loss share calculation in the interactive visualizer below (Ex 7.6).",
        inlineQuizzes: [
          {
            id: "d7-q6",
            type: "multi",
            topic: "Focal Loss",
            prompt: "Which statements about Focal Loss $\\text{FL}(p_t)=-(1-p_t)^\\gamma\\log(p_t)$ are TRUE? (Select 1 to 3)",
            options: [
              { id: "A", text: "Setting $\\gamma = 0$ recovers standard Cross-Entropy loss." },
              { id: "B", text: "Larger $\\gamma$ down-weights well-classified examples ($p_t \\to 1$) more strongly." },
              { id: "C", text: "Focal loss can be combined with $\\alpha$-balancing weights." },
              { id: "D", text: "Focal loss automatically calibrates output probabilities and adjusts the inference threshold $\\tau$." }
            ],
            correct: ["A", "B", "C"],
            hint: "Check the 'What Focal Loss does NOT do' list.",
            explanation: "A, B, and C are true. D is false: Focal Loss neither guarantees calibrated probabilities nor changes $\\tau$."
          }
        ]
      }
    ],
    codeExamples: [
      {
        title: "Ridge Regularization Normal Equation (Lab 8_overfitting)",
        badge: "Lab 8",
        description: "Compare unregularized vs Ridge (L2) degree-7 polynomial fit using (X^T X + lambda I)^(-1) X^T y.",
        code:
          "import torch\n" +
          "import matplotlib.pyplot as plt\n\n" +
          "torch.manual_seed(0)\n" +
          "x = torch.linspace(-1, 1, 10)\n" +
          "y = 0.5 * x + 0.2 + 0.15 * torch.randn(10)\n" +
          "X = torch.stack([x ** d for d in range(8)], dim=1)\n" +
          "I = torch.eye(8)\n\n" +
          "for lam in [0.0001, 0.1]:\n" +
          "    w = torch.linalg.inv(X.T @ X + lam * I) @ (X.T @ y)\n" +
          "    mse = ((X @ w - y) ** 2).mean().item()\n" +
          "    print(f'lambda={lam}: train MSE={mse:.4f}, ||w||_2={torch.sqrt((w**2).sum()).item():.3f}')\n\n" +
          "x_grid = torch.linspace(-1, 1, 100)\n" +
          "X_grid = torch.stack([x_grid ** d for d in range(8)], dim=1)\n" +
          "w0 = torch.linalg.inv(X.T @ X + 1e-4 * I) @ (X.T @ y)\n" +
          "w1 = torch.linalg.inv(X.T @ X + 0.1 * I) @ (X.T @ y)\n\n" +
          "plt.figure(figsize=(5, 3))\n" +
          "plt.scatter(x.numpy(), y.numpy(), color='#38bdf8', label='Noisy data')\n" +
          "plt.plot(x_grid.numpy(), (X_grid @ w0).numpy(), '--', color='#f59e0b', label='lam=1e-4 (overfit)')\n" +
          "plt.plot(x_grid.numpy(), (X_grid @ w1).numpy(), '-', color='#22c55e', label='lam=0.1 (Ridge)')\n" +
          "plt.ylim(-1.0, 1.5); plt.legend(); plt.title('Ridge Regularization')\n" +
          "plt.grid(alpha=0.3)",
        walkthrough: [
          "With tiny lambda=1e-4, ||w||_2 grows large (overfitting) and the polynomial wiggles between data points.",
          "With lambda=0.1, ||w||_2 shrinks sharply and the curve smoothly captures the linear trend."
        ]
      },
      {
        title: "AdamW + Dropout + train()/eval() Pattern",
        badge: "Lecture 7",
        description: "Combining Dropout, AdamW, and proper train/eval mode switching in PyTorch.",
        code:
          "import torch\n" +
          "import torch.nn as nn\n\n" +
          "torch.manual_seed(42)\n" +
          "model = nn.Sequential(\n" +
          "    nn.Linear(20, 64), nn.ReLU(),\n" +
          "    nn.Dropout(p=0.5),\n" +
          "    nn.Linear(64, 1)\n" +
          ")\n" +
          "opt = torch.optim.AdamW(model.parameters(), lr=1e-3, weight_decay=0.01)\n" +
          "x_val = torch.randn(4, 20)\n\n" +
          "model.train()\n" +
          "t1 = model(x_val).detach().view(-1)\n" +
          "t2 = model(x_val).detach().view(-1)\n" +
          "print('Train pass 1:', t1)\n" +
          "print('Train pass 2:', t2)\n\n" +
          "model.eval()\n" +
          "with torch.no_grad():\n" +
          "    e1 = model(x_val).view(-1)\n" +
          "    e2 = model(x_val).view(-1)\n" +
          "    print('Eval pass 1: ', e1)\n" +
          "    print('Eval pass 2: ', e2)\n" +
          "    print('Eval max sq diff:', ((e1 - e2) ** 2).max().item())",
        walkthrough: [
          "nn.Dropout(p=0.5) drops 50% of features during model.train() and scales survivors by 2.",
          "torch.optim.AdamW decouples weight_decay=0.01 from the adaptive normalizer.",
          "model.eval() turns Dropout into the identity function so predictions are deterministic (diff = 0.0)."
        ]
      },
      {
        title: "Focal Loss vs Cross-Entropy on Imbalanced Batch",
        badge: "Exercise 7.6",
        description: "Plot Focal Loss (gamma=2) vs Cross-Entropy and verify how 5000 easy negatives stop dominating 20 hard positives.",
        code:
          "import numpy as np\n" +
          "import matplotlib.pyplot as plt\n\n" +
          "pt = np.linspace(0.05, 0.99, 100)\n" +
          "ce = -np.log(pt)\n" +
          "fl2 = -((1 - pt) ** 2) * np.log(pt)\n\n" +
          "neg_ce = 5000 * (-np.log(0.95))\n" +
          "pos_ce = 20 * (-np.log(0.30))\n" +
          "neg_fl = 5000 * (-(1 - 0.95) ** 2 * np.log(0.95))\n" +
          "pos_fl = 20 * (-(1 - 0.30) ** 2 * np.log(0.30))\n\n" +
          "print(f'CE  -> 5000 easy neg: {neg_ce:.2f}, 20 hard pos: {pos_ce:.2f} (neg share: {neg_ce/(neg_ce+pos_ce):.1%})')\n" +
          "print(f'FL2 -> 5000 easy neg: {neg_fl:.2f}, 20 hard pos: {pos_fl:.2f} (neg share: {neg_fl/(neg_fl+pos_fl):.1%})')\n\n" +
          "plt.figure(figsize=(5, 3))\n" +
          "plt.plot(pt, ce, label='CE (gamma=0)', color='#f59e0b')\n" +
          "plt.plot(pt, fl2, label='Focal Loss (gamma=2)', color='#a855f7')\n" +
          "plt.xlabel('p_t'); plt.ylabel('Loss'); plt.legend()\n" +
          "plt.title('Focal Loss Down-Weights Easy Examples')\n" +
          "plt.grid(alpha=0.3)",
        walkthrough: [
          "Under CE, 5000 easy negatives contribute 91.4% of total batch loss.",
          "Under Focal Loss (gamma=2), their share drops to 5.2%, letting the 20 hard positives drive training."
        ]
      }
    ],
    practice: {
      mcqs: [
        {
          id: "d7-mcq1",
          topic: "Overfitting & Bias-Variance",
          isNegativeStem: true,
          prompt: "Which of the following statements about overfitting and regularization is **NOT** correct?",
          options: [
            { id: "A", text: "Overfitting is characterized by high variance across different training datasets.", why: "True: high variance means sensitivity to the sampled training set." },
            { id: "B", text: "Adding L2 weight decay pushes weights toward zero and reduces variance.", why: "True: limits parameter freedom to fit noise." },
            { id: "C", text: "Increasing model capacity in the classical regime always reduces overfitting.", why: "NOT correct (trap!): increasing capacity increases variance and worsens overfitting." },
            { id: "D", text: "k-fold cross-validation tunes hyperparameters without leaking the test set.", why: "True: test set is held out until final evaluation." }
          ],
          correct: ["C"],
          explanation: "Option C is false: increasing model capacity in the classical regime increases variance and exacerbates overfitting."
        },
        {
          id: "d7-mcq2",
          topic: "Dropout & AdamW",
          isNegativeStem: false,
          prompt: "Which of the following are **true** regarding Dropout and AdamW?",
          options: [
            { id: "A", text: "During `model.train()`, Dropout scales kept activations by $\\frac{1}{1-p}$ so $\\mathbb{E}[\\text{dropout}^{\\text{train}}(\\mathbf{h})] = \\mathbf{h}$.", why: "True: weight scaling inference rule." },
            { id: "B", text: "Forgetting `model.eval()` at test time leaves Dropout active, making test predictions random.", why: "True: classic PyTorch bug." },
            { id: "C", text: "In AdamW, weight decay is applied directly as $-\\eta\\lambda w_i$ rather than divided by $\\sqrt{\\langle g^2\\rangle}$.", why: "True: decoupled weight decay." },
            { id: "D", text: "Weight decay is normally applied equally to both weights $\\mathbf{w}$ and bias terms $b$.", why: "False: bias terms are normally excluded from weight decay." }
          ],
          correct: ["A", "B", "C"],
          explanation: "A, B, and C are correct; bias terms are normally excluded from weight decay."
        },
        {
          id: "d7-mcq3",
          topic: "Focal Loss",
          isNegativeStem: false,
          prompt: "Which of the following are **true** about Focal Loss $\\text{FL}(p_t) = -(1-p_t)^\\gamma\\log(p_t)$?",
          options: [
            { id: "A", text: "When $\\gamma = 0$, Focal Loss reduces to standard Cross-Entropy loss.", why: "True: $(1-p_t)^0 = 1$." },
            { id: "B", text: "It modifies per-example loss weights without resampling the dataset.", why: "True: easy examples are down-weighted in the loss." },
            { id: "C", text: "It automatically guarantees well-calibrated output probabilities.", why: "False: Focal Loss does not guarantee probability calibration." },
            { id: "D", text: "It changes the inference-time decision threshold $\\tau$ automatically.", why: "False: inference threshold $\\tau$ is chosen separately." }
          ],
          correct: ["A", "B"],
          explanation: "A and B are true; C and D are common misconceptions."
        },
        {
          id: "d7-mcq4",
          topic: "Double Descent",
          isNegativeStem: false,
          prompt: "Which of the following statements about Double Descent are **correct**?",
          options: [
            { id: "A", text: "In the under-parameterized regime, test error follows the classical U-shaped bias-variance trade-off.", why: "True: Double Descent extends rather than replaces the classical curve." },
            { id: "B", text: "Test error peaks at the critical interpolation threshold where parameters $\\approx$ training datapoints.", why: "True: the model barely fits training noise." },
            { id: "C", text: "In the over-parameterized regime ($P \\gg N$), test error can decrease again due to smooth interpolation.", why: "True: modern deep learning regime." },
            { id: "D", text: "Double Descent proves that overfitting is impossible for large networks.", why: "False: noisy labels or poor regularization can still hurt generalization." }
          ],
          correct: ["A", "B", "C"],
          explanation: "A, B, and C describe the three Double Descent regimes from Lecture 7."
        },
        {
          id: "d7-mcq5",
          topic: "Classification Metrics",
          isNegativeStem: true,
          prompt: "Which statement about Precision, Recall, $F_1$, and Accuracy is **NOT** correct?",
          options: [
            { id: "A", text: "Increasing the decision threshold $\\tau$ can never increase Recall.", why: "True: TP cannot increase while TP+FN is fixed." },
            { id: "B", text: "Increasing $\\tau$ is guaranteed to monotonically increase Precision.", why: "NOT correct (trap!): Precision can drop when TP+FP shrinks." },
            { id: "C", text: "Accuracy can be misleadingly high on severely imbalanced datasets.", why: "True: dominated by TN." },
            { id: "D", text: "In medical screening where missing a positive (FN) is dangerous, Recall should be prioritized.", why: "True: lowering $\\tau$ catches more positives." }
          ],
          correct: ["B"],
          explanation: "Option B is false: Exercise 7.5 explicitly constructs a counterexample where raising $\\tau$ lowers Precision."
        }
      ],
      codeQuestions: [
        {
          id: "d7-code1",
          title: "Debugging Validation Mode & Dropout",
          topic: "PyTorch Eval Mode",
          marks: 8,
          prompt: "A student evaluates a network containing `nn.Dropout(0.5)` and gets different validation accuracy every time they run the cell. Why, and what two calls fix it?",
          starterCode:
            "val_preds = model(x_val)\n" +
            "acc = (val_preds.argmax(dim=1) == y_val).float().mean()",
          hints: [
            "Dropout is still active if the model is in training mode.",
            "Also avoid building an unnecessary autograd graph during validation."
          ],
          solution: "The model is still in training mode (`model.train()`), so `nn.Dropout` samples a new random binary mask on every forward pass. Fix by calling `model.eval()` and wrapping evaluation in `with torch.no_grad():`.",
          solutionCode:
            "import torch\n" +
            "import torch.nn as nn\n" +
            "model = nn.Sequential(nn.Linear(4, 16), nn.Dropout(0.5), nn.Linear(16, 2))\n" +
            "x_val = torch.randn(5, 4)\n" +
            "model.eval()\n" +
            "with torch.no_grad():\n" +
            "    val_preds = model(x_val)\n" +
            "print('Deterministic eval shape:', val_preds.shape)"
        },
        {
          id: "d7-code2",
          title: "Ridge Normal Equation in PyTorch",
          topic: "L2 Regularization",
          marks: 10,
          prompt: "Implement the Ridge Regression closed-form solution $\\mathbf{w}^* = (\\mathbf{X}^T\\mathbf{X} + \\lambda\\mathbf{I})^{-1}\\mathbf{X}^T\\mathbf{y}$ for a 3-feature design matrix `X` and `lam = 0.5`.",
          starterCode:
            "import torch\n" +
            "X = torch.tensor([[1., 0., 0.], [1., 1., 1.], [1., 2., 4.], [1., 3., 9.]])\n" +
            "y = torch.tensor([1., 2., 5., 10.])\n" +
            "lam = 0.5\n" +
            "# TODO: compute w_star",
          hints: [
            "Create identity matrix with `torch.eye(X.shape[1])`.",
            "Use `torch.linalg.inv(X.T @ X + lam * I) @ (X.T @ y)`."
          ],
          solution: "Use `I = torch.eye(X.shape[1])` and `w_star = torch.linalg.inv(X.T @ X + lam * I) @ (X.T @ y)`.",
          solutionCode:
            "import torch\n" +
            "X = torch.tensor([[1., 0., 0.], [1., 1., 1.], [1., 2., 4.], [1., 3., 9.]])\n" +
            "y = torch.tensor([1., 2., 5., 10.])\n" +
            "lam = 0.5\n" +
            "I = torch.eye(X.shape[1])\n" +
            "w_star = torch.linalg.inv(X.T @ X + lam * I) @ (X.T @ y)\n" +
            "print('w_star:', w_star)"
        }
      ],
      analyticQuestions: [
        {
          id: "d7-ana1",
          title: "Warmup: Dropout Scaling & Taylor Link (Ex 7.4)",
          topic: "Dropout",
          marks: 8,
          prompt: "A hidden unit $h_i$ is multiplied by $m_i \\sim \\text{Bernoulli}(1-p)$ during training and scaled by $c$.\n1. Find $c$ so that $\\mathbb{E}[c\\,m_i h_i] = h_i$.\n2. Compute $\\text{Var}[c\\,m_i h_i]$ in terms of $p$ and $h_i$.",
          hints: [
            "$\\mathbb{E}[m_i] = 1 - p$ and $\\text{Var}[m_i] = p(1-p)$.",
            "Recall $\\text{Var}(aX) = a^2\\text{Var}(X)$."
          ],
          solution:
            "1. $\\mathbb{E}[c\\,m_i h_i] = c(1-p)h_i = h_i \\implies c = \\frac{1}{1-p}$.\n" +
            "2. $\\text{Var}[c\\,m_i h_i] = c^2 h_i^2 \\text{Var}[m_i] = \\frac{1}{(1-p)^2} h_i^2 p(1-p) = \\frac{p}{1-p}h_i^2$."
        },
        {
          id: "d7-ana2",
          title: "Standard: Confusion Matrix & Focal Loss (Clone of Ex 7.5 & 7.6)",
          topic: "Metrics & Focal Loss",
          marks: 14,
          prompt: "A detector has $\\text{TP}=40, \\text{FP}=10, \\text{FN}=10, \\text{TN}=940$ at threshold $\\tau=0.5$.\n1. Compute Accuracy, Precision, Recall, and $F_1$.\n2. In a minibatch with $N_- = 1000$ easy negatives ($p_t = 0.9$) and $N_+ = 10$ hard positives ($p_t = 0.2$), compute the total Cross-Entropy loss of each group ($\\ln(0.9)\\approx -0.1054$, $\\ln(0.2)\\approx -1.6094$), then repeat for Focal Loss with $\\gamma = 2$.",
          hints: [
            "$\\text{Precision}=\\text{TP}/(\\text{TP}+\\text{FP})$, $\\text{Recall}=\\text{TP}/(\\text{TP}+\\text{FN})$, $F_1=2PR/(P+R)$.",
            "Under $\\gamma=2$, multiply each group's CE loss by $(1-p_t)^2$."
          ],
          solution:
            "1. Total $N = 1000$. Accuracy $= (40+940)/1000 = 0.98$. Precision $= 40/50 = 0.80$. Recall $= 40/50 = 0.80$. $F_1 = 0.80$.\n" +
            "2. CE negatives: $1000 \\times 0.1054 = 105.4$. CE positives: $10 \\times 1.6094 = 16.09$.\n" +
            "With $\\gamma=2$: FL negatives $= 105.4 \\times (0.1)^2 = 1.054$ (a 100x reduction!), whereas FL positives $= 16.09 \\times (0.8)^2 = 10.30$."
        },
        {
          id: "d7-ana3",
          title: "Hard: Full Noise-Bias-Variance Proof (Ex 7.1)",
          topic: "Bias-Variance-Noise",
          marks: 16,
          prompt: "Let $\\mu(\\mathbf{x}) = \\mathbb{E}_y[y(\\mathbf{x})]$, $\\sigma^2 = \\mathbb{E}_y[(y(\\mathbf{x})-\\mu(\\mathbf{x}))^2]$, and $f_\\mu(\\mathbf{x}) = \\mathbb{E}_{\\mathcal{D}}[f(\\mathbf{x};\\mathbf{w}(\\mathcal{D}))]$. Prove from scratch that:\n$$\\mathbb{E}_{\\mathcal{D}}\\big[\\mathbb{E}_y[(f(\\mathbf{x};\\mathbf{w}(\\mathcal{D})) - y(\\mathbf{x}))^2]\\big] = \\text{Variance} + \\text{Bias}^2 + \\sigma^2,$$\nshowing explicitly why both cross-terms equal zero.",
          hints: [
            "First add and subtract $\\mu(\\mathbf{x})$ inside $(f - y)^2$ and take $\\mathbb{E}_y$.",
            "Then add and subtract $f_\\mu(\\mathbf{x})$ inside $(f - \\mu)^2$ and take $\\mathbb{E}_{\\mathcal{D}}$."
          ],
          solution:
            "Step 1 (over $y$): Write $(f - y)^2 = ((f - \\mu) + (\\mu - y))^2 = (f-\\mu)^2 + 2(f-\\mu)(\\mu-y) + (\\mu-y)^2$. Taking $\\mathbb{E}_y$, the middle term is $2(f-\\mu)(\\mu - \\mathbb{E}_y[y]) = 0$, leaving $(f-\\mu)^2 + \\sigma^2$.\n" +
            "Step 2 (over $\\mathcal{D}$): Write $(f - \\mu)^2 = ((f - f_\\mu) + (f_\\mu - \\mu))^2 = (f-f_\\mu)^2 + 2(f-f_\\mu)(f_\\mu-\\mu) + (f_\\mu-\\mu)^2$. Taking $\\mathbb{E}_{\\mathcal{D}}$, the middle term is $2(\\mathbb{E}_{\\mathcal{D}}[f] - f_\\mu)(f_\\mu - \\mu) = 0$. Combining gives $\\mathbb{E}_{\\mathcal{D}}[(f-f_\\mu)^2] + (f_\\mu-\\mu)^2 + \\sigma^2$."
        }
      ]
    }
  };

  var day8 = {
    day: 8,
    slug: "day-8",
    title: "Convolutional Neural Networks (CNNs) & ResNets",
    shortTitle: "CNNs & ResNets",
    lecture: "Lecture 8",
    examinable: true,
    estimatedHours: "3-4 hrs",
    examWeight: "Very High (Part I CNN/pipeline MCQs, Part III Conv/Pool arithmetic)",
    summary: "Learn why CNNs beat MLPs on images, compute 2D convolutions and Max/Avg pooling by hand, master the output size formula floor((n+2p-k)/S)+1, count Conv2d parameters, and understand BatchNorm and ResNets.",
    learningGoals: [
      "Explain why CNNs outperform MLPs on images (local connectivity, weight sharing, spatial structure, translation equivariance).",
      "Compute 2D convolution, Max Pooling, and Average Pooling with padding $p$ and stride $S$ by hand.",
      "Apply $H_{\\text{out}} = \\lfloor (H_{\\text{in}} + 2p - k)/S \\rfloor + 1$ and parameter count $C_{\\text{out}}(C_{\\text{in}}k^2 + 1)$.",
      "Order a CNN pipeline correctly and explain how ResNet skip connections solve the degradation problem."
    ],
    resources: [
      { label: "Lecture 8 Slides: CNNs", path: "../course_materials/08_CNNs/Lecture8_CNN.pdf", type: "pdf" },
      { label: "Exercise Sheet 9: CNNs", path: "../course_materials/08_CNNs/exercises9-convolutional-neural-networks.pdf", type: "pdf" },
      { label: "Exercise 9 Solutions", path: "../course_materials/08_CNNs/exercises9-convolutional-neural-networks_solution.pdf", type: "pdf" },
      { label: "Day 8 Study Notes", path: "../study_notes/08_CNNs.md", type: "md" }
    ],
    visualizer: "conv-pool",
    videos: [
      {
        title: "But what is a convolution?",
        channel: "3Blue1Brown",
        youtubeId: "KuXjwB4LzSA",
        duration: "23:02",
        whatToFocusOn: "Visualizing sliding kernels over 2D image grids (focus on the 2D image kernel intuition)."
      },
      {
        title: "How Blurs & Filters Work - Computerphile",
        channel: "Computerphile",
        youtubeId: "C_zFhWdM4ic",
        duration: "6:45",
        whatToFocusOn: "Pixel-level intuition for 2D kernel weighted sums, edge detection, and padding."
      },
      {
        title: "Lecture 5 | Convolutional Neural Networks",
        channel: "Stanford University School of Engineering",
        youtubeId: "bNb2fEVKeEo",
        duration: "1:15:35",
        whatToFocusOn: "First 35 minutes on spatial dimensions, stride, padding, and pooling layers."
      }
    ],
    sections: [
      {
        id: "d8-s1",
        title: "1. Why CNNs Beat MLPs on Images",
        intuition: "Flattening a $128 \\times 128$ RGB image throws away 2D geometry and creates 49 million weights in one hidden layer. CNNs slide one small $k\\times k$ detector across the whole image.",
        content:
          "A $3 \\times 128 \\times 128$ RGB image has $49{,}152$ inputs. An MLP with $1{,}000$ hidden units needs $\\approx 49$ million parameters in layer 1 alone, destroys 2D pixel adjacency, and must re-learn edge detectors at every pixel.\n\n" +
          "**CNNs fix this with:**\n" +
          "- **Local connectivity:** Each output depends only on a small $k \\times k$ patch.\n" +
          "- **Weight sharing:** The same kernel slides across all positions $\\implies$ **translation equivariance**.\n" +
          "- **Structured channels:** Convolutions process $C_{\\text{in}}$ channels with $C_{\\text{in}} \\times k \\times k$ filters (not flattened).\n" +
          "- **Receptive field note:** A single early conv layer only sees local patches; relating distant pixels requires stacking deeper layers/pooling.",
        workedExample:
          "Compare parameter counts on a $3 \\times 64 \\times 64$ RGB image ($12{,}288$ inputs):\n" +
          "- **MLP (`nn.Linear(12288, 512)`):** $512 \\times (12{,}288 + 1) = 6{,}291{,}968$ parameters!\n" +
          "- **CNN (`nn.Conv2d(3, 16, kernel_size=3, padding=1)`):** $16 \\times (3 \\times 3 \\times 3 + 1) = 16 \\times 28 = 448$ parameters (over **14,000x fewer**!).",
        diagram:
          '<svg viewBox="0 0 420 150" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="MLP flattening vs CNN sliding kernel">' +
          '<rect x="18" y="25" width="76" height="76" fill="none" stroke="currentColor" stroke-width="1.5"/>' +
          '<line x1="18" y1="50" x2="94" y2="50" stroke="currentColor" stroke-opacity="0.3"/>' +
          '<line x1="18" y1="75" x2="94" y2="75" stroke="currentColor" stroke-opacity="0.3"/>' +
          '<line x1="43" y1="25" x2="43" y2="101" stroke="currentColor" stroke-opacity="0.3"/>' +
          '<line x1="68" y1="25" x2="68" y2="101" stroke="currentColor" stroke-opacity="0.3"/>' +
          '<rect x="18" y="25" width="50" height="50" fill="#38bdf8" fill-opacity="0.2" stroke="#38bdf8" stroke-width="2"/>' +
          '<text x="56" y="122" text-anchor="middle" font-size="11" fill="currentColor">Input (H x W)</text>' +
          '<path d="M 98 52 L 175 62" fill="none" stroke="#38bdf8" stroke-width="2"/>' +
          '<text x="136" y="45" text-anchor="middle" font-size="10.5" fill="#38bdf8" font-weight="600">Shared k x k</text>' +
          '<rect x="180" y="38" width="54" height="54" fill="#a855f7" fill-opacity="0.15" stroke="#a855f7" stroke-width="1.8"/>' +
          '<text x="207" y="110" text-anchor="middle" font-size="10.5" fill="#a855f7">Feature Map</text>' +
          '<text x="260" y="70" font-size="11" fill="currentColor" font-weight="600">vs MLP:</text>' +
          '<rect x="310" y="22" width="18" height="90" fill="#f59e0b" fill-opacity="0.2" stroke="#f59e0b" stroke-width="1.5"/>' +
          '<text x="366" y="64" font-size="10.5" fill="#f59e0b">Flattens 2D</text>' +
          '<text x="366" y="79" font-size="10.5" fill="#f59e0b">49M weights!</text>' +
          '</svg>',
        diagramCaption: "CNNs slide one shared k x k filter across the 2D grid (translation equivariant), whereas MLPs flatten pixels and lose spatial structure.",
        examTip: "Watch out for this common trap: CNNs do NOT see how distant non-adjacent pixels relate in a single early conv layer!",
        inlineQuizzes: [
          {
            id: "d8-q1",
            type: "single",
            topic: "CNNs vs MLPs",
            prompt: "Which property of a 2D convolutional layer means that shifting the input image by 2 pixels shifts the output feature map by 2 pixels?",
            options: [
              { id: "A", text: "Translation equivariance" },
              { id: "B", text: "Over-parameterization" },
              { id: "C", text: "Gradient clipping" },
              { id: "D", text: "Autoregression" }
            ],
            correct: ["A"],
            hint: "Check Lecture 8 slide 18: 'Why Convolution Suits Images'.",
            explanation: "Weight sharing across all spatial positions gives convolution translation equivariance."
          },
          {
            id: "d8-q1b",
            type: "multi",
            topic: "CNN Advantages",
            prompt: "Why are CNNs preferred over MLPs for image classification? (Select 1 to 3)",
            options: [
              { id: "A", text: "Local connectivity + weight sharing dramatically reduce parameter count." },
              { id: "B", text: "They preserve 2D spatial neighborhood structure." },
              { id: "C", text: "A single early conv layer directly connects opposite corners of a 1024x1024 image." },
              { id: "D", text: "They process input channels with structured filters rather than flattening immediately." }
            ],
            correct: ["A", "B", "D"],
            hint: "Check the receptive field of a single $3\\times 3$ conv layer.",
            explanation: "A, B, and D are true. C is false: a single early conv layer only sees a local $k\\times k$ patch."
          }
        ]
      },
      {
        id: "d8-s2",
        title: "2. 2D Convolution, Padding, Stride & Output Size",
        intuition: "Pad the input with $p$ zeros on each side, slide the $k\\times k$ kernel by stride $S$, multiply overlapping numbers, and sum them up.",
        content:
          "**Single-channel 2D Convolution:**\n" +
          "$$O_{i,j} = \\sum_{m=0}^{k-1}\\sum_{n=0}^{k-1} I_{iS+m,\\,jS+n}\\cdot K_{m,n} + b$$\n" +
          "**Output Spatial Size Formula (applies to BOTH Conv2d and Pooling!):**\n" +
          "$$H_{\\text{out}} = \\left\\lfloor \\frac{H_{\\text{in}} + 2p - k}{S} \\right\\rfloor + 1, \\qquad W_{\\text{out}} = \\left\\lfloor \\frac{W_{\\text{in}} + 2p - k}{S} \\right\\rfloor + 1$$\n" +
          "- **Same-size padding** ($S=1$, odd $k$): $p = (k-1)/2$ (so $p=1$ for $3\\times 3$, $p=2$ for $5\\times 5$).\n" +
          "- **Multi-channel `nn.Conv2d(C_in, C_out, k)`:** Weight shape is $(C_{\\text{out}}, C_{\\text{in}}, k, k)$, trainable parameters $= C_{\\text{out}}(C_{\\text{in}} k^2 + 1)$ (or $C_{\\text{out}} C_{\\text{in}} k^2$ if `bias=False`).",
        workedExample:
          "Apply `Conv2d(1, 1, k=2, p=1, S=2, bias=False)` with $K = \\begin{pmatrix}1 & 0\\\\ 0 & 2\\end{pmatrix}$ to $I = \\begin{pmatrix}3 & 1\\\\ 4 & 2\\end{pmatrix}$.\n" +
          "1. **Output size:** $H_{\\text{out}} = \\lfloor (2 + 2(1) - 2)/2 \\rfloor + 1 = 2 \\implies 2\\times 2$.\n" +
          "2. **Pad $I$ with 1 border of zeros ($4\\times 4$):** $\\begin{pmatrix}0&0&0&0\\\\0&3&1&0\\\\0&4&2&0\\\\0&0&0&0\\end{pmatrix}$.\n" +
          "3. **Slide by $S=2$:**\n" +
          "   - Top-left $(0,0)$: $0(1)+0(0)+0(0)+3(2) = 6$.\n" +
          "   - Top-right $(0,2)$: $0(1)+0(0)+1(0)+0(2) = 0$.\n" +
          "   - Bottom-left $(2,0)$: $0(1)+4(0)+0(0)+0(2) = 0$.\n" +
          "   - Bottom-right $(2,2)$: $2(1)+0(0)+0(0)+0(2) = 2$.\n" +
          "Result: $\\begin{pmatrix}6 & 0\\\\ 0 & 2\\end{pmatrix}$.",
        diagram:
          '<svg viewBox="0 0 420 145" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Padded 4x4 grid with 2x2 kernel stride 2">' +
          '<rect x="24" y="16" width="112" height="112" fill="none" stroke="currentColor" stroke-width="1.5"/>' +
          '<rect x="24" y="16" width="56" height="56" fill="#38bdf8" fill-opacity="0.22" stroke="#38bdf8" stroke-width="2"/>' +
          '<rect x="80" y="16" width="56" height="56" fill="#22c55e" fill-opacity="0.16" stroke="#22c55e" stroke-dasharray="3 2" stroke-width="1.5"/>' +
          '<text x="80" y="140" text-anchor="middle" font-size="11" fill="currentColor">Padded Input (H + 2p)</text>' +
          '<path d="M 155 72 L 225 72" fill="none" stroke="currentColor" stroke-width="2" marker-end="url(#arrow)"/>' +
          '<text x="190" y="64" text-anchor="middle" font-size="10.5" fill="#f59e0b" font-weight="600">k=2, S=2</text>' +
          '<rect x="245" y="42" width="60" height="60" fill="none" stroke="#a855f7" stroke-width="1.8"/>' +
          '<line x1="275" y1="42" x2="275" y2="102" stroke="#a855f7" stroke-opacity="0.5"/>' +
          '<line x1="245" y1="72" x2="305" y2="72" stroke="#a855f7" stroke-opacity="0.5"/>' +
          '<text x="275" y="120" text-anchor="middle" font-size="11" fill="#a855f7">Output (2 x 2)</text>' +
          '</svg>',
        diagramCaption: "Pad first to size H + 2p, then slide the k x k window by stride S to get floor((H + 2p - k)/S) + 1 output cells.",
        examTip: "Always pad the grid FIRST when solving Conv/Pool questions by hand, then check $H_{\\text{out}}$ before computing each cell!",
        inlineQuizzes: [
          {
            id: "d8-q2",
            type: "input",
            topic: "Conv2d Output Size",
            prompt: "An input feature map has size $H_{\\text{in}} = 28$. We apply a $k = 5$ kernel with padding $p = 2$ and stride $S = 1$. What is $H_{\\text{out}}$?",
            acceptedAnswers: ["28"],
            placeholder: "Enter an integer",
            hint: "Use $\\lfloor (28 + 2(2) - 5)/1 \\rfloor + 1$.",
            explanation: "$\\lfloor (28 + 4 - 5)/1 \\rfloor + 1 = 27 + 1 = 28$ (this is LeNet-5's first layer!)."
          },
          {
            id: "d8-q2b",
            type: "input",
            topic: "Conv2d Parameter Count",
            prompt: "How many trainable parameters are in `nn.Conv2d(3, 8, kernel_size=3, bias=True)`?",
            acceptedAnswers: ["224"],
            placeholder: "Enter an integer",
            hint: "Use $C_{\\text{out}}(C_{\\text{in}} k^2 + 1)$.",
            explanation: "$8 \\times (3 \\times 3^2 + 1) = 8 \\times 28 = 224$."
          }
        ]
      },
      {
        id: "d8-s3",
        title: "3. Pooling & Standard CNN Pipeline Order",
        intuition: "Pooling shrinks spatial size with ZERO learnable parameters by taking the max or average of each window. A CNN always does Conv -> Pool -> Flatten -> Dense Classifier.",
        content:
          "- **Max Pooling (`MaxPool2d`):** Returns $\\max$ in each $k\\times k$ window.\n" +
          "- **Average Pooling (`AvgPool2d`):** Returns mean in each $k\\times k$ window.\n" +
          "- **Global Average Pooling (`AdaptiveAvgPool2d(1)`):** Averages each $C\\times H\\times W$ map to a $C$-vector.\n" +
          "- **Parameters:** Pooling has **0 learnable parameters** and operates on each channel independently.\n\n" +
          "**Standard Pipeline Order:** `Conv2d` $\\to$ `BatchNorm2d` $\\to$ `ReLU` $\\to$ `Pooling` $\\to$ `Flatten` (or Global Avg Pool) $\\to$ `Linear` (dense classifier is always last!).",
        workedExample:
          "Given $A = \\begin{pmatrix} 2 & 0 & 1 \\\\ 1 & 3 & 2 \\\\ 0 & 4 & 1 \\end{pmatrix}$ and $2\\times 2$ pooling with $S=1, p=0$ ($H_{\\text{out}} = 2$):\n" +
          "- **MaxPool2d:** top-left $\\max(2,0,1,3)=3$, top-right $\\max(0,1,3,2)=3$, bottom-left $\\max(1,3,0,4)=4$, bottom-right $\\max(3,2,4,1)=4 \\implies \\begin{pmatrix}3&3\\\\4&4\\end{pmatrix}$.\n" +
          "- **AvgPool2d:** $\\begin{pmatrix}(2+0+1+3)/4 & (0+1+3+2)/4 \\\\ (1+3+0+4)/4 & (3+2+4+1)/4\\end{pmatrix} = \\begin{pmatrix}1.5 & 1.5 \\\\ 2.0 & 2.5\\end{pmatrix}$.",
        diagram:
          '<svg viewBox="0 0 420 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Standard CNN pipeline order">' +
          '<rect x="8" y="28" width="66" height="40" rx="6" fill="none" stroke="#38bdf8" stroke-width="1.8"/>' +
          '<text x="41" y="52" text-anchor="middle" font-size="10.5" fill="#38bdf8" font-weight="600">Conv2d</text>' +
          '<path d="M 74 48 L 90 48" stroke="currentColor" stroke-width="1.5"/>' +
          '<rect x="90" y="28" width="66" height="40" rx="6" fill="none" stroke="#22c55e" stroke-width="1.8"/>' +
          '<text x="123" y="52" text-anchor="middle" font-size="10.5" fill="#22c55e" font-weight="600">BN+ReLU</text>' +
          '<path d="M 156 48 L 172 48" stroke="currentColor" stroke-width="1.5"/>' +
          '<rect x="172" y="28" width="62" height="40" rx="6" fill="none" stroke="#a855f7" stroke-width="1.8"/>' +
          '<text x="203" y="52" text-anchor="middle" font-size="10.5" fill="#a855f7" font-weight="600">Pool</text>' +
          '<path d="M 234 48 L 250 48" stroke="currentColor" stroke-width="1.5"/>' +
          '<rect x="250" y="28" width="68" height="40" rx="6" fill="none" stroke="currentColor" stroke-width="1.5"/>' +
          '<text x="284" y="52" text-anchor="middle" font-size="10.5" fill="currentColor" font-weight="600">Flatten</text>' +
          '<path d="M 318 48 L 334 48" stroke="currentColor" stroke-width="1.5"/>' +
          '<rect x="334" y="28" width="76" height="40" rx="6" fill="none" stroke="#f59e0b" stroke-width="1.8"/>' +
          '<text x="372" y="52" text-anchor="middle" font-size="10.5" fill="#f59e0b" font-weight="600">Linear</text>' +
          '</svg>',
        diagramCaption: "Canonical CNN pipeline: Conv2d -> BatchNorm2d -> ReLU -> Pooling -> Flatten/GAP -> Linear classifier (always last!).",
        examTip: "Remember: Conv comes BEFORE Pooling, Flatten comes AFTER Pooling, and the Dense Classifier is ALWAYS last.",
        inlineQuizzes: [
          {
            id: "d8-q3",
            type: "multi",
            topic: "CNN Pipeline & Pooling",
            prompt: "Which of the following statements about Pooling and CNN pipelines are TRUE? (Select 1 to 3)",
            options: [
              { id: "A", text: "A convolutional layer typically comes before a pooling layer." },
              { id: "B", text: "The dense classifier (`nn.Linear`) is the last component in a standard CNN classifier." },
              { id: "C", text: "A $2\\times 2$ MaxPool2d layer has $4$ learnable parameters per channel." },
              { id: "D", text: "Global Average Pooling converts a $(C, H, W)$ feature map into a vector of length $C$." }
            ],
            correct: ["A", "B", "D"],
            hint: "Does pooling have any weights to learn?",
            explanation: "A, B, and D are true. C is false: pooling layers have 0 learnable parameters."
          },
          {
            id: "d8-q3b",
            type: "single",
            topic: "Pooling Output Size",
            prompt: "A $4\\times 4$ feature map is passed through `nn.MaxPool2d(kernel_size=2, stride=2, padding=1)`. What is the output size?",
            options: [
              { id: "A", text: "$2 \\times 2$" },
              { id: "B", text: "$3 \\times 3$" },
              { id: "C", text: "$4 \\times 4$" },
              { id: "D", text: "$5 \\times 5$" }
            ],
            correct: ["B"],
            hint: "Use $\\lfloor (4 + 2(1) - 2)/2 \\rfloor + 1$.",
            explanation: "$\\lfloor (4 + 2 - 2)/2 \\rfloor + 1 = \\lfloor 4/2 \\rfloor + 1 = 3$, so $3\\times 3$."
          }
        ]
      },
      {
        id: "d8-s4",
        title: "4. Data Augmentation & Batch Normalization",
        intuition: "Augmentation creates varied training images (only at train time!). BatchNorm stabilizes each channel's mean and variance across the minibatch and spatial grid.",
        content:
          "- **Data Augmentation:** Only on training data (`train_tf`), never on test data (`test_tf`)! Must preserve labels (don't flip `6` upside down into `9`!).\n" +
          "- **BatchNorm (`nn.BatchNorm2d`):** Normalizes each channel $c$ across $(N, H, W)$:\n" +
          "$$\\mu_c = \\frac{1}{NHW}\\sum_{i,x,y} X_{i,c,x,y}, \\quad \\sigma_c^2 = \\frac{1}{NHW}\\sum_{i,x,y}(X_{i,c,x,y}-\\mu_c)^2, \\quad Y_{i,c,x,y} = \\gamma_c \\frac{X_{i,c,x,y}-\\mu_c}{\\sqrt{\\sigma_c^2+\\epsilon}} + \\beta_c$$\n" +
          "- **Usual block:** `Conv2d(..., bias=False)` $\\to$ `BatchNorm2d` $\\to$ `ReLU`. (`bias=False` because $\\beta_c$ already shifts!)\n" +
          "- **Train vs Eval:** `model.train()` uses minibatch $\\mu_c, \\sigma_c^2$ and updates running averages; `model.eval()` uses stored running averages.",
        workedExample:
          "Suppose channel $c=0$ across $N=1, H=2, W=2$ ($NHW=4$) has values $[1, 3, 5, 7]$.\n" +
          "1. $\\mu_c = (1+3+5+7)/4 = 4.0$.\n" +
          "2. $\\sigma_c^2 = ((1-4)^2 + (3-4)^2 + (5-4)^2 + (7-4)^2)/4 = (9+1+1+9)/4 = 5.0$.\n" +
          "3. With $\\gamma_c=1, \\beta_c=0, \\epsilon\\approx 0$: normalized values are $\\frac{[-3, -1, 1, 3]}{\\sqrt{5}} \\approx [-1.34, -0.45, 0.45, 1.34]$.",
        examTip: "Know why `bias=False` is used in `Conv2d` right before `BatchNorm2d`: BatchNorm's learnable $\\beta_c$ offset already plays the role of bias!",
        inlineQuizzes: [
          {
            id: "d8-q4",
            type: "single",
            topic: "BatchNorm2d",
            prompt: "Why is `bias=False` commonly set on a `Conv2d` layer immediately preceding `nn.BatchNorm2d`?",
            options: [
              { id: "A", text: "PyTorch crashes if `Conv2d` has a bias before `BatchNorm2d`" },
              { id: "B", text: "BatchNorm subtracts the channel mean $\\mu_c$ (cancelling any constant bias) and adds its own learnable shift $\\beta_c$" },
              { id: "C", text: "Setting `bias=False` doubles the spatial resolution" },
              { id: "D", text: "Because BatchNorm has zero learnable parameters" }
            ],
            correct: ["B"],
            hint: "Think about what happens to $(X + b) - \\mathbb{E}[X + b]$.",
            explanation: "Subtracting $\\mu_c$ cancels any constant bias $b$, and $\\beta_c$ provides the learnable shift."
          },
          {
            id: "d8-q4b",
            type: "multi",
            topic: "Data Augmentation & Modes",
            prompt: "Which statements about Data Augmentation and BatchNorm are TRUE? (Select 1 to 3)",
            options: [
              { id: "A", text: "Data augmentation should be applied only to the training set, not the test set." },
              { id: "B", text: "In `model.eval()`, BatchNorm uses stored running mean and variance instead of minibatch statistics." },
              { id: "C", text: "Horizontal flipping is safe for MNIST digit `2` because it remains a `2`." },
              { id: "D", text: "BatchNorm has learnable scale $\\gamma_c$ and shift $\\beta_c$ per channel." }
            ],
            correct: ["A", "B", "D"],
            hint: "What does a flipped `2` look like?",
            explanation: "A, B, and D are true. C is false: horizontal flipping turns `2` into a backwards non-digit."
          }
        ]
      },
      {
        id: "d8-s5",
        title: "5. Residual Networks (ResNets) & Skip Connections",
        intuition: "Stacking 50+ plain layers makes training error go UP (the degradation problem). ResNets add a skip connection $\\mathbf{y} = F(\\mathbf{x}) + \\mathbf{x}$ so gradients have a direct highway back to early layers.",
        content:
          "- **The Degradation Problem:** Deeper plain CNNs have *higher training error* than shallower ones — an **optimization problem**, NOT overfitting!\n" +
          "- **Residual Block:** Learns the residual $F(\\mathbf{x}) = H(\\mathbf{x}) - \\mathbf{x}$ and outputs $\\mathbf{y} = F(\\mathbf{x}) + \\mathbf{x}$.\n" +
          "- **Gradient Highway:**\n" +
          "$$\\frac{\\partial\\mathcal{L}}{\\partial\\mathbf{x}} = \\frac{\\partial\\mathcal{L}}{\\partial\\mathbf{y}}\\left(1 + \\frac{\\partial F}{\\partial\\mathbf{x}}\\right)$$\n" +
          "The $+1$ term lets gradients flow straight back even if $\\frac{\\partial F}{\\partial\\mathbf{x}}$ is tiny.\n" +
          "- **Shape Mismatch:** If stride $S=2$ halves $(H, W)$ or changes channels, the shortcut uses a $1\\times 1$ convolution with stride 2 to match shapes.",
        workedExample:
          "Suppose 10 plain layers each shrink the gradient by $0.5$: $0.5^{10} \\approx 0.00098$ (vanished!).\n" +
          "In 10 residual blocks, even if $\\frac{\\partial F}{\\partial\\mathbf{x}} \\approx 0$, the $+1$ shortcut keeps $\\prod (1 + 0) = 1.0$, preserving gradient flow to layer 1!",
        diagram:
          '<svg viewBox="0 0 420 130" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="ResNet residual block">' +
          '<rect x="16" y="45" width="44" height="32" rx="5" fill="none" stroke="currentColor" stroke-width="1.5"/>' +
          '<text x="38" y="65" text-anchor="middle" font-size="11" fill="currentColor" font-weight="600">x</text>' +
          '<path d="M 60 61 L 95 61" stroke="currentColor" stroke-width="1.5"/>' +
          '<rect x="95" y="42" width="160" height="38" rx="6" fill="none" stroke="#38bdf8" stroke-width="1.8"/>' +
          '<text x="175" y="65" text-anchor="middle" font-size="10.5" fill="#38bdf8" font-weight="600">F(x): Conv-BN-ReLU-Conv-BN</text>' +
          '<path d="M 76 61 L 76 20 L 295 20 L 295 47" fill="none" stroke="#22c55e" stroke-width="2.2"/>' +
          '<text x="185" y="14" text-anchor="middle" font-size="10.5" fill="#22c55e" font-weight="600">Identity Skip (+x)</text>' +
          '<path d="M 255 61 L 281 61" stroke="currentColor" stroke-width="1.5"/>' +
          '<circle cx="295" cy="61" r="14" fill="none" stroke="#a855f7" stroke-width="2"/>' +
          '<text x="295" y="65" text-anchor="middle" font-size="14" fill="#a855f7" font-weight="700">+</text>' +
          '<path d="M 309 61 L 340 61" stroke="currentColor" stroke-width="1.5"/>' +
          '<rect x="340" y="45" width="64" height="32" rx="5" fill="none" stroke="#f59e0b" stroke-width="1.8"/>' +
          '<text x="372" y="65" text-anchor="middle" font-size="10.5" fill="#f59e0b" font-weight="600">ReLU(y)</text>' +
          '</svg>',
        diagramCaption: "Residual block adds input x directly to F(x) so gradients bypass vanishing layers via the +1 shortcut.",
        examTip: "Remember: ResNet skip connections solve the degradation problem (an optimization issue), NOT overfitting!",
        inlineQuizzes: [
          {
            id: "d8-q5",
            type: "single",
            topic: "ResNets",
            prompt: "What problem do ResNet skip connections ($F(\\mathbf{x}) + \\mathbf{x}$) primarily solve?",
            options: [
              { id: "A", text: "The degradation problem (deeper plain networks failing to optimize training error)" },
              { id: "B", text: "Label noise in MNIST" },
              { id: "C", text: "Lack of GPU memory for minibatches" },
              { id: "D", text: "Tokenizing text into integers" }
            ],
            correct: ["A"],
            hint: "Check Lecture 8 slide 48: 'It is not overfitting... It is an optimisation problem.'",
            explanation: "Skip connections make the identity mapping easy to learn and give gradients a $+1$ shortcut, solving the degradation problem."
          }
        ]
      }
    ],
    codeExamples: [
      {
        title: "Complete CNN Classifier & Parameter Count (Lecture 8)",
        badge: "Lecture 8",
        description: "End-to-end CNN from Lecture 8 slide 55 for 32x32 RGB images using Conv2d, BatchNorm2d, MaxPool2d, AdaptiveAvgPool2d, and Linear.",
        code:
          "import torch\n" +
          "import torch.nn as nn\n\n" +
          "model = nn.Sequential(\n" +
          "    nn.Conv2d(3, 16, kernel_size=3, padding=1),\n" +
          "    nn.BatchNorm2d(16), nn.ReLU(),\n" +
          "    nn.MaxPool2d(2),\n" +
          "    nn.Conv2d(16, 32, kernel_size=3, padding=1),\n" +
          "    nn.BatchNorm2d(32), nn.ReLU(),\n" +
          "    nn.AdaptiveAvgPool2d(1), nn.Flatten(),\n" +
          "    nn.Linear(32, 10)\n" +
          ")\n\n" +
          "x = torch.randn(8, 3, 32, 32)\n" +
          "out = model(x)\n" +
          "total_params = sum(p.numel() for p in model.parameters())\n" +
          "print('Output shape:', out.shape)\n" +
          "print('Total trainable params:', total_params)",
        walkthrough: [
          "Conv2d(3, 16, k=3, p=1) preserves 32x32 because (32 + 2 - 3)/1 + 1 = 32.",
          "MaxPool2d(2) defaults to stride=2, halving 32x32 to 16x16 with 0 parameters.",
          "AdaptiveAvgPool2d(1) + Flatten() turns (N, 32, 16, 16) into (N, 32) before nn.Linear(32, 10)."
        ]
      },
      {
        title: "Hand-Verified Conv2d, AvgPool2d & MaxPool2d",
        badge: "Arithmetic Check",
        description: "Verify hand-computed 2D convolution, average pooling, and max pooling on a 3x3 matrix.",
        code:
          "import torch\n" +
          "import torch.nn as nn\n\n" +
          "A = torch.tensor([[[[2., 0., 1.],\n" +
          "                    [1., 3., 2.],\n" +
          "                    [0., 4., 1.]]]])\n" +
          "conv = nn.Conv2d(1, 1, kernel_size=2, stride=1, padding=0, bias=False)\n" +
          "with torch.no_grad():\n" +
          "    conv.weight[:] = torch.tensor([[[[1., 0.], [-1., 2.]]]])\n\n" +
          "print('Conv2d output:\\n', conv(A).detach()[0, 0])\n" +
          "print('AvgPool2d (k=2, S=1, p=0):\\n', nn.AvgPool2d(2, stride=1)(A)[0, 0])\n" +
          "print('MaxPool2d (k=2, S=1, p=0):\\n', nn.MaxPool2d(2, stride=1)(A)[0, 0])",
        walkthrough: [
          "Input shape is (N=1, C=1, H=3, W=3).",
          "Output shape is (3 + 0 - 2)/1 + 1 = 2x2 for all three operations."
        ]
      },
      {
        title: "ResNet Skip Connection Gradient Flow Check",
        badge: "ResNet",
        description: "Compare input gradient norm through 6 small-weight layers without vs with residual skip connections.",
        code:
          "import torch\n" +
          "import torch.nn as nn\n\n" +
          "torch.manual_seed(0)\n" +
          "layers = [nn.Linear(8, 8, bias=False) for _ in range(6)]\n" +
          "for l in layers:\n" +
          "    with torch.no_grad():\n" +
          "        l.weight *= 0.4\n\n" +
          "x_plain = torch.randn(4, 8, requires_grad=True)\n" +
          "h = x_plain\n" +
          "for l in layers:\n" +
          "    h = torch.relu(l(h))\n" +
          "h.sum().backward()\n\n" +
          "x_res = torch.tensor(x_plain.detach().numpy(), requires_grad=True)\n" +
          "hr = x_res\n" +
          "for l in layers:\n" +
          "    hr = torch.relu(l(hr)) + hr\n" +
          "hr.sum().backward()\n\n" +
          "print('6-layer Plain input grad norm:', round(torch.sqrt((x_plain.grad ** 2).sum()).item(), 6))\n" +
          "print('6-layer ResNet input grad norm:', round(torch.sqrt((x_res.grad ** 2).sum()).item(), 6))",
        walkthrough: [
          "In the 6-layer plain network, small weights cause the input gradient norm to decay sharply.",
          "With + hr skip connections, gradients flow straight back to the input."
        ]
      }
    ],
    practice: {
      mcqs: [
        {
          id: "d8-mcq1",
          topic: "CNN Shapes & Parameters",
          isNegativeStem: false,
          prompt: "Consider `conv = nn.Conv2d(in_channels=3, out_channels=16, kernel_size=3, stride=1, padding=1)` applied to `x = torch.randn(8, 3, 64, 64)`. Which statements are **correct**?",
          options: [
            { id: "A", text: "The output shape is `torch.Size([8, 16, 64, 64])`.", why: "True: p=(3-1)/2=1 preserves 64x64." },
            { id: "B", text: "`conv.weight.shape` is `torch.Size([16, 3, 3, 3])`.", why: "True: (C_out, C_in, k, k)." },
            { id: "C", text: "The total number of learnable parameters (with bias) is $448$.", why: "True: 16 * (3 * 3 * 3 + 1) = 16 * 28 = 448." },
            { id: "D", text: "The minibatch size $8$ changes the number of learnable parameters.", why: "False: parameter count is independent of batch size and image H, W." }
          ],
          correct: ["A", "B", "C"],
          explanation: "A, B, and C are all exact properties of `nn.Conv2d`."
        },
        {
          id: "d8-mcq2",
          topic: "BatchNorm & Augmentation",
          isNegativeStem: true,
          prompt: "Which of the following statements about BatchNorm and Data Augmentation is **NOT** correct?",
          options: [
            { id: "A", text: "Data augmentation should be applied only to the training set, not the test set.", why: "True: test_tf should not randomly distort test images." },
            { id: "B", text: "In `model.eval()`, BatchNorm uses stored running averages instead of the current minibatch's mean and variance.", why: "True: ensures single-image predictions don't depend on batchmates." },
            { id: "C", text: "Rotating an MNIST digit `6` by $180^\\circ$ is always a safe label-preserving augmentation.", why: "NOT correct (trap!): rotating 6 by 180 degrees turns it into a 9!" },
            { id: "D", text: "A `Conv2d` immediately before `BatchNorm2d` can set `bias=False` because BatchNorm's $\\beta_c$ acts as the bias.", why: "True: saves redundant parameters." }
          ],
          correct: ["C"],
          explanation: "Option C is false: augmentation must preserve the true label, and rotating 6 by 180 degrees creates a 9."
        },
        {
          id: "d8-mcq3",
          topic: "CNN Pipeline Order",
          isNegativeStem: false,
          prompt: "Which of the following are **true** about standard CNN classifier architectures?",
          options: [
            { id: "A", text: "Convolutional layers come before pooling layers.", why: "True: Conv extracts features, Pool downsamples." },
            { id: "B", text: "Flattening happens after pooling and before the dense classifier.", why: "True: turns (N, C, H, W) into (N, C*H*W)." },
            { id: "C", text: "Pooling layers have 0 learnable parameters.", why: "True: MaxPool and AvgPool have no weights." },
            { id: "D", text: "The dense `nn.Linear` classifier is placed before the first convolutional layer.", why: "False: dense classifier is always last." }
          ],
          correct: ["A", "B", "C"],
          explanation: "A, B, and C reflect the canonical CNN pipeline order."
        },
        {
          id: "d8-mcq4",
          topic: "ResNets & Degradation",
          isNegativeStem: true,
          prompt: "Which statement about Residual Networks (ResNets) is **NOT** correct?",
          options: [
            { id: "A", text: "The degradation problem means deeper plain networks can have higher training error than shallower ones.", why: "True: an optimization failure." },
            { id: "B", text: "Skip connections solve degradation by providing a $+1$ gradient highway.", why: "True: $\\frac{\\partial\\mathcal{L}}{\\partial\\mathbf{x}} = \\frac{\\partial\\mathcal{L}}{\\partial\\mathbf{y}}(1 + \\frac{\\partial F}{\\partial\\mathbf{x}})$." },
            { id: "C", text: "The degradation problem is caused by severe overfitting on the training set.", why: "NOT correct (trap!): overfitting lowers training error; degradation raises training error." },
            { id: "D", text: "When spatial size or channel count changes, a $1\\times 1$ stride-2 conv is used on the shortcut.", why: "True: matches tensor shapes for element-wise addition." }
          ],
          correct: ["C"],
          explanation: "Option C is false: degradation is an optimization problem (higher *training* error), not overfitting."
        },
        {
          id: "d8-mcq5",
          topic: "Spatial Dimension Formula",
          isNegativeStem: false,
          prompt: "An input of shape `(4, 8, 16, 16)` passes through `nn.Conv2d(8, 16, kernel_size=3, stride=2, padding=1)`. Which statements are **true**?",
          options: [
            { id: "A", text: "Output spatial size is $8 \\times 8$ because $\\lfloor(16+2-3)/2\\rfloor+1 = 8$.", why: "True: $\\lfloor 15/2 \\rfloor + 1 = 7 + 1 = 8$." },
            { id: "B", text: "Output tensor shape is `(4, 16, 8, 8)`.", why: "True: N=4, C_out=16, H_out=8, W_out=8." },
            { id: "C", text: "Learnable parameters (with bias) equal $1{,}168$.", why: "True: $16 \\times (8\\cdot 9 + 1) = 16 \\times 73 = 1{,}168$." },
            { id: "D", text: "Output spatial size is $9 \\times 9$.", why: "False: floor(15/2) is 7, not 8." }
          ],
          correct: ["A", "B", "C"],
          explanation: "Always take the floor of $(H_{\\text{in}} + 2p - k)/S$ before adding 1."
        }
      ],
      codeQuestions: [
        {
          id: "d8-code1",
          title: "Trace Feature Map Shapes & Parameter Counts",
          topic: "PyTorch CNN Shapes",
          marks: 10,
          prompt: "Given `x = torch.randn(4, 1, 28, 28)` and the layers below, state the output shape after each layer (`conv1`, `pool1`, `conv2`, `fc`) and total learnable parameters.",
          starterCode:
            "conv1 = nn.Conv2d(1, 6, kernel_size=5, padding=2)  # stride=1\n" +
            "pool1 = nn.MaxPool2d(kernel_size=2, stride=2)\n" +
            "conv2 = nn.Conv2d(6, 16, kernel_size=5, padding=0) # stride=1\n" +
            "fc = nn.Linear(16 * 10 * 10, 10)",
          hints: [
            "Use floor((H_in + 2p - k)/S) + 1 at each spatial layer.",
            "Remember Conv2d params = C_out * (C_in * k^2 + 1) and Linear params = out * (in + 1)."
          ],
          solution:
            "- `conv1(x)`: `(4, 6, 28, 28)`, params $= 6(1\\cdot 25 + 1) = 156$.\n" +
            "- `pool1`: `(4, 6, 14, 14)`, params $= 0$.\n" +
            "- `conv2`: $\\lfloor(14 + 0 - 5)/1\\rfloor + 1 = 10 \\implies$ `(4, 16, 10, 10)`, params $= 16(6\\cdot 25 + 1) = 2416$.\n" +
            "- `fc`: `(4, 10)`, params $= 10(1600 + 1) = 16010$.\n" +
            "- Total params $= 156 + 0 + 2416 + 16010 = 18582$.",
          solutionCode:
            "import torch\n" +
            "import torch.nn as nn\n" +
            "conv1 = nn.Conv2d(1, 6, kernel_size=5, padding=2)\n" +
            "pool1 = nn.MaxPool2d(kernel_size=2, stride=2)\n" +
            "conv2 = nn.Conv2d(6, 16, kernel_size=5, padding=0)\n" +
            "fc = nn.Linear(16 * 10 * 10, 10)\n" +
            "x = torch.randn(4, 1, 28, 28)\n" +
            "h = pool1(torch.relu(conv1(x)))\n" +
            "h = torch.relu(conv2(h))\n" +
            "out = fc(h.view(4, -1))\n" +
            "total = sum(p.numel() for m in [conv1, conv2, fc] for p in m.parameters())\n" +
            "print('out:', out.shape, 'total params:', total)"
        },
        {
          id: "d8-code2",
          title: "Fix CNN Classifier Flatten Dimension",
          topic: "CNN Shape Debugging",
          marks: 8,
          prompt: "The CNN below crashes at `self.fc(x)` for input `(4, 3, 32, 32)`. Find the bug and fix the `in_features` of `nn.Linear`.",
          starterCode:
            "import torch\n" +
            "import torch.nn as nn\n" +
            "net = nn.Sequential(\n" +
            "    nn.Conv2d(3, 8, kernel_size=3, padding=1),\n" +
            "    nn.MaxPool2d(2),\n" +
            "    nn.Flatten(),\n" +
            "    nn.Linear(8 * 32 * 32, 10)  # BUG!\n" +
            ")",
          hints: [
            "What is the spatial size after `MaxPool2d(2)` on a `32x32` feature map?",
            "Compute $8 \\times 16 \\times 16$."
          ],
          solution: "`MaxPool2d(2)` halves $32\\times 32$ to $16\\times 16$, so `Flatten()` outputs `(4, 8 * 16 * 16) = (4, 2048)`, not `8 * 32 * 32`.",
          solutionCode:
            "import torch\n" +
            "import torch.nn as nn\n" +
            "net = nn.Sequential(\n" +
            "    nn.Conv2d(3, 8, kernel_size=3, padding=1),\n" +
            "    nn.MaxPool2d(2),\n" +
            "    nn.Flatten(),\n" +
            "    nn.Linear(8 * 16 * 16, 10)\n" +
            ")\n" +
            "print('Fixed output shape:', net(torch.randn(4, 3, 32, 32)).shape)"
        },
        {
          id: "d8-code3",
          title: "Implement a Conv-BN-ReLU Block without Redundant Bias",
          topic: "BatchNorm2d",
          marks: 6,
          prompt: "Build a `Conv2d(16, 32, kernel_size=3, padding=1, bias=False)` -> `BatchNorm2d(32)` -> `ReLU` block and verify its parameter count is $32\\times(16\\cdot 9) + 2\\times 32 = 4672$.",
          starterCode:
            "import torch.nn as nn\n" +
            "block = nn.Sequential(\n" +
            "    # TODO\n" +
            ")",
          hints: [
            "Set `bias=False` on `Conv2d`.",
            "`BatchNorm2d(32)` has $2 \\times 32 = 64$ learnable parameters ($\\gamma_c$ and $\\beta_c$)."
          ],
          solution: "Conv2d contributes $32 \\times 16 \\times 9 = 4608$ params; BatchNorm2d contributes $64$ ($\\gamma$ and $\\beta$); total $= 4672$.",
          solutionCode:
            "import torch\n" +
            "import torch.nn as nn\n" +
            "block = nn.Sequential(\n" +
            "    nn.Conv2d(16, 32, kernel_size=3, padding=1, bias=False),\n" +
            "    nn.BatchNorm2d(32),\n" +
            "    nn.ReLU()\n" +
            ")\n" +
            "print('Params:', sum(p.numel() for p in block.parameters()))"
        }
      ],
      analyticQuestions: [
        {
          id: "d8-ana1",
          title: "Warmup: Hand-Computed 2D Convolution & Average Pooling",
          topic: "Conv & Pool Arithmetic",
          marks: 10,
          prompt: "Given the $3\\times 3$ matrix $A = \\begin{pmatrix} 2 & 0 & 1 \\\\ 1 & 3 & 2 \\\\ 0 & 4 & 1 \\end{pmatrix}$:\n1. Compute the $2\\times 2$ output of 2D convolution with kernel $K = \\begin{pmatrix} 1 & 0 \\\\ -1 & 2 \\end{pmatrix}$, stride $S=1$, padding $p=0$, bias $b=0$.\n2. Compute the $2\\times 2$ output of $2\\times 2$ Average Pooling on $A$ with stride $S=1$ and padding $p=0$.",
          hints: [
            "Use the Conv/Pool Grid Stepper visualizer above to check how windows slide.",
            "Average pooling divides the sum of each 2x2 window by 4."
          ],
          solution:
            "1. Conv output:\n- Top-left: $2(1)+0(0)+1(-1)+3(2) = 7$\n- Top-right: $0(1)+1(0)+3(-1)+2(2) = 1$\n- Bottom-left: $1(1)+3(0)+0(-1)+4(2) = 9$\n- Bottom-right: $3(1)+2(0)+4(-1)+1(2) = 1$\nResult: $\\begin{pmatrix} 7 & 1 \\\\ 9 & 1 \\end{pmatrix}$.\n\n" +
            "2. AvgPool output:\n- Top-left: $(2+0+1+3)/4 = 1.5$\n- Top-right: $(0+1+3+2)/4 = 1.5$\n- Bottom-left: $(1+3+0+4)/4 = 2.0$\n- Bottom-right: $(3+2+4+1)/4 = 2.5$\nResult: $\\begin{pmatrix} 1.5 & 1.5 \\\\ 2.0 & 2.5 \\end{pmatrix}$."
        },
        {
          id: "d8-ana2",
          title: "Standard: Padded Strided Max Pooling",
          topic: "Pooling with Padding",
          marks: 10,
          prompt: "Apply $2\\times 2$ Max Pooling with padding $p=1$ and stride $S=2$ to $B = \\begin{pmatrix} -2 & 4 & 1 \\\\ 3 & -1 & 5 \\\\ 0 & 2 & -3 \\end{pmatrix}$.\n1. Compute $H_{\\text{out}}$ using the formula.\n2. Write the zero-padded $5\\times 5$ matrix and compute the full output matrix.",
          hints: [
            "$H_{\\text{out}} = \\lfloor (3 + 2(1) - 2)/2 \\rfloor + 1 = 2$.",
            "Watch out for negative numbers next to zero padding: $\\max(-2, 0) = 0$!"
          ],
          solution:
            "1. $H_{\\text{out}} = \\lfloor (3 + 2 - 2)/2 \\rfloor + 1 = \\lfloor 3/2 \\rfloor + 1 = 2$, so output is $2\\times 2$.\n" +
            "2. Padded $5\\times 5$ has a border of 0s. Windows at stride $S=2$:\n" +
            "- Top-left $(0:2, 0:2)$: $\\max(0, 0, 0, -2) = 0$.\n" +
            "- Top-right $(0:2, 2:4)$: $\\max(0, 0, 4, 1) = 4$.\n" +
            "- Bottom-left $(2:4, 0:2)$: $\\max(0, 3, 0, 0) = 3$.\n" +
            "- Bottom-right $(2:4, 2:4)$: $\\max(-1, 5, 2, -3) = 5$.\nResult: $\\begin{pmatrix} 0 & 4 \\\\ 3 & 5 \\end{pmatrix}$."
        },
        {
          id: "d8-ana3",
          title: "Hard: Multi-Channel CNN Shape & Parameter Audit",
          topic: "CNN Architecture",
          marks: 14,
          prompt: "An RGB input batch of shape `(16, 3, 64, 64)` passes through:\n- `Conv2d(3, 12, k=5, p=2, S=1, bias=False)` -> `BatchNorm2d(12)` -> `ReLU`\n- `MaxPool2d(k=2, S=2)`\n- `Conv2d(12, 24, k=3, p=0, S=2, bias=True)` -> `ReLU`\n- `AdaptiveAvgPool2d(1)` -> `Flatten()` -> `Linear(24, 5)`\nCompute the output shape and trainable parameter count at **every** stage, and the grand total.",
          hints: [
            "`BatchNorm2d(C)` has $2C$ trainable parameters ($\\gamma_c, \\beta_c$).",
            "`AdaptiveAvgPool2d(1)` outputs `(16, 24, 1, 1)`."
          ],
          solution:
            "1. `Conv1`: shape `(16, 12, 64, 64)`, params $= 12 \\times 3 \\times 25 = 900$.\n" +
            "2. `BN1`: shape `(16, 12, 64, 64)`, params $= 2 \\times 12 = 24$.\n" +
            "3. `Pool1`: shape `(16, 12, 32, 32)`, params $= 0$.\n" +
            "4. `Conv2`: $\\lfloor(32+0-3)/2\\rfloor+1 = 15 \\implies$ `(16, 24, 15, 15)`, params $= 24(12\\cdot 9 + 1) = 2616$.\n" +
            "5. `GAP + Flatten`: `(16, 24)`, params $= 0$.\n" +
            "6. `Linear(24, 5)`: `(16, 5)`, params $= 5(24 + 1) = 125$.\n" +
            "**Total trainable parameters:** $900 + 24 + 2616 + 125 = 3{,}665$."
        }
      ]
    }
  };

  var day9 = {
    day: 9,
    slug: "day-9",
    title: "Mock Exam 1 (Exam Prep & Main Paper) + LLMs Bonus",
    shortTitle: "Mock 1 & LLMs",
    lecture: "Exam Prep + Lecture 9 (Non-Examinable)",
    examinable: false,
    estimatedHours: "3-4 hrs",
    examWeight: "Full 2-Hour Timed Practice + Non-Examinable LLM Bonus",
    summary: "Sit a timed 2-hour mock using the official practice & main exam papers on Bristol OneDrive, self-grade with the official solutions PDF, and optionally explore Lecture 9 (LLMs: Tokenization, Self-Attention, SFT & RLHF — formally non-examinable).",
    learningGoals: [
      "Complete a full 2-hour timed exam simulation using Exam_Prep.pdf / exam.pdf with only a non-programmable calculator and your draft A4 sheet.",
      "Identify any recurring weak spots across Part I (1-3 MCQs), Part II (PyTorch debugging), and Part III (Analytic math).",
      "(Optional Bonus, Non-Examinable) Understand tokenization, next-token softmax, causal masked self-attention, SFT, and RLHF."
    ],
    resources: [
      { label: "Exam Information (Rules & Format)", path: "../course_materials/00_Exam_Prep/Exam_Information.pdf", type: "pdf" },
      { label: "2025/26 Exam Prep Paper", path: "../course_materials/00_Exam_Prep/Exam_Prep.pdf", type: "pdf" },
      { label: "2025/26 Exam Prep Solutions", path: "../course_materials/00_Exam_Prep/Exam_Prep_Solution.pdf", type: "pdf" },
      { label: "2025/26 Main Exam Paper", path: "../course_materials/00_Exam_Prep/exam.pdf", type: "pdf" },
      { label: "2025/26 Main Exam Solutions", path: "../course_materials/00_Exam_Prep/exam-solutions.pdf", type: "pdf" },
      { label: "Lecture 9: LLMs (Non-Examinable)", path: "../course_materials/09_LLMs_Non_Examinable/Lecture9-LLMs.pdf", type: "pdf" },
      { label: "LLMs Lab Notebook (Non-Examinable)", path: "../course_materials/09_LLMs_Non_Examinable/MoAI_LLMs_Ex.ipynb", type: "ipynb" }
    ],
    visualizer: "exam-timer",
    videos: [
      {
        title: "Visualizing transformers and attention | Talk for TNG Big Tech Day '24",
        channel: "Grant Sanderson (3Blue1Brown)",
        youtubeId: "KJtZARuO3JY",
        duration: "31:15",
        whatToFocusOn: "Optional bonus from Lecture 9 slides: how embeddings, Q/K/V attention, and MLPs work inside a Transformer."
      }
    ],
    sections: [
      {
        id: "d9-s1",
        title: "1. Exam Format & 2-Hour Pacing Strategy",
        intuition: "Last year's exam was 3 hours; this year's exam is 2 hours for 100 marks. Pacing and strict 1-3 MCQ discipline are worth free marks.",
        content:
          "**Official Rules (`Exam_Information.pdf`):**\n" +
          "- **Duration:** 2 hours (120 min), **100 marks** total.\n" +
          "- **Part I (MCQs):** 4 options (A-D), **1 to 3** correct (never 0, never all 4). Exact match required!\n" +
          "- **Part II (PyTorch):** Tensor shapes, broadcasting, linear collapse, training loop debugging.\n" +
          "- **Part III (Analytic):** By-hand derivations & calculations (Normal equation, Backprop, Avg/Max pooling).\n" +
          "- **Allowed:** **1 double-sided handwritten A4 sheet** (no printing/sticking!) + **non-programmable calculator**.\n\n" +
          "**Recommended 2-Hour Pacing:** Part I (25 min) $\\to$ Part II (40 min) $\\to$ Part III (45 min) $\\to$ Final check (10 min).",
        workedExample:
          "Time-budget check for 100 marks in 120 minutes: aim for **~1.1 minutes per mark** (leaving 10 minutes at the end to verify $2\\times 2$ matrix inverse signs and negative-stem MCQs).",
        diagram:
          '<svg viewBox="0 0 420 78" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="120-minute exam pacing bar">' +
          '<rect x="10" y="22" width="83" height="32" fill="#38bdf8" fill-opacity="0.25" stroke="#38bdf8" stroke-width="1.5"/>' +
          '<text x="51" y="42" text-anchor="middle" font-size="10.5" fill="#38bdf8" font-weight="600">Part I: 25m</text>' +
          '<rect x="93" y="22" width="133" height="32" fill="#a855f7" fill-opacity="0.25" stroke="#a855f7" stroke-width="1.5"/>' +
          '<text x="159" y="42" text-anchor="middle" font-size="10.5" fill="#a855f7" font-weight="600">Part II: 40m</text>' +
          '<rect x="226" y="22" width="150" height="32" fill="#22c55e" fill-opacity="0.25" stroke="#22c55e" stroke-width="1.5"/>' +
          '<text x="301" y="42" text-anchor="middle" font-size="10.5" fill="#22c55e" font-weight="600">Part III: 45m</text>' +
          '<rect x="376" y="22" width="34" height="32" fill="#f59e0b" fill-opacity="0.25" stroke="#f59e0b" stroke-width="1.5"/>' +
          '<text x="393" y="42" text-anchor="middle" font-size="9.5" fill="#f59e0b" font-weight="600">10m</text>' +
          '<text x="210" y="70" text-anchor="middle" font-size="10.5" fill="currentColor">120 Minutes Total (100 Marks)</text>' +
          '</svg>',
        diagramCaption: "Stick to strict 25 / 40 / 45 / 10 minute blocks so a tough Part III integral never steals easy Part I/II marks.",
        examTip: "Always underline negative stems like 'is / are NOT correct' in Part I before reading options A-D.",
        inlineQuizzes: [
          {
            id: "d9-q1",
            type: "multi",
            topic: "Exam Rules",
            prompt: "Which of the following are allowed in the SEMT20003 exam? (Select 1 to 3)",
            options: [
              { id: "A", text: "One double-sided handwritten A4 sheet of notes" },
              { id: "B", text: "A non-programmable calculator" },
              { id: "C", text: "A printed A4 formula sheet with pasted screenshots" },
              { id: "D", text: "A programmable graphing calculator" }
            ],
            correct: ["A", "B"],
            hint: "Check Exam_Information.pdf 'Allowed material'.",
            explanation: "Only one double-sided *handwritten* A4 sheet (no printing or sticking) and a *non-programmable* calculator are permitted."
          }
        ]
      },
      {
        id: "d9-s2",
        title: "2. Mock Exam 1 Walkthrough & Self-Grading Strategy",
        intuition: "Attempt the paper completely on paper BEFORE opening any solution PDF. You can't un-know a solution once you've seen it!",
        content:
          "Open [Exam_Prep.pdf](../course_materials/00_Exam_Prep/Exam_Prep.pdf) (or [exam.pdf](../course_materials/00_Exam_Prep/exam.pdf)) via your course materials or Bristol OneDrive and start the 2-hour timer in the **Interactive Lab** tab.\n\n" +
          "**How to Approach the Paper:**\n" +
          "- **Part I (MCQs, 25 min):** 4 options (A-D), strictly 1 to 3 correct. Exact match required—re-read negative stems (`NOT` / `FALSE`) twice.\n" +
          "- **Part II (PyTorch, 40 min):** Check tensor shapes, right-aligned broadcasting, `keepdim=True`, linear collapse proofs, and training loop order.\n" +
          "- **Part III (Analytic, 45 min):** Show every intermediate step (`X^T X`, $2\\times 2$ determinant, pooling output size, backprop chain rule) for partial credit.\n" +
          "- **Self-Grading:** Once your 2-hour timer ends, self-grade using the official solutions PDF on Bristol OneDrive (`Exam_Prep_Solution.pdf` / `exam-solutions.pdf`).",
        workedExample:
          "Fresh Clone Check (Average Pooling on $4\\times 4$ with $k=2, S=1, p=1$):\n" +
          "$H_{\\text{out}} = \\lfloor (4 + 2(1) - 2)/1 \\rfloor + 1 = 5 \\implies 5\\times 5$ output. Always pad the grid with zeros first before averaging each $2\\times 2$ window!",
        examTip: "Check your own AvgPool and Normal Equation practice calculations using the Day 8 and Day 1 visualizers after you finish!",
        inlineQuizzes: [
          {
            id: "d9-q2",
            type: "input",
            topic: "Mock 1 Quick Check",
            prompt: "For Average Pooling on a $4\\times 4$ matrix with $k=2, S=1, p=1$, what is the spatial dimension $H_{\\text{out}}$ of the output?",
            acceptedAnswers: ["5", "5x5", "5 x 5"],
            placeholder: "Enter an integer",
            hint: "Use $\\lfloor (4 + 2(1) - 2)/1 \\rfloor + 1$.",
            explanation: "$\\lfloor (4 + 2 - 2)/1 \\rfloor + 1 = 5$, so the output is $5 \\times 5$."
          }
        ]
      },
      {
        id: "d9-s3",
        title: "3. [Bonus · Non-Examinable] LLMs: Tokenization & Self-Attention",
        intuition: "LLMs turn text into token IDs, embed them as vectors, and use self-attention ($QK^T/\\sqrt{d_k}$) so every token can look up relevant earlier tokens at any distance.",
        content:
          "**Note:** Lecture 9 is **formally non-examinable** (`Exam_Information.pdf`), included here for completeness.\n\n" +
          "- **Tokenization & Embeddings:** Text $\\to$ invertible token IDs $\\to$ $C \\times H$ lookup table $\\to$ $S \\times H$ matrix.\n" +
          "- **Language Modelling:** Autoregressive next-token classification with softmax over vocabulary $C$ and cross-entropy loss.\n" +
          "- **Scaled Dot-Product Attention:**\n" +
          "$$\\text{Attention}(Q, K, V) = \\text{softmax}\\left(\\frac{QK^T}{\\sqrt{d_k}}\\right)V$$\n" +
          "- **Causal Masking:** Sets future token scores to $-\\infty$ before softmax (`torch.triu(..., diagonal=1)`) so tokens only attend to themselves and earlier tokens.",
        workedExample:
          "For sequence length $S=3$, the upper-triangular causal mask sets positions $(0,1), (0,2), (1,2)$ to $-\\infty$. Since $e^{-\\infty} = 0$, token $0$ puts $100\\%$ attention weight on itself, token $1$ attends to $\\{0,1\\}$, and token $2$ attends to $\\{0,1,2\\}$.",
        examTip: "Non-examinable! Enjoy the intuition without stressing about memorizing this for the exam.",
        inlineQuizzes: [
          {
            id: "d9-q3",
            type: "single",
            topic: "LLMs (Non-Examinable)",
            prompt: "In causal masked self-attention during LLM training, what value is placed in future token positions BEFORE applying softmax?",
            options: [
              { id: "A", text: "$0$" },
              { id: "B", text: "$-\\infty$ (so `exp(-inf) = 0` after softmax)" },
              { id: "C", text: "$1$" },
              { id: "D", text: "$\\sqrt{d_k}$" }
            ],
            correct: ["B"],
            hint: "Remember $\\text{softmax}(0) \\neq 0$, whereas $\\exp(-\\infty) = 0$.",
            explanation: "Setting future scores to $-\\infty$ ensures their softmax attention weights become exactly $0$."
          }
        ]
      },
      {
        id: "d9-s4",
        title: "4. [Bonus · Non-Examinable] Post-Training: SFT & RLHF",
        intuition: "A raw next-token predictor just completes text—it doesn't know how to follow instructions or refuse harm. Post-training aligns it via Supervised Fine-Tuning (SFT) and RLHF.",
        content:
          "- **Supervised Fine-Tuning (SFT):** Trains on curated `(instruction, output)` pairs to imitate helpful step-by-step answers.\n" +
          "- **RLHF:** Humans rank multiple SFT outputs $\\to$ train a **reward model** $\\to$ update the LLM with reinforcement learning to maximize reward.\n" +
          "- **Human Cost:** High-quality alignment relies heavily on human labellers.",
        workedExample:
          "Pipeline: Pretrained base model (next-token prediction on web text) $\\to$ SFT on `(prompt, ideal response)` pairs $\\to$ RLHF using human preference rankings `(response A > response B)`.",
        examTip: "Non-examinable! Great context if you continue into AI/NLP units next year.",
        inlineQuizzes: [
          {
            id: "d9-q4",
            type: "single",
            topic: "LLM Post-Training (Bonus)",
            prompt: "What is the role of human rankings in RLHF?",
            options: [
              { id: "A", text: "To train a reward model that scores generated outputs" },
              { id: "B", text: "To replace the tokenizer" },
              { id: "C", text: "To compute the $2\\times 2$ matrix inverse" },
              { id: "D", text: "To disable dropout at test time" }
            ],
            correct: ["A"],
            hint: "Check Lecture 9 slide 32.",
            explanation: "Human preference rankings train a reward model, which then provides the reward signal for RL fine-tuning."
          }
        ]
      }
    ],
    codeExamples: [
      {
        title: "Causal Masked Self-Attention in PyTorch (Lecture 9 Bonus)",
        badge: "Non-Examinable",
        description: "Exact snippet from Lecture 9 slide 35 showing masked attention with -inf upper triangle.",
        code:
          "import torch\n\n" +
          "torch.manual_seed(0)\n" +
          "S, d_k = 4, 3\n" +
          "Q = torch.randn(S, d_k)\n" +
          "K = torch.randn(S, d_k)\n" +
          "V = torch.randn(S, d_k)\n\n" +
          "scores = Q @ K.T / (d_k ** 0.5)\n" +
          "mask = torch.triu(torch.ones(S, S, dtype=torch.bool), diagonal=1)\n" +
          "scores = scores.masked_fill(mask, float('-inf'))\n" +
          "A = torch.softmax(scores, dim=-1)\n" +
          "out = A @ V\n" +
          "print('Causal attention weights A:\\n', A)\n" +
          "print('Output shape:', out.shape)",
        walkthrough: [
          "Q @ K.T / sqrt(d_k) computes scaled similarity scores of shape (S, S).",
          "torch.triu(..., diagonal=1) masks strictly upper-triangular (future) positions with -inf.",
          "softmax(dim=-1) normalizes each row to sum to 1."
        ]
      },
      {
        title: "Normal Equation 2x2 Verification Script",
        badge: "Mock 1 Helper",
        description: "Verify Normal Equation X^T X and w* in PyTorch after finishing your by-hand derivation.",
        code:
          "import torch\n\n" +
          "x = torch.tensor([-2., -1., 1., 2.])\n" +
          "y = 2.5 * (x ** 4) - 5.0 * x\n" +
          "X = torch.stack([x ** 4, -x], dim=1)\n" +
          "XtX = X.T @ X\n" +
          "Xty = X.T @ y\n" +
          "w = torch.linalg.inv(XtX) @ Xty\n" +
          "print('X^T X:\\n', XtX)\n" +
          "print('w* =', w)",
        walkthrough: [
          "Symmetric x values make off-diagonal sums zero (X^T X is diagonal!).",
          "Always verify your by-hand 2x2 matrix inverse against torch.linalg.inv."
        ]
      }
    ],
    practice: {
      mcqs: [
        {
          id: "d9-mcq1",
          topic: "Mock 1 Prep Check",
          isNegativeStem: false,
          prompt: "Before opening the official solutions PDF on Bristol OneDrive, which of these Part I traps should you watch out for?",
          options: [
            { id: "A", text: "Selecting 0 or 4 options on a Part I MCQ (allowed range is strictly 1 to 3).", why: "True: 1 to 3 answers are always correct." },
            { id: "B", text: "Missing negative stems such as 'is / are NOT correct'.", why: "True: Part I MCQs frequently use negative stems." },
            { id: "C", text: "Confusing parameters (weights $\\mathbf{W}$) with hyperparameters (number of layers, hidden width).", why: "True: classic distinction tested in Part I." },
            { id: "D", text: "Studying Lecture 9 LLMs as high-priority examinable material.", why: "False: LLMs are formally non-examinable." }
          ],
          correct: ["A", "B", "C"],
          explanation: "A, B, and C are the top Part I pitfalls."
        },
        {
          id: "d9-mcq2",
          topic: "Parameters vs Hyperparameters",
          isNegativeStem: true,
          prompt: "In a 2-layer MLP trained with Adam, which of the following is **NOT** a hyperparameter?",
          options: [
            { id: "A", text: "The hidden layer width $H$", why: "Hyperparameter: chosen before training." },
            { id: "B", text: "The weight matrix $\\mathbf{W}^{(1)}$", why: "NOT a hyperparameter (correct!): $\\mathbf{W}^{(1)}$ is a learnable parameter." },
            { id: "C", text: "The learning rate $\\eta$", why: "Hyperparameter: tuned via validation." },
            { id: "D", text: "The dropout probability $p$", why: "Hyperparameter: architectural choice." }
          ],
          correct: ["B"],
          explanation: "Weights $\\mathbf{W}$ and biases $\\mathbf{b}$ are parameters learned by optimization; everything else here is a hyperparameter."
        },
        {
          id: "d9-mcq3",
          topic: "Optimization & Regularization",
          isNegativeStem: false,
          prompt: "Which of the following statements across Lectures 6-7 are **true**?",
          options: [
            { id: "A", text: "Traditional momentum with $\\mu=0.9, \\eta_{\\text{trad}}=0.05$ equals EMA momentum with $\\beta_1=0.9, \\eta_{\\text{avg}}=0.5$.", why: "True: $0.05/(1-0.9)=0.5$." },
            { id: "B", text: "AdamW decouples weight decay from $\\sqrt{\\langle g^2\\rangle}$.", why: "True: applies $-\\eta\\lambda w_i$ directly." },
            { id: "C", text: "Gradient clipping is always unbiased.", why: "False: clip is nonlinear, so it biases $\\mathbb{E}[\\text{clip}(g_{\\text{mb}})]$ when triggered." },
            { id: "D", text: "Dropout scales kept activations by $\\frac{1}{1-p}$ during `model.train()`.", why: "True: preserves expected activation magnitude." }
          ],
          correct: ["A", "B", "D"],
          explanation: "A, B, and D are exact Lecture 6-7 results."
        },
        {
          id: "d9-mcq4",
          topic: "CNNs & Pooling",
          isNegativeStem: false,
          prompt: "Which of the following are **true** for a `nn.Conv2d(4, 10, kernel_size=3, padding=1, stride=1)` layer?",
          options: [
            { id: "A", text: "It preserves the spatial height and width $H_{\\text{out}} = H_{\\text{in}}$.", why: "True: $(H+2-3)/1+1 = H$." },
            { id: "B", text: "It has $10 \\times (4 \\times 9 + 1) = 370$ trainable parameters.", why: "True: $C_{\\text{out}}(C_{\\text{in}}k^2+1)$." },
            { id: "C", text: "Following it with `nn.MaxPool2d(2)` adds $40$ more parameters.", why: "False: pooling has 0 parameters." },
            { id: "D", text: "Its weight tensor has shape `(10, 4, 3, 3)`.", why: "True: `(C_out, C_in, k, k)`." }
          ],
          correct: ["A", "B", "D"],
          explanation: "A, B, and D are true; MaxPool2d has 0 parameters."
        },
        {
          id: "d9-mcq5",
          topic: "Backprop & Activations",
          isNegativeStem: false,
          prompt: "Which statements about Sigmoid and Linear layers are **true**?",
          options: [
            { id: "A", text: "$\\sigma'(0) = 0.25$.", why: "True: $\\sigma(0)(1-\\sigma(0)) = 0.5 \\times 0.5 = 0.25$." },
            { id: "B", text: "Stacking 5 `nn.Linear` layers with no activation functions collapses to a single affine transformation.", why: "True: composition of affine maps is affine." },
            { id: "C", text: "For $\\mathbf{z} = \\mathbf{W}\\mathbf{x} + \\mathbf{b}$, $\\nabla_{\\mathbf{W}}\\mathcal{L} = \\boldsymbol{\\delta}\\mathbf{x}^T$.", why: "True: outer product of upstream grad and input." },
            { id: "D", text: "Sigmoid outputs values in $(-1, 1)$.", why: "False: Sigmoid outputs values in $(0, 1)$." }
          ],
          correct: ["A", "B", "C"],
          explanation: "A, B, and C are core Lecture 2-5 facts; Sigmoid range is $(0, 1)$."
        },
        {
          id: "d9-mcq6",
          topic: "Imbalanced Classification",
          isNegativeStem: true,
          prompt: "Which statement about imbalanced classification is **NOT** correct?",
          options: [
            { id: "A", text: "Focal loss with $\\gamma > 0$ down-weights easy examples ($p_t \\to 1$).", why: "True: $(1-p_t)^\\gamma \\to 0$." },
            { id: "B", text: "Raising the threshold $\\tau$ can never increase Recall.", why: "True: TP cannot increase." },
            { id: "C", text: "Focal loss automatically resamples the training dataset to 50/50 balance.", why: "NOT correct (trap!): Focal loss only reweights the loss per example." },
            { id: "D", text: "$F_1 = \\frac{2\\cdot\\text{Precision}\\cdot\\text{Recall}}{\\text{Precision}+\\text{Recall}}$.", why: "True: harmonic mean." }
          ],
          correct: ["C"],
          explanation: "Option C is false: Focal loss does not resample the dataset."
        }
      ],
      codeQuestions: [
        {
          id: "d9-code1",
          title: "Fresh Part II Drill: Linear Collapse Proof & PyTorch Check",
          topic: "Linear Collapse",
          marks: 12,
          prompt: "A student removes `F.relu` between two `nn.Linear` layers in `Net` below. Prove algebraically that the two-layer network collapses to a single affine layer, and verify in PyTorch that a single `nn.Linear(6, 2)` can match its exact output.",
          starterCode:
            "import torch\n" +
            "import torch.nn as nn\n" +
            "l1 = nn.Linear(6, 4)\n" +
            "l2 = nn.Linear(4, 2)\n" +
            "x = torch.randn(3, 6)\n" +
            "y_two = l2(l1(x))\n" +
            "# TODO: build equivalent single nn.Linear(6, 2)",
          hints: [
            "Expand $\\mathbf{W}_2(\\mathbf{W}_1\\mathbf{x} + \\mathbf{b}_1) + \\mathbf{b}_2$.",
            "Equivalent weight is `l2.weight @ l1.weight` and bias is `l2.weight @ l1.bias + l2.bias`."
          ],
          solution:
            "Algebraically: $\\mathbf{W}_2(\\mathbf{W}_1\\mathbf{x} + \\mathbf{b}_1) + \\mathbf{b}_2 = (\\mathbf{W}_2\\mathbf{W}_1)\\mathbf{x} + (\\mathbf{W}_2\\mathbf{b}_1 + \\mathbf{b}_2)$, which is a single affine map $\\mathbf{W}_{\\text{eq}}\\mathbf{x} + \\mathbf{b}_{\\text{eq}}$. After attempting `Exam_Prep.pdf` / `exam.pdf`, self-grade Part II using the official solutions PDF on Bristol OneDrive.",
          solutionCode:
            "import torch\n" +
            "import torch.nn as nn\n" +
            "torch.manual_seed(0)\n" +
            "l1 = nn.Linear(6, 4)\n" +
            "l2 = nn.Linear(4, 2)\n" +
            "eq = nn.Linear(6, 2)\n" +
            "with torch.no_grad():\n" +
            "    eq.weight[:] = l2.weight @ l1.weight\n" +
            "    eq.bias[:] = l2.weight @ l1.bias + l2.bias\n" +
            "x = torch.randn(3, 6)\n" +
            "diff = ((l2(l1(x)) - eq(x)) ** 2).max().item()\n" +
            "print('Max sq diff:', round(diff, 10))"
        },
        {
          id: "d9-code2",
          title: "Cross-Topic PyTorch Bug Hunt (Broadcasting + Loop)",
          topic: "Part II Drill",
          marks: 12,
          prompt: "Fix the two bugs in this training snippet: (1) row-wise normalization crashes on `(8, 4) - (8,)`, and (2) gradients accumulate across batches.",
          starterCode:
            "for x, y in loader:\n" +
            "    x_norm = x - x.mean(dim=1)\n" +
            "    loss = loss_fn(model(x_norm), y)\n" +
            "    loss.backward()\n" +
            "    opt.step()",
          hints: [
            "Add `keepdim=True` to `x.mean(dim=1)`.",
            "Add `opt.zero_grad()` before `loss.backward()`."
          ],
          solution: "1) Use `x.mean(dim=1, keepdim=True)` so `(8, 4) - (8, 1)` broadcasts cleanly.\n2) Call `opt.zero_grad()` at the start of each iteration.",
          solutionCode:
            "import torch\n" +
            "import torch.nn as nn\n" +
            "model = nn.Linear(4, 1)\n" +
            "opt = torch.optim.SGD(model.parameters(), lr=0.01)\n" +
            "x, y = torch.randn(8, 4), torch.randn(8, 1)\n" +
            "opt.zero_grad()\n" +
            "x_norm = x - x.mean(dim=1, keepdim=True)\n" +
            "loss = nn.MSELoss()(model(x_norm), y)\n" +
            "loss.backward()\n" +
            "opt.step()\n" +
            "print('Fixed! x_norm shape:', x_norm.shape, 'loss:', round(loss.item(), 4))"
        }
      ],
      analyticQuestions: [
        {
          id: "d9-ana1",
          title: "Fresh Part III Drill: Padded AvgPool2d + Normal Equation",
          topic: "Part III Drill",
          marks: 18,
          prompt: "1. Compute the $3\\times 3$ output of $2\\times 2$ Average Pooling ($S=1, p=1$) on $A = \\begin{pmatrix} 4 & 0 \\\\ 2 & 6 \\end{pmatrix}$.\n2. Fit $\\hat{y}(x) = w_1 x + w_2 x^2$ to $(-1, 1), (0, 0), (1, 3)$ using the Normal Equation $\\mathbf{w}^* = (\\mathbf{X}^T\\mathbf{X})^{-1}\\mathbf{X}^T\\mathbf{y}$.",
          hints: [
            "Pad $A$ with a border of 0s to $4\\times 4$ before taking $2\\times 2$ averages.",
            "For part 2, check $\\mathbf{X}^T\\mathbf{X}$ is diagonal."
          ],
          solution:
            "1. Padded $4\\times 4$ grid gives $3\\times 3$ output: row 1 `[1.0, 1.0, 0.0]`, row 2 `[1.5, 3.0, 1.5]`, row 3 `[0.5, 2.0, 1.5]`.\n" +
            "2. $\\mathbf{X} = \\begin{pmatrix}-1&1\\\\0&0\\\\1&1\\end{pmatrix}$, $\\mathbf{X}^T\\mathbf{X} = \\begin{pmatrix}2&0\\\\0&2\\end{pmatrix}$, $\\mathbf{X}^T\\mathbf{y} = \\begin{pmatrix}2\\\\4\\end{pmatrix} \\implies w_1^* = 1, w_2^* = 2$ ($\\hat{y} = x + 2x^2$).\n" +
            "*(When sitting `Exam_Prep.pdf` or `exam.pdf`, self-grade using the official solutions PDF on Bristol OneDrive.)*"
        },
        {
          id: "d9-ana2",
          title: "Fresh Drill: Normal Equation + 1-Unit Sigmoid Backprop",
          topic: "Part III Drill",
          marks: 14,
          prompt: "1. Fit $\\hat{y}(x) = w_1 + w_2 x^2$ to $(-1, 3), (0, 1), (1, 3)$ using the Normal Equation.\n2. For a single neuron $\\hat{y} = \\sigma(w x)$ with squared loss $\\mathcal{L} = (\\hat{y} - y)^2$, compute $\\frac{\\partial\\mathcal{L}}{\\partial w}$ at $x=2, w=0, y=1$.",
          hints: [
            "For part 1, $\\sum x_i^2 = 2, \\sum x_i^4 = 2$.",
            "For part 2, $z = w x = 0 \\implies \\sigma(0)=0.5, \\sigma'(0)=0.25$."
          ],
          solution:
            "1. $\\mathbf{X} = \\begin{pmatrix}1&1\\\\1&0\\\\1&1\\end{pmatrix}$, $\\mathbf{X}^T\\mathbf{X} = \\begin{pmatrix}3&2\\\\2&2\\end{pmatrix}$, $\\mathbf{X}^T\\mathbf{y} = \\begin{pmatrix}7\\\\6\\end{pmatrix}$. Inverse is $\\frac{1}{2}\\begin{pmatrix}2&-2\\\\-2&3\\end{pmatrix}$, giving $\\mathbf{w}^* = (1, 2)^T$ ($\\hat{y} = 1 + 2x^2$).\n" +
            "2. $\\hat{y} = \\sigma(0) = 0.5$, $\\frac{\\partial\\mathcal{L}}{\\partial\\hat{y}} = 2(0.5 - 1) = -1$, $\\frac{\\partial\\mathcal{L}}{\\partial w} = (-1)\\cdot \\sigma'(0)\\cdot x = (-1)(0.25)(2) = -0.5$."
        }
      ]
    }
  };

  var day10 = {
    day: 10,
    slug: "day-10",
    title: "Mock Exam 2 (Reassessment) & A4 Cheat Sheet Finalization",
    shortTitle: "Mock 2 & A4 Sheet",
    lecture: "Final Review & Retake Paper",
    examinable: true,
    estimatedHours: "3-4 hrs",
    examWeight: "Full 2-Hour Timed Practice + Final A4 Sheet",
    summary: "Sit a second timed 2-hour mock using the 2025/26 Reassessment paper (retake.pdf), drill weak spots in the Progress Dashboard, and hand-write your double-sided A4 cheat sheet.",
    learningGoals: [
      "Complete a second timed 2-hour mock (`retake.pdf` on Bristol OneDrive) using only your handwritten A4 sheet and non-programmable calculator, then self-grade using the official solutions PDF.",
      "Verify every core exam formula plus high-yield shapes, derivatives, and PyTorch checks is on your A4 sheet.",
      "Clear all Weak-Spot Radar items in Progress & History above 75% accuracy."
    ],
    resources: [
      { label: "2025/26 Reassessment Paper", path: "../course_materials/00_Exam_Prep/retake.pdf", type: "pdf" },
      { label: "2025/26 Reassessment Solutions", path: "../course_materials/00_Exam_Prep/retake-solutions.pdf", type: "pdf" },
      { label: "A4 Handwritten Cheat Sheet Guide", path: "../study_notes/A4_Handwritten_Cheat_Sheet_Guide.md", type: "md" },
      { label: "Exam Information (Rules)", path: "../course_materials/00_Exam_Prep/Exam_Information.pdf", type: "pdf" }
    ],
    visualizer: "exam-timer",
    videos: [
      {
        title: "But what is a neural network? | Deep learning chapter 1",
        channel: "3Blue1Brown",
        youtubeId: "aircAruvnKk",
        duration: "19:13",
        whatToFocusOn: "A calm, big-picture visual recap of layers, weights, biases, and activations before exam day."
      }
    ],
    sections: [
      {
        id: "d10-s1",
        title: "1. Mock Exam 2: Timed Simulation & Self-Grading",
        intuition: "A second timed 2-hour mock builds pacing discipline across all three parts of the syllabus—and reveals any remaining gaps before exam day.",
        content:
          "Open [retake.pdf](../course_materials/00_Exam_Prep/retake.pdf) via your course materials or Bristol OneDrive and run the 2-hour timer in **Interactive Lab**.\n\n" +
          "**Timed Simulation Checklist:**\n" +
          "- **25 min — Part I (MCQs):** 4 options (A-D), 1 to 3 correct, exact match. Flag negative stems (`NOT` / `FALSE`) immediately.\n" +
          "- **40 min — Part II (PyTorch):** Trace tensor shapes, right-aligned broadcasting, linear collapse, and training loop order (`zero_grad` $\\to$ `forward` $\\to$ `loss` $\\to$ `backward` $\\to$ `step`).\n" +
          "- **45 min — Part III (Analytic):** Write out matrix dimensions, determinants, pooling output formulas, and chain-rule steps clearly for partial credit.\n" +
          "- **Self-Grading:** After finishing all 120 minutes, self-grade using the official solutions PDF (`retake-solutions.pdf`) on Bristol OneDrive.",
        workedExample:
          "Fresh Parameter-Count Check: A 3-5-2 MLP has `nn.Linear(3, 5)` ($5(3+1)=20$ params) + `nn.Linear(5, 2)` ($2(5+1)=12$ params) $= 32$ trainable parameters.",
        examTip: "Always compute pooling output sizes with $\\lfloor (H_{\\text{in}} + 2p - k)/S \\rfloor + 1$ rather than guessing in your head!",
        inlineQuizzes: [
          {
            id: "d10-q1",
            type: "input",
            topic: "MLP Parameter Count",
            prompt: "How many trainable parameters (weights + biases) are in a feedforward network with $3$ inputs, $5$ hidden units, and $2$ outputs?",
            acceptedAnswers: ["32"],
            placeholder: "Enter an integer",
            hint: "Layer 1: $5(3+1)$ params. Layer 2: $2(5+1)$ params.",
            explanation: "Layer 1: $3\\times 5 + 5 = 20$. Layer 2: $5\\times 2 + 2 = 12$. Total $= 20 + 12 = 32$."
          }
        ]
      },
      {
        id: "d10-s2",
        title: "2. High-Yield PyTorch & Analytic Trap Drill",
        intuition: "Most lost marks come from 4 repeatable slips: forgetting keepdim=True, swapping backward/step, forgetting bias terms in parameter counts, and mis-indexing 2x2 matrix inverses.",
        content:
          "**Final 4-Trap Checklist:**\n" +
          "1. **Broadcasting:** Align from the **right**! `(4,3,2)` + `(1,2)` $\\to$ `(4,3,2)` works; `(5,4)` - `(5,)` fails without `keepdim=True`.\n" +
          "2. **Training Loop:** `zero_grad()` $\\to$ `forward` $\\to$ `loss` $\\to$ `loss.backward()` $\\to$ `optimizer.step()`. Swapping `step()` before `backward()` updates with zero/stale grads!\n" +
          "3. **2x2 Inverse:** $\\begin{pmatrix}a&b\\\\c&d\\end{pmatrix}^{-1} = \\frac{1}{ad-bc}\\begin{pmatrix}d&-b\\\\-c&a\\end{pmatrix}$ — don't forget the minus signs on $b$ and $c$!\n" +
          "4. **Part I MCQs:** Always 1, 2, or 3 answers. Read every stem twice for **NOT / FALSE**.",
        workedExample:
          "Broadcasting check: `(4, 3, 2)` and `(1, 2)` align from the right as `(4, 3, 2)` and `(1, 1, 2)`. Each dimension either matches (`2==2`) or is `1` (`1` vs `4`, `1` vs `3`), so the result has shape `(4, 3, 2)`.",
        examTip: "Check the A4 Cheat Sheet Blueprint tab to verify every single formula is cleanly written on your sheet.",
        inlineQuizzes: [
          {
            id: "d10-q2",
            type: "single",
            topic: "Training Loop Order",
            prompt: "In a PyTorch training loop, `optimizer.step()` is called BEFORE `loss.backward()` (right after `optimizer.zero_grad()`). What happens?",
            options: [
              { id: "A", text: "It trains twice as fast" },
              { id: "B", text: "Parameters are updated using zeroed gradients, so the model does not learn" },
              { id: "C", text: "PyTorch raises a RuntimeError immediately" },
              { id: "D", text: "It switches to AdamW automatically" }
            ],
            correct: ["B"],
            hint: "What is in `.grad` right after `optimizer.zero_grad()`?",
            explanation: "Because `zero_grad()` cleared `.grad` and `backward()` hasn't run yet, `optimizer.step()` steps with zero gradients and weights never update."
          }
        ]
      },
      {
        id: "d10-s3",
        title: "3. Final A4 Cheat Sheet Assembly & Formula Audit",
        intuition: "You bring your own double-sided handwritten A4 sheet instead of receiving a printed formula page. Every core formula plus Lectures 1-8 shapes and traps must fit cleanly on Side 1 & Side 2.",
        content:
          "Use the **A4 Cheat Sheet** tab in Study Hub (and [A4_Handwritten_Cheat_Sheet_Guide.md](../study_notes/A4_Handwritten_Cheat_Sheet_Guide.md)) to copy your sheet **by hand**:\n" +
          "- **Side 1:** Core Helpful Formulas (Normal Eq, $2\\times 2$ inverse, $\\sigma'(z)=\\sigma(z)\\sigma(-z)$, Jacobian/Chain Rule), Regression & BCE gradients, Linear collapse & $H+1$ regions, Optimization (Momentum equiv, Adam debiasing, Clipping bias), PyTorch 5-step loop.\n" +
          "- **Side 2:** Bias-Variance-Noise proof, Double Descent & $k$-fold CV, AdamW & Dropout $\\frac{1}{1-p}$, Precision/Recall/$F_1$ & Focal Loss, CNN $H_{\\text{out}}$, `Conv2d` params, ResNet shortcut, Exam pacing.",
        workedExample:
          "Verify your sheet includes **all 4** core formulas: (1) $(\\mathbf{X}^T\\mathbf{X})^{-1}\\mathbf{X}^T\\mathbf{y}$, (2) $\\frac{1}{ad-bc}\\begin{pmatrix}d&-b\\\\-c&a\\end{pmatrix}$, (3) $\\sigma'(z)=\\sigma(z)\\sigma(-z)$, (4) $(J_f)_{ij}=\\frac{\\partial f_i}{\\partial x_j}$ and $J_{g\\circ h}=J_g\\cdot J_h$.",
        diagram:
          '<svg viewBox="0 0 420 130" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Double-sided A4 Cheat Sheet Layout">' +
          '<rect x="18" y="16" width="180" height="96" rx="6" fill="#38bdf8" fill-opacity="0.1" stroke="#38bdf8" stroke-width="1.8"/>' +
          '<text x="108" y="36" text-anchor="middle" font-size="11" fill="#38bdf8" font-weight="700">SIDE 1: L1-L6 + PyTorch</text>' +
          '<text x="108" y="56" text-anchor="middle" font-size="10" fill="currentColor">Helpful Formulas + Normal Eq</text>' +
          '<text x="108" y="74" text-anchor="middle" font-size="10" fill="currentColor">Backprop + Adam + Momentum</text>' +
          '<text x="108" y="92" text-anchor="middle" font-size="10" fill="currentColor">5-Step Loop + Broadcasting</text>' +
          '<rect x="222" y="16" width="180" height="96" rx="6" fill="#a855f7" fill-opacity="0.1" stroke="#a855f7" stroke-width="1.8"/>' +
          '<text x="312" y="36" text-anchor="middle" font-size="11" fill="#a855f7" font-weight="700">SIDE 2: L7-L8 + Strategy</text>' +
          '<text x="312" y="56" text-anchor="middle" font-size="10" fill="currentColor">Bias-Var + Double Descent</text>' +
          '<text x="312" y="74" text-anchor="middle" font-size="10" fill="currentColor">Dropout + Focal Loss + F1</text>' +
          '<text x="312" y="92" text-anchor="middle" font-size="10" fill="currentColor">CNN H_out + Params + ResNet</text>' +
          '</svg>',
        diagramCaption: "Organize Side 1 for Lectures 1-6 + PyTorch and Side 2 for Lectures 7-8 + Exam Pacing so you never flip pages mid-question.",
        examTip: "Must be 100% handwritten (no printed text, no pasted cutouts)!",
        inlineQuizzes: [
          {
            id: "d10-q3",
            type: "single",
            topic: "A4 Cheat Sheet Rules",
            prompt: "Which A4 cheat sheet format is permitted in the SEMT20003 exam?",
            options: [
              { id: "A", text: "One A4 sheet printed in 6pt font" },
              { id: "B", text: "One double-sided handwritten A4 sheet with nothing printed or stuck onto it" },
              { id: "C", text: "Two single-sided handwritten A4 sheets" },
              { id: "D", text: "One A4 sheet with sticky notes attached" }
            ],
            correct: ["B"],
            hint: "Check `Exam_Information.pdf`.",
            explanation: "Strictly one double-sided handwritten A4 sheet, with no printed or stuck-on material."
          }
        ]
      },
      {
        id: "d10-s4",
        title: "4. Exam-Day Execution & Weak-Spot Triage",
        intuition: "In the final 10 minutes, a quick check of signs, dimensions, and negative-stem MCQs routinely saves 5-10 marks.",
        content:
          "**Exam-Day Protocol:**\n" +
          "1. **First 2 minutes:** Skim all questions; mark easy wins first.\n" +
          "2. **Part I:** Verify every MCQ has 1, 2, or 3 boxes ticked (never 0, never 4). Re-read NOT/FALSE stems.\n" +
          "3. **Part III:** Show intermediate steps (`X^T X`, determinant `ad - bc`, forward pass activations `z, a`) so partial credit is guaranteed even if a calculator slip occurs.\n" +
          "4. **Weak-Spot Radar:** Open the **Progress & History** tab and re-drill any topic below 75% accuracy.",
        workedExample:
          "If a $2\\times 2$ Normal Equation gives $\\mathbf{w}^* = (2.5, 5)^T$, plug $x_1$ back into $\\hat{y}(x_1)$ and check that it lands close to $y_1$ — a 10-second sanity check that catches sign errors immediately!",
        examTip: "Bring two pens, your handwritten A4 sheet, and a verified non-programmable calculator.",
        inlineQuizzes: [
          {
            id: "d10-q4",
            type: "multi",
            topic: "Exam-Day Sanity Checks",
            prompt: "Which of the following are smart final-10-minute exam checks? (Select 1 to 3)",
            options: [
              { id: "A", text: "Verify every Part I MCQ has 1 to 3 options selected." },
              { id: "B", text: "Plug your Normal Equation $\\mathbf{w}^*$ back into $\\hat{y}(x)$ on one data point to check sign errors." },
              { id: "C", text: "Change all `NOT` MCQ answers to `A, B, C, D`." },
              { id: "D", text: "Check that `H_out` in Conv/Pool uses `floor(...) + 1`." }
            ],
            correct: ["A", "B", "D"],
            hint: "Never select all 4 options on a Part I MCQ.",
            explanation: "A, B, and D catch the most common exam-day slips."
          }
        ]
      }
    ],
    codeExamples: [
      {
        title: "Exam-Day 5-Check Sanity Suite in PyTorch",
        badge: "Final Check",
        description: "Verify broadcasting, Conv2d output shape, and 2-4-3 MLP parameter count in one runnable script.",
        code:
          "import torch\n" +
          "import torch.nn as nn\n\n" +
          "A = torch.ones(5, 4)\n" +
          "mu = A.mean(dim=1, keepdim=True)\n" +
          "print('1. Centered shape:', (A - mu).shape)\n\n" +
          "conv = nn.Conv2d(1, 6, kernel_size=5, padding=2)\n" +
          "print('2. Conv2d out:', conv(torch.randn(4, 1, 28, 28)).shape)\n\n" +
          "mlp = nn.Sequential(nn.Linear(2, 4), nn.ReLU(), nn.Linear(4, 3))\n" +
          "print('3. 2-4-3 MLP params:', sum(p.numel() for p in mlp.parameters()))",
        walkthrough: [
          "keepdim=True turns (5,) into (5, 1) so (5, 4) - (5, 1) broadcasts cleanly.",
          "Conv2d(1, 6, k=5, p=2) preserves 28x28.",
          "2-4-3 MLP has 4*(2+1) + 3*(4+1) = 27 parameters."
        ]
      }
    ],
    practice: {
      mcqs: [
        {
          id: "d10-mcq1",
          topic: "Final Exam Readiness",
          isNegativeStem: false,
          prompt: "Which of the following are **true** for a `ShallowNet` with `nn.Linear(1, 3)` $\\to$ `F.relu` $\\to$ `nn.Linear(3, 1)` on a batch of size $N$?",
          options: [
            { id: "A", text: "Input shape is $(N, 1)$, hidden shape is $(N, 3)$, output shape is $(N, 1)$.", why: "True: matches linear layer dimensions." },
            { id: "B", text: "Maximum number of linear regions is $3 + 1 = 4$.", why: "True: $H + 1$ regions for 1D input with $H$ ReLU units." },
            { id: "C", text: "Total trainable parameters is $10$.", why: "True: $(1\\cdot 3 + 3) + (3\\cdot 1 + 1) = 6 + 4 = 10$." },
            { id: "D", text: "Removing `F.relu` keeps the maximum number of linear regions at $4$.", why: "False: removing ReLU collapses it to 1 linear region." }
          ],
          correct: ["A", "B", "C"],
          explanation: "A, B, and C follow directly from `nn.Linear` shapes, $H+1$ 1D ReLU linear regions, and parameter counting."
        },
        {
          id: "d10-mcq2",
          topic: "Broadcasting Rules",
          isNegativeStem: true,
          prompt: "Which pair of PyTorch tensor shapes is **NOT** broadcast-compatible?",
          options: [
            { id: "A", text: "`(4, 3, 2)` and `(1, 2)`", why: "Compatible: right-aligns to `(4, 3, 2)` and `(1, 1, 2)`." },
            { id: "B", text: "`(5, 4)` and `(5, 1)`", why: "Compatible: `keepdim=True` aligns dim 1." },
            { id: "C", text: "`(5, 4)` and `(5,)`", why: "NOT compatible (correct!): right-aligns `(5, 4)` with `(1, 5)` -> 4 vs 5 mismatch!" },
            { id: "D", text: "`(8, 1, 6)` and `(1, 5, 6)`", why: "Compatible: broadcasts to `(8, 5, 6)`." }
          ],
          correct: ["C"],
          explanation: "Always right-align shapes! `(5, 4)` and `(5,)` compare `4` with `5`, raising a RuntimeError."
        },
        {
          id: "d10-mcq3",
          topic: "Training vs Eval Modes",
          isNegativeStem: false,
          prompt: "Which layers behave differently between `model.train()` and `model.eval()`?",
          options: [
            { id: "A", text: "`nn.Dropout`", why: "True: active with $1/(1-p)$ scaling in train, identity in eval." },
            { id: "B", text: "`nn.BatchNorm2d`", why: "True: uses minibatch stats in train, running averages in eval." },
            { id: "C", text: "`nn.Linear`", why: "False: `nn.Linear` behaves identically in train and eval." },
            { id: "D", text: "`nn.ReLU`", why: "False: ReLU has no mode-dependent behavior." }
          ],
          correct: ["A", "B"],
          explanation: "Only Dropout and BatchNorm change behavior between `train()` and `eval()`."
        },
        {
          id: "d10-mcq4",
          topic: "Regression & Classification Gradients",
          isNegativeStem: false,
          prompt: "Which of the following gradient expressions are **correct**?",
          options: [
            { id: "A", text: "For $\\mathcal{L} = \\frac{1}{2}\\|\\mathbf{X}\\mathbf{w}-\\mathbf{y}\\|_2^2$, $\\nabla_{\\mathbf{w}}\\mathcal{L} = \\mathbf{X}^T(\\hat{\\mathbf{y}}-\\mathbf{y})$.", why: "True: standard linear regression gradient." },
            { id: "B", text: "For logistic regression with BCE loss, $\\nabla_{\\mathbf{w}}\\mathcal{L} = \\mathbf{X}^T(\\hat{\\mathbf{p}}-\\mathbf{y})$.", why: "True: sigmoid + BCE cancels cleanly." },
            { id: "C", text: "For $\\mathbf{z} = \\mathbf{W}\\mathbf{x}+\\mathbf{b}$ with upstream gradient $\\boldsymbol{\\delta}$, $\\nabla_{\\mathbf{x}}\\mathcal{L} = \\mathbf{W}^T\\boldsymbol{\\delta}$.", why: "True: backprop into input." },
            { id: "D", text: "For $\\mathcal{L}_i = (\\hat{y}_i - y_i)^2$, $\\frac{\\partial\\mathcal{L}_i}{\\partial\\hat{y}_i} = \\hat{y}_i - y_i$.", why: "False: missing factor of 2 when there is no $1/2$." }
          ],
          correct: ["A", "B", "C"],
          explanation: "A, B, and C are exact; watch out for the factor of 2 when $1/2$ is absent."
        },
        {
          id: "d10-mcq5",
          topic: "Generalization & Double Descent",
          isNegativeStem: true,
          prompt: "Which statement about Double Descent and Regularization is **NOT** correct?",
          options: [
            { id: "A", text: "Test error peaks near the interpolation threshold $P \\approx N$.", why: "True: critical regime." },
            { id: "B", text: "In the over-parameterized regime ($P \\gg N$), test error can drop below the classical minimum.", why: "True: smooth interpolation." },
            { id: "C", text: "L2 weight decay adds $\\lambda w_i$ to the gradient, pushing weights toward zero.", why: "True: reduces variance." },
            { id: "D", text: "Over-parameterized networks never require validation sets.", why: "NOT correct (trap!): validation / $k$-fold CV is still needed to tune hyperparameters." }
          ],
          correct: ["D"],
          explanation: "Option D is false: validation sets remain essential for model selection and hyperparameter tuning."
        },
        {
          id: "d10-mcq6",
          topic: "CNNs & Optimization",
          isNegativeStem: false,
          prompt: "Which of the following are **true** across Lectures 6 and 8?",
          options: [
            { id: "A", text: "`nn.MaxPool2d(2, stride=2, padding=1)` on a $4\\times 4$ input outputs $3\\times 3$.", why: "True: $\\lfloor(4+2-2)/2\\rfloor+1 = 3$." },
            { id: "B", text: "ResNet skip connections solve the optimization degradation problem.", why: "True: $+1$ gradient shortcut." },
            { id: "C", text: "Adam's bias correction $1/(1-\\beta^{t+1})$ fixes zero-initialization shrinkage at small $t$.", why: "True: especially important for $\\beta_2=0.999$." },
            { id: "D", text: "`nn.Conv2d` with `bias=False` before `BatchNorm2d` still needs a bias parameter in `Conv2d`.", why: "False: `BatchNorm2d` already has $\\beta_c$." }
          ],
          correct: ["A", "B", "C"],
          explanation: "A, B, and C are all high-yield exam facts."
        }
      ],
      codeQuestions: [
        {
          id: "d10-code1",
          title: "Fresh Part II Drill: Broadcasting & ShallowNet Shapes",
          topic: "Part II Drill",
          marks: 14,
          prompt: "1. What is the output shape of `A + B` when `A` has shape `(4, 2, 3)` and `B` has shape `(1, 3)`?\n2. For `net = nn.Sequential(nn.Linear(1, 5), nn.ReLU(), nn.Linear(5, 1))` on input `(N, 1)`, state the hidden/output shapes, total trainable parameters, and maximum number of linear regions.",
          starterCode:
            "import torch\n" +
            "import torch.nn as nn\n" +
            "A = torch.randn(4, 2, 3)\n" +
            "B = torch.randn(1, 3)\n" +
            "net = nn.Sequential(nn.Linear(1, 5), nn.ReLU(), nn.Linear(5, 1))\n" +
            "# TODO: verify Z = A + B shape, net(x) shape, and param count",
          hints: [
            "Right-align `(4, 2, 3)` and `(1, 1, 3)`.",
            "For 1D input with $H=5$ ReLU hidden units, max linear regions $= H + 1$."
          ],
          solution:
            "1. `A + B` broadcasts to `(4, 2, 3)`.\n2. `net`: hidden `(N, 5)`, output `(N, 1)`, params $= 5(1+1) + 1(5+1) = 16$, max linear regions $= 5 + 1 = 6$. After attempting `retake.pdf`, self-grade using `retake-solutions.pdf` on Bristol OneDrive.",
          solutionCode:
            "import torch\n" +
            "import torch.nn as nn\n" +
            "A = torch.randn(4, 2, 3)\n" +
            "B = torch.randn(1, 3)\n" +
            "Z = A + B\n" +
            "net = nn.Sequential(nn.Linear(1, 5), nn.ReLU(), nn.Linear(5, 1))\n" +
            "x = torch.randn(7, 1)\n" +
            "print('Z shape:', Z.shape, 'net(x) shape:', net(x).shape)\n" +
            "print('Params:', sum(p.numel() for p in net.parameters()))"
        },
        {
          id: "d10-code2",
          title: "Cross-Topic PyTorch CNN + Eval Mode Drill",
          topic: "Part II Drill",
          marks: 10,
          prompt: "Build a 2-layer CNN (`Conv2d(1, 4, 3, padding=1)` -> `ReLU` -> `MaxPool2d(2)` -> `Flatten` -> `Dropout(0.5)` -> `Linear(4*7*7, 3)`) for `(2, 1, 14, 14)` inputs, and run a deterministic `eval()` forward pass.",
          starterCode:
            "import torch\n" +
            "import torch.nn as nn\n" +
            "# TODO: define net and run deterministic eval",
          hints: [
            "After `MaxPool2d(2)`, $14\\times 14$ becomes $7\\times 7$.",
            "Call `net.eval()` and `with torch.no_grad():`."
          ],
          solution: "After `Conv2d` (14x14) and `MaxPool2d(2)` (7x7), `Flatten` outputs `(2, 4*7*7) = (2, 196)`. Always switch to `net.eval()` before inference.",
          solutionCode:
            "import torch\n" +
            "import torch.nn as nn\n" +
            "net = nn.Sequential(\n" +
            "    nn.Conv2d(1, 4, kernel_size=3, padding=1), nn.ReLU(),\n" +
            "    nn.MaxPool2d(2), nn.Flatten(),\n" +
            "    nn.Dropout(0.5), nn.Linear(4 * 7 * 7, 3)\n" +
            ")\n" +
            "x = torch.randn(2, 1, 14, 14)\n" +
            "net.eval()\n" +
            "with torch.no_grad():\n" +
            "    out = net(x)\n" +
            "print('Eval output shape:', out.shape)"
        }
      ],
      analyticQuestions: [
        {
          id: "d10-ana1",
          title: "Fresh Part III Drill: 1-Hidden-Unit Sigmoid MLP Backprop",
          topic: "Part III Drill",
          marks: 18,
          prompt: "Consider a 1-hidden-unit network $h = \\sigma(w_1 x + b_1)$, $\\hat{y} = v h + b_2$, with loss $\\mathcal{L} = \\frac{1}{2}(\\hat{y} - y)^2$. For $(x, y) = (2, 2)$ and initial parameters $w_1 = 0, b_1 = 0, v = 2, b_2 = 0$:\n1. Compute $h$, $\\hat{y}$, and $\\mathcal{L}$.\n2. Perform 1 step of gradient descent with $\\eta = 0.5$ to find updated $(w_1', b_1', v', b_2')$.",
          hints: [
            "Notice $z = w_1 x + b_1 = 0$, so $\\sigma(0) = 0.5$ and $\\sigma'(0) = 0.25$.",
            "Compute $\\frac{\\partial\\mathcal{L}}{\\partial\\hat{y}} = \\hat{y} - y$, then propagate to $v, b_2$ and through $h$ to $w_1, b_1$."
          ],
          solution:
            "1. $z = 0 \\implies h = 0.5$, $\\hat{y} = 2(0.5) + 0 = 1.0$, $\\mathcal{L} = \\frac{1}{2}(1.0 - 2)^2 = 0.5$.\n" +
            "2. $\\frac{\\partial\\mathcal{L}}{\\partial\\hat{y}} = -1.0 \\implies \\nabla_v\\mathcal{L} = -0.5, \\nabla_{b_2}\\mathcal{L} = -1.0$. Upstream into $h$: $-1.0 \\cdot v = -2.0$; times $\\sigma'(0)=0.25$ gives $\\delta_z = -0.5$, so $\\nabla_{w_1}\\mathcal{L} = -1.0, \\nabla_{b_1}\\mathcal{L} = -0.5$.\n" +
            "Updated with $\\eta=0.5$: $w_1' = 0.5, b_1' = 0.25, v' = 2.25, b_2' = 0.5$.\n" +
            "*(When sitting `retake.pdf`, self-grade using `retake-solutions.pdf` on Bristol OneDrive.)*"
        },
        {
          id: "d10-ana2",
          title: "Fresh Cross-Topic Drill: Pooling + Focal Loss + Momentum",
          topic: "Part III Drill",
          marks: 15,
          prompt: "1. Compute $H_{\\text{out}}$ for `Conv2d(3, 12, k=5, p=1, S=2)` on a $32\\times 32$ input, and count its trainable parameters (with bias).\n2. Compute Focal Loss $\\text{FL}(p_t)$ with $\\gamma=2$ for $p_t = 0.5$ (use $\\ln(0.5) \\approx -0.693$).\n3. Convert $\\mu = 0.9, \\eta_{\\text{trad}} = 0.03$ to $\\eta_{\\text{avg}}$.",
          hints: [
            "$H_{\\text{out}} = \\lfloor (32 + 2 - 5)/2 \\rfloor + 1$.",
            "$(1 - 0.5)^2 = 0.25$."
          ],
          solution:
            "1. $H_{\\text{out}} = \\lfloor 29/2 \\rfloor + 1 = 14 + 1 = 15$ ($15\\times 15$). Params $= 12(3\\cdot 25 + 1) = 12 \\times 76 = 912$.\n" +
            "2. $\\text{FL}(0.5) = -(1 - 0.5)^2 \\ln(0.5) = -0.25(-0.693) \\approx 0.173$.\n" +
            "3. $\\eta_{\\text{avg}} = \\frac{0.03}{1 - 0.9} = 0.30$."
        }
      ]
    }
  };

  global.DAYS_6_TO_10 = [day6, day7, day8, day9, day10];

  global.A4_CHEAT_SHEET = {
    side1: [
      {
        title: "Core Helpful Formulas (Must Copy!)",
        color: "#4f46e5",
        items: [
          {
            label: "Normal Equation",
            formula: "$\\mathbf{w}^* = (\\mathbf{X}^T\\mathbf{X})^{-1}\\mathbf{X}^T\\mathbf{y}$",
            note: "Ridge / L2: $(\\mathbf{X}^T\\mathbf{X} + \\lambda\\mathbf{I})^{-1}\\mathbf{X}^T\\mathbf{y}$"
          },
          {
            label: "2x2 Matrix Inverse",
            formula: "$\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}^{-1} = \\frac{1}{ad-bc}\\begin{pmatrix} d & -b \\\\ -c & a \\end{pmatrix}$",
            note: "Requires $ad - bc \\neq 0$ (watch minus signs on $b, c$!)"
          },
          {
            label: "Sigmoid & Derivative",
            formula: "$\\sigma(z)=\\frac{1}{1+e^{-z}},\\quad \\sigma'(z)=\\sigma(z)\\sigma(-z)=\\sigma(z)(1-\\sigma(z))$",
            note: "$\\sigma(0)=0.5$, $\\sigma'(0)=0.25$; range $(0, 1)$"
          },
          {
            label: "Jacobian & Chain Rule",
            formula: "$(J_f)_{ij}=\\frac{\\partial f_i}{\\partial x_j},\\quad J_{g\\circ h}(\\mathbf{x}) = J_g(h(\\mathbf{x}))\\cdot J_h(\\mathbf{x})$",
            note: "Element-wise: $\\frac{\\partial f_i}{\\partial x_j} = \\sum_k \\frac{\\partial g_i}{\\partial h_k}\\frac{\\partial h_k}{\\partial x_j}$"
          }
        ]
      },
      {
        title: "Regression, Classification & Backprop (L1-L5)",
        color: "#0ea5e9",
        items: [
          {
            label: "Squared Loss & Gradient",
            formula: "$\\mathcal{L} = \\sum_i (\\hat{y}_i - y_i)^2,\\quad \\frac{\\partial\\mathcal{L}_i}{\\partial\\hat{y}_i} = 2(\\hat{y}_i - y_i)$",
            note: "With $\\frac{1}{2}$ factor: $\\nabla_{\\mathbf{w}}\\mathcal{L} = \\mathbf{X}^T(\\hat{\\mathbf{y}}-\\mathbf{y})$"
          },
          {
            label: "BCE & Softmax",
            formula: "$\\mathcal{L}_{\\text{BCE}} = -[y\\log\\hat{p} + (1-y)\\log(1-\\hat{p})],\\quad p_c = \\frac{e^{\\ell_c}}{\\sum_k e^{\\ell_k}}$",
            note: "BCE grad: $\\mathbf{X}^T(\\hat{\\mathbf{p}}-\\mathbf{y})$; Cross-Entropy: $-\\log p_y$"
          },
          {
            label: "Linear Layer & Collapse",
            formula: "$\\mathbf{W}_2(\\mathbf{W}_1\\mathbf{x}+\\mathbf{b}_1)+\\mathbf{b}_2 = (\\mathbf{W}_2\\mathbf{W}_1)\\mathbf{x} + (\\mathbf{W}_2\\mathbf{b}_1+\\mathbf{b}_2)$",
            note: "Params: $D_{\\text{out}}(D_{\\text{in}}+1)$. Max ReLU regions (1D): $H+1$"
          },
          {
            label: "Backprop Through Linear",
            formula: "$\\nabla_{\\mathbf{W}}\\mathcal{L} = \\boldsymbol{\\delta}\\mathbf{x}^T,\\quad \\nabla_{\\mathbf{b}}\\mathcal{L} = \\boldsymbol{\\delta},\\quad \\nabla_{\\mathbf{x}}\\mathcal{L} = \\mathbf{W}^T\\boldsymbol{\\delta}$",
            note: "PyTorch `nn.Linear(in, out)` stores `W` as `(out, in)`"
          }
        ]
      },
      {
        title: "Optimization (Lecture 6)",
        color: "#8b5cf6",
        items: [
          {
            label: "Minibatch SGD",
            formula: "$\\mathbf{g}_{\\text{mb}} = \\frac{1}{M}\\sum_{i\\in\\text{mb}}\\mathbf{g}_i,\\quad \\mathbb{E}[\\mathbf{g}_{\\text{mb}}]=\\mathbf{g}_{\\text{fb}}$",
            note: "$T(\\eta)=1/\\eta \\implies \\text{Var}[\\Delta\\mathbf{w}] = \\eta\\,\\text{Var}[\\mathbf{g}_{\\text{mb}}] \\to 0$"
          },
          {
            label: "Momentum Equivalence",
            formula: "$\\mu = \\beta_1,\\quad \\eta_{\\text{avg}} = \\frac{1}{1-\\beta_1}\\eta_{\\text{trad}}$",
            note: "Nesterov evaluates $\\nabla$ at lookahead $\\mathbf{w}_t - \\eta\\beta_1\\langle\\mathbf{g}\\rangle_t$"
          },
          {
            label: "RMSProp & Adam",
            formula: "$\\hat{m}_{t+1}=\\frac{\\langle g\\rangle_{t+1}}{1-\\beta_1^{t+1}},\\; \\hat{v}_{t+1}=\\frac{\\langle g^2\\rangle_{t+1}}{1-\\beta_2^{t+1}},\\; w_{t+1}=w_t - \\frac{\\eta}{\\sqrt{\\hat{v}_{t+1}+\\epsilon}}\\hat{m}_{t+1}$",
            note: "RMSProp: $w_{t+1} \\approx w_t - \\eta\\,\\text{sign}(g)$ in constant-grad regions"
          },
          {
            label: "Gradient Clipping Warning",
            formula: "$\\mathbb{E}[\\text{clip}(g_{\\text{mb}}, x_{\\min}, x_{\\max})] \\neq g_{\\text{fb}}$",
            note: "Nonlinear $\\implies$ biased! (Unbiased only if never triggered)"
          }
        ]
      }
    ],
    side2: [
      {
        title: "Generalization & Regularization (Lecture 7)",
        color: "#10b981",
        items: [
          {
            label: "Bias-Variance-Noise",
            formula: "$\\mathbb{E}_{\\mathcal{D}}[\\mathbb{E}_y[\\mathcal{L}]] = \\mathbb{E}_{\\mathcal{D}}[(f-f_\\mu)^2] + (f_\\mu-\\mu)^2 + \\sigma^2$",
            note: "Variance + Bias^2 + Irreducible Noise (cross-terms vanish)"
          },
          {
            label: "Double Descent & k-Fold CV",
            formula: "$\\text{Under-param} \\to \\text{Critical }(P\\approx N) \\to \\text{Over-param}$",
            note: "Tune hyperparams on k-fold val, NEVER touch test set"
          },
          {
            label: "Weight Decay vs AdamW",
            formula: "$\\Delta w_i = -\\eta\\frac{g_{\\text{unreg},i}}{\\sqrt{\\langle g_{\\text{unreg},i}^2\\rangle}} - \\eta\\lambda w_i$",
            note: "AdamW decouples decay; bias $b$ excluded from weight decay"
          },
          {
            label: "Dropout (Inverted)",
            formula: "$\\text{train: } \\frac{1}{1-p}m_i h_i,\\quad \\text{test: } h_i$",
            note: "$p$ = drop prob; $\\mathbb{E}[m_i]=1-p$; call `train()`/`eval()`"
          }
        ]
      },
      {
        title: "Metrics & Focal Loss (Lecture 7)",
        color: "#f59e0b",
        items: [
          {
            label: "Precision, Recall & F1",
            formula: "$P=\\frac{\\text{TP}}{\\text{TP}+\\text{FP}},\\; R=\\frac{\\text{TP}}{\\text{TP}+\\text{FN}},\\; F_1=\\frac{2PR}{P+R}$",
            note: "$\\tau\\uparrow \\implies R$ never increases; $P$ not guaranteed! Acc $= \\frac{\\text{TP}+\\text{TN}}{N}$"
          },
          {
            label: "Focal Loss",
            formula: "$\\text{FL}(p_t) = -(1-p_t)^\\gamma\\log(p_t),\\; \\text{FL}_\\alpha = -\\alpha_t(1-p_t)^\\gamma\\log(p_t)$",
            note: "Does NOT resample, calibrate, or change $\\tau$"
          }
        ]
      },
      {
        title: "CNNs, ResNets & PyTorch Traps (Lecture 8 + Part II)",
        color: "#ef4444",
        items: [
          {
            label: "Conv & Pool Output Size",
            formula: "$H_{\\text{out}} = \\left\\lfloor \\frac{H_{\\text{in}} + 2p - k}{S} \\right\\rfloor + 1$",
            note: "Same padding ($S=1$, odd $k$): $p=(k-1)/2$. Applies to BOTH Conv & Pool!"
          },
          {
            label: "Conv2d Params & Pipeline",
            formula: "$\\text{Params} = C_{\\text{out}}(C_{\\text{in}}k^2 + 1)$, Pooling $= 0$ params",
            note: "Order: Conv -> BN -> ReLU -> Pool -> Flatten/GAP -> Linear (last!)"
          },
          {
            label: "BatchNorm2d & ResNet",
            formula: "$\\mathbf{y}=F(\\mathbf{x})+\\mathbf{x},\\quad \\frac{\\partial\\mathcal{L}}{\\partial\\mathbf{x}}=\\frac{\\partial\\mathcal{L}}{\\partial\\mathbf{y}}(1+\\frac{\\partial F}{\\partial\\mathbf{x}})$",
            note: "Conv `bias=False` before BN; ResNet solves degradation (not overfitting)"
          },
          {
            label: "PyTorch 5-Step Loop & Shapes",
            formula: "`zero_grad()` $\\to$ `model(x)` $\\to$ `loss_fn` $\\to$ `backward()` $\\to$ `step()`",
            note: "Broadcast from right! Fix `.mean(dim=1)` with `keepdim=True`"
          }
        ]
      },
      {
        title: "Exam Rules & 2-Hour Pacing (100 Marks)",
        color: "#6366f1",
        items: [
          {
            label: "Part I MCQs (25 min)",
            formula: "1 to 3 correct options (never 0, never 4)",
            note: "Exact match required! Underline NOT / FALSE stems"
          },
          {
            label: "Part II & III (40m + 45m + 10m check)",
            formula: "1 double-sided handwritten A4 + non-prog calc",
            note: "Plug $\\mathbf{w}^*$ back into data & verify $2\\times 2$ inverse signs"
          }
        ]
      }
    ]
  };
})(window);
