/* ==========================================================================
   SEMT20003 Methods of Artificial Intelligence — Days 1 to 5 Content Data
   Defines window.DAYS_1_TO_5 = [ day1, day2, day3, day4, day5 ]
   Exhaustive zero-to-exam curriculum covering Lectures 1–5.
   ========================================================================== */

(function (global) {
  'use strict';

  var day1 = {
    day: 1,
    slug: "day-1",
    title: "Foundations, Linear Algebra & Linear Regression",
    shortTitle: "Regression & Linear Algebra",
    lecture: "Lecture 1 · Week 1",
    examinable: true,
    estimatedHours: "3-4 hrs",
    examWeight: "High (Part I + Part III Normal Equation)",
    summary: "Start from zero in calculus and matrices, then derive the closed-form Normal Equation $\\mathbf{w}^* = (\\mathbf{X}^T\\mathbf{X})^{-1}\\mathbf{X}^T\\mathbf{y}$ and see how linear regression fits nonlinear curves via feature engineering.",
    learningGoals: [
      "Compute derivatives using power, log, exp, and chain rules, and find minima via $d\\mathcal{L}/dw = 0$.",
      "Multiply matrices, transpose $\\mathbf{X}^T$, and invert $2\\times 2$ matrices by hand.",
      "Derive the best constant ($w_0^* = \\bar{y}$) and 1D linear ($w_1^* = \\langle \\mathbf{y}, \\mathbf{x}\\rangle / \\langle \\mathbf{x}, \\mathbf{x}\\rangle$) predictors.",
      "Construct a design matrix $\\mathbf{X}$ for polynomial/nonlinear features (including sign traps) and solve $\\mathbf{w}^* = (\\mathbf{X}^T\\mathbf{X})^{-1}(\\mathbf{X}^T\\mathbf{y})$ in the right order.",
      "Diagnose when $\\mathbf{X}^T\\mathbf{X}$ is singular or too large ($O(D^3)$), motivating iterative optimization."
    ],
    resources: [
      { label: "Lecture 1 Slides", path: "../course_materials/01_Regression/lecture1-introduction.pdf", type: "pdf" },
      { label: "Hand-Written Notes 1", path: "../course_materials/01_Regression/notes1-regression.pdf", type: "pdf" },
      { label: "Exercise Sheet 1", path: "../course_materials/01_Regression/exercises1-regression.pdf", type: "pdf" },
      { label: "Exercise 1 Hints", path: "../course_materials/01_Regression/exercises1-regression_solution_hints.pdf", type: "pdf" },
      {
        label: "Lab 1 Notebook (Parts 1–2: Regression)",
        path: "../course_materials/01_Regression/linear_regression.ipynb",
        type: "ipynb",
        cellRange: [0, 16],
        scopeNote: "Showing Parts 1–2 (Straight Line & Quadratic Normal Equation for Day 1). Part 3 (Gradient Descent) belongs to Day 3 — expand the preview drawer at the bottom if you want to look ahead."
      },
      { label: "Day 1 Study Notes", path: "../study_notes/01_Regression.md", type: "md" }
    ],
    visualizer: "normal-eq",
    sections: [
      {
        id: "d1-s1",
        title: "Calculus from Zero: Derivatives, Minima & Chain Rule",
        intuition: "Training an AI model is just rolling a ball to the bottom of a valley. The derivative tells you the slope at your current spot — at the very bottom of a smooth U-shaped valley, the slope is flat ($0$).",
        content: "<p>In SEMT20003, every learning problem minimizes a <strong>loss function</strong> $\\mathcal{L}(w)$ that measures how wrong our predictions $\\hat{y}$ are compared to the true targets $y$.</p><ul><li><strong>Constant rule:</strong> $\\frac{d}{dx}(c) = 0$.</li><li><strong>Power rule:</strong> $\\frac{d}{dx}(x^p) = p x^{p-1}$ (works for negative and fractional $p$, e.g. $\\frac{d}{dx}x^{-1} = -x^{-2}$).</li><li><strong>Log &amp; Exp:</strong> $\\frac{d}{dx}\\log(x) = \\frac{1}{x}$ (in ML, $\\log$ always means natural log $\\ln$) and $\\frac{d}{dx}e^x = e^x$.</li><li><strong>Partial derivative:</strong> Hold all other variables fixed as constants, e.g. $\\frac{\\partial}{\\partial x}(c x + y^2) = c$.</li></ul><p><strong>The Chain Rule:</strong> For nested functions $f(u(x))$, multiply the outer derivative by the inner derivative: $$\\frac{df}{dx} = \\frac{df}{du} \\cdot \\frac{du}{dx}$$ To find a <strong>minimum</strong> of a convex parabola $\\mathcal{L}(w) = a w^2 + b w + c$ ($a > 0$), set $\\frac{d\\mathcal{L}}{dw} = 0$ and solve for $w$.</p>",
        workedExample: "<p><strong>1. Chain Rule (Ex 1.1 style):</strong> Differentiate $g(x) = \\log(x^2 + 5)$.</p><p>Let $u = x^2 + 5$, so $g(u) = \\log(u)$. Then $\\frac{dg}{du} = \\frac{1}{u}$ and $\\frac{du}{dx} = 2x$. Multiplying gives: $$\\frac{dg}{dx} = \\frac{1}{x^2 + 5} \\cdot 2x = \\frac{2x}{x^2 + 5}$$</p><p><strong>2. Minimization (Ex 1.2 style):</strong> Minimize $\\mathcal{L}(a) = 4a^2 + 2a + 1$.</p><p>Set $\\frac{d\\mathcal{L}}{da} = 8a + 2 = 0 \\implies a^* = -\\frac{2}{8} = -0.25$. Since $\\frac{d^2\\mathcal{L}}{da^2} = 8 > 0$, this is a global minimum.</p>",
        examTip: "In analytic exam questions, always state your substitution $u = \\dots$ explicitly before applying the chain rule — it earns method marks even if you make an arithmetic slip.",
        inlineQuizzes: [
          {
            id: "d1_s1_q1",
            type: "input",
            topic: "Minimization",
            prompt: "Find the value of $a$ that minimizes $\\mathcal{L}(a) = 3a^2 - 12a + 7$. (Enter a number)",
            acceptedAnswers: ["2", "2.0", "a=2", "a = 2"],
            placeholder: "Enter a number",
            hint: "Compute $\\frac{d\\mathcal{L}}{da} = 6a - 12$ and set it equal to $0$.",
            explanation: "$\\frac{d\\mathcal{L}}{da} = 6a - 12 = 0 \\implies 6a = 12 \\implies a = 2$."
          },
          {
            id: "d1_s1_q2",
            type: "single",
            topic: "Chain Rule",
            prompt: "What is the derivative $\\frac{df}{dx}$ of $f(x) = e^{-3x}$?",
            options: [
              { id: "A", text: "$-3e^{-3x}$" },
              { id: "B", text: "$e^{-3x}$" },
              { id: "C", text: "$-3xe^{-3x-1}$" },
              { id: "D", text: "$3e^{-3x}$" }
            ],
            correct: ["A"],
            hint: "Let $u = -3x$, so $\\frac{d}{du}(e^u) = e^u$ and $\\frac{du}{dx} = -3$.",
            explanation: "By the chain rule, $\\frac{d}{dx}e^{-3x} = e^{-3x} \\cdot (-3) = -3e^{-3x}$."
          }
        ]
      },
      {
        id: "d1-s2",
        title: "Linear Algebra from Zero: Vectors, Matrices & 2x2 Inverses",
        intuition: "A matrix is just a neat spreadsheet of numbers: rows are data points and columns are features. Matrix multiplication is a fast way to compute many dot products at once.",
        content: "<p><strong>SEMT20003 Notation:</strong> Scalars are non-bold ($a, w_0$), column vectors are bold lowercase ($\\mathbf{x}, \\mathbf{w}, \\mathbf{y}$), and matrices are bold uppercase ($\\mathbf{A}, \\mathbf{X}$), where $a_{ij}$ is row $i$, column $j$.</p><ul><li><strong>Inner (dot) product:</strong> $\\langle \\mathbf{x}, \\mathbf{w} \\rangle = \\mathbf{x}^T\\mathbf{w} = \\sum_{i=1}^D x_i w_i$.</li><li><strong>Transposition:</strong> $(\\mathbf{A}^T)_{ij} = A_{ji}$. If $\\mathbf{X}$ is $N \\times D$, then $\\mathbf{X}^T$ is $D \\times N$. Note $(\\mathbf{A}\\mathbf{B})^T = \\mathbf{B}^T\\mathbf{A}^T$ (order reverses!).</li><li><strong>Matrix multiplication:</strong> $\\mathbf{C}_{M\\times P} = \\mathbf{A}_{M\\times N}\\mathbf{B}_{N\\times P}$ requires the inner dimensions $N$ to match, and $c_{ik} = \\sum_{j=1}^N a_{ij}b_{jk}$.</li></ul><p><strong>2&times;2 Matrix Inverse:</strong> For $\\mathbf{A} = \\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}$, the inverse $\\mathbf{A}^{-1}$ exists iff $\\det(\\mathbf{A}) = ad - bc \\neq 0$: $$\\mathbf{A}^{-1} = \\frac{1}{ad - bc} \\begin{pmatrix} d & -b \\\\ -c & a \\end{pmatrix}$$ This lets us solve $\\mathbf{A}\\mathbf{x} = \\mathbf{b}$ directly as $\\mathbf{x} = \\mathbf{A}^{-1}\\mathbf{b}$.</p>",
        diagram: "<svg viewBox=\"0 0 600 170\" xmlns=\"http://www.w3.org/2000/svg\" style=\"width:100%;max-width:600px;height:auto;\"><rect x=\"20\" y=\"25\" width=\"110\" height=\"80\" rx=\"8\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"2\"/><text x=\"75\" y=\"62\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"15\" font-weight=\"700\">A</text><text x=\"75\" y=\"84\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"13\">M × N</text><text x=\"155\" y=\"70\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"18\" font-weight=\"700\">×</text><rect x=\"180\" y=\"15\" width=\"90\" height=\"100\" rx=\"8\" fill=\"none\" stroke=\"#a855f7\" stroke-width=\"2\"/><text x=\"225\" y=\"62\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"15\" font-weight=\"700\">B</text><text x=\"225\" y=\"84\" text-anchor=\"middle\" fill=\"#a855f7\" font-size=\"13\">N × P</text><text x=\"298\" y=\"70\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"18\" font-weight=\"700\">=</text><rect x=\"325\" y=\"25\" width=\"90\" height=\"80\" rx=\"8\" fill=\"none\" stroke=\"#22c55e\" stroke-width=\"2\"/><text x=\"370\" y=\"62\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"15\" font-weight=\"700\">C</text><text x=\"370\" y=\"84\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"13\">M × P</text><path d=\"M 96 112 Q 155 145 215 118\" fill=\"none\" stroke=\"#f59e0b\" stroke-width=\"2\" stroke-dasharray=\"4,3\"/><text x=\"155\" y=\"152\" text-anchor=\"middle\" fill=\"#f59e0b\" font-size=\"12\" font-weight=\"600\">Inner N must match!</text><rect x=\"445\" y=\"25\" width=\"135\" height=\"80\" rx=\"8\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\"0.35\" stroke-width=\"1.5\"/><text x=\"512\" y=\"52\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"12\" font-weight=\"700\">2×2 Inverse</text><text x=\"512\" y=\"72\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"12\">swap diag (a↔d)</text><text x=\"512\" y=\"90\" text-anchor=\"middle\" fill=\"#a855f7\" font-size=\"12\">negate off (-b, -c)</text></svg>",
        diagramCaption: "Matrix multiplication dimension rule $(M\\times N)(N\\times P) \\to (M\\times P)$ and the $2\\times 2$ inverse recipe.",
        workedExample: "<p><strong>Solve $\\mathbf{A}\\mathbf{x} = \\mathbf{b}$ (Ex 1.3 style):</strong> Let $\\mathbf{A} = \\begin{pmatrix} 1 & 2 \\\\ 3 & 4 \\end{pmatrix}$ and $\\mathbf{b} = \\begin{pmatrix} 5 \\\\ 6 \\end{pmatrix}$.</p><ol><li>Determinant: $ad - bc = (1)(4) - (2)(3) = 4 - 6 = -2 \\neq 0$.</li><li>Inverse: $\\mathbf{A}^{-1} = -\\frac{1}{2}\\begin{pmatrix} 4 & -2 \\\\ -3 & 1 \\end{pmatrix} = \\begin{pmatrix} -2 & 1 \\\\ 1.5 & -0.5 \\end{pmatrix}$.</li><li>Multiply $\\mathbf{x} = \\mathbf{A}^{-1}\\mathbf{b} = \\begin{pmatrix} -2(5) + 1(6) \\\\ 1.5(5) - 0.5(6) \\end{pmatrix} = \\begin{pmatrix} -4 \\\\ 4.5 \\end{pmatrix}$.</li></ol>",
        examTip: "Always check $\\mathbf{A}^{-1}\\mathbf{A} = \\mathbf{I}$ on scratch paper if you have 10 seconds — it catches sign errors in $-b$ and $-c$ immediately.",
        inlineQuizzes: [
          {
            id: "d1_s2_q1",
            type: "single",
            topic: "2x2 Matrix Inverse",
            prompt: "What is the determinant $ad - bc$ of $\\mathbf{A} = \\begin{pmatrix} 2 & 3 \\\\ 1 & 4 \\end{pmatrix}$, and does $\\mathbf{A}^{-1}$ exist?",
            options: [
              { id: "A", text: "Determinant is $5$; $\\mathbf{A}^{-1}$ exists." },
              { id: "B", text: "Determinant is $11$; $\\mathbf{A}^{-1}$ exists." },
              { id: "C", text: "Determinant is $0$; $\\mathbf{A}^{-1}$ does not exist." },
              { id: "D", text: "Determinant is $-5$; $\\mathbf{A}^{-1}$ exists." }
            ],
            correct: ["A"],
            hint: "Compute $ad - bc = (2)(4) - (3)(1)$.",
            explanation: "$ad - bc = 2 \\cdot 4 - 3 \\cdot 1 = 8 - 3 = 5 \\neq 0$, so $\\mathbf{A}^{-1} = \\frac{1}{5}\\begin{pmatrix} 4 & -3 \\\\ -1 & 2 \\end{pmatrix}$ exists."
          },
          {
            id: "d1_s2_q2",
            type: "input",
            topic: "Dot Product",
            prompt: "Compute the inner product $\\langle \\mathbf{x}, \\mathbf{w} \\rangle$ for $\\mathbf{x} = (2, -1, 3)^T$ and $\\mathbf{w} = (4, 5, -2)^T$.",
            acceptedAnswers: ["-3", "-3.0"],
            placeholder: "Enter a number",
            hint: "Multiply elementwise and sum: $2(4) + (-1)(5) + 3(-2)$.",
            explanation: "$\\langle \\mathbf{x}, \\mathbf{w} \\rangle = 8 - 5 - 6 = -3$."
          }
        ]
      },
      {
        id: "d1-s3",
        title: "Constant & Univariate Linear Predictors",
        intuition: "If you can only guess one flat number for everyone, the best guess under squared error is the average. If you can draw a line through the origin, the best slope is the ratio of correlation $\\langle \\mathbf{y}, \\mathbf{x}\\rangle$ to spread $\\langle \\mathbf{x}, \\mathbf{x}\\rangle$.",
        content: "<p>Under the <strong>sum-squared error</strong> loss $\\mathcal{L} = \\sum_{i=1}^N (\\hat{y}_i - y_i)^2$:</p><ul><li><strong>Constant predictor</strong> $f_{\\text{const}}(x, w_0) = w_0$: $$\\frac{\\partial \\mathcal{L}_{\\text{const}}}{\\partial w_0} = 2\\sum_{i=1}^N (w_0 - y_i) = 0 \\implies w_0^* = \\frac{1}{N}\\sum_{i=1}^N y_i = \\bar{y}$$</li><li><strong>Linear predictor (through origin)</strong> $f_{\\text{lin}}(x, w_1) = w_1 x$: $$\\frac{\\partial \\mathcal{L}_{\\text{lin}}}{\\partial w_1} = 2\\sum_{i=1}^N (w_1 x_i - y_i)x_i = 0 \\implies w_1^* = \\frac{\\sum_{i=1}^N y_i x_i}{\\sum_{i=1}^N x_i^2} = \\frac{\\langle \\mathbf{y}, \\mathbf{x} \\rangle}{\\langle \\mathbf{x}, \\mathbf{x} \\rangle}$$</li></ul>",
        diagram: "<svg viewBox=\"0 0 560 190\" xmlns=\"http://www.w3.org/2000/svg\" style=\"width:100%;max-width:560px;height:auto;\"><line x1=\"60\" y1=\"160\" x2=\"500\" y2=\"160\" stroke=\"currentColor\" stroke-opacity=\"0.5\" stroke-width=\"1.5\"/><line x1=\"60\" y1=\"160\" x2=\"60\" y2=\"20\" stroke=\"currentColor\" stroke-opacity=\"0.5\" stroke-width=\"1.5\"/><line x1=\"60\" y1=\"160\" x2=\"470\" y2=\"35\" stroke=\"#38bdf8\" stroke-width=\"2.5\"/><text x=\"475\" y=\"38\" fill=\"#38bdf8\" font-size=\"12\" font-weight=\"700\">ŷ = w₁x</text><line x1=\"150\" y1=\"105\" x2=\"150\" y2=\"132\" stroke=\"#f59e0b\" stroke-width=\"2\" stroke-dasharray=\"3,3\"/><circle cx=\"150\" cy=\"105\" r=\"5\" fill=\"#22c55e\"/><line x1=\"260\" y1=\"120\" x2=\"260\" y2=\"99\" stroke=\"#f59e0b\" stroke-width=\"2\" stroke-dasharray=\"3,3\"/><circle cx=\"260\" cy=\"120\" r=\"5\" fill=\"#22c55e\"/><line x1=\"380\" y1=\"45\" x2=\"380\" y2=\"62\" stroke=\"#f59e0b\" stroke-width=\"2\" stroke-dasharray=\"3,3\"/><circle cx=\"380\" cy=\"45\" r=\"5\" fill=\"#22c55e\"/><text x=\"160\" y=\"122\" fill=\"#f59e0b\" font-size=\"11\">residual (ŷᵢ - yᵢ)</text><text x=\"280\" y=\"180\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"12\">Minimizing ∑(ŷᵢ - yᵢ)² shrinks vertical dashed residuals</text></svg>",
        diagramCaption: "Sum-squared error measures the sum of squared vertical distances (orange) between data points (green) and the line $\\hat{y} = w_1 x$.",
        workedExample: "<p>Given 3 points $(1, 2), (2, 5), (3, 7)$:</p><ul><li>Best constant predictor: $w_0^* = \\frac{2+5+7}{3} = \\frac{14}{3} \\approx 4.67$.</li><li>Best linear predictor through origin $\\hat{y}=w_1 x$: $\\langle \\mathbf{y}, \\mathbf{x} \\rangle = 2(1) + 5(2) + 7(3) = 33$, and $\\langle \\mathbf{x}, \\mathbf{x} \\rangle = 1^2 + 2^2 + 3^2 = 14$, so $w_1^* = \\frac{33}{14} \\approx 2.357$.</li></ul>",
        examTip: "Notice the course uses <strong>sum</strong>-squared error $\\sum (\\hat{y}_i - y_i)^2$ (without $\\frac{1}{N}$), though the optimal $w^*$ is identical with or without $\\frac{1}{N}$.",
        inlineQuizzes: [
          {
            id: "d1_s3_q1",
            type: "input",
            topic: "1D Linear Predictor",
            prompt: "For data $(x_1, y_1)=(1, 3)$ and $(x_2, y_2)=(2, 5)$, compute the optimal slope $w_1^* = \\frac{\\langle \\mathbf{y}, \\mathbf{x}\\rangle}{\\langle \\mathbf{x}, \\mathbf{x}\\rangle}$ for $\\hat{y}(x) = w_1 x$.",
            acceptedAnswers: ["2.6", "13/5"],
            placeholder: "Enter a decimal or fraction",
            hint: "$\\langle \\mathbf{y}, \\mathbf{x}\\rangle = 3(1) + 5(2) = 13$, and $\\langle \\mathbf{x}, \\mathbf{x}\\rangle = 1^2 + 2^2 = 5$.",
            explanation: "$w_1^* = \\frac{1\\cdot 3 + 2\\cdot 5}{1^2 + 2^2} = \\frac{13}{5} = 2.6$."
          }
        ]
      },
      {
        id: "d1-s4",
        title: "Multivariate Regression & The Normal Equation",
        intuition: "Instead of solving one equation per weight, stack all $N$ samples into matrix $\\mathbf{X}$ ($N \\times D$) and solve all $D$ weights simultaneously in one closed-form matrix formula.",
        content: "<p>With design matrix $\\mathbf{X} \\in \\mathbb{R}^{N\\times D}$ and target vector $\\mathbf{y} \\in \\mathbb{R}^N$, the linear model is $\\hat{\\mathbf{y}} = \\mathbf{X}\\mathbf{w}$. Setting the gradient $\\nabla_{\\mathbf{w}}\\mathcal{L}(\\mathbf{w}) = 2(\\mathbf{X}^T\\mathbf{X}\\mathbf{w} - \\mathbf{X}^T\\mathbf{y}) = \\mathbf{0}$ gives the <strong>Normal Equation</strong>:</p>$$\\mathbf{w}^* = (\\mathbf{X}^T\\mathbf{X})^{-1}\\mathbf{X}^T\\mathbf{y}$$<p><strong>Why Computation Order Matters:</strong> Typically $N \\gg D$. Always compute:</p><ol><li>$\\mathbf{X}^T\\mathbf{X}$ ($D \\times D$) and invert it.</li><li>$\\mathbf{X}^T\\mathbf{y}$ ($D \\times 1$).</li><li>Multiply $(\\mathbf{X}^T\\mathbf{X})^{-1}(\\mathbf{X}^T\\mathbf{y})$ to get $\\mathbf{w}^*$ ($D \\times 1$).</li></ol>",
        workedExample: "<p>Fit $\\hat{y}(x) = w_0 + w_1 x$ to $(0, 1), (1, 3), (2, 5)$.</p><p>$\\mathbf{X} = \\begin{pmatrix} 1 & 0 \\\\ 1 & 1 \\\\ 1 & 2 \\end{pmatrix}$, $\\mathbf{y} = \\begin{pmatrix} 1 \\\\ 3 \\\\ 5 \\end{pmatrix}$. Then $\\mathbf{X}^T\\mathbf{X} = \\begin{pmatrix} 3 & 3 \\\\ 3 & 5 \\end{pmatrix}$ ($\\det = 15 - 9 = 6$) and $\\mathbf{X}^T\\mathbf{y} = \\begin{pmatrix} 9 \\\\ 13 \\end{pmatrix}$.</p><p>$$\\mathbf{w}^* = \\frac{1}{6}\\begin{pmatrix} 5 & -3 \\\\ -3 & 3 \\end{pmatrix}\\begin{pmatrix} 9 \\\\ 13 \\end{pmatrix} = \\frac{1}{6}\\begin{pmatrix} 6 \\\\ 12 \\end{pmatrix} = \\begin{pmatrix} 1 \\\\ 2 \\end{pmatrix} \\implies \\hat{y}(x) = 1 + 2x$$</p>",
        examTip: "Never compute $(\\mathbf{X}^T\\mathbf{X})^{-1}\\mathbf{X}^T$ first! That creates a huge $D \\times N$ matrix and wastes both memory and exam arithmetic time.",
        inlineQuizzes: [
          {
            id: "d1_s4_q1",
            type: "multi",
            topic: "Normal Equation",
            prompt: "Which of the following statements about $\\mathbf{w}^* = (\\mathbf{X}^T\\mathbf{X})^{-1}\\mathbf{X}^T\\mathbf{y}$ are TRUE? (Select 1–3)",
            options: [
              { id: "A", text: "If $\\mathbf{X}$ has shape $N \\times D$, then $\\mathbf{X}^T\\mathbf{X}$ has shape $D \\times D$." },
              { id: "B", text: "The formula always works even if $\\mathbf{X}^T\\mathbf{X}$ is singular (determinant $0$)." },
              { id: "C", text: "Computing $\\mathbf{X}^T\\mathbf{y}$ gives a $D \\times 1$ vector." },
              { id: "D", text: "We should compute $(\\mathbf{X}^T\\mathbf{X})^{-1}\\mathbf{X}^T$ before multiplying by $\\mathbf{y}$." }
            ],
            correct: ["A", "C"],
            hint: "Check dimensions and invertibility requirements.",
            explanation: "A is true ($D\\times N$ times $N\\times D$ is $D\\times D$). C is true ($D\\times N$ times $N\\times 1$ is $D\\times 1$). B is false (requires $\\mathbf{X}^T\\mathbf{X}$ invertible). D is false (compute $\\mathbf{X}^T\\mathbf{y}$ first!)."
          }
        ]
      },
      {
        id: "d1-s5",
        title: "Nonlinear Functions via Feature Engineering",
        intuition: "Linear regression is linear in the <em>weights</em>, not the inputs! By putting $x^2$, $x^4$, or $\\cos(x)$ as columns of $\\mathbf{X}$, a linear solver can fit curves.",
        content: "<p>Suppose we want to fit a quadratic $\\hat{y}(x) = w_0 + w_1 x + w_2 x^2$. Even though the curve is nonlinear in $x$, it is <strong>linear in $(w_0, w_1, w_2)$</strong>! Define feature functions $f_1(x)=1, f_2(x)=x, f_3(x)=x^2$ and build:</p>$$\\mathbf{X} = \\begin{pmatrix} 1 & x_1 & x_1^2 \\\\ \\vdots & \\vdots & \\vdots \\\\ 1 & x_N & x_N^2 \\end{pmatrix}$$<p><strong>Sign trap (Ex 1.5!):</strong> If asked to fit $\\hat{y}(x) = w_1 x^4 - w_2 x$, rewrite it as $w_1 (x^4) + w_2 (-x)$ so $f_1(x) = x^4$ and $f_2(x) = -x$.</p>",
        diagram: "<svg viewBox=\"0 0 580 140\" xmlns=\"http://www.w3.org/2000/svg\" style=\"width:100%;max-width:580px;height:auto;\"><rect x=\"15\" y=\"45\" width=\"70\" height=\"50\" rx=\"8\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"2\"/><text x=\"50\" y=\"75\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"14\" font-weight=\"700\">x</text><line x1=\"85\" y1=\"70\" x2=\"135\" y2=\"70\" stroke=\"currentColor\" stroke-width=\"1.8\"/><polygon points=\"135,65 145,70 135,75\" fill=\"currentColor\"/><rect x=\"148\" y=\"20\" width=\"175\" height=\"100\" rx=\"8\" fill=\"none\" stroke=\"#a855f7\" stroke-width=\"2\"/><text x=\"235\" y=\"45\" text-anchor=\"middle\" fill=\"#a855f7\" font-size=\"12\" font-weight=\"700\">Feature Map φ(x)</text><text x=\"235\" y=\"70\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"13\">[ f₁(x), f₂(x), f₃(x) ]</text><text x=\"235\" y=\"95\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"12\">e.g. [ 1, x⁴, -x ]</text><line x1=\"323\" y1=\"70\" x2=\"375\" y2=\"70\" stroke=\"currentColor\" stroke-width=\"1.8\"/><polygon points=\"375,65 385,70 375,75\" fill=\"currentColor\"/><rect x=\"388\" y=\"35\" width=\"175\" height=\"70\" rx=\"8\" fill=\"none\" stroke=\"#22c55e\" stroke-width=\"2\"/><text x=\"475\" y=\"64\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"13\" font-weight=\"700\">ŷ = Xw*</text><text x=\"475\" y=\"86\" text-anchor=\"middle\" fill=\"#f59e0b\" font-size=\"11\">Linear in weights w!</text></svg>",
        diagramCaption: "Feature engineering maps raw input $x$ into nonlinear basis columns so the Normal Equation solves for weights $\\mathbf{w}^*$ linearly.",
        workedExample: "<p><strong>Ex 1.5 style:</strong> Fit $\\hat{y}(x) = w_1 x^4 - w_2 x$ to $(-2, 50), (-1, 7.5), (0, 0), (1, -2.5), (2, 30)$.</p><p>Use $f_1(x) = x^4$ and $f_2(x) = -x$. Row $i$ of $\\mathbf{X}$ is $[x_i^4, -x_i]$:</p><p>$\\mathbf{X}^T\\mathbf{X} = \\begin{pmatrix} 514 & 0 \\\\ 0 & 10 \\end{pmatrix}$ (diagonal because $x^4(-x) = -x^5$ is odd and sums to $0$!), $\\mathbf{X}^T\\mathbf{y} = \\begin{pmatrix} 1285 \\\\ 50 \\end{pmatrix}$.</p><p>Hence $w_1^* = \\frac{1285}{514} = 2.5$ and $w_2^* = \\frac{50}{10} = 5$, giving $\\hat{y}(x) = 2.5 x^4 - 5x$.</p>",
        examTip: "Always verify whether the model includes a bias/constant term $w_0$ ($f(x)=1$). If it doesn't, do NOT add a column of 1s to $\\mathbf{X}$!",
        inlineQuizzes: [
          {
            id: "d1_s5_q1",
            type: "single",
            topic: "Feature Matrix",
            prompt: "To fit $\\hat{y}(x) = w_1 \\cos(x) - w_2 x^2$ using $\\mathbf{w}^* = (\\mathbf{X}^T\\mathbf{X})^{-1}\\mathbf{X}^T\\mathbf{y}$, what should row $i$ of $\\mathbf{X}$ be?",
            options: [
              { id: "A", text: "$[1, \\cos(x_i), x_i^2]$" },
              { id: "B", text: "$[\\cos(x_i), -x_i^2]$" },
              { id: "C", text: "$[\\cos(x_i), x_i^2]$" },
              { id: "D", text: "$[w_1 \\cos(x_i), -w_2 x_i^2]$" }
            ],
            correct: ["B"],
            hint: "There is no constant term $w_0$, and the second term has a minus sign.",
            explanation: "Rewriting as $w_1 \\cos(x) + w_2(-x^2)$ gives $f_1(x)=\\cos(x)$ and $f_2(x)=-x^2$, so row $i$ is $[\\cos(x_i), -x_i^2]$."
          }
        ]
      },
      {
        id: "d1-s6",
        title: "SSE vs MSE, Singularity & Limits of the Normal Equation",
        intuition: "The Normal Equation is an exact shortcut, but inverting a $D \\times D$ matrix blows up when features are redundant (determinant $0$) or when $D$ is huge (like $10{,}000$ pixels).",
        content: "<p>Once $\\mathbf{w}^*$ is found, we evaluate fit quality with:</p><ul><li><strong>SSE (Sum-Squared Error):</strong> $\\text{SSE} = \\sum_{i=1}^N (\\hat{y}_i - y_i)^2$.</li><li><strong>MSE (Mean-Squared Error):</strong> $\\text{MSE} = \\frac{1}{N}\\sum_{i=1}^N (\\hat{y}_i - y_i)^2$.</li></ul><p><strong>When does $(\\mathbf{X}^T\\mathbf{X})^{-1}$ fail or struggle?</strong></p><ol><li><strong>Collinear features:</strong> If column 2 is $2\\times$ column 1, $\\mathbf{X}^T\\mathbf{X}$ has determinant $0$ (singular, non-invertible).</li><li><strong>Too few samples ($N < D$):</strong> At most $N$ linearly independent rows means $\\text{rank}(\\mathbf{X}^T\\mathbf{X}) \\le N < D$, so $\\mathbf{X}^T\\mathbf{X}$ is singular.</li><li><strong>High dimensions ($D$ large):</strong> Inverting a $D\\times D$ matrix costs $O(D^3)$ time — for images or neural networks, we switch to <strong>Gradient Descent</strong> (Day 3).</li></ol>",
        workedExample: "<p>Suppose $N=2$ points have $x_1 = (1, 2)^T$ and $x_2 = (2, 4)^T$. Then $\\mathbf{X} = \\begin{pmatrix} 1 & 2 \\\\ 2 & 4 \\end{pmatrix}$ and $\\mathbf{X}^T\\mathbf{X} = \\begin{pmatrix} 5 & 10 \\\\ 10 & 20 \\end{pmatrix}$.</p><p>Its determinant is $5(20) - 10(10) = 0$, so $(\\mathbf{X}^T\\mathbf{X})^{-1}$ does not exist!</p>",
        examTip: "If an exam question asks why we don't use the Normal Equation for deep neural networks, cite both $O(D^3)$ inversion cost for large parameter counts and the fact that neural networks are nonlinear in their weights.",
        inlineQuizzes: [
          {
            id: "d1_s6_q1",
            type: "multi",
            topic: "Normal Equation Limits",
            prompt: "Which situations cause $\\mathbf{X}^T\\mathbf{X}$ to be non-invertible (singular)? (Select 1–3)",
            options: [
              { id: "A", text: "One feature column is an exact linear combination of other columns." },
              { id: "B", text: "The number of features $D$ is strictly greater than the number of samples $N$." },
              { id: "C", text: "The target vector $\\mathbf{y}$ contains negative numbers." },
              { id: "D", text: "Two features are identical." }
            ],
            correct: ["A", "B", "D"],
            hint: "Invertibility depends only on the columns of $\\mathbf{X}$, never on $\\mathbf{y}$.",
            explanation: "A, B, and D all make the columns of $\\mathbf{X}$ linearly dependent, so $\\det(\\mathbf{X}^T\\mathbf{X}) = 0$. $\\mathbf{y}$ has no effect on $\\mathbf{X}^T\\mathbf{X}$."
          }
        ]
      }
    ],
    videos: [
      {
        title: "Linear Regression, Clearly Explained!!!",
        channel: "StatQuest with Josh Starmer",
        youtubeId: "7ArmBVF2dCs",
        duration: "27:26",
        whatToFocusOn: "How least squares measures vertical residuals and finds the line that minimizes sum-squared error."
      },
      {
        title: "Matrix multiplication as composition | Chapter 4, Essence of linear algebra",
        channel: "3Blue1Brown",
        youtubeId: "XkY2DOUCWMU",
        duration: "10:03",
        whatToFocusOn: "Building visual intuition for why matrix dimensions must align and how rows/columns combine."
      },
      {
        title: "The paradox of the derivative | Chapter 2, Essence of calculus",
        channel: "3Blue1Brown",
        youtubeId: "9vKqVkMQHKk",
        duration: "17:04",
        whatToFocusOn: "Visualizing derivatives as local linear slope so setting dL/dw = 0 makes immediate sense."
      }
    ],
    codeExamples: [
      {
        title: "Polynomial Regression with the Normal Equation & Plot",
        badge: "Lab 1",
        description: "Build a design matrix X with torch.stack, solve w* = (X^T X)^(-1) (X^T y), and plot the quadratic curve fit.",
        code: "import torch as t\nimport matplotlib.pyplot as plt\n\nt.manual_seed(42)\nN = 40\nx = t.linspace(-2, 2, N)\ny = 1.5 - 2.0 * x + 0.5 * x**2 + 0.15 * t.randn(N)\n\n# Design matrix X of shape (N, 3) for y_hat = w0 + w1*x + w2*x^2\nX = t.stack([t.ones(N), x, x**2], dim=-1)\n\n# Solve Normal Equation in the efficient order: (X^T X)^(-1) (X^T y)\nw = t.linalg.inv(X.mT @ X) @ (X.mT @ y)\ny_hat = X @ w\nsse = ((y_hat - y) ** 2).sum().item()\nprint(f'Fitted weights: w0={w[0].item():.3f}, w1={w[1].item():.3f}, w2={w[2].item():.3f}')\nprint(f'Sum-squared error: {sse:.4f}')\n\nplt.figure(figsize=(5, 3))\nplt.scatter(x.numpy(), y.numpy(), s=18, label='Data')\nplt.plot(x.numpy(), y_hat.numpy(), color='#ef4444', lw=2, label='Normal Eq Fit')\nplt.legend()\nplt.title('Polynomial Regression (Normal Equation)')\nplt.xlabel('x')\nplt.ylabel('y')",
        walkthrough: [
          "t.stack([t.ones(N), x, x**2], dim=-1) stacks three 1D tensors of length N into shape (N, 3).",
          "X.mT @ X computes the 3x3 matrix X^T X.",
          "(X.mT @ y) computes the 3-element vector X^T y BEFORE multiplying by the inverse.",
          "y_hat = X @ w produces N predictions in a single matrix-vector product."
        ]
      },
      {
        title: "Nonlinear Basis with Sign Trap (w1*x^4 - w2*x)",
        badge: "Ex 1.5 Clone",
        description: "Verify the Exercise 1.5 feature matrix trick where y_hat = w1*x^4 - w2*x uses columns [x^4, -x].",
        code: "import torch as t\n\nx = t.tensor([-2.0, -1.0, 0.0, 1.0, 2.0])\ny = t.tensor([50.0, 7.5, 0.0, -2.5, 30.0])\n\n# Rewrite w1*x^4 - w2*x as w1*(x^4) + w2*(-x)\nX = t.stack([x**4, -x], dim=-1)\nXtX = X.mT @ X\nXty = X.mT @ y\nw = t.linalg.inv(XtX) @ Xty\n\nprint('X shape:', X.shape)\nprint('XtX:\\n', XtX)\nprint('Optimal weights w*:', w)\nprint('SSE:', ((X @ w - y) ** 2).sum().item())",
        walkthrough: [
          "No constant bias w0 in the model means we do NOT add a column of ones.",
          "The minus sign in -w2*x goes into the feature column -x.",
          "XtX is diagonal (514 and 10) because x^4 * (-x) = -x^5 is odd over symmetric x."
        ]
      }
    ],
    practice: {
      mcqs: [
        {
          id: "d1_mcq_1",
          topic: "Normal Equation & Invertibility",
          isNegativeStem: false,
          stem: "Consider multivariate linear regression $\\hat{\\mathbf{y}} = \\mathbf{X}\\mathbf{w}$ with $\\mathbf{X} \\in \\mathbb{R}^{N\\times D}$ and loss $\\mathcal{L}(\\mathbf{w}) = \\sum_{i=1}^N ((\\mathbf{X}\\mathbf{w})_i - y_i)^2$. Which of the following statements are TRUE? (Select 1–3)",
          options: [
            { id: "A", text: "The optimal weights satisfy $\\mathbf{X}^T\\mathbf{X}\\mathbf{w}^* = \\mathbf{X}^T\\mathbf{y}$.", why: "TRUE: Setting $\\nabla_{\\mathbf{w}}\\mathcal{L} = 2(\\mathbf{X}^T\\mathbf{X}\\mathbf{w} - \\mathbf{X}^T\\mathbf{y}) = \\mathbf{0}$ gives $\\mathbf{X}^T\\mathbf{X}\\mathbf{w}^* = \\mathbf{X}^T\\mathbf{y}$." },
            { id: "B", text: "If one feature column is an exact multiple of another, $\\mathbf{X}^T\\mathbf{X}$ is still guaranteed to be invertible.", why: "FALSE: Linearly dependent columns make $\\mathbf{X}^T\\mathbf{X}$ singular (determinant $0$), so its inverse does not exist." },
            { id: "C", text: "Nonlinear functions like $\\hat{y}(x) = w_0 + w_1 e^x$ can be solved with the Normal Equation.", why: "TRUE: The model is linear in $(w_0, w_1)$, so using features $f_1(x)=1, f_2(x)=e^x$ works directly." },
            { id: "D", text: "$\\mathbf{X}^T\\mathbf{X}$ has shape $N \\times N$.", why: "FALSE: $\\mathbf{X}^T$ is $D\\times N$ and $\\mathbf{X}$ is $N\\times D$, so $\\mathbf{X}^T\\mathbf{X}$ is $D \\times D$." }
          ],
          correct: ["A", "C"],
          explanation: "Normal equation optimality requires solving $\\mathbf{X}^T\\mathbf{X}\\mathbf{w}^* = \\mathbf{X}^T\\mathbf{y}$ ($D\\times D$ system) and works for any model linear in its parameters $\\mathbf{w}$."
        },
        {
          id: "d1_mcq_2",
          topic: "Calculus & Matrix Basics",
          isNegativeStem: true,
          stem: "Which of the following statements is FALSE?",
          options: [
            { id: "A", text: "For $\\mathbf{A} \\in \\mathbb{R}^{3\\times 5}$ and $\\mathbf{B} \\in \\mathbb{R}^{5\\times 2}$, the product $\\mathbf{A}\\mathbf{B}$ has shape $3 \\times 2$.", why: "TRUE: Inner dimension $5$ matches and disappears, leaving $3\\times 2$." },
            { id: "B", text: "The derivative of $f(x) = \\log(3x + 1)$ is $\\frac{3}{3x+1}$.", why: "TRUE: By the chain rule, $\\frac{1}{3x+1} \\cdot 3 = \\frac{3}{3x+1}$." },
            { id: "C", text: "For any square matrices $\\mathbf{A}, \\mathbf{B}$ of the same size, $\\mathbf{A}\\mathbf{B} = \\mathbf{B}\\mathbf{A}$.", why: "FALSE: Matrix multiplication is NOT commutative in general!" },
            { id: "D", text: "The best constant predictor $w_0$ minimizing $\\sum_{i=1}^N (w_0 - y_i)^2$ is the sample mean $\\bar{y}$.", why: "TRUE: Setting $2\\sum (w_0 - y_i) = 0$ gives $w_0 = \\frac{1}{N}\\sum y_i$." }
          ],
          correct: ["C"],
          explanation: "Watch the negative stem (FALSE): matrix multiplication is not commutative ($\\mathbf{A}\\mathbf{B} \\neq \\mathbf{B}\\mathbf{A}$ in general)."
        },
        {
          id: "d1_mcq_3",
          topic: "Computation Order & Shapes",
          isNegativeStem: false,
          stem: "Suppose $\\mathbf{X} \\in \\mathbb{R}^{10000 \\times 4}$ and $\\mathbf{y} \\in \\mathbb{R}^{10000 \\times 1}$. Which statements about computing $\\mathbf{w}^* = (\\mathbf{X}^T\\mathbf{X})^{-1}\\mathbf{X}^T\\mathbf{y}$ are TRUE? (Select 1–3)",
          options: [
            { id: "A", text: "Computing $(\\mathbf{X}^T\\mathbf{X})^{-1}(\\mathbf{X}^T\\mathbf{y})$ avoids forming any $4\\times 10000$ intermediate matrix after $\\mathbf{X}^T\\mathbf{y}$." },
            { id: "B", text: "$\\mathbf{X}^T\\mathbf{X}$ is a $4\\times 4$ symmetric matrix." },
            { id: "C", text: "The resulting weight vector $\\mathbf{w}^*$ has shape $10000\\times 1$." },
            { id: "D", text: "Adding a fifth feature equal to the sum of the first two features keeps $\\mathbf{X}^T\\mathbf{X}$ invertible." }
          ],
          correct: ["A", "B"],
          explanation: "A is true (always multiply $\\mathbf{X}^T\\mathbf{y}$ first!). B is true ($D\\times D = 4\\times 4$ symmetric). C is false ($\\mathbf{w}^*$ is $4\\times 1$). D is false (collinear column makes $\\mathbf{X}^T\\mathbf{X}$ singular)."
        },
        {
          id: "d1_mcq_4",
          topic: "Feature Engineering",
          isNegativeStem: false,
          stem: "Which of the following models are linear in their parameters $\\mathbf{w}$ and can be solved directly via the Normal Equation? (Select 1–3)",
          options: [
            { id: "A", text: "$\\hat{y}(x) = w_0 + w_1 \\sin(x) + w_2 e^{-x}$" },
            { id: "B", text: "$\\hat{y}(x) = w_0 + w_1 x^{w_2}$" },
            { id: "C", text: "$\\hat{y}(x) = w_1 x^2 - w_2 x^3$" },
            { id: "D", text: "$\\hat{y}(x) = \\sigma(w_0 + w_1 x)$" }
          ],
          correct: ["A", "C"],
          explanation: "A and C are linear combinations of fixed basis functions of $x$. B has $w_2$ in the exponent and D wraps weights inside nonlinear $\\sigma$, so neither is linear in $\\mathbf{w}$."
        },
        {
          id: "d1_mcq_5",
          topic: "1D Regression",
          isNegativeStem: true,
          stem: "For the 1D predictor $\\hat{y}(x) = w_1 x$ minimizing $\\mathcal{L} = \\sum_{i=1}^N (w_1 x_i - y_i)^2$, which statement is FALSE?",
          options: [
            { id: "A", text: "If $\\langle \\mathbf{x}, \\mathbf{x} \\rangle > 0$, the unique minimizer is $w_1^* = \\frac{\\langle \\mathbf{y}, \\mathbf{x} \\rangle}{\\langle \\mathbf{x}, \\mathbf{x} \\rangle}$." },
            { id: "B", text: "Scaling all $y_i$ by $2$ doubles $w_1^*$." },
            { id: "C", text: "Scaling all $x_i$ by $2$ doubles $w_1^*$." },
            { id: "D", text: "Minimizing $\\frac{1}{N}\\sum (w_1 x_i - y_i)^2$ gives the exact same $w_1^*$." }
          ],
          correct: ["C"],
          explanation: "Watch the negative stem (FALSE): scaling $\\mathbf{x}$ by $2$ multiplies the numerator by $2$ and the denominator by $4$, so $w_1^*$ is HALVED, not doubled!"
        }
      ],
      codeQuestions: [
        {
          id: "d1_code_1",
          title: "Design Matrix & Normal Equation Bug Hunt",
          topic: "PyTorch Linear Regression",
          marks: 6,
          prompt: "A student tries to fit $\\hat{y}(x) = w_0 + w_1 x + w_2 x^3$ to $N=20$ points in PyTorch, but gets a shape error. Fix the stacking dimension and parenthesize the Normal Equation properly.",
          starterCode: "import torch as t\nx = t.linspace(-1, 1, 20)\ny = 2.0 + x - x**3\nX = t.stack([t.ones(20), x, x**3], dim=0)\nw = t.linalg.inv(X.mT @ X) @ X.mT @ y\nprint(w)",
          hints: [
            "Check the shape of X when stacking with dim=0 vs dim=-1 (or dim=1).",
            "For 20 samples and 3 features, X must have shape (20, 3)."
          ],
          solution: "<p><strong>Bug 1:</strong> <code>dim=0</code> stacks the 3 vectors into shape <code>(3, 20)</code> instead of <code>(20, 3)</code>. Change to <code>dim=-1</code>.</p><p><strong>Bug 2:</strong> Parenthesize <code>(X.mT @ y)</code> so you don't form the $3 \\times 20$ intermediate matrix <code>inv(X.mT @ X) @ X.mT</code>.</p>",
          solutionCode: "import torch as t\nx = t.linspace(-1, 1, 20)\ny = 2.0 + x - x**3\nX = t.stack([t.ones(20), x, x**3], dim=-1)\nw = t.linalg.inv(X.mT @ X) @ (X.mT @ y)\nprint('Recovered weights:', w)"
        },
        {
          id: "d1_code_2",
          title: "Fit Custom Sinusoidal Model & Compute MSE",
          topic: "Feature Engineering in PyTorch",
          marks: 6,
          prompt: "Fit $\\hat{y}(x) = w_0 + w_1 \\sin(x) - w_2 x$ to the given data using the Normal Equation, then print `w` and the Mean Squared Error (MSE).",
          starterCode: "import torch as t\nimport math\nx = t.linspace(0, math.pi, 15)\ny = 1.0 + 3.0 * t.sin(x) - 0.5 * x\n# TODO: build X for w0 + w1*sin(x) - w2*x, solve w, print w and MSE\n",
          hints: [
            "Rewrite - w2*x as + w2*(-x), so the third column of X is -x.",
            "Compute mse = ((X @ w - y) ** 2).mean()."
          ],
          solution: "<p>Stack <code>[t.ones(15), sin_x, -x]</code> along <code>dim=-1</code>, solve <code>t.linalg.inv(X.mT @ X) @ (X.mT @ y)</code>, and compute <code>((X @ w - y)**2).mean()</code>.</p>",
          solutionCode: "import torch as t\nimport math\nx = t.linspace(0, math.pi, 15)\nsin_x = t.sin(x)\ny = 1.0 + 3.0 * sin_x - 0.5 * x\nX = t.stack([t.ones(15), sin_x, -x], dim=-1)\nw = t.linalg.inv(X.mT @ X) @ (X.mT @ y)\nmse = ((X @ w - y) ** 2).mean().item()\nprint('w:', w, 'MSE:', round(mse, 6))"
        }
      ],
      analyticQuestions: [
        {
          id: "d1_ana_1",
          title: "Warmup: Chain Rule & 1D Minimization",
          topic: "Calculus Foundations",
          marks: 6,
          prompt: "1. Differentiate $h(x) = \\log(2x^3 + 4)$ using the chain rule.\n2. Find the value of $w$ that minimizes $\\mathcal{L}(w) = \\sum_{i=1}^3 (w - y_i)^2$ for $\\mathbf{y} = (2, 7, 9)^T$.",
          hints: [
            "Set $u = 2x^3 + 4$ for part 1.",
            "Expand or differentiate under the sum and set $d\\mathcal{L}/dw = 0$ for part 2."
          ],
          solution: "<p><strong>1. Chain rule:</strong> Let $u = 2x^3 + 4$. Then $\\frac{dh}{du} = \\frac{1}{u}$ and $\\frac{du}{dx} = 6x^2$, so $\\frac{dh}{dx} = \\frac{6x^2}{2x^3 + 4} = \\frac{3x^2}{x^3 + 2}$.</p><p><strong>2. Minimization:</strong> $\\frac{d\\mathcal{L}}{dw} = 2\\sum_{i=1}^3 (w - y_i) = 0 \\implies 3w = 2 + 7 + 9 = 18 \\implies w^* = 6$.</p>"
        },
        {
          id: "d1_ana_2",
          title: "Standard: Hand-Solve Normal Equation for Nonlinear Model",
          topic: "Normal Equation",
          marks: 10,
          prompt: "Consider $N=4$ data points: $(-1, 3), (0, 1), (1, 3), (2, 9)$. Fit $\\hat{y}(x) = w_0 + w_1 x^2$ by minimizing sum-squared error $\\sum_{i=1}^4 (\\hat{y}(x_i) - y_i)^2$ using $\\mathbf{w}^* = (\\mathbf{X}^T\\mathbf{X})^{-1}\\mathbf{X}^T\\mathbf{y}$.",
          hints: [
            "Use feature functions $f_1(x) = 1$ and $f_2(x) = x^2$.",
            "Compute $\\mathbf{X}^T\\mathbf{X}$ ($2\\times 2$) and its determinant $ad - bc$."
          ],
          solution: "<p><strong>1. Design matrix and target vector:</strong></p>$$\\mathbf{X} = \\begin{pmatrix} 1 & 1 \\\\ 1 & 0 \\\\ 1 & 1 \\\\ 1 & 4 \\end{pmatrix}, \\qquad \\mathbf{y} = \\begin{pmatrix} 3 \\\\ 1 \\\\ 3 \\\\ 9 \\end{pmatrix}$$<p><strong>2. Compute $\\mathbf{X}^T\\mathbf{X}$ and $\\mathbf{X}^T\\mathbf{y}$:</strong></p>$$\\mathbf{X}^T\\mathbf{X} = \\begin{pmatrix} 4 & 6 \\\\ 6 & 18 \\end{pmatrix}, \\qquad \\mathbf{X}^T\\mathbf{y} = \\begin{pmatrix} 16 \\\\ 42 \\end{pmatrix}$$<p><strong>3. Invert $\\mathbf{X}^T\\mathbf{X}$:</strong> Determinant $= 4(18) - 6(6) = 72 - 36 = 36$.</p>$$(\\mathbf{X}^T\\mathbf{X})^{-1} = \\frac{1}{36}\\begin{pmatrix} 18 & -6 \\\\ -6 & 4 \\end{pmatrix}$$<p><strong>4. Solve for $\\mathbf{w}^*$:</strong></p>$$\\mathbf{w}^* = \\frac{1}{36}\\begin{pmatrix} 18(16) - 6(42) \\\\ -6(16) + 4(42) \\end{pmatrix} = \\frac{1}{36}\\begin{pmatrix} 36 \\\\ 72 \\end{pmatrix} = \\begin{pmatrix} 1 \\\\ 2 \\end{pmatrix}$$<p>So $\\hat{y}(x) = 1 + 2x^2$ (0 SSE!).</p>"
        },
        {
          id: "d1_ana_3",
          title: "Hard: Sign-Trap Feature Matrix & SSE",
          topic: "Nonlinear Regression",
          marks: 12,
          prompt: "Consider $N=4$ data points $(-2, 10), (-1, 1), (1, -3), (2, 2)$. Fit $\\hat{y}(x) = w_1 x^2 - w_2 x$ by minimizing SSE, and compute the resulting SSE.",
          hints: [
            "Set $f_1(x) = x^2$ and $f_2(x) = -x$.",
            "Because the $x$-values are symmetric around $0$, $\\sum x_i^3 = 0$, making $\\mathbf{X}^T\\mathbf{X}$ diagonal!"
          ],
          solution: "<p><strong>1. Design matrix:</strong> $\\mathbf{X} = \\begin{pmatrix} 4 & 2 \\\\ 1 & 1 \\\\ 1 & -1 \\\\ 4 & -2 \\end{pmatrix}$, $\\mathbf{y} = \\begin{pmatrix} 10 \\\\ 1 \\\\ -3 \\\\ 2 \\end{pmatrix}$.</p><p><strong>2. Normal matrix &amp; RHS:</strong> $\\mathbf{X}^T\\mathbf{X} = \\begin{pmatrix} 34 & 0 \\\\ 0 & 10 \\end{pmatrix}$, $\\mathbf{X}^T\\mathbf{y} = \\begin{pmatrix} 4(10)+1(1)+1(-3)+4(2) \\\\ 2(10)+1(1)-1(-3)-2(2) \\end{pmatrix} = \\begin{pmatrix} 46 \\\\ 20 \\end{pmatrix}$.</p><p><strong>3. Solve:</strong> $w_1^* = \\frac{46}{34} = \\frac{23}{17} \\approx 1.353$, $w_2^* = \\frac{20}{10} = 2$.</p><p><strong>4. Predictions &amp; SSE:</strong> $\\hat{\\mathbf{y}} = (\\frac{92}{17}+4, \\frac{23}{17}+2, \\frac{23}{17}-2, \\frac{92}{17}-4)^T = (9.412, 3.353, -0.647, 1.412)^T$. Residuals: $(-0.588, 2.353, 2.353, -0.588)$, so $\\text{SSE} \\approx 2(0.346 + 5.536) = 11.765$.</p>"
        }
      ]
    }
  };

  var day2 = {
    day: 2,
    slug: "day-2",
    title: "Classification, Sigmoid, Softmax & Cross-Entropy",
    shortTitle: "Classification & Cross-Entropy",
    lecture: "Lecture 2 · Week 2",
    examinable: true,
    estimatedHours: "3-4 hrs",
    examWeight: "High (Part I + Part III Sigmoid/Logits)",
    summary: "Move from continuous regression to binary and multi-class classification: Bernoulli MLE, why Heaviside fails, the sigmoid derivative $\\sigma'(a) = \\sigma(a)\\sigma(-a)$, Softmax shift invariance, valid logit-to-probability functions, and numerically stable Cross-Entropy.",
    learningGoals: [
      "Explain why 0-1 classification error with the Heaviside step function cannot be optimized by gradient descent.",
      "Derive the MLE bias $p^* = \\frac{1}{N}\\sum y_i$ for $N$ independent Bernoulli coin tosses.",
      "Prove $\\frac{\\partial \\sigma(a)}{\\partial a} = \\sigma(a)\\sigma(-a)$ from $\\sigma(a) = (1 + e^{-a})^{-1}$.",
      "Verify whether a candidate logit-to-probability function satisfies validity, continuity, and monotonicity, and prove Softmax shift invariance.",
      "Avoid `log(sigmoid(-100))` underflow by using `F.logsigmoid` or `nn.CrossEntropyLoss` on raw logits."
    ],
    resources: [
      { label: "Lecture 2 Slides", path: "../course_materials/02_Classification/lecture2-classification.pdf", type: "pdf" },
      { label: "Hand-Written Notes 2", path: "../course_materials/02_Classification/notes2-classification.pdf", type: "pdf" },
      { label: "Exercise Sheet 2", path: "../course_materials/02_Classification/exercises2-classification.pdf", type: "pdf" },
      { label: "Exercise 2 Hints", path: "../course_materials/02_Classification/exercises2-classification_solution_hints.pdf", type: "pdf" },
      {
        label: "Lab 2 Notebook (Part 1: Log-Sigmoid Stability)",
        path: "../course_materials/02_Classification/linear_classification.ipynb",
        type: "ipynb",
        cellRange: [0, 16],
        scopeNote: "Showing Part 1 (Sigmoid & Log-Sigmoid Numerical Stability for Day 2). Part 2 (Logistic Regression Gradient Descent) belongs to Day 3 — expand the preview drawer at the bottom if you want to look ahead."
      },
      { label: "Day 2 Study Notes", path: "../study_notes/02_Classification.md", type: "md" }
    ],
    visualizer: "classification",
    sections: [
      {
        id: "d2-s1",
        title: "Binary Classification & Why Heaviside Fails",
        intuition: "Counting how many points sit on the wrong side of a line creates a staircase loss: flat almost everywhere (zero gradient) and vertical cliffs at jumps (undefined gradient).",
        content: "<p>In binary classification, targets are discrete labels $y \\in \\{0, 1\\}$. A linear classifier computes a real-valued score called a <strong>logit</strong> $\\ell = \\langle \\mathbf{x}, \\mathbf{w} \\rangle$ and could predict $\\hat{y} = \\Theta(\\ell)$ using the Heaviside step function ($0$ if $\\ell < 0$, $1$ if $\\ell \\ge 0$).</p><p>If we minimize 0-1 classification error $\\mathcal{L}(\\mathbf{w}) = \\sum_{i=1}^N \\mathbb{I}[y_i \\neq \\hat{y}_i]$, the loss is <strong>integer-valued</strong>: it is discontinuous at decision boundaries and has <strong>zero gradient</strong> everywhere else, giving gradient descent no direction to move.</p>",
        diagram: "<svg viewBox=\"0 0 580 175\" xmlns=\"http://www.w3.org/2000/svg\" style=\"width:100%;max-width:580px;height:auto;\"><line x1=\"40\" y1=\"140\" x2=\"260\" y2=\"140\" stroke=\"currentColor\" stroke-opacity=\"0.4\"/><line x1=\"150\" y1=\"25\" x2=\"150\" y2=\"145\" stroke=\"currentColor\" stroke-opacity=\"0.4\"/><polyline points=\"50,140 150,140 150,40 250,40\" fill=\"none\" stroke=\"#f59e0b\" stroke-width=\"2.5\"/><text x=\"150\" y=\"162\" text-anchor=\"middle\" fill=\"#f59e0b\" font-size=\"12\" font-weight=\"700\">Heaviside Θ(ℓ): slope = 0 or ∞</text><line x1=\"320\" y1=\"140\" x2=\"540\" y2=\"140\" stroke=\"currentColor\" stroke-opacity=\"0.4\"/><line x1=\"430\" y1=\"25\" x2=\"430\" y2=\"145\" stroke=\"currentColor\" stroke-opacity=\"0.4\"/><path d=\"M 330 138 C 390 138, 405 42, 530 42\" fill=\"none\" stroke=\"#22c55e\" stroke-width=\"2.5\"/><text x=\"430\" y=\"162\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"12\" font-weight=\"700\">Sigmoid σ(ℓ): smooth &amp; differentiable</text></svg>",
        diagramCaption: "Heaviside $\\Theta(\\ell)$ has zero derivative everywhere except at $\\ell=0$; Sigmoid $\\sigma(\\ell)$ is smooth everywhere.",
        workedExample: "<p>Suppose $\\ell = w x$ with $x = 2$, $y = 1$, and $w = -0.5$ so $\\ell = -1.0$ and $\\Theta(-1.0) = 0$ (wrong!). If you nudge $w$ to $-0.49$, $\\ell = -0.98$, $\\Theta(-0.98)$ is STILL $0$. The 0-1 loss stays $1$, so $\\frac{\\Delta \\mathcal{L}}{\\Delta w} = 0$.</p>",
        examTip: "To fix this, we predict <em>probabilities</em> $\\hat{y} \\in (0, 1)$ smoothly instead of hard 0/1 decisions, and optimize a smooth negative log-likelihood.",
        inlineQuizzes: [
          {
            id: "d2_s1_q1",
            type: "single",
            topic: "Heaviside Failure",
            prompt: "Why can we NOT train a Heaviside step classifier directly with gradient descent on the 0-1 classification error?",
            options: [
              { id: "A", text: "The 0-1 loss is integer-valued: non-differentiable at jumps and has gradient $0$ everywhere else." },
              { id: "B", text: "The Heaviside function outputs negative probabilities." },
              { id: "C", text: "Matrix multiplication $\\langle \\mathbf{x}, \\mathbf{w} \\rangle$ is not differentiable." },
              { id: "D", text: "Binary targets $y \\in \\{0, 1\\}$ cannot be stored in PyTorch tensors." }
            ],
            correct: ["A"],
            hint: "Think about the graph of a step function.",
            explanation: "A step function is flat (slope 0) everywhere except at discontinuities where the derivative does not exist."
          }
        ]
      },
      {
        id: "d2-s2",
        title: "Maximum Likelihood & Biased Coin Derivation",
        intuition: "If you flip a coin 10 times and get 7 heads, the most likely heads-probability is $0.7$. Taking $\\log$ turns a messy product of probabilities into a clean sum.",
        content: "<p>For a Bernoulli random variable $y \\in \\{0, 1\\}$ with $\\mathbb{P}(y=1|p) = p$, both outcomes combine into one formula: $$\\mathbb{P}(y|p) = p^y (1-p)^{1-y}$$ For $N$ independent tosses, $\\mathbb{P}(y_1,\\dots,y_N|p) = \\prod_{i=1}^N p^{y_i}(1-p)^{1-y_i}$. Taking $\\log$ (monotonically increasing, so it preserves the maximizer):</p>$$\\mathcal{L}(p) = a\\log p + b\\log(1-p), \\quad a = \\sum_{i=1}^N y_i, \\quad b = N - \\sum_{i=1}^N y_i$$<p>Setting $\\frac{\\partial \\mathcal{L}}{\\partial p} = \\frac{a}{p} - \\frac{b}{1-p} = 0$ gives $a(1-p) = bp \\implies p^* = \\frac{a}{a+b} = \\frac{1}{N}\\sum_{i=1}^N y_i$.</p>",
        workedExample: "<p><strong>Ex 2.1 style:</strong> You flip a biased coin $N=5$ times and observe $(1, 0, 1, 1, 0)$. Here $a = 3$, $b = 2$.</p><p>$\\mathcal{L}(p) = 3\\log p + 2\\log(1-p)$. Setting $\\frac{3}{p} - \\frac{2}{1-p} = 0 \\implies 3(1-p) = 2p \\implies 3 = 5p \\implies p^* = 0.6$.</p>",
        examTip: "Remember: $\\frac{d}{dp}\\log(1-p) = -\\frac{1}{1-p}$ (don't forget the $-1$ from the chain rule!).",
        inlineQuizzes: [
          {
            id: "d2_s2_q1",
            type: "input",
            topic: "Bernoulli MLE",
            prompt: "You observe $N=8$ independent coin tosses with $6$ heads ($y_i=1$) and $2$ tails ($y_i=0$). What is the MLE estimate $p^*$?",
            acceptedAnswers: ["0.75", "3/4", "6/8"],
            placeholder: "Enter a decimal or fraction",
            hint: "$p^* = \\frac{1}{N}\\sum_{i=1}^N y_i$.",
            explanation: "$p^* = \\frac{6}{8} = 0.75$."
          }
        ]
      },
      {
        id: "d2-s3",
        title: "Logistic Regression & The Sigmoid Derivative",
        intuition: "The sigmoid squashes any raw score $\\ell \\in (-\\infty, +\\infty)$ into a smooth probability between $0$ and $1$, and its derivative has a gorgeous self-referential formula.",
        content: "<p>Logistic regression feeds the linear logit $\\ell = \\langle \\mathbf{x}, \\mathbf{w} \\rangle$ into the <strong>sigmoid</strong> function:</p>$$\\sigma(\\ell) = \\frac{1}{1 + e^{-\\ell}}$$<p>Note the symmetry identity: $1 - \\sigma(\\ell) = \\frac{e^{-\\ell}}{1+e^{-\\ell}} = \\frac{1}{1+e^{\\ell}} = \\sigma(-\\ell)$.</p><p><strong>SEMT20003 Identity (Exercise 2.2):</strong></p>$$\\frac{\\partial \\sigma(a)}{\\partial a} = \\sigma(a)\\sigma(-a) = \\sigma(a)(1 - \\sigma(a))$$<p><em>Proof:</em> Let $u = 1 + e^{-a}$. Then $\\frac{\\partial}{\\partial a}u^{-1} = -u^{-2}(-e^{-a}) = \\frac{1}{1+e^{-a}}\\cdot\\frac{e^{-a}}{1+e^{-a}} = \\sigma(a)\\sigma(-a)$.</p><p>Minimizing negative log-likelihood gives the <strong>Binary Cross-Entropy (BCE)</strong> loss: $$\\mathcal{L}_{\\text{BCE}} = -\\sum_{i=1}^N \\big[ y_i \\log \\sigma(\\ell_i) + (1 - y_i)\\log \\sigma(-\\ell_i) \\big]$$</p>",
        diagram: "<svg viewBox=\"0 0 560 175\" xmlns=\"http://www.w3.org/2000/svg\" style=\"width:100%;max-width:560px;height:auto;\"><line x1=\"60\" y1=\"140\" x2=\"500\" y2=\"140\" stroke=\"currentColor\" stroke-opacity=\"0.4\"/><line x1=\"280\" y1=\"20\" x2=\"280\" y2=\"145\" stroke=\"currentColor\" stroke-opacity=\"0.4\"/><path d=\"M 70 137 C 210 137, 230 30, 490 30\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"2.5\"/><path d=\"M 70 138 Q 200 136 280 95 Q 360 136 490 138\" fill=\"none\" stroke=\"#a855f7\" stroke-width=\"2.5\"/><circle cx=\"280\" cy=\"83\" r=\"4.5\" fill=\"#38bdf8\"/><circle cx=\"280\" cy=\"95\" r=\"4.5\" fill=\"#a855f7\"/><text x=\"360\" y=\"45\" fill=\"#38bdf8\" font-size=\"12\" font-weight=\"700\">σ(0) = 0.5</text><text x=\"340\" y=\"88\" fill=\"#a855f7\" font-size=\"12\" font-weight=\"700\">σ'(0) = 0.25 (max!)</text></svg>",
        diagramCaption: "Sigmoid $\\sigma(\\ell)$ (blue) and its derivative $\\sigma'(\\ell) = \\sigma(\\ell)\\sigma(-\\ell)$ (purple), which peaks at $0.25$ when $\\ell=0$ and vanishes for $|\\ell| \\gg 0$.",
        workedExample: "<p>Evaluate $\\sigma(0)$ and $\\sigma'(0)$, and check $\\sigma(\\ell) + \\sigma(-\\ell)$ for $\\ell = 2$.</p><ul><li>At $\\ell = 0$: $\\sigma(0) = \\frac{1}{1+e^0} = 0.5$, and $\\sigma'(0) = 0.5 \\times 0.5 = 0.25$.</li><li>At $\\ell = 2$: $\\sigma(2) = \\frac{1}{1+e^{-2}} \\approx 0.8808$, $\\sigma(-2) \\approx 0.1192$, sum $= 1.0$, and $\\sigma'(2) \\approx 0.8808 \\times 0.1192 \\approx 0.1050$.</li></ul>",
        examTip: "Memorize $\\sigma'(a) = \\sigma(a)\\sigma(-a)$ for your A4 sheet — it is the key step in deriving the logistic regression gradient on Day 3!",
        inlineQuizzes: [
          {
            id: "d2_s3_q1",
            type: "input",
            topic: "Sigmoid Derivative",
            prompt: "What is the exact value of $\\sigma'(0) = \\sigma(0)\\sigma(-0)$?",
            acceptedAnswers: ["0.25", "1/4", ".25"],
            placeholder: "Enter a decimal or fraction",
            hint: "$\\sigma(0) = \\frac{1}{1+e^0} = 0.5$.",
            explanation: "$\\sigma'(0) = 0.5 \\times 0.5 = 0.25$, which is the maximum possible slope of the sigmoid."
          },
          {
            id: "d2_s3_q2",
            type: "single",
            topic: "Sigmoid Identity",
            prompt: "Which expression is ALWAYS equal to $1 - \\sigma(a)$?",
            options: [
              { id: "A", text: "$\\sigma(-a)$" },
              { id: "B", text: "$-\\sigma(a)$" },
              { id: "C", text: "$\\sigma(a)^2$" },
              { id: "D", text: "$e^{-a}$" }
            ],
            correct: ["A"],
            hint: "Multiply numerator and denominator of $1 - \\frac{1}{1+e^{-a}} = \\frac{e^{-a}}{1+e^{-a}}$ by $e^a$.",
            explanation: "$1 - \\sigma(a) = \\frac{e^{-a}}{1+e^{-a}} = \\frac{1}{e^a + 1} = \\sigma(-a)$."
          }
        ]
      },
      {
        id: "d2-s4",
        title: "Multi-Class Classification & Softmax Properties",
        intuition: "When choosing among $C$ classes, Softmax exponentiates every logit (making them positive) and divides by their sum (making them add to $1$).",
        content: "<p>For $C$ classes with logits $\\boldsymbol{\\ell} = (\\ell_1, \\dots, \\ell_C)^T$, the <strong>Softmax</strong> function outputs a valid probability distribution:</p>$$p_k = \\text{softmax}(\\boldsymbol{\\ell})_k = \\frac{e^{\\ell_k}}{\\sum_{c=1}^C e^{\\ell_c}}$$<p><strong>Key Properties:</strong></p><ul><li><strong>Positivity &amp; Normalization:</strong> $p_k \\in (0, 1)$ and $\\sum_{k=1}^C p_k = 1$.</li><li><strong>Shift Invariance:</strong> Adding any constant $c$ to all logits does NOT change probabilities: $\\text{softmax}(\\boldsymbol{\\ell} + c) = \\text{softmax}(\\boldsymbol{\\ell})$, because $\\frac{e^{\\ell_k + c}}{\\sum_j e^{\\ell_j + c}} = \\frac{e^c e^{\\ell_k}}{e^c \\sum_j e^{\\ell_j}} = \\frac{e^{\\ell_k}}{\\sum_j e^{\\ell_j}}$.</li><li><strong>NOT Scale Invariant:</strong> Multiplying $\\boldsymbol{\\ell}$ by $\\alpha > 1$ sharpens the distribution toward one-hot.</li></ul>",
        diagram: "<svg viewBox=\"0 0 580 150\" xmlns=\"http://www.w3.org/2000/svg\" style=\"width:100%;max-width:580px;height:auto;\"><rect x=\"20\" y=\"25\" width=\"130\" height=\"100\" rx=\"8\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"2\"/><text x=\"85\" y=\"48\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"12\" font-weight=\"700\">Logits ℓ</text><text x=\"85\" y=\"72\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"13\">[ 2.0, 1.0, 0.0 ]</text><text x=\"85\" y=\"96\" text-anchor=\"middle\" fill=\"#a855f7\" font-size=\"11\">shift +100 → same p!</text><line x1=\"150\" y1=\"75\" x2=\"200\" y2=\"75\" stroke=\"currentColor\" stroke-width=\"1.8\"/><polygon points=\"200,70 210,75 200,80\" fill=\"currentColor\"/><rect x=\"212\" y=\"35\" width=\"135\" height=\"80\" rx=\"8\" fill=\"none\" stroke=\"#a855f7\" stroke-width=\"2\"/><text x=\"280\" y=\"68\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"13\" font-weight=\"700\">exp(ℓₖ) / ∑exp(ℓⱼ)</text><text x=\"280\" y=\"92\" text-anchor=\"middle\" fill=\"#a855f7\" font-size=\"11\">Softmax</text><line x1=\"347\" y1=\"75\" x2=\"395\" y2=\"75\" stroke=\"currentColor\" stroke-width=\"1.8\"/><polygon points=\"395,70 405,75 395,80\" fill=\"currentColor\"/><rect x=\"408\" y=\"25\" width=\"150\" height=\"100\" rx=\"8\" fill=\"none\" stroke=\"#22c55e\" stroke-width=\"2\"/><text x=\"483\" y=\"48\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"12\" font-weight=\"700\">Probabilities p</text><text x=\"483\" y=\"72\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"13\">[ 0.665, 0.245, 0.090 ]</text><text x=\"483\" y=\"96\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"11\">Sum = 1.000</text></svg>",
        diagramCaption: "Softmax maps arbitrary real logits to positive probabilities summing to $1$, invariant under adding a constant $c$ to all logits.",
        workedExample: "<p>Compute Softmax for $\\boldsymbol{\\ell} = (2, 0, 0)^T$:</p><p>$e^2 \\approx 7.389$, $e^0 = 1$, $e^0 = 1$. Sum $= 9.389$. So $p_1 = \\frac{7.389}{9.389} \\approx 0.787$, $p_2 = p_3 = \\frac{1}{9.389} \\approx 0.1065$.</p><p>For $C=2$ classes, Softmax reduces to Sigmoid on the difference $\\ell_1 - \\ell_2$: $\\frac{e^{\\ell_1}}{e^{\\ell_1}+e^{\\ell_2}} = \\frac{1}{1+e^{-(\\ell_1-\\ell_2)}} = \\sigma(\\ell_1 - \\ell_2)$.</p>",
        examTip: "In practice, PyTorch subtracts $m = \\max_c \\ell_c$ from all logits before computing $e^{\\ell_k - m}$ so $e^{\\ell_k - m} \\le 1$ never overflows to `inf`!",
        inlineQuizzes: [
          {
            id: "d2_s4_q1",
            type: "multi",
            topic: "Softmax Properties",
            prompt: "Which of the following statements about Softmax are TRUE? (Select 1–3)",
            options: [
              { id: "A", text: "$\\text{softmax}(\\boldsymbol{\\ell} + 10) = \\text{softmax}(\\boldsymbol{\\ell})$." },
              { id: "B", text: "$\\text{softmax}(10\\boldsymbol{\\ell}) = \\text{softmax}(\\boldsymbol{\\ell})$." },
              { id: "C", text: "For $C=2$ classes, $\\text{softmax}([\\ell_1, \\ell_2])_1 = \\sigma(\\ell_1 - \\ell_2)$." },
              { id: "D", text: "Every output component $p_k$ lies strictly between $0$ and $1$ for finite logits." }
            ],
            correct: ["A", "C", "D"],
            hint: "Shift invariance holds; scale invariance does not.",
            explanation: "A, C, and D are true. B is false: scaling logits by $10$ sharpens probabilities toward the largest logit."
          }
        ]
      },
      {
        id: "d2-s5",
        title: "Valid Logit-to-Probability Functions (Exercise 2.3)",
        intuition: "Why did we pick Softmax instead of $\\ell_y^2 / \\sum \\ell_c^2$ or $\\text{ReLU}(\\ell_y) / \\sum \\text{ReLU}(\\ell_c)$? Any candidate must pass three strict mathematical tests.",
        content: "<p>In SEMT20003 Exercise 2.3, a valid logit-to-probability map $f_y(\\boldsymbol{\\ell})$ MUST satisfy all three requirements:</p><ol><li><strong>Valid probability distribution:</strong> $f_y(\\boldsymbol{\\ell}) \\ge 0$ for all $y$, and $\\sum_{c=1}^C f_c(\\boldsymbol{\\ell}) = 1$.</li><li><strong>Continuous:</strong> No jumps or discontinuities (needed for meaningful gradients).</li><li><strong>Monotonicity:</strong> Probability $f_y$ must <em>not decrease</em> as logit $\\ell_y$ increases (holding other logits fixed).</li></ol><p>Let's test the 5 classic candidates (with small $\\epsilon = 10^{-5} > 0$):</p><ul><li>$\\frac{\\ell_y^2 + \\epsilon}{\\sum_c (\\ell_c^2 + \\epsilon)}$: <strong>FAILS monotonicity</strong> (for $\\ell_y < 0$, increasing $\\ell_y$ toward $0$ decreases $\\ell_y^2$!).</li><li>$\\frac{\\ell_y^3 + \\epsilon}{\\sum_c (\\ell_c^3 + \\epsilon)}$: <strong>FAILS validity</strong> (numerator can be negative when $\\ell_y < 0$, and denominator can hit $0$!).</li><li>$\\frac{\\text{ReLU}(\\ell_y) + \\epsilon}{\\sum_c (\\text{ReLU}(\\ell_c) + \\epsilon)}$: <strong>PASSES all 3!</strong> (Non-negative, sums to 1, continuous, non-decreasing — though ReLU has $0$ gradient for $\\ell_y < 0$).</li><li>$\\frac{\\text{ReLU}(\\ell_y)}{C}$: <strong>FAILS normalization</strong> (does not sum to $1$).</li><li>$1 - \\delta_{y, \\text{argmax}(\\boldsymbol{\\ell})}$: <strong>FAILS continuity &amp; monotonicity</strong> (discontinuous jump, and gives $0$ probability to the highest-logit class!).</li></ul>",
        workedExample: "<p>Check why $f_y(\\boldsymbol{\\ell}) = \\frac{\\ell_y^2 + \\epsilon}{\\sum_c (\\ell_c^2 + \\epsilon)}$ fails monotonicity at $\\boldsymbol{\\ell} = (-3, 0)$ with $\\epsilon = 0$: $f_1(-3, 0) = \\frac{9}{9} = 1$, but if we increase $\\ell_1$ from $-3$ to $-1$, $f_1(-1, 0) = \\frac{1}{1} = 1$ (with $\\epsilon = 1$, $f_1(-3,0) = \\frac{10}{11} \\approx 0.909$ drops to $f_1(-1,0) = \\frac{2}{3} \\approx 0.667$!). Increasing $\\ell_1$ decreased $f_1$!</p>",
        examTip: "Always test negative logits (like $\\ell_y = -2$) when checking candidate probability functions on the exam — that's where $\\ell^2$ and $\\ell^3$ immediately break!",
        inlineQuizzes: [
          {
            id: "d2_s5_q1",
            type: "single",
            topic: "Candidate Probability Functions",
            prompt: "Which of the following functions satisfies ALL three SEMT20003 requirements (valid distribution, continuous, non-decreasing in $\\ell_y$) for $\\epsilon = 10^{-5}$?",
            options: [
              { id: "A", text: "$\\frac{\\ell_y^2 + \\epsilon}{\\sum_{c=1}^C (\\ell_c^2 + \\epsilon)}$" },
              { id: "B", text: "$\\frac{\\ell_y^3 + \\epsilon}{\\sum_{c=1}^C (\\ell_c^3 + \\epsilon)}$" },
              { id: "C", text: "$\\frac{\\text{ReLU}(\\ell_y) + \\epsilon}{\\sum_{c=1}^C (\\text{ReLU}(\\ell_c) + \\epsilon)}$" },
              { id: "D", text: "$\\frac{\\text{ReLU}(\\ell_y)}{C}$" }
            ],
            correct: ["C"],
            hint: "Check non-negativity for negative $\\ell_y$, sum = 1, and monotonicity.",
            explanation: "C is non-negative, sums to 1, is continuous, and is non-decreasing. A fails monotonicity for $\\ell_y < 0$; B can be negative; D doesn't sum to 1."
          }
        ]
      },
      {
        id: "d2-s6",
        title: "Cross-Entropy & Numerical Stability in PyTorch",
        intuition: "In 32-bit floating point, $e^{-100}$ rounds to exact $0.0$, so `log(sigmoid(-100))` becomes `log(0) = -inf` and crashes training with `NaN`. PyTorch's logit-based losses avoid ever computing `exp(-100)` directly!",
        content: "<p>For multi-class classification with true class index $y$, the Cross-Entropy loss is the negative log-probability of the true class:</p>$$\\mathcal{L}_{\\text{CE}}(\\boldsymbol{\\ell}, y) = -\\log \\text{softmax}(\\boldsymbol{\\ell})_y = -\\ell_y + \\log \\sum_{c=1}^C e^{\\ell_c}$$<p><strong>Numerical Stability Trap:</strong></p><ul><li><strong>BAD:</strong> <code>torch.log(torch.sigmoid(l))</code> &rarr; for $\\ell = -100$, <code>sigmoid(-100) == 0.0</code> in float32, so <code>log(0.0) == -inf</code>!</li><li><strong>GOOD (Binary):</strong> <code>F.logsigmoid(l)</code> or <code>nn.BCEWithLogitsLoss()(logits, targets)</code>. Notice $\\log\\sigma(\\ell) = -\\log(1+e^{-\\ell}) = \\ell - \\log(1+e^{\\ell})$, which for $\\ell = -100$ is simply $-100.0$ (exact, no underflow!).</li><li><strong>GOOD (Multi-class):</strong> <code>nn.CrossEntropyLoss()(logits, class_indices)</code> expects <strong>raw unnormalized logits</strong> (never apply `softmax` before it!).</li></ul>",
        workedExample: "<p>For $\\ell = -100$: $\\sigma(-100) = e^{-100}/(1+e^{-100}) \\approx 3.7\\times 10^{-44}$, which underflows to $0.0$ in float32, making $\\log(\\sigma(-100)) = -\\infty$. Using the stable formula $\\ell - \\log(1+e^{\\ell}) = -100 - \\log(1 + 3.7\\times 10^{-44}) = -100.0$ gives the exact answer with zero underflow.</p>",
        examTip: "In Part I &amp; II exam questions, passing <code>torch.softmax(logits, dim=-1)</code> into <code>nn.CrossEntropyLoss()</code> is a classic bug (double softmax!). Always pass raw logits.",
        inlineQuizzes: [
          {
            id: "d2_s6_q1",
            type: "single",
            topic: "Numerical Stability",
            prompt: "What happens in PyTorch float32 when you evaluate `torch.log(torch.sigmoid(torch.tensor(-100.0)))` vs `F.logsigmoid(torch.tensor(-100.0))`?",
            options: [
              { id: "A", text: "Both return `-100.0`." },
              { id: "B", text: "`log(sigmoid(-100))` returns `-inf` due to underflow, while `F.logsigmoid(-100)` returns `-100.0`." },
              { id: "C", text: "`F.logsigmoid(-100)` returns `NaN`." },
              { id: "D", text: "`log(sigmoid(-100))` returns `0.0`." }
            ],
            correct: ["B"],
            hint: "In float32, `sigmoid(-100)` underflows to `0.0`, and `log(0.0)` is `-inf`.",
            explanation: "Naive `log(sigmoid(-100))` underflows to `-inf`, whereas `F.logsigmoid(-100)` uses the log-sum-exp identity and returns `-100.0`."
          }
        ]
      }
    ],
    videos: [
      {
        title: "StatQuest: Logistic Regression",
        channel: "StatQuest with Josh Starmer",
        youtubeId: "yIYKR4sgzI8",
        duration: "8:55",
        whatToFocusOn: "How logistic regression maps linear scores through the sigmoid curve to predict probabilities."
      },
      {
        title: "Neural Networks Part 5: ArgMax and SoftMax",
        channel: "StatQuest with Josh Starmer",
        youtubeId: "KpKog-L9veg",
        duration: "8:36",
        whatToFocusOn: "Why Softmax is a smooth, differentiable version of ArgMax for multi-class logits."
      },
      {
        title: "Neural Networks Part 6: Cross Entropy",
        channel: "StatQuest with Josh Starmer",
        youtubeId: "6ArSys5qHAU",
        duration: "14:43",
        whatToFocusOn: "How Cross-Entropy penalizes confident wrong predictions and connects to log-likelihood."
      }
    ],
    codeExamples: [
      {
        title: "Sigmoid, Derivative & log(sigmoid(-100)) Underflow Demo",
        badge: "Lab 2 · Stability",
        description: "Plot sigma(l) and sigma'(l) = sigma(l)sigma(-l), and compare naive log(sigmoid(l)) against F.logsigmoid(l) for large negative logits.",
        code: "import torch as t\nimport torch.nn.functional as F\nimport matplotlib.pyplot as plt\n\nell = t.linspace(-10, 10, 200)\nsig = t.sigmoid(ell)\ndsig = sig * t.sigmoid(-ell)\n\nplt.figure(figsize=(5, 3))\nplt.plot(ell.numpy(), sig.numpy(), label='sigma(l)')\nplt.plot(ell.numpy(), dsig.numpy(), label=\"sigma'(l) = sigma(l)sigma(-l)\")\nplt.legend()\nplt.title('Sigmoid and Its Derivative')\nplt.xlabel('Logit l')\nplt.grid(alpha=0.3)\n\nfor val in [-10.0, -50.0, -100.0]:\n    lv = t.tensor([val])\n    naive = t.log(t.sigmoid(lv)).item()\n    stable = F.logsigmoid(lv).item()\n    print(f'l={val:6.1f} | naive log(sig): {naive:10.4f} | F.logsigmoid: {stable:10.4f}')",
        walkthrough: [
          "t.sigmoid(ell) * t.sigmoid(-ell) computes the exact derivative sigma'(l).",
          "At l = -100, naive log(sigmoid(l)) underflows to -inf, while F.logsigmoid(l) cleanly returns -100.0."
        ]
      },
      {
        title: "Softmax Shift Invariance & CrossEntropyLoss",
        badge: "Lab 2 · Multi-Class",
        description: "Verify shift invariance softmax(l + c) = softmax(l) and check that nn.CrossEntropyLoss matches -log_softmax.",
        code: "import torch as t\nimport torch.nn as nn\n\nlogits = t.tensor([[2.0, 1.0, 0.1]])\nshift = 100.0\np1 = t.softmax(logits, dim=-1)\np2 = t.softmax(logits + shift, dim=-1)\nprint('Original probs:', p1)\nprint('Shifted  probs:', p2)\nprint('Max diff:', t.abs(p1 - p2).numpy().max())\n\ncriterion = nn.CrossEntropyLoss()\ntarget = t.tensor([0])\nloss = criterion(logits, target)\nmanual_loss = -t.log_softmax(logits, dim=-1)[0, 0]\nprint(f'CrossEntropyLoss: {loss.item():.6f}, manual: {manual_loss.item():.6f}')",
        walkthrough: [
          "Adding 100.0 to every logit leaves Softmax probabilities unchanged.",
          "nn.CrossEntropyLoss takes raw logits and integer class indices, matching -log_softmax[0, target]."
        ]
      }
    ],
    practice: {
      mcqs: [
        {
          id: "d2_mcq_1",
          topic: "Sigmoid & Classification Loss",
          isNegativeStem: false,
          stem: "Which of the following statements about binary logistic regression are TRUE? (Select 1–3)",
          options: [
            { id: "A", text: "The sigmoid satisfies $\\frac{\\partial \\sigma(a)}{\\partial a} = \\sigma(a)\\sigma(-a)$.", why: "TRUE: Classic SEMT20003 identity from Exercise 2.2." },
            { id: "B", text: "The 0-1 classification error with Heaviside $\\Theta(\\ell)$ has zero gradient almost everywhere.", why: "TRUE: Integer-valued step loss is flat almost everywhere and undefined at jumps." },
            { id: "C", text: "$\\sigma(a) + \\sigma(-a) = 1$ for all $a \\in \\mathbb{R}$.", why: "TRUE: $1 - \\sigma(a) = \\sigma(-a)$." },
            { id: "D", text: "In PyTorch, `nn.BCEWithLogitsLoss()` expects probabilities in $(0,1)$ after applying `torch.sigmoid`.", why: "FALSE: `BCEWithLogitsLoss` expects raw logits and applies log-sigmoid internally." }
          ],
          correct: ["A", "B", "C"],
          explanation: "A, B, and C are core properties of sigmoid and Heaviside. D is false because `BCEWithLogitsLoss` takes raw logits."
        },
        {
          id: "d2_mcq_2",
          topic: "Softmax & Cross-Entropy",
          isNegativeStem: true,
          stem: "Which of the following statements about Softmax and Cross-Entropy is FALSE?",
          options: [
            { id: "A", text: "Adding a constant $c$ to all logits does not change $\\text{softmax}(\\boldsymbol{\\ell})$.", why: "TRUE: Softmax is shift invariant." },
            { id: "B", text: "`nn.CrossEntropyLoss` in PyTorch expects raw logits, not Softmax probabilities.", why: "TRUE: Passing probabilities applies Softmax twice!" },
            { id: "C", text: "Multiplying all logits by $5$ leaves $\\text{softmax}(\\boldsymbol{\\ell})$ unchanged.", why: "FALSE: Softmax is NOT scale invariant; multiplying by $5$ makes probabilities sharper." },
            { id: "D", text: "For $C=2$ classes, Softmax reduces to the sigmoid of the logit difference $\\ell_1 - \\ell_2$.", why: "TRUE: $\\frac{e^{\\ell_1}}{e^{\\ell_1}+e^{\\ell_2}} = \\sigma(\\ell_1 - \\ell_2)$." }
          ],
          correct: ["C"],
          explanation: "Watch the negative stem (FALSE): Softmax is shift invariant, NOT scale invariant!"
        },
        {
          id: "d2_mcq_3",
          topic: "Bernoulli MLE",
          isNegativeStem: false,
          stem: "We model $N$ independent coin tosses $y_i \\in \\{0, 1\\}$ with $\\mathbb{P}(y_i=1|p)=p$. Which statements about Maximum Likelihood Estimation are TRUE? (Select 1–3)",
          options: [
            { id: "A", text: "Taking $\\log$ of the likelihood preserves the maximizer $p^*$ because $\\log$ is strictly increasing." },
            { id: "B", text: "The log-likelihood is $\\mathcal{L}(p) = (\\sum y_i)\\log p + (N - \\sum y_i)\\log(1-p)$." },
            { id: "C", text: "The MLE estimate is $p^* = \\frac{1}{N}\\sum_{i=1}^N y_i$." },
            { id: "D", text: "Maximizing likelihood is equivalent to maximizing negative log-likelihood." }
          ],
          correct: ["A", "B", "C"],
          explanation: "A, B, and C are true. D is false: maximizing likelihood is equivalent to MINIMIZING negative log-likelihood."
        },
        {
          id: "d2_mcq_4",
          topic: "Valid Probability Maps",
          isNegativeStem: false,
          stem: "Which of the following candidate functions $f_y(\\boldsymbol{\\ell})$ satisfy ALL three requirements (valid probabilities summing to 1, continuous, non-decreasing in $\\ell_y$)? (Select 1–3)",
          options: [
            { id: "A", text: "$\\frac{e^{\\ell_y}}{\\sum_{c=1}^C e^{\\ell_c}}$" },
            { id: "B", text: "$\\frac{\\text{ReLU}(\\ell_y) + 10^{-5}}{\\sum_{c=1}^C (\\text{ReLU}(\\ell_c) + 10^{-5})}$" },
            { id: "C", text: "$\\frac{\\ell_y^2 + 10^{-5}}{\\sum_{c=1}^C (\\ell_c^2 + 10^{-5})}$" },
            { id: "D", text: "$1 - \\delta_{y, \\text{argmax}(\\boldsymbol{\\ell})}$" }
          ],
          correct: ["A", "B"],
          explanation: "Both Softmax (A) and $\\epsilon$-smoothed ReLU normalization (B) satisfy all three criteria. C fails monotonicity for $\\ell_y < 0$, and D is discontinuous and anti-monotonic."
        },
        {
          id: "d2_mcq_5",
          topic: "Numerical Stability",
          isNegativeStem: true,
          stem: "Which statement about numerical stability in PyTorch classification losses is FALSE?",
          options: [
            { id: "A", text: "`torch.log(torch.sigmoid(torch.tensor(-100.0)))` underflows to `-inf` in float32." },
            { id: "B", text: "`F.logsigmoid(torch.tensor(-100.0))` safely returns `-100.0`." },
            { id: "C", text: "Subtracting $\\max_c \\ell_c$ before computing $\\exp(\\ell_k)$ in Softmax changes the output probabilities." },
            { id: "D", text: "`nn.CrossEntropyLoss` internally combines `log_softmax` and `nll_loss` for stability." }
          ],
          correct: ["C"],
          explanation: "Watch the negative stem (FALSE): subtracting $\\max_c \\ell_c$ is a constant shift, and Softmax is shift-invariant, so it does NOT change the probabilities!"
        }
      ],
      codeQuestions: [
        {
          id: "d2_code_1",
          title: "Fix the Double-Softmax & Underflow Bugs",
          topic: "PyTorch Cross-Entropy",
          marks: 6,
          prompt: "A student applies `softmax` before `nn.CrossEntropyLoss` AND uses `torch.log(torch.sigmoid(x))` on `x = -100.0`. Fix both bugs.",
          starterCode: "import torch as t\nimport torch.nn as nn\nimport torch.nn.functional as F\n\nlogits = t.tensor([[3.0, 1.0, -1.0]])\ntarget = t.tensor([0])\ncriterion = nn.CrossEntropyLoss()\nprobs = t.softmax(logits, dim=-1)\nloss = criterion(probs, target)\n\nx = t.tensor([-100.0])\nlog_p = t.log(t.sigmoid(x))\nprint('loss:', loss.item(), 'log_p:', log_p.item())",
          hints: [
            "Pass raw `logits` directly to `criterion(logits, target)`.",
            "Replace `t.log(t.sigmoid(x))` with `F.logsigmoid(x)`."
          ],
          solution: "<p>Remove <code>t.softmax</code> before <code>criterion</code> (pass raw <code>logits</code>) and use <code>F.logsigmoid(x)</code> instead of <code>t.log(t.sigmoid(x))</code>.</p>",
          solutionCode: "import torch as t\nimport torch.nn as nn\nimport torch.nn.functional as F\n\nlogits = t.tensor([[3.0, 1.0, -1.0]])\ntarget = t.tensor([0])\ncriterion = nn.CrossEntropyLoss()\nloss = criterion(logits, target)\n\nx = t.tensor([-100.0])\nlog_p = F.logsigmoid(x)\nprint('loss:', round(loss.item(), 4), 'log_p:', log_p.item())"
        },
        {
          id: "d2_code_2",
          title: "Implement Numerically Stable Softmax from Scratch",
          topic: "Log-Sum-Exp Stability",
          marks: 6,
          prompt: "Write a function `stable_softmax(logits)` using the max-subtraction trick so that `logits = t.tensor([1000.0, 1001.0, 999.0])` does not produce `NaN`.",
          starterCode: "import torch as t\n\ndef stable_softmax(logits):\n    # TODO: subtract max before exp\n    pass\n\nz = t.tensor([1000.0, 1001.0, 999.0])\nprint(stable_softmax(z))",
          hints: [
            "Shift by `m = logits.max()` (or `dim=-1, keepdim=True` for batches).",
            "Return `exps / exps.sum(dim=-1, keepdim=True)`."
          ],
          solution: "<p>Subtracting <code>logits.max()</code> makes the largest exponent $e^0 = 1$, avoiding overflow.</p>",
          solutionCode: "import torch as t\n\ndef stable_softmax(logits):\n    shifted = logits - logits.max()\n    exps = t.exp(shifted)\n    return exps / exps.sum()\n\nz = t.tensor([1000.0, 1001.0, 999.0])\nprint(stable_softmax(z))"
        }
      ],
      analyticQuestions: [
        {
          id: "d2_ana_1",
          title: "Warmup: Prove the Sigmoid Derivative Identity",
          topic: "Sigmoid Calculus",
          marks: 6,
          prompt: "Starting from $\\sigma(a) = \\frac{1}{1 + e^{-a}}$, prove that $\\frac{\\partial \\sigma(a)}{\\partial a} = \\sigma(a)\\sigma(-a)$.",
          hints: [
            "Write $\\sigma(a) = (1 + e^{-a})^{-1}$ and apply the chain rule.",
            "Factor $\\frac{e^{-a}}{(1+e^{-a})^2}$ into $\\frac{1}{1+e^{-a}} \\cdot \\frac{e^{-a}}{1+e^{-a}}$ and simplify the second factor."
          ],
          solution: "<p>Let $u(a) = 1 + e^{-a}$, so $\\sigma(a) = u^{-1}$. By the chain rule:</p>$$\\frac{\\partial \\sigma}{\\partial a} = -u^{-2} \\cdot (-e^{-a}) = \\frac{e^{-a}}{(1 + e^{-a})^2} = \\frac{1}{1 + e^{-a}} \\cdot \\frac{e^{-a}}{1 + e^{-a}}$$<p>Multiplying top and bottom of the second factor by $e^a$ gives $\\frac{1}{e^a + 1} = \\sigma(-a)$. Thus $\\frac{\\partial \\sigma(a)}{\\partial a} = \\sigma(a)\\sigma(-a)$.</p>"
        },
        {
          id: "d2_ana_2",
          title: "Standard: Softmax & Cross-Entropy by Hand",
          topic: "Softmax & NLL",
          marks: 8,
          prompt: "A 3-class classifier outputs logits $\\boldsymbol{\\ell} = (1, 0, -1)^T$ for an example with true class $y = 1$ (first class). Using $e^1 \\approx 2.718$ and $e^{-1} \\approx 0.368$:\n1. Compute the Softmax probabilities $(p_1, p_2, p_3)$.\n2. Compute the Cross-Entropy loss $-\\log p_1$.",
          hints: [
            "Sum $e^1 + e^0 + e^{-1}$.",
            "Use $\\log(a/b) = \\log a - \\log b$ or compute $p_1$ first."
          ],
          solution: "<p><strong>1. Softmax:</strong> $Z = e^1 + e^0 + e^{-1} \\approx 2.718 + 1.000 + 0.368 = 4.086$.</p><p>$p_1 = \\frac{2.718}{4.086} \\approx 0.6652$, $p_2 = \\frac{1}{4.086} \\approx 0.2447$, $p_3 = \\frac{0.368}{4.086} \\approx 0.0901$ (sum $= 1.000$).</p><p><strong>2. Cross-Entropy:</strong> $\\mathcal{L}_{\\text{CE}} = -\\log(0.6652) \\approx 0.4076$ (equivalently $-1 + \\log(4.086) \\approx 0.4076$).</p>"
        },
        {
          id: "d2_ana_3",
          title: "Hard: Bernoulli MLE with Prior / Weighted Tosses",
          topic: "Maximum Likelihood",
          marks: 10,
          prompt: "Suppose we observe $N$ independent Bernoulli outcomes $y_i \\in \\{0, 1\\}$ and maximize the log-likelihood $\\mathcal{L}(p) = \\sum_{i=1}^N \\big[ y_i \\log p + (1 - y_i) \\log(1 - p) \\big]$:\n1. Derive the exact MLE $p^*$.\n2. Verify using the second derivative $\\frac{\\partial^2 \\mathcal{L}}{\\partial p^2}$ that $p^*$ is a maximum (for $0 < \\sum y_i < N$).",
          hints: [
            "Set $a = \\sum y_i$ and $b = N - a$, then solve $a/p - b/(1-p) = 0$.",
            "Compute $\\frac{\\partial^2 \\mathcal{L}}{\\partial p^2} = -\\frac{a}{p^2} - \\frac{b}{(1-p)^2}$."
          ],
          solution: "<p><strong>1. First derivative:</strong> $\\frac{\\partial \\mathcal{L}}{\\partial p} = \\frac{a}{p} - \\frac{b}{1-p} = 0 \\implies a(1-p) = bp \\implies p^* = \\frac{a}{a+b} = \\frac{1}{N}\\sum_{i=1}^N y_i$.</p><p><strong>2. Second derivative check:</strong> $\\frac{\\partial^2 \\mathcal{L}}{\\partial p^2} = -\\frac{a}{p^2} - \\frac{b}{(1-p)^2}$. Since $a > 0$ and $b > 0$ and $p^2, (1-p)^2 > 0$, we have $\\frac{\\partial^2 \\mathcal{L}}{\\partial p^2} < 0$, confirming $p^*$ is a strict maximum.</p>"
        }
      ]
    }
  };

  var day3 = {
    day: 3,
    slug: "day-3",
    title: "Gradient Descent & Backpropagation",
    shortTitle: "Gradient Descent & Backprop",
    lecture: "Lecture 3 · Week 3",
    examinable: true,
    estimatedHours: "4 hrs",
    examWeight: "Very High (Part I + Part III GD Convergence & Backprop)",
    summary: "Replace closed-form matrix inversion with iterative Gradient Descent, prove exact convergence conditions for 1D linear regression (Exercise 3.1), derive the logistic regression gradient $\\mathbf{X}^T(\\hat{\\mathbf{y}}-\\mathbf{y})$, and master vector/matrix backpropagation (Exercise 3.2).",
    learningGoals: [
      "Apply the gradient descent update $\\mathbf{w}_{t+1} = \\mathbf{w}_t - \\eta \\nabla_{\\mathbf{w}}\\mathcal{L}(\\mathbf{w}_t)$ and explain learning-rate regimes.",
      "Prove convergence of 1D linear GD when $0 < \\eta < 1/\\langle \\mathbf{x}, \\mathbf{x}\\rangle$, find the 1-step learning rate $\\eta = 1/(2\\langle \\mathbf{x}, \\mathbf{x}\\rangle)$, and show why $\\eta_t = 2^{-t-2}/\\langle \\mathbf{x}, \\mathbf{x}\\rangle$ fails to converge.",
      "Derive $\\nabla_{\\mathbf{w}}\\mathcal{L}_{\\text{BCE}} = \\mathbf{X}^T(\\hat{\\mathbf{y}} - \\mathbf{y})$ using $\\sigma'(\\ell) = \\sigma(\\ell)\\sigma(-\\ell)$.",
      "Derive backward pass formulas for $\\boldsymbol{\\ell} = \\mathbf{W}\\mathbf{x} + \\mathbf{b}$: $\\nabla_{\\mathbf{x}}\\mathcal{L} = \\mathbf{W}^T\\nabla_{\\boldsymbol{\\ell}}\\mathcal{L}$, $\\nabla_{\\mathbf{b}}\\mathcal{L} = \\nabla_{\\boldsymbol{\\ell}}\\mathcal{L}$, and $d\\mathbf{W} = \\nabla_{\\boldsymbol{\\ell}}\\mathcal{L}\\,\\mathbf{x}^T$."
    ],
    resources: [
      { label: "Lecture 3 Slides", path: "../course_materials/03_Gradient_Descent_Backprop/lecture3-gradientdescent.pdf", type: "pdf" },
      { label: "Hand-Written Notes 3", path: "../course_materials/03_Gradient_Descent_Backprop/notes3-gradientdescent.pdf", type: "pdf" },
      { label: "Exercise Sheet 3", path: "../course_materials/03_Gradient_Descent_Backprop/exercises3-gradientdescent.pdf", type: "pdf" },
      { label: "Exercise 3 Hints", path: "../course_materials/03_Gradient_Descent_Backprop/exercises3-gradientdescent_solution_hints.pdf", type: "pdf" },
      { label: "Day 3 Study Notes", path: "../study_notes/03_Gradient_Descent_Backprop.md", type: "md" },
      {
        label: "Lab 1 Part 3: Linear Regression GD",
        path: "../course_materials/01_Regression/linear_regression.ipynb",
        type: "ipynb",
        cellRange: [17, 25],
        setupCells: [1, 16],
        scopeNote: "Focused on Part 3 (Gradient Descent for Linear Regression). Dataset & 3-feature design matrix setup from Day 1 (cells 1 & 16) are included above so you can run Part 3 immediately."
      },
      {
        label: "Lab 2 Part 2: Logistic Regression GD",
        path: "../course_materials/02_Classification/linear_classification.ipynb",
        type: "ipynb",
        cellRange: [17, 22],
        setupCells: [1, 16],
        scopeNote: "Focused on Part 2 (Gradient Descent for Logistic Regression). Dataset & stable log-sigmoid loss setup from Day 2 (cells 1 & 16) are included above so you can run Part 2 immediately."
      }
    ],
    visualizer: "gd-backprop",
    sections: [
      {
        id: "d3-s1",
        title: "Gradient Descent Intuition & Update Rule",
        intuition: "Imagine standing on a foggy mountain valley. You can't see the whole map (the Normal Equation), so you feel the slope under your feet ($\\nabla\\mathcal{L}$) and take a step downhill of size $\\eta$.",
        content: "<p>The gradient $\\nabla_{\\mathbf{w}}\\mathcal{L}(\\mathbf{w})$ points in the direction of <strong>steepest ascent</strong>. To minimize $\\mathcal{L}$, we step in the opposite direction:</p>$$\\mathbf{w}_{t+1} = \\mathbf{w}_t - \\eta \\nabla_{\\mathbf{w}}\\mathcal{L}(\\mathbf{w}_t)$$<p>where $\\eta > 0$ is the <strong>learning rate</strong> (step size):</p><ul><li><strong>$\\eta$ too small:</strong> Crawls slowly toward the minimum.</li><li><strong>$\\eta$ well-tuned:</strong> Converges smoothly (or even in 1 step for a quadratic!).</li><li><strong>$\\eta$ too large:</strong> Overshoots the valley and oscillates or diverges to $\\infty$.</li></ul>",
        diagram: "<svg viewBox=\"0 0 580 175\" xmlns=\"http://www.w3.org/2000/svg\" style=\"width:100%;max-width:580px;height:auto;\"><path d=\"M 50 30 Q 150 170 250 30\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"2.2\"/><circle cx=\"80\" cy=\"72\" r=\"4\" fill=\"#22c55e\"/><circle cx=\"105\" cy=\"100\" r=\"4\" fill=\"#22c55e\"/><circle cx=\"130\" cy=\"115\" r=\"4\" fill=\"#22c55e\"/><circle cx=\"150\" cy=\"118\" r=\"4\" fill=\"#22c55e\"/><text x=\"150\" y=\"158\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"12\" font-weight=\"700\">Good η: smooth descent</text><path d=\"M 330 30 Q 430 170 530 30\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"2.2\"/><circle cx=\"375\" cy=\"88\" r=\"4\" fill=\"#f59e0b\"/><circle cx=\"500\" cy=\"68\" r=\"4\" fill=\"#f59e0b\"/><circle cx=\"345\" cy=\"42\" r=\"4\" fill=\"#f59e0b\"/><line x1=\"375\" y1=\"88\" x2=\"500\" y2=\"68\" stroke=\"#f59e0b\" stroke-width=\"1.5\" stroke-dasharray=\"4,3\"/><line x1=\"500\" y1=\"68\" x2=\"345\" y2=\"42\" stroke=\"#f59e0b\" stroke-width=\"1.5\" stroke-dasharray=\"4,3\"/><text x=\"430\" y=\"158\" text-anchor=\"middle\" fill=\"#f59e0b\" font-size=\"12\" font-weight=\"700\">Large η: overshoots &amp; diverges</text></svg>",
        diagramCaption: "Left: well-chosen $\\eta$ converges to the minimum. Right: oversized $\\eta$ bounces across the valley walls and diverges.",
        workedExample: "<p>Minimize $\\mathcal{L}(w) = (w - 3)^2$ starting at $w_0 = 0$ with $\\eta = 0.2$. Here $\\frac{d\\mathcal{L}}{dw} = 2(w - 3)$.</p><ul><li>$t=0$: $w_1 = 0 - 0.2 \\cdot 2(0 - 3) = 1.2$.</li><li>$t=1$: $w_2 = 1.2 - 0.2 \\cdot 2(1.2 - 3) = 1.92$.</li><li>Notice $w_t - 3 = 0.6^t (0 - 3) \\to 0$. At $\\eta = 0.5$, $w_1 = 0 - 0.5(-6) = 3$ in one step!</li></ul>",
        examTip: "Always check the sign: the update has a MINUS sign ($-\\eta \\nabla\\mathcal{L}$) because $\\nabla\\mathcal{L}$ points uphill.",
        inlineQuizzes: [
          {
            id: "d3_s1_q1",
            type: "input",
            topic: "Gradient Descent Step",
            prompt: "For $\\mathcal{L}(w) = w^2 - 6w + 9$ starting at $w_0 = 1$ with $\\eta = 0.25$, compute $w_1$.",
            acceptedAnswers: ["2", "2.0"],
            placeholder: "Enter a number",
            hint: "$\\frac{d\\mathcal{L}}{dw} = 2w - 6$. At $w_0=1$, gradient is $-4$.",
            explanation: "$w_1 = 1 - 0.25(2(1) - 6) = 1 - 0.25(-4) = 2$."
          }
        ]
      },
      {
        id: "d3-s2",
        title: "1D Linear GD Convergence Proof (Exercise 3.1)",
        intuition: "For 1D linear regression $\\hat{y} = w x$, the error shrinks by a constant factor $r = 1 - 2\\eta\\langle \\mathbf{x}, \\mathbf{x}\\rangle$ every step. It converges iff $|r| < 1$!",
        content: "<p>For $\\mathcal{L}_{\\text{lin}}(w) = \\sum_{i=1}^N (w x_i - y_i)^2$, the gradient is $2(w\\langle \\mathbf{x}, \\mathbf{x}\\rangle - \\langle \\mathbf{y}, \\mathbf{x}\\rangle)$, so:</p>$$w_{t+1} = w_t - 2\\eta(w_t\\langle \\mathbf{x}, \\mathbf{x}\\rangle - \\langle \\mathbf{y}, \\mathbf{x}\\rangle)$$<p>Subtracting $w^* = \\frac{\\langle \\mathbf{y}, \\mathbf{x}\\rangle}{\\langle \\mathbf{x}, \\mathbf{x}\\rangle}$ from both sides gives the exact error recurrence:</p>$$w_{t+1} - w^* = \\big(1 - 2\\eta\\langle \\mathbf{x}, \\mathbf{x}\\rangle\\big)(w_t - w^*) = \\big(1 - 2\\eta\\langle \\mathbf{x}, \\mathbf{x}\\rangle\\big)^{t+1}(w_0 - w^*)$$<p><strong>Three Exam Cases (Exercise 3.1):</strong></p><ol><li><strong>Convergence:</strong> $|1 - 2\\eta\\langle \\mathbf{x}, \\mathbf{x}\\rangle| < 1 \\iff 0 < \\eta < \\frac{1}{\\langle \\mathbf{x}, \\mathbf{x}\\rangle}$.</li><li><strong>One-step convergence:</strong> Set $1 - 2\\eta\\langle \\mathbf{x}, \\mathbf{x}\\rangle = 0 \\implies \\eta = \\frac{1}{2\\langle \\mathbf{x}, \\mathbf{x}\\rangle}$.</li><li><strong>Too-fast decay fails ($\\eta_t = \\frac{2^{-t-2}}{\\langle \\mathbf{x}, \\mathbf{x}\\rangle}$):</strong> Then $w_t - w^* = (w_0 - w^*)\\prod_{s=0}^{t-1}(1 - 2^{-s-1})$. Because $\\sum_{s=0}^\\infty 2^{-s-1} = 1 < \\infty$, the infinite product converges to a <em>nonzero</em> constant, so $w_t \\not\\to w^*$!</li></ol>",
        workedExample: "<p>Let $\\mathbf{x} = (1, 2)^T$, $\\mathbf{y} = (3, 5)^T$, so $\\langle \\mathbf{x}, \\mathbf{x}\\rangle = 5$, $\\langle \\mathbf{y}, \\mathbf{x}\\rangle = 13$, $w^* = 2.6$.</p><ul><li>Convergence range: $0 < \\eta < \\frac{1}{5} = 0.2$.</li><li>1-step learning rate: $\\eta = \\frac{1}{2(5)} = 0.1$. Check from $w_0 = 0$: $w_1 = 0 - 2(0.1)(0 - 13) = 2.6 = w^*$!</li></ul>",
        examTip: "Memorize the error-subtraction trick $w_{t+1} - w^* = (1 - 2\\eta\\langle\\mathbf{x},\\mathbf{x}\\rangle)(w_t - w^*)$ — it turns Exercise 3.1 into 3 lines of algebra.",
        inlineQuizzes: [
          {
            id: "d3_s2_q1",
            type: "input",
            topic: "1-Step Learning Rate",
            prompt: "For $\\mathbf{x} = (1, 2, 2)^T$, what exact learning rate $\\eta$ makes 1D linear regression GD converge in a SINGLE step?",
            acceptedAnswers: ["1/18", "0.0556", "0.0555"],
            placeholder: "Enter a fraction or decimal",
            hint: "$\\langle \\mathbf{x}, \\mathbf{x}\\rangle = 1^2 + 2^2 + 2^2 = 9$, and $\\eta = \\frac{1}{2\\langle \\mathbf{x}, \\mathbf{x}\\rangle}$.",
            explanation: "$\\langle \\mathbf{x}, \\mathbf{x}\\rangle = 9$, so $\\eta = \\frac{1}{2\\cdot 9} = \\frac{1}{18}$."
          },
          {
            id: "d3_s2_q2",
            type: "single",
            topic: "Variable Learning Rate",
            prompt: "Why does $\\eta_t = \\frac{2^{-t-2}}{\\langle \\mathbf{x}, \\mathbf{x}\\rangle}$ fail to converge to $w^*$?",
            options: [
              { id: "A", text: "The learning rate is too large and causes divergence to $\\infty$." },
              { id: "B", text: "The step sizes shrink so fast ($\\sum \\eta_t < \\infty$) that $w_t$ freezes before reaching $w^*$." },
              { id: "C", text: "The gradient becomes undefined." },
              { id: "D", text: "$\\eta_t$ becomes negative for $t > 2$." }
            ],
            correct: ["B"],
            hint: "Check $\\prod_{s=0}^\\infty (1 - 2^{-s-1})$: since $\\sum 2^{-s-1} < \\infty$, the product is nonzero.",
            explanation: "Because $\\sum_{s=0}^\\infty |a_s| = \\sum_{s=0}^\\infty 2^{-s-1} = 1 < \\infty$, the product $\\prod(1 - 2^{-s-1})$ converges to a nonzero constant, so $w_t - w^* \\not\\to 0$."
          }
        ]
      },
      {
        id: "d3-s3",
        title: "Logistic Regression Gradient Derivation",
        intuition: "Amazingly, the gradient of Binary Cross-Entropy with Sigmoid simplifies to the exact same residual form $\\mathbf{X}^T(\\hat{\\mathbf{y}} - \\mathbf{y})$ as linear regression!",
        content: "<p>For one sample $(\\mathbf{x}, y)$ with logit $\\ell = \\mathbf{w}^T\\mathbf{x}$ and prediction $\\hat{y} = \\sigma(\\ell)$, the BCE loss is $\\mathcal{L} = -y\\log\\sigma(\\ell) - (1-y)\\log\\sigma(-\\ell)$.</p><p>Using $\\sigma'(\\ell) = \\sigma(\\ell)\\sigma(-\\ell)$:</p>$$\\frac{\\partial \\mathcal{L}}{\\partial \\ell} = -y\\frac{\\sigma(\\ell)\\sigma(-\\ell)}{\\sigma(\\ell)} + (1-y)\\frac{\\sigma(\\ell)\\sigma(-\\ell)}{\\sigma(-\\ell)} = -y\\sigma(-\\ell) + (1-y)\\sigma(\\ell) = \\sigma(\\ell) - y = \\hat{y} - y$$<p>Summing over all $N$ samples via $\\nabla_{\\mathbf{w}}\\ell_i = \\mathbf{x}_i$ gives the clean matrix gradient:</p>$$\\nabla_{\\mathbf{w}}\\mathcal{L}_{\\text{BCE}} = \\sum_{i=1}^N (\\hat{y}_i - y_i)\\mathbf{x}_i = \\mathbf{X}^T(\\hat{\\mathbf{y}} - \\mathbf{y})$$",
        workedExample: "<p>For 1 sample $\\mathbf{x} = (1, 2)^T$, $y = 1$, and current weights $\\mathbf{w} = (0, 0)^T$: $\\ell = 0$, $\\hat{y} = \\sigma(0) = 0.5$. Then $\\nabla_{\\mathbf{w}}\\mathcal{L} = (0.5 - 1)\\begin{pmatrix} 1 \\\\ 2 \\end{pmatrix} = \\begin{pmatrix} -0.5 \\\\ -1.0 \\end{pmatrix}$.</p>",
        examTip: "Notice how $\\sigma(\\ell)$ and $\\sigma(-\\ell)$ cancel out! That cancellation is why Sigmoid + Cross-Entropy is such a clean pair.",
        inlineQuizzes: [
          {
            id: "d3_s3_q1",
            type: "single",
            topic: "Logistic Regression Gradient",
            prompt: "For logistic regression with $\\hat{y}_i = \\sigma(\\mathbf{x}_i^T\\mathbf{w})$ and BCE loss, what is $\\frac{\\partial \\mathcal{L}_i}{\\partial \\ell_i}$?",
            options: [
              { id: "A", text: "$\\hat{y}_i - y_i$" },
              { id: "B", text: "$(\\hat{y}_i - y_i)\\hat{y}_i$" },
              { id: "C", text: "$2(\\hat{y}_i - y_i)$" },
              { id: "D", text: "$\\frac{y_i}{\\hat{y}_i}$" }
            ],
            correct: ["A"],
            hint: "The $\\sigma(\\ell)\\sigma(-\\ell)$ terms cancel the denominators.",
            explanation: "$\\frac{\\partial \\mathcal{L}_i}{\\partial \\ell_i} = \\sigma(\\ell_i) - y_i = \\hat{y}_i - y_i$."
          }
        ]
      },
      {
        id: "d3-s4",
        title: "Computation Graphs & Chain Rule Backpropagation",
        intuition: "Backpropagation is just the chain rule organized as a relay race: each node receives an 'upstream gradient' from the loss, multiplies it by its own 'local gradient', and passes it backward.",
        content: "<p>Any neural network is a <strong>computation graph</strong> of elementary operations:</p><ol><li><strong>Forward pass:</strong> Compute intermediate values from inputs to loss $\\mathcal{L}$ (and cache them!).</li><li><strong>Backward pass:</strong> Start at $\\frac{\\partial \\mathcal{L}}{\\partial \\mathcal{L}} = 1$ and propagate gradients backward using: $$\\text{downstream grad} = \\text{upstream grad} \\times \\text{local grad}$$</li></ol><p>If a variable $x$ feeds into two branches $a$ and $b$, its total gradient is the <strong>sum</strong> of gradients from both branches (multivariable chain rule): $\\frac{\\partial \\mathcal{L}}{\\partial x} = \\frac{\\partial \\mathcal{L}}{\\partial a}\\frac{\\partial a}{\\partial x} + \\frac{\\partial \\mathcal{L}}{\\partial b}\\frac{\\partial b}{\\partial x}$.</p>",
        diagram: "<svg viewBox=\"0 0 580 155\" xmlns=\"http://www.w3.org/2000/svg\" style=\"width:100%;max-width:580px;height:auto;\"><rect x=\"20\" y=\"45\" width=\"80\" height=\"44\" rx=\"8\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"2\"/><text x=\"60\" y=\"72\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"13\" font-weight=\"700\">x, w, b</text><line x1=\"100\" y1=\"60\" x2=\"165\" y2=\"60\" stroke=\"#22c55e\" stroke-width=\"2\"/><polygon points=\"165,55 175,60 165,65\" fill=\"#22c55e\"/><text x=\"138\" y=\"50\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"11\">forward</text><rect x=\"178\" y=\"45\" width=\"110\" height=\"44\" rx=\"8\" fill=\"none\" stroke=\"#a855f7\" stroke-width=\"2\"/><text x=\"233\" y=\"72\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"13\" font-weight=\"700\">z = wx + b</text><line x1=\"288\" y1=\"60\" x2=\"345\" y2=\"60\" stroke=\"#22c55e\" stroke-width=\"2\"/><polygon points=\"345,55 355,60 345,65\" fill=\"#22c55e\"/><rect x=\"358\" y=\"45\" width=\"90\" height=\"44\" rx=\"8\" fill=\"none\" stroke=\"#22c55e\" stroke-width=\"2\"/><text x=\"403\" y=\"72\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"13\" font-weight=\"700\">L(z)</text><line x1=\"355\" y1=\"78\" x2=\"298\" y2=\"78\" stroke=\"#f59e0b\" stroke-width=\"2\" stroke-dasharray=\"4,3\"/><polygon points=\"298,73 288,78 298,83\" fill=\"#f59e0b\"/><line x1=\"175\" y1=\"78\" x2=\"110\" y2=\"78\" stroke=\"#f59e0b\" stroke-width=\"2\" stroke-dasharray=\"4,3\"/><polygon points=\"110,73 100,78 110,83\" fill=\"#f59e0b\"/><text x=\"290\" y=\"128\" text-anchor=\"middle\" fill=\"#f59e0b\" font-size=\"12\" font-weight=\"700\">backward: ∂L/∂w = (∂L/∂z) · x ,  ∂L/∂b = (∂L/∂z) · 1</text></svg>",
        diagramCaption: "Forward pass (green) computes activations; backward pass (orange) multiplies upstream gradient $\\partial \\mathcal{L}/\\partial z$ by local derivatives.",
        workedExample: "<p>Let $z = w x + b$ and $\\mathcal{L} = \\frac{1}{2}(z - y)^2$ with $x=3, w=2, b=1, y=5$.</p><ul><li>Forward: $z = 2(3) + 1 = 7$, $\\mathcal{L} = \\frac{1}{2}(7 - 5)^2 = 2$.</li><li>Backward: $\\frac{\\partial \\mathcal{L}}{\\partial z} = z - y = 2$. Then $\\frac{\\partial \\mathcal{L}}{\\partial w} = 2 \\cdot x = 6$, $\\frac{\\partial \\mathcal{L}}{\\partial b} = 2 \\cdot 1 = 2$, and $\\frac{\\partial \\mathcal{L}}{\\partial x} = 2 \\cdot w = 4$.</li></ul>",
        examTip: "Always label intermediate variables ($z, a, \\mathcal{L}$) clearly so you can write down each local derivative without guessing.",
        inlineQuizzes: [
          {
            id: "d3_s4_q1",
            type: "input",
            topic: "Scalar Backprop",
            prompt: "For $z = w x + b$ and $\\mathcal{L} = z^2$, given $x = 2, w = 3, b = -1$, compute $\\frac{\\partial \\mathcal{L}}{\\partial w}$.",
            acceptedAnswers: ["20", "20.0"],
            placeholder: "Enter a number",
            hint: "$z = 3(2) - 1 = 5$, upstream $\\frac{\\partial \\mathcal{L}}{\\partial z} = 2z = 10$, local $\\frac{\\partial z}{\\partial w} = x = 2$.",
            explanation: "$z = 5 \\implies \\frac{\\partial \\mathcal{L}}{\\partial z} = 10 \\implies \\frac{\\partial \\mathcal{L}}{\\partial w} = 10 \\cdot 2 = 20$."
          }
        ]
      },
      {
        id: "d3-s5",
        title: "Vector & Matrix Backpropagation (Exercise 3.2)",
        intuition: "You don't even have to memorize transposes for matrix backprop — just match the shapes! If $\\mathbf{W}$ is $K \\times N$, then $d\\mathbf{W}$ MUST be $K \\times N$, which forces $\\nabla_{\\boldsymbol{\\ell}}\\mathcal{L}\\,\\mathbf{x}^T$.",
        content: "<p>Consider the linear layer $\\boldsymbol{\\ell} = \\mathbf{W}\\mathbf{x} + \\mathbf{b}$ where $\\mathbf{W} \\in \\mathbb{R}^{K\\times N}$, $\\mathbf{x} \\in \\mathbb{R}^N$, $\\mathbf{b} \\in \\mathbb{R}^K$, and $\\boldsymbol{\\ell} \\in \\mathbb{R}^K$. In components, $\\ell_j = \\sum_{k=1}^N W_{jk}x_k + b_j$.</p><p><strong>1. Component derivatives:</strong></p><ul><li>$\\frac{\\partial \\ell_j}{\\partial x_i} = W_{ji}$ &rarr; Jacobian $J_{\\mathbf{x}} = \\mathbf{W}$ ($K\\times N$).</li><li>$\\frac{\\partial \\ell_j}{\\partial b_i} = \\delta_{ji}$ ($1$ if $j=i$, else $0$).</li><li>$\\frac{\\partial \\ell_j}{\\partial W_{\\alpha\\beta}} = \\delta_{j\\alpha} x_\\beta$ ($x_\\beta$ if $j=\\alpha$, else $0$).</li></ul><p><strong>2. Compact Backward Pass (given $\\nabla_{\\boldsymbol{\\ell}}\\mathcal{L} \\in \\mathbb{R}^K$):</strong></p>$$\\nabla_{\\mathbf{x}}\\mathcal{L} = J_{\\mathbf{x}}^T \\nabla_{\\boldsymbol{\\ell}}\\mathcal{L} = \\mathbf{W}^T \\nabla_{\\boldsymbol{\\ell}}\\mathcal{L} \\; (N\\times 1)$$$$\\nabla_{\\mathbf{b}}\\mathcal{L} = \\nabla_{\\boldsymbol{\\ell}}\\mathcal{L} \\; (K\\times 1)$$$$d\\mathbf{W} = (\\nabla_{\\boldsymbol{\\ell}}\\mathcal{L})\\,\\mathbf{x}^T \\; (K\\times N)$$",
        diagram: "<svg viewBox=\"0 0 580 140\" xmlns=\"http://www.w3.org/2000/svg\" style=\"width:100%;max-width:580px;height:auto;\"><rect x=\"15\" y=\"25\" width=\"165\" height=\"90\" rx=\"8\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"2\"/><text x=\"97\" y=\"52\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"12\" font-weight=\"700\">∇_x L = Wᵀ (∇_ℓ L)</text><text x=\"97\" y=\"76\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"12\">(N×K) @ (K×1) = (N×1)</text><text x=\"97\" y=\"98\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"11\">Matches x shape!</text><rect x=\"205\" y=\"25\" width=\"165\" height=\"90\" rx=\"8\" fill=\"none\" stroke=\"#a855f7\" stroke-width=\"2\"/><text x=\"287\" y=\"52\" text-anchor=\"middle\" fill=\"#a855f7\" font-size=\"12\" font-weight=\"700\">dW = (∇_ℓ L) xᵀ</text><text x=\"287\" y=\"76\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"12\">(K×1) @ (1×N) = (K×N)</text><text x=\"287\" y=\"98\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"11\">Matches W shape!</text><rect x=\"395\" y=\"25\" width=\"165\" height=\"90\" rx=\"8\" fill=\"none\" stroke=\"#f59e0b\" stroke-width=\"2\"/><text x=\"477\" y=\"52\" text-anchor=\"middle\" fill=\"#f59e0b\" font-size=\"12\" font-weight=\"700\">∇_b L = ∇_ℓ L</text><text x=\"477\" y=\"76\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"12\">(K×1) = (K×1)</text><text x=\"477\" y=\"98\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"11\">Matches b shape!</text></svg>",
        diagramCaption: "Shape-matching rule for matrix backpropagation on $\\boldsymbol{\\ell} = \\mathbf{W}\\mathbf{x} + \\mathbf{b}$: every gradient has the exact same shape as its parameter.",
        workedExample: "<p>Let $\\mathbf{W} = \\begin{pmatrix} 1 & 2 \\\\ 3 & 4 \\end{pmatrix}$, $\\mathbf{x} = \\begin{pmatrix} 5 \\\\ -1 \\end{pmatrix}$, and $\\nabla_{\\boldsymbol{\\ell}}\\mathcal{L} = \\begin{pmatrix} 2 \\\\ -3 \\end{pmatrix}$.</p><ul><li>$\\nabla_{\\mathbf{x}}\\mathcal{L} = \\mathbf{W}^T\\nabla_{\\boldsymbol{\\ell}}\\mathcal{L} = \\begin{pmatrix} 1 & 3 \\\\ 2 & 4 \\end{pmatrix}\\begin{pmatrix} 2 \\\\ -3 \\end{pmatrix} = \\begin{pmatrix} -7 \\\\ -8 \\end{pmatrix}$.</li><li>$d\\mathbf{W} = \\begin{pmatrix} 2 \\\\ -3 \\end{pmatrix}\\begin{pmatrix} 5 & -1 \\end{pmatrix} = \\begin{pmatrix} 10 & -2 \\\\ -15 & 3 \\end{pmatrix}$.</li><li>$\\nabla_{\\mathbf{b}}\\mathcal{L} = \\begin{pmatrix} 2 \\\\ -3 \\end{pmatrix}$.</li></ul>",
        examTip: "On the exam, if you ever forget whether $\\nabla_{\\mathbf{x}}\\mathcal{L}$ uses $\\mathbf{W}$ or $\\mathbf{W}^T$, check dimensions: $\\mathbf{W}$ is $K\\times N$ and $\\nabla_{\\boldsymbol{\\ell}}\\mathcal{L}$ is $K\\times 1$, so ONLY $\\mathbf{W}^T\\nabla_{\\boldsymbol{\\ell}}\\mathcal{L}$ is valid and yields $N\\times 1$!",
        inlineQuizzes: [
          {
            id: "d3_s5_q1",
            type: "single",
            topic: "Matrix Backprop",
            prompt: "For $\\boldsymbol{\\ell} = \\mathbf{W}\\mathbf{x} + \\mathbf{b}$ with $\\mathbf{W} \\in \\mathbb{R}^{K\\times N}$, $\\mathbf{x} \\in \\mathbb{R}^N$, and upstream gradient $\\mathbf{g} = \\nabla_{\\boldsymbol{\\ell}}\\mathcal{L} \\in \\mathbb{R}^K$, what is $d\\mathbf{W}$?",
            options: [
              { id: "A", text: "$\\mathbf{g}^T \\mathbf{x}$" },
              { id: "B", text: "$\\mathbf{g} \\mathbf{x}^T$" },
              { id: "C", text: "$\\mathbf{x} \\mathbf{g}^T$" },
              { id: "D", text: "$\\mathbf{W}^T \\mathbf{g}$" }
            ],
            correct: ["B"],
            hint: "$d\\mathbf{W}$ must have shape $K \\times N$ (outer product of $K\\times 1$ and $1\\times N$).",
            explanation: "$\\mathbf{g}\\mathbf{x}^T$ has shape $(K\\times 1)(1\\times N) = K\\times N$, matching $\\mathbf{W}$."
          }
        ]
      },
      {
        id: "d3-s6",
        title: "PyTorch Autograd & Gradient Accumulation",
        intuition: "PyTorch's `autograd` builds the computation graph automatically as you run forward math, then `.backward()` walks it in reverse and <em>adds</em> gradients into `.grad`.",
        content: "<p>Key Autograd mechanics in PyTorch:</p><ul><li><code>requires_grad=True</code> tells PyTorch to track operations on a tensor.</li><li><code>loss.backward()</code> computes $\\nabla \\text{loss}$ and <strong>accumulates</strong> ($+=$) into each leaf tensor's <code>.grad</code> attribute!</li><li><strong>Why <code>zero_grad()</code> is mandatory:</strong> If you call <code>loss.backward()</code> twice without zeroing <code>.grad</code>, the second gradient adds onto the first!</li><li><code>with torch.no_grad():</code> disables graph tracking during evaluation or manual weight updates.</li></ul>",
        workedExample: "<p>Trace <code>x = t.tensor([2.0], requires_grad=True)</code> with <code>y = 3 * x**2 + 2; y.backward()</code> (Ex 5.11):</p><p>$y = 3(4) + 2 = 14$, and $\\frac{dy}{dx} = 6x = 12.0$, so <code>x.grad</code> is <code>tensor([12.])</code>. If you run <code>(x**2).backward()</code> again without zeroing, <code>x.grad</code> becomes $12 + 4 = 16$!</p>",
        examTip: "Calling `.backward()` on a non-scalar tensor raises an error unless you reduce it first (e.g. `.sum()` or `.mean()`).",
        inlineQuizzes: [
          {
            id: "d3_s6_q1",
            type: "input",
            topic: "Autograd Accumulation",
            prompt: "If `x = t.tensor([3.0], requires_grad=True)` and you run `(x**2).backward()` TWICE without zeroing `x.grad`, what is `x.grad.item()`?",
            acceptedAnswers: ["12", "12.0"],
            placeholder: "Enter a number",
            hint: "Each `.backward()` adds $2x = 6$ to `x.grad`.",
            explanation: "First backward sets `x.grad = 6.0`; second backward accumulates `+6.0`, giving `12.0`."
          }
        ]
      }
    ],
    videos: [
      {
        title: "Gradient descent, how neural networks learn | Deep Learning Chapter 2",
        channel: "3Blue1Brown",
        youtubeId: "IHZwWFHWa-w",
        duration: "21:01",
        whatToFocusOn: "Visualizing the loss surface as a valley and why stepping along -grad(L) finds a minimum."
      },
      {
        title: "Backpropagation, intuitively | Deep Learning Chapter 3",
        channel: "3Blue1Brown",
        youtubeId: "Ilg3gGewQ5U",
        duration: "13:53",
        whatToFocusOn: "How error signals flow backward from the output layer to every weight and bias."
      },
      {
        title: "Gradient Descent, Step-by-Step",
        channel: "StatQuest with Josh Starmer",
        youtubeId: "sDv4f4s2SB8",
        duration: "23:53",
        whatToFocusOn: "Concrete numerical steps of gradient descent on sum-squared residuals."
      }
    ],
    codeExamples: [
      {
        title: "Exercise 3.1: GD Convergence, 1-Step & Variable LR Failure",
        badge: "Ex 3.1",
        description: "Verify the three regimes from Exercise 3.1: smooth convergence (eta < 1/<x,x>), 1-step convergence (eta = 1/(2<x,x>)), and why eta_t = 2^(-t-2)/<x,x> freezes before w*.",
        code: "import torch as t\nimport matplotlib.pyplot as plt\n\nx = t.tensor([1.0, 2.0])\ny = t.tensor([3.0, 5.0])\nxx = (x @ x).item()\nyx = (y @ x).item()\nw_star = yx / xx\n\ndef run_gd(eta_fn, steps=20):\n    w = 0.0\n    hist = [w]\n    for step in range(steps):\n        eta = eta_fn(step)\n        w = w - 2.0 * eta * (w * xx - yx)\n        hist.append(w)\n    return hist\n\nh_good = run_gd(lambda s: 0.03)\nh_one = run_gd(lambda s: 1.0 / (2.0 * xx))\nh_var = run_gd(lambda s: (2.0 ** (-s - 2)) / xx)\n\nprint(f'Exact w*: {w_star:.4f}')\nprint(f'1-step w[1]: {h_one[1]:.4f}')\nprint(f'Good eta final w[20]: {h_good[-1]:.4f}')\nprint(f'Variable eta_t final w[20]: {h_var[-1]:.4f} (stuck before w*!)')\n\nplt.figure(figsize=(5.5, 3))\nplt.plot(h_good, label='eta=0.03 (converges)')\nplt.plot(h_one, '--', label='eta=1/(2<x,x>) (1-step)')\nplt.plot(h_var, label='eta_t=2^(-t-2)/<x,x> (stalls)')\nplt.axhline(w_star, color='k', ls=':', label='w* = 2.6')\nplt.legend(fontsize=8)\nplt.title('Exercise 3.1: 1D Linear GD Regimes')\nplt.xlabel('Step t'); plt.ylabel('w_t')",
        walkthrough: [
          "eta = 1/(2<x,x>) = 0.1 hits w* = 2.6000 on step 1.",
          "eta_t = 2^(-t-2)/<x,x> shrinks geometrically and stalls around w ~ 1.85 instead of 2.6."
        ]
      },
      {
        title: "Exercise 3.2: Manual Matrix Backprop vs PyTorch Autograd",
        badge: "Ex 3.2",
        description: "Compute grad_x, grad_b, and dW manually for l = Wx + b and verify they match PyTorch .backward() to 1e-6.",
        code: "import torch as t\n\nt.manual_seed(0)\nW = t.randn(3, 4, requires_grad=True)\nx = t.randn(4, 1, requires_grad=True)\nb = t.randn(3, 1, requires_grad=True)\ng = t.tensor([[1.0], [-2.0], [0.5]])  # upstream grad_l L\n\nell = W @ x + b\nloss = (g * ell).sum()  # dummy scalar loss whose grad wrt ell is g\nloss.backward()\n\n# Manual Exercise 3.2 formulas:\ngrad_x_manual = W.detach().mT @ g\ndW_manual = g @ x.detach().mT\ngrad_b_manual = g\n\nprint('Max diff grad_x:', t.abs(x.grad - grad_x_manual).numpy().max())\nprint('Max diff dW:    ', t.abs(W.grad - dW_manual).numpy().max())\nprint('Max diff grad_b:', t.abs(b.grad - grad_b_manual).numpy().max())",
        walkthrough: [
          "W^T @ g matches x.grad.",
          "g @ x^T matches W.grad.",
          "g matches b.grad."
        ]
      }
    ],
    practice: {
      mcqs: [
        {
          id: "d3_mcq_1",
          topic: "1D GD Convergence",
          isNegativeStem: false,
          stem: "For 1D linear regression $\\mathcal{L}(w) = \\sum_{i=1}^N (w x_i - y_i)^2$ with $\\langle \\mathbf{x}, \\mathbf{x}\\rangle = 10$, which statements about $w_{t+1} = w_t - 2\\eta(w_t\\langle \\mathbf{x}, \\mathbf{x}\\rangle - \\langle \\mathbf{y}, \\mathbf{x}\\rangle)$ are TRUE? (Select 1–3)",
          options: [
            { id: "A", text: "Constant $\\eta = 0.05$ converges in a single step from any $w_0$." },
            { id: "B", text: "Constant $\\eta = 0.15$ diverges (oscillates with growing amplitude)." },
            { id: "C", text: "Constant $\\eta = 0.08$ converges as $t \\to \\infty$." },
            { id: "D", text: "Variable $\\eta_t = \\frac{2^{-t-2}}{10}$ always converges to $w^*$." }
          ],
          correct: ["A", "B", "C"],
          explanation: "$0 < \\eta < 1/10 = 0.1$ converges (C), $\\eta = 1/20 = 0.05$ gives 1-step convergence (A), $\\eta = 0.15 > 0.1$ diverges (B), and $\\eta_t = 2^{-t-2}/10$ stalls (D false)."
        },
        {
          id: "d3_mcq_2",
          topic: "Matrix Backpropagation",
          isNegativeStem: true,
          stem: "For $\\boldsymbol{\\ell} = \\mathbf{W}\\mathbf{x} + \\mathbf{b}$ with $\\mathbf{W} \\in \\mathbb{R}^{K\\times N}$, $\\mathbf{x} \\in \\mathbb{R}^N$, $\\mathbf{b} \\in \\mathbb{R}^K$, which statement is FALSE?",
          options: [
            { id: "A", text: "$\\nabla_{\\mathbf{x}}\\mathcal{L} = \\mathbf{W}^T \\nabla_{\\boldsymbol{\\ell}}\\mathcal{L}$." },
            { id: "B", text: "$\\nabla_{\\mathbf{b}}\\mathcal{L} = \\nabla_{\\boldsymbol{\\ell}}\\mathcal{L}$." },
            { id: "C", text: "$d\\mathbf{W} = \\mathbf{x} (\\nabla_{\\boldsymbol{\\ell}}\\mathcal{L})^T$." },
            { id: "D", text: "The Jacobian $J_{\\mathbf{x}}$ of $\\boldsymbol{\\ell}$ with respect to $\\mathbf{x}$ equals $\\mathbf{W}$." }
          ],
          correct: ["C"],
          explanation: "Watch the negative stem (FALSE): $\\mathbf{x}(\\nabla_{\\boldsymbol{\\ell}}\\mathcal{L})^T$ has shape $N\\times K$, whereas $\\mathbf{W}$ is $K\\times N$. The correct formula is $d\\mathbf{W} = (\\nabla_{\\boldsymbol{\\ell}}\\mathcal{L})\\mathbf{x}^T$."
        },
        {
          id: "d3_mcq_3",
          topic: "Logistic Regression Gradient",
          isNegativeStem: false,
          stem: "Consider binary logistic regression with $\\hat{\\mathbf{y}} = \\sigma(\\mathbf{X}\\mathbf{w})$ and BCE loss. Which statements are TRUE? (Select 1–3)",
          options: [
            { id: "A", text: "The gradient is $\\nabla_{\\mathbf{w}}\\mathcal{L} = \\mathbf{X}^T(\\hat{\\mathbf{y}} - \\mathbf{y})$." },
            { id: "B", text: "Unlike linear regression, logistic regression has no closed-form Normal Equation." },
            { id: "C", text: "If $\\hat{y}_i = y_i$ for all $i$, the gradient is $\\mathbf{0}$." },
            { id: "D", text: "The gradient points in the direction we should ADD to $\\mathbf{w}$ to decrease $\\mathcal{L}$." }
          ],
          correct: ["A", "B", "C"],
          explanation: "A, B, and C are true. D is false: we SUBTRACT $\\eta \\nabla_{\\mathbf{w}}\\mathcal{L}$ to decrease $\\mathcal{L}$."
        },
        {
          id: "d3_mcq_4",
          topic: "Autograd Mechanics",
          isNegativeStem: false,
          stem: "Which statements about PyTorch `autograd` are TRUE? (Select 1–3)",
          options: [
            { id: "A", text: "Calling `loss.backward()` overwrites `.grad` with the new gradient." },
            { id: "B", text: "Calling `loss.backward()` adds (`+=`) the new gradient to `.grad`." },
            { id: "C", text: "`with torch.no_grad():` reduces memory usage during evaluation by not building a computation graph." },
            { id: "D", text: "Forgetting `optimizer.zero_grad()` causes gradients from previous batches to accumulate." }
          ],
          correct: ["B", "C", "D"],
          explanation: "PyTorch accumulates gradients (`+=`) by default, so `zero_grad()` is required between steps, and `torch.no_grad()` skips graph building."
        },
        {
          id: "d3_mcq_5",
          topic: "Computation Graph",
          isNegativeStem: true,
          stem: "In backpropagation through a computation graph, which statement is FALSE?",
          options: [
            { id: "A", text: "Each node multiplies its upstream gradient by its local derivative." },
            { id: "B", text: "If a node's output is used in two downstream branches, its gradients from both branches are summed." },
            { id: "C", text: "Intermediate activations from the forward pass are not needed during the backward pass." },
            { id: "D", text: "The backward pass starts at the scalar loss with $\\partial \\mathcal{L}/\\partial \\mathcal{L} = 1$." }
          ],
          correct: ["C"],
          explanation: "Watch the negative stem (FALSE): intermediate activations (like $x$ in $d\\mathbf{W} = \\nabla_{\\boldsymbol{\\ell}}\\mathcal{L}\\,\\mathbf{x}^T$) ARE needed during the backward pass!"
        }
      ],
      codeQuestions: [
        {
          id: "d3_code_1",
          title: "Fix the Gradient Accumulation Bug in Manual GD",
          topic: "Autograd Loop",
          marks: 6,
          prompt: "This manual gradient descent loop minimizes $(w - 4)^2$, but diverges or oscillates because `w.grad` is never zeroed! Fix it so `w` converges to `4.0`.",
          starterCode: "import torch as t\n\nw = t.tensor([0.0], requires_grad=True)\neta = 0.2\nfor step in range(20):\n    loss = (w - 4.0) ** 2\n    loss.backward()\n    with t.no_grad():\n        w -= eta * w.grad\nprint('Final w:', w.item())",
          hints: [
            "Call `w.grad.zero_()` inside the `with t.no_grad():` block after updating `w`.",
            "Alternatively, zero `w.grad` before `loss.backward()` if `w.grad is not None`."
          ],
          solution: "<p>Add <code>w.grad.zero_()</code> after the update inside <code>with t.no_grad():</code> so gradients do not accumulate across iterations.</p>",
          solutionCode: "import torch as t\n\nw = t.tensor([0.0], requires_grad=True)\neta = 0.2\nfor step in range(20):\n    loss = (w - 4.0) ** 2\n    loss.backward()\n    with t.no_grad():\n        w -= eta * w.grad\n        w.grad.zero_()\nprint('Final w:', round(w.item(), 4))"
        },
        {
          id: "d3_code_2",
          title: "Implement Logistic Regression GD Step",
          topic: "Logistic Regression Gradient",
          marks: 6,
          prompt: "Given `X` of shape `(4, 2)` and `y` of shape `(4, 1)`, compute `y_hat = t.sigmoid(X @ w)` and perform 50 steps of GD using the exact gradient `X.mT @ (y_hat - y)`.",
          starterCode: "import torch as t\n\nX = t.tensor([[1.0, -2.0], [1.0, -1.0], [1.0, 1.0], [1.0, 2.0]])\ny = t.tensor([[0.0], [0.0], [1.0], [1.0]])\nw = t.zeros(2, 1)\neta = 0.5\n\nfor _ in range(50):\n    # TODO: compute y_hat and update w\n    pass\nprint('Predicted probs:', t.sigmoid(X @ w).squeeze())",
          hints: [
            "y_hat = t.sigmoid(X @ w)",
            "grad = X.mT @ (y_hat - y); w = w - eta * grad"
          ],
          solution: "<p>Inside the loop, compute <code>y_hat = t.sigmoid(X @ w)</code> and update <code>w = w - eta * (X.mT @ (y_hat - y))</code>.</p>",
          solutionCode: "import torch as t\n\nX = t.tensor([[1.0, -2.0], [1.0, -1.0], [1.0, 1.0], [1.0, 2.0]])\ny = t.tensor([[0.0], [0.0], [1.0], [1.0]])\nw = t.zeros(2, 1)\neta = 0.5\n\nfor _ in range(50):\n    y_hat = t.sigmoid(X @ w)\n    w = w - eta * (X.mT @ (y_hat - y))\nprint('Predicted probs:', t.sigmoid(X @ w).squeeze())"
        }
      ],
      analyticQuestions: [
        {
          id: "d3_ana_1",
          title: "Warmup: Two Steps of Gradient Descent by Hand",
          topic: "Gradient Descent",
          marks: 6,
          prompt: "Minimize $\\mathcal{L}(w) = 2(w - 5)^2$ starting at $w_0 = 1$ with $\\eta = 0.15$. Compute $w_1$, $w_2$, and $\\mathcal{L}(w_2)$.",
          hints: [
            "$\\frac{d\\mathcal{L}}{dw} = 4(w - 5)$.",
            "Apply $w_{t+1} = w_t - 0.15 \\cdot 4(w_t - 5)$ twice."
          ],
          solution: "<p>$\\frac{d\\mathcal{L}}{dw} = 4(w - 5)$.</p><ul><li>$w_1 = 1 - 0.15 \\cdot 4(1 - 5) = 1 - 0.6(-4) = 3.4$.</li><li>$w_2 = 3.4 - 0.15 \\cdot 4(3.4 - 5) = 3.4 - 0.6(-1.6) = 4.36$.</li><li>$\\mathcal{L}(4.36) = 2(-0.64)^2 = 0.8192$.</li></ul>"
        },
        {
          id: "d3_ana_2",
          title: "Standard: 1D Linear Regression Convergence & 1-Step Rate",
          topic: "Exercise 3.1",
          marks: 10,
          prompt: "For $\\mathcal{L}_{\\text{lin}}(w) = \\sum_{i=1}^N (w x_i - y_i)^2$ with $\\langle \\mathbf{x}, \\mathbf{x}\\rangle > 0$:\n1. Show that $w_{t+1} - w^* = (1 - 2\\eta\\langle \\mathbf{x}, \\mathbf{x}\\rangle)(w_t - w^*)$.\n2. Deduce the exact range of $\\eta$ for convergence and the 1-step learning rate.",
          hints: [
            "Write $\\langle \\mathbf{y}, \\mathbf{x}\\rangle = w^* \\langle \\mathbf{x}, \\mathbf{x}\\rangle$.",
            "Convergence requires $|1 - 2\\eta\\langle \\mathbf{x}, \\mathbf{x}\\rangle| < 1$."
          ],
          solution: "<p><strong>1.</strong> Since $w^* = \\frac{\\langle \\mathbf{y}, \\mathbf{x}\\rangle}{\\langle \\mathbf{x}, \\mathbf{x}\\rangle}$, we have $\\langle \\mathbf{y}, \\mathbf{x}\\rangle = w^* \\langle \\mathbf{x}, \\mathbf{x}\\rangle$. Substituting into $w_{t+1} = w_t - 2\\eta(w_t\\langle \\mathbf{x}, \\mathbf{x}\\rangle - \\langle \\mathbf{y}, \\mathbf{x}\\rangle)$ gives:</p>$$w_{t+1} - w^* = (w_t - w^*) - 2\\eta\\langle \\mathbf{x}, \\mathbf{x}\\rangle(w_t - w^*) = (1 - 2\\eta\\langle \\mathbf{x}, \\mathbf{x}\\rangle)(w_t - w^*)$$<p><strong>2.</strong> By induction, $w_t - w^* = (1 - 2\\eta\\langle \\mathbf{x}, \\mathbf{x}\\rangle)^t (w_0 - w^*)$. This tends to $0$ iff $|1 - 2\\eta\\langle \\mathbf{x}, \\mathbf{x}\\rangle| < 1 \\iff 0 < \\eta < \\frac{1}{\\langle \\mathbf{x}, \\mathbf{x}\\rangle}$. Setting $1 - 2\\eta\\langle \\mathbf{x}, \\mathbf{x}\\rangle = 0$ gives 1-step convergence at $\\eta = \\frac{1}{2\\langle \\mathbf{x}, \\mathbf{x}\\rangle}$.</p>"
        },
        {
          id: "d3_ana_3",
          title: "Hard: Matrix Backpropagation Numerical Pass",
          topic: "Exercise 3.2",
          marks: 12,
          prompt: "Given $\\boldsymbol{\\ell} = \\mathbf{W}\\mathbf{x} + \\mathbf{b}$ with $\\mathbf{W} = \\begin{pmatrix} 2 & -1 & 0 \\\\ 1 & 3 & -2 \\end{pmatrix}$, $\\mathbf{x} = \\begin{pmatrix} 1 \\\\ 2 \\\\ -1 \\end{pmatrix}$, $\\mathbf{b} = \\begin{pmatrix} 0 \\\\ 1 \\end{pmatrix}$, and upstream gradient $\\nabla_{\\boldsymbol{\\ell}}\\mathcal{L} = \\begin{pmatrix} 3 \\\\ -1 \\end{pmatrix}$: compute $\\boldsymbol{\\ell}$, $\\nabla_{\\mathbf{x}}\\mathcal{L}$, $\\nabla_{\\mathbf{b}}\\mathcal{L}$, and $d\\mathbf{W}$.",
          hints: [
            "Check shapes: $\\mathbf{W}$ is $2\\times 3$, $\\mathbf{x}$ is $3\\times 1$, $\\nabla_{\\boldsymbol{\\ell}}\\mathcal{L}$ is $2\\times 1$.",
            "$\\nabla_{\\mathbf{x}}\\mathcal{L} = \\mathbf{W}^T\\nabla_{\\boldsymbol{\\ell}}\\mathcal{L}$ and $d\\mathbf{W} = \\nabla_{\\boldsymbol{\\ell}}\\mathcal{L}\\,\\mathbf{x}^T$."
          ],
          solution: "<p><strong>1. Forward $\\boldsymbol{\\ell}$:</strong> $\\mathbf{W}\\mathbf{x} + \\mathbf{b} = \\begin{pmatrix} 2(1)-1(2)+0 \\\\ 1(1)+3(2)-2(-1) \\end{pmatrix} + \\begin{pmatrix} 0 \\\\ 1 \\end{pmatrix} = \\begin{pmatrix} 0 \\\\ 10 \\end{pmatrix}$.</p><p><strong>2. $\\nabla_{\\mathbf{x}}\\mathcal{L}$:</strong> $\\mathbf{W}^T\\nabla_{\\boldsymbol{\\ell}}\\mathcal{L} = \\begin{pmatrix} 2 & 1 \\\\ -1 & 3 \\\\ 0 & -2 \\end{pmatrix}\\begin{pmatrix} 3 \\\\ -1 \\end{pmatrix} = \\begin{pmatrix} 5 \\\\ -6 \\\\ 2 \\end{pmatrix}$.</p><p><strong>3. $\\nabla_{\\mathbf{b}}\\mathcal{L}$:</strong> $\\begin{pmatrix} 3 \\\\ -1 \\end{pmatrix}$.</p><p><strong>4. $d\\mathbf{W}$:</strong> $\\begin{pmatrix} 3 \\\\ -1 \\end{pmatrix}\\begin{pmatrix} 1 & 2 & -1 \\end{pmatrix} = \\begin{pmatrix} 3 & 6 & -3 \\\\ -1 & -2 & 1 \\end{pmatrix}$.</p>"
        }
      ]
    }
  };

  var day4 = {
    day: 4,
    slug: "day-4",
    title: "Python & PyTorch: Tensors, Broadcasting & Devices",
    shortTitle: "Python & PyTorch",
    lecture: "Lecture 4 · Week 4",
    examinable: true,
    estimatedHours: "3-4 hrs",
    examWeight: "High (Part I + Part II Shapes, Broadcasting & Devices)",
    summary: "Master ML-focused Python (mutability, containers, classes) and PyTorch tensor mechanics: creation, indexing/slicing, right-to-left broadcasting, reductions with `keepdim=True`, `*` vs `@`, CPU vs GPU `.to(device)`, and debugging common `RuntimeError`s.",
    learningGoals: [
      "Avoid Python mutability bugs (aliasing vs `.copy()` / `.clone()`) and read ML classes (`__init__`, `self`) and loops (`enumerate`, `zip`).",
      "Create and slice PyTorch tensors (`arange`, `linspace`, `eye`, `diag`, `randn`, `points[None]`).",
      "Predict output shapes under right-to-left broadcasting and use `keepdim=True` to prevent reduction shape bugs.",
      "Distinguish elementwise `*` from matrix multiplication `@` and `.mT`.",
      "Prevent CPU/GPU device mismatch errors, initialize directly on GPU, and vectorize instead of Python loops."
    ],
    resources: [
      { label: "Lecture 4 Slides", path: "../course_materials/04_Python_and_PyTorch/Lecture4_Python_Pytorch.pdf", type: "pdf" },
      { label: "Lecture 4 Companion Notebook", path: "../course_materials/04_Python_and_PyTorch/Lecture4_companion.ipynb", type: "ipynb" },
      { label: "Intro to PyTorch Notebook", path: "../course_materials/04_Python_and_PyTorch/intro_to_pytorch.ipynb", type: "ipynb" },
      { label: "Day 4 Study Notes", path: "../study_notes/04_Python_and_PyTorch.md", type: "md" }
    ],
    visualizer: "broadcasting",
    sections: [
      {
        id: "d4-s1",
        title: "ML-Focused Python: Mutability, Containers & Classes",
        intuition: "In Python, `b = a` does NOT copy a list or tensor — both names point to the exact same object in memory, like two shortcuts to the same file.",
        content: "<p>Core Python patterns from Lecture 4:</p><ul><li><strong>Dynamic typing &amp; binding:</strong> Variables are names bound to objects. Rebinding <code>x = 5</code> does not change <code>y</code> if <code>y = x</code> was run earlier.</li><li><strong>Mutability trap:</strong> Modifying a list/tensor in-place via <code>b.append(4)</code> or <code>b[0] = 9</code> mutates <code>a</code> too! Use <code>a.copy()</code> (lists) or <code>a.clone()</code> (PyTorch tensors) to make an independent copy.</li><li><strong>Containers &amp; iteration:</strong> <code>enumerate(vals)</code> gives <code>(index, value)</code>; <code>zip(xs, ys)</code> pairs elements in parallel; <code>dict</code> stores batches/configs.</li><li><strong>Classes:</strong> Models, datasets, and optimizers are classes. <code>__init__(self)</code> runs on creation, and <code>self</code> refers to the instance.</li></ul>",
        workedExample: "<p><strong>Trace carefully:</strong></p><pre><code>a = [1, 2, 3]\nb = a\nc = a.copy()\nb.append(4)\nprint(a, c)  # a is [1, 2, 3, 4], c is [1, 2, 3]</code></pre><p>Because <code>b = a</code> is an alias, appending to <code>b</code> mutates <code>a</code>, whereas <code>c = a.copy()</code> is independent.</p>",
        examTip: "In PyTorch, in-place operations end with an underscore (like `.zero_()`, `.add_()`). Never use `b = a` if you intend to mutate `b` without affecting `a`!",
        inlineQuizzes: [
          {
            id: "d4_s1_q1",
            type: "single",
            topic: "Python Mutability",
            prompt: "What does `a = [1, 2]; b = a; b.append(3); print(a)` output?",
            options: [
              { id: "A", text: "`[1, 2]`" },
              { id: "B", text: "`[1, 2, 3]`" },
              { id: "C", text: "`[3]`" },
              { id: "D", text: "Error" }
            ],
            correct: ["B"],
            hint: "`b = a` creates an alias to the same list object.",
            explanation: "`b` and `a` point to the same list in memory, so `b.append(3)` mutates `a` to `[1, 2, 3]`."
          },
          {
            id: "d4_s1_q2",
            type: "input",
            topic: "Python Binding",
            prompt: "What is printed by: `x = 10; y = x; x = 5; print(y)`?",
            acceptedAnswers: ["10"],
            placeholder: "Enter an integer",
            hint: "Rebinding `x` to `5` does not change what `y` is bound to.",
            explanation: "`y` was bound to the integer object `10`; rebinding `x = 5` leaves `y` as `10`."
          }
        ]
      },
      {
        id: "d4-s2",
        title: "PyTorch Tensors: Creation, Shapes, Dtypes & Slicing",
        intuition: "A tensor is a contiguous grid of numbers of one `dtype` (like `float32` or `int64`) living on one `device` (`cpu` or `cuda`).",
        content: "<p>Three attributes you will constantly check: <code>x.shape</code>, <code>x.dtype</code>, and <code>x.device</code>.</p><ul><li><strong>Creation:</strong> <code>torch.arange(7)</code> ($0\\dots 6$), <code>torch.linspace(0, 1, 4)</code> (4 evenly spaced points), <code>torch.eye(4)</code> (identity), <code>torch.diag(v)</code>, <code>torch.rand(4)</code> (uniform $[0,1]$), <code>torch.randn(4)</code> (standard normal).</li><li><strong>Rank-0 vs Rank-1+:</strong> <code>torch.zeros(()).shape == ()</code> (scalar), <code>torch.zeros(1).shape == (1,)</code>, <code>torch.zeros(1, 1).shape == (1, 1)</code>.</li><li><strong>Indexing &amp; Slicing:</strong> <code>points[1:]</code> (rows from 1 onward), <code>points[1:, 0]</code> (column 0 from row 1 onward), <code>points[None]</code> or <code>points.unsqueeze(0)</code> (prepends a size-1 dimension).</li></ul>",
        workedExample: "<p>If <code>P = torch.randn(5, 2)</code>:</p><ul><li><code>P[1:].shape</code> is <code>(4, 2)</code>.</li><li><code>P[1:, 0].shape</code> is <code>(4,)</code>.</li><li><code>P[None].shape</code> is <code>(1, 5, 2)</code>.</li></ul>",
        examTip: "Remember Python/PyTorch uses <strong>0-based indexing</strong>, and slicing <code>a:b</code> includes <code>a</code> and excludes <code>b</code>.",
        inlineQuizzes: [
          {
            id: "d4_s2_q1",
            type: "single",
            topic: "Tensor Shapes",
            prompt: "If `X = torch.randn(4, 3)`, what is `X[None, :, 1:].shape`?",
            options: [
              { id: "A", text: "`torch.Size([1, 4, 2])`" },
              { id: "B", text: "`torch.Size([4, 2])`" },
              { id: "C", text: "`torch.Size([1, 4, 3])`" },
              { id: "D", text: "`torch.Size([4, 1, 2])`" }
            ],
            correct: ["A"],
            hint: "`None` inserts a size-1 dim at index 0; `1:` slices indices 1 and 2 (length 2).",
            explanation: "`None` adds dim 1 at the front, `:` keeps 4, and `1:` takes 2 columns, giving `(1, 4, 2)`."
          }
        ]
      },
      {
        id: "d4-s3",
        title: "Broadcasting Rules & Reductions (keepdim=True)",
        intuition: "Broadcasting lets PyTorch stretch size-1 (or missing) dimensions without copying memory. Always align shapes from the <strong>right</strong>!",
        content: "<p><strong>Right-to-Left Broadcasting Rule:</strong> Compare dimensions from the rightmost axis leftward. Two dimensions are compatible iff:</p><ol><li>They are <strong>equal</strong>, OR</li><li>One of them is <strong>$1$</strong> (or missing on the left, treated as $1$).</li></ol><p><strong>The <code>keepdim=True</code> Rule:</strong> Reductions like <code>A.mean(dim=1)</code> collapse that dimension! For <code>A</code> of shape <code>(2, 3)</code>, <code>A.mean(dim=1)</code> has shape <code>(2,)</code>, and <code>A - mu</code> FAILS because right-aligned <code>(2, 3)</code> vs <code>(2,)</code> compares <code>3</code> with <code>2</code>! Using <code>A.mean(dim=1, keepdim=True)</code> gives shape <code>(2, 1)</code>, so <code>A - mu</code> broadcasts cleanly to <code>(2, 3)</code>.</p>",
        diagram: "<svg viewBox=\"0 0 580 165\" xmlns=\"http://www.w3.org/2000/svg\" style=\"width:100%;max-width:580px;height:auto;\"><text x=\"110\" y=\"30\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"13\" font-weight=\"700\">A: ( 3,  1,  5 )</text><text x=\"110\" y=\"58\" text-anchor=\"middle\" fill=\"#a855f7\" font-size=\"13\" font-weight=\"700\">B: (     2,  5 )</text><line x1=\"40\" y1=\"70\" x2=\"180\" y2=\"70\" stroke=\"currentColor\" stroke-opacity=\"0.5\"/><text x=\"110\" y=\"92\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"13\" font-weight=\"700\">C: ( 3,  2,  5 )</text><text x=\"110\" y=\"122\" text-anchor=\"middle\" fill=\"#f59e0b\" font-size=\"11\">Compare right → left!</text><rect x=\"235\" y=\"18\" width=\"325\" height=\"125\" rx=\"8\" fill=\"none\" stroke=\"currentColor\" stroke-opacity=\"0.35\"/><text x=\"397\" y=\"42\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"12\" font-weight=\"700\">keepdim=True Trap (A shape (5, 4))</text><text x=\"397\" y=\"68\" text-anchor=\"middle\" fill=\"#f59e0b\" font-size=\"12\">A.mean(dim=1) → (5,)  ⇒  A - mu FAILS (4 vs 5)</text><text x=\"397\" y=\"96\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"12\">A.mean(dim=1, keepdim=True) → (5, 1)  ⇒  WORKS!</text><text x=\"397\" y=\"122\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11\">Note: A.mean(dim=0) → (4,) works by accident!</text></svg>",
        diagramCaption: "Right-to-left broadcasting aligns trailing dimensions; `keepdim=True` preserves rank so row-wise normalization never breaks.",
        workedExample: "<p>Check <code>A = torch.randn(3, 1, 5)</code> and <code>B = torch.randn(2, 5)</code> (Ex 5.4):</p><ul><li>Rightmost dim: $5$ vs $5$ (equal &rarr; $5$).</li><li>Middle dim: $1$ vs $2$ (one is 1 &rarr; $2$).</li><li>Leftmost dim: $3$ vs missing (treated as 1 &rarr; $3$).</li><li>Output shape: <code>(3, 2, 5)</code>!</li></ul>",
        examTip: "Always use <code>keepdim=True</code> with <code>.mean()</code> or <code>.sum()</code> before subtracting from the original tensor — <code>dim=0</code> might work without it, but <code>dim=1</code> will crash!",
        inlineQuizzes: [
          {
            id: "d4_s3_q1",
            type: "single",
            topic: "Broadcasting",
            prompt: "Given `A = torch.randn(3, 1, 5)` and `B = torch.randn(2, 5)`, what is `(A + B).shape`?",
            options: [
              { id: "A", text: "`torch.Size([3, 2, 5])`" },
              { id: "B", text: "`torch.Size([2, 3, 5])`" },
              { id: "C", text: "`torch.Size([3, 1, 5])`" },
              { id: "D", text: "Shape error (not broadcastable)" }
            ],
            correct: ["A"],
            hint: "Align from the right: `(3, 1, 5)` and `(1, 2, 5)`.",
            explanation: "Right-to-left comparison gives `max(3,1)=3`, `max(1,2)=2`, `5=5` -> `(3, 2, 5)`."
          },
          {
            id: "d4_s3_q2",
            type: "single",
            topic: "keepdim=True",
            prompt: "Let `A = torch.randn(2, 3, 4)` and `mu = A.mean(dim=1, keepdim=True)`. What is `mu.shape`?",
            options: [
              { id: "A", text: "`torch.Size([2, 4])`" },
              { id: "B", text: "`torch.Size([2, 1, 4])`" },
              { id: "C", text: "`torch.Size([1, 3, 4])`" },
              { id: "D", text: "`torch.Size([2, 3, 1])`" }
            ],
            correct: ["B"],
            hint: "`keepdim=True` replaces the reduced dimension (dim 1) with size `1`.",
            explanation: "Reducing `dim=1` with `keepdim=True` turns `(2, 3, 4)` into `(2, 1, 4)`."
          }
        ]
      },
      {
        id: "d4-s4",
        title: "Elementwise `*` vs Matrix Product `@` & `.mT`",
        intuition: "`*` multiplies matching cells side-by-side (like Excel); `@` performs true linear-algebra row-by-column dot products.",
        content: "<p>Two completely different multiplications in PyTorch:</p><ul><li><code>A * B</code>: <strong>Elementwise</strong> (Hadamard) product with broadcasting. Used for masks, scaling, and elementwise losses.</li><li><code>A @ B</code>: <strong>Matrix multiplication</strong>. For <code>A</code> of shape `(M, N)` and <code>B</code> of shape `(N, P)`, returns shape `(M, P)`. Used for linear layers and projections.</li><li><strong>Transposes:</strong> <code>A.mT</code> swaps the last two dimensions (works cleanly on batched 3D+ tensors too, unlike <code>.T</code> which reverses all dims).</li></ul>",
        diagram: "<svg viewBox=\"0 0 560 130\" xmlns=\"http://www.w3.org/2000/svg\" style=\"width:100%;max-width:560px;height:auto;\"><rect x=\"20\" y=\"20\" width=\"240\" height=\"90\" rx=\"8\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"2\"/><text x=\"140\" y=\"46\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"13\" font-weight=\"700\">Elementwise: A * B</text><text x=\"140\" y=\"70\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"12\">(2, 3) * (2, 3) → (2, 3)</text><text x=\"140\" y=\"92\" text-anchor=\"middle\" fill=\"#f59e0b\" font-size=\"11\">(2, 3) * (3, 4) → ERROR!</text><rect x=\"300\" y=\"20\" width=\"240\" height=\"90\" rx=\"8\" fill=\"none\" stroke=\"#22c55e\" stroke-width=\"2\"/><text x=\"420\" y=\"46\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"13\" font-weight=\"700\">Matrix Product: A @ B</text><text x=\"420\" y=\"70\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"12\">(2, 3) @ (3, 4) → (2, 4)</text><text x=\"420\" y=\"92\" text-anchor=\"middle\" fill=\"#a855f7\" font-size=\"11\">(2, 3) @ (2, 3) → ERROR!</text></svg>",
        diagramCaption: "`*` requires broadcastable shapes; `@` requires matching inner dimensions `(..., M, N) @ (..., N, P)`.",
        workedExample: "<p>Let <code>A = torch.randn(2, 3)</code> and <code>B = torch.randn(3, 4)</code>:</p><ul><li><code>A * B</code> raises <code>RuntimeError</code> (3 vs 4 mismatch).</li><li><code>A @ B</code> succeeds with shape <code>(2, 4)</code>.</li><li><code>A @ A.mT</code> succeeds with shape <code>(2, 2)</code>.</li></ul>",
        examTip: "In PyTorch, prefer `A.mT` over `A.T` for 2D+ tensors — `.T` on 3D tensors reverses all 3 axes and triggers deprecation warnings.",
        inlineQuizzes: [
          {
            id: "d4_s4_q1",
            type: "single",
            topic: "* vs @",
            prompt: "If `A = torch.randn(5, 3)` and `B = torch.randn(5, 3)`, which expression produces shape `(5, 5)`?",
            options: [
              { id: "A", text: "`A * B`" },
              { id: "B", text: "`A @ B`" },
              { id: "C", text: "`A @ B.mT`" },
              { id: "D", text: "`A.mT @ B`" }
            ],
            correct: ["C"],
            hint: "`(5, 3) @ (3, 5)` gives `(5, 5)`.",
            explanation: "`B.mT` has shape `(3, 5)`, so `A @ B.mT` has shape `(5, 5)`. (`A.mT @ B` gives `(3, 3)`.)"
          }
        ]
      },
      {
        id: "d4-s5",
        title: "CPU vs GPU Devices, Vectorization & Common RuntimeErrors",
        intuition: "A GPU is a massive factory of thousands of workers: it crushes one huge matrix op in microseconds, but calling it 200,000 times in a Python `for` loop wastes all the time on shipping overhead.",
        content: "<p><strong>1. Device Rule:</strong> All tensors in an operation MUST live on the <strong>same device</strong> (<code>cpu</code> or <code>cuda</code>). PyTorch NEVER auto-moves tensors between CPU and GPU.</p><ul><li>Portable pattern: <code>device = torch.device(\"cuda\" if torch.cuda.is_available() else \"cpu\")</code>.</li><li><code>x = x.to(device)</code> returns a <strong>new</strong> tensor (does not mutate in-place!).</li><li>Prefer creating tensors directly on GPU (<code>torch.randn(1000, 1000, device=device)</code>) rather than creating on CPU and transferring.</li></ul><p><strong>2. Vectorization (Ex 5.6):</strong> Always prefer <code>torch.sqrt((X**2).sum(dim=1))</code> on GPU over a Python <code>for</code> loop or unnecessary <code>.cpu()</code> transfers.</p><p><strong>3. Three Classic <code>RuntimeError</code>s:</strong></p><ol><li><code>Expected all tensors to be on the same device</code> &rarr; mixed CPU &amp; CUDA.</li><li><code>The size of tensor a (3) must match the size of tensor b (4)</code> &rarr; shape/broadcasting mismatch.</li><li><code>result type Float can't be cast to the desired output type Long</code> &rarr; writing floats into an integer tensor (check <code>.dtype</code>).</li></ol>",
        diagram: "<svg viewBox=\"0 0 560 130\" xmlns=\"http://www.w3.org/2000/svg\" style=\"width:100%;max-width:560px;height:auto;\"><rect x=\"20\" y=\"20\" width=\"240\" height=\"90\" rx=\"8\" fill=\"none\" stroke=\"#f59e0b\" stroke-width=\"2\"/><text x=\"140\" y=\"46\" text-anchor=\"middle\" fill=\"#f59e0b\" font-size=\"12\" font-weight=\"700\">Slow: Python Loop / Extra .cpu()</text><text x=\"140\" y=\"70\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"11\">for i in range(200000):</text><text x=\"140\" y=\"88\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"11\">  200k kernel launches!</text><rect x=\"300\" y=\"20\" width=\"240\" height=\"90\" rx=\"8\" fill=\"none\" stroke=\"#22c55e\" stroke-width=\"2\"/><text x=\"420\" y=\"46\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"12\" font-weight=\"700\">Fast: Vectorized on Device</text><text x=\"420\" y=\"70\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"12\">torch.sqrt((X**2).sum(dim=1))</text><text x=\"420\" y=\"90\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11\">1 parallel GPU kernel!</text></svg>",
        diagramCaption: "Vectorized tensor operations keep data on one device and execute in a single parallel kernel.",
        workedExample: "<p><strong>Ex 5.5 Device Bug:</strong> <code>x = torch.randn(64, 20, device=device)</code>, <code>w = torch.randn(20, 10)</code> (CPU!), <code>b = torch.zeros(10, device=device)</code>. Running <code>x @ w + b</code> crashes because <code>w</code> is on CPU while <code>x, b</code> are on CUDA. Fix: pass <code>device=device</code> when creating <code>w</code> (or <code>w = w.to(device)</code>).</p>",
        examTip: "Remember <code>x.to(device)</code> returns a NEW tensor — writing <code>x.to(device)</code> without assigning <code>x = x.to(device)</code> leaves <code>x</code> on the old device!",
        inlineQuizzes: [
          {
            id: "d4_s5_q1",
            type: "multi",
            topic: "Devices & Errors",
            prompt: "Which of the following statements about PyTorch devices and errors are TRUE? (Select 1–3)",
            options: [
              { id: "A", text: "Calling `x.to('cuda')` mutates `x` in-place without needing assignment." },
              { id: "B", text: "Adding a CPU tensor and a CUDA tensor raises a `RuntimeError`." },
              { id: "C", text: "A single vectorized `.sum(dim=1)` on GPU is much faster than looping over 200,000 rows." },
              { id: "D", text: "Creating a tensor directly with `device='cuda'` avoids an extra CPU-to-GPU copy." }
            ],
            correct: ["B", "C", "D"],
            hint: "`.to()` returns a new tensor.",
            explanation: "B, C, and D are true. A is false: `.to()` returns a new tensor, so you must write `x = x.to(device)`."
          }
        ]
      }
    ],
    videos: [
      {
        title: "PyTorch for Deep Learning - Full Course / Tutorial",
        channel: "freeCodeCamp.org",
        youtubeId: "GIsg-ZUy0MY",
        duration: "9:57:40",
        whatToFocusOn: "First 45 minutes: tensor creation, shapes, dtypes, indexing, and basic tensor operations."
      },
      {
        title: "PyTorch for Deep Learning & Machine Learning – Full Course",
        channel: "freeCodeCamp.org",
        youtubeId: "V_xro1bcAuA",
        duration: "25:36:59",
        whatToFocusOn: "Sections on tensor attributes (shape, dtype, device), broadcasting, and matrix multiplication."
      }
    ],
    codeExamples: [
      {
        title: "Broadcasting, keepdim=True & * vs @",
        badge: "Lab 4 · Shapes",
        description: "Verify right-to-left broadcasting (3,1,5) + (2,5), row-wise normalization with keepdim=True, and * vs @.",
        code: "import torch as t\n\n# 1. Right-to-left broadcasting (Ex 5.4)\nA = t.randn(3, 1, 5)\nB = t.randn(2, 5)\nC = A + B\nprint('A + B shape:', C.shape)\n\n# 2. Row-wise centering with keepdim=True\nM = t.tensor([[1.0, 2.0, 3.0], [4.0, 5.0, 6.0]])\nmu_safe = M.mean(dim=1, keepdim=True)\nM_centered = M - mu_safe\nprint('mu_safe shape:', mu_safe.shape)\nprint('M_centered:\\n', M_centered)\n\n# 3. * vs @\nX = t.randn(2, 3)\nY = t.randn(3, 4)\nprint('X @ Y shape:', (X @ Y).shape)\nprint('X * X shape:', (X * X).shape)",
        walkthrough: [
          "(3, 1, 5) + (2, 5) broadcasts to (3, 2, 5).",
          "keepdim=True gives shape (2, 1) so M - mu_safe works cleanly.",
          "@ does matrix multiplication (2,3)@(3,4)->(2,4), while * does elementwise multiplication."
        ]
      },
      {
        title: "Mutability (.clone vs Alias) & Vectorized L2 Norm",
        badge: "Lab 4 · Pitfalls",
        description: "Demonstrate tensor aliasing vs .clone(), slicing with None, and vectorized row L2 norms (Ex 5.6).",
        code: "import torch as t\n\n# 1. Aliasing vs independent copy (.clone())\na = t.tensor([1.0, 2.0, 3.0])\nb = a\nc = a.clone()\nb[0] = 99.0\nprint('After b[0]=99 -> a:', a, '| c (cloned):', c)\n\n# 2. Slicing & unsqueeze via None\npts = t.arange(6).reshape(3, 2)\nprint('pts[1:, 0]:', pts[1:, 0])\nprint('pts[None].shape:', pts[None].shape)\n\n# 3. Vectorized L2 row norm (Ex 5.6)\nX = t.tensor([[3.0, 4.0], [5.0, 12.0], [8.0, 15.0]])\nnorms = t.sqrt((X ** 2).sum(dim=1))\nprint('Row L2 norms:', norms)",
        walkthrough: [
          "b = a shares memory with a, whereas c = a.clone() creates an independent copy.",
          "pts[None] prepends a size-1 batch dimension.",
          "t.sqrt((X ** 2).sum(dim=1)) computes all row norms in one vectorized op."
        ]
      }
    ],
    practice: {
      mcqs: [
        {
          id: "d4_mcq_1",
          topic: "Broadcasting Shapes",
          isNegativeStem: false,
          stem: "Which of the following tensor pairs can be added (`A + B`) via PyTorch broadcasting? (Select 1–3)",
          options: [
            { id: "A", text: "`A` shape `(4, 1, 6)` and `B` shape `(3, 6)`", why: "TRUE: Right-aligned `(4,1,6)` and `(1,3,6)` -> `(4,3,6)`." },
            { id: "B", text: "`A` shape `(5, 4)` and `B` shape `(5,)`", why: "FALSE: Right-aligned `4` vs `5` mismatch!" },
            { id: "C", text: "`A` shape `(5, 7, 3)` and `B` shape `(3,)`", why: "TRUE: Right-aligned `3 == 3`, leads broadcast to `(5, 7, 3)`." },
            { id: "D", text: "`A` shape `(2, 3)` and `B` shape `(2, 1)`", why: "TRUE: `2 == 2` and `3` vs `1` -> `(2, 3)`." }
          ],
          correct: ["A", "C", "D"],
          explanation: "Aligning right-to-left: A, C, and D are valid; B compares `4` against `5` on the rightmost axis and fails."
        },
        {
          id: "d4_mcq_2",
          topic: "Reductions & keepdim",
          isNegativeStem: true,
          stem: "Let `A = torch.randn(5, 4)`. Which statement is FALSE?",
          options: [
            { id: "A", text: "`A.mean(dim=0)` has shape `(4,)`." },
            { id: "B", text: "`A.mean(dim=1)` has shape `(5,)`." },
            { id: "C", text: "`A - A.mean(dim=1)` runs cleanly and centers each row." },
            { id: "D", text: "`A - A.mean(dim=1, keepdim=True)` runs cleanly and centers each row." }
          ],
          correct: ["C"],
          explanation: "Watch the negative stem (FALSE): `A.mean(dim=1)` has shape `(5,)`, and `(5, 4) - (5,)` fails because `4 != 5` on the rightmost axis! Use `keepdim=True`."
        },
        {
          id: "d4_mcq_3",
          topic: "Devices & Performance",
          isNegativeStem: false,
          stem: "Which statements about CPU vs GPU tensors in PyTorch are TRUE? (Select 1–3)",
          options: [
            { id: "A", text: "Operations between a CPU tensor and a CUDA tensor raise a `RuntimeError`." },
            { id: "B", text: "`torch.randn(1000, 1000, device='cuda')` is preferred over creating on CPU then calling `.to('cuda')`." },
            { id: "C", text: "Calling `x.to('cuda')` modifies `x` in-place." },
            { id: "D", text: "Vectorized tensor ops outperform Python `for` loops over rows on GPU." }
          ],
          correct: ["A", "B", "D"],
          explanation: "A, B, and D are true. C is false: `.to()` returns a new tensor."
        },
        {
          id: "d4_mcq_4",
          topic: "Python & Mutability",
          isNegativeStem: false,
          stem: "What is printed by `x = 10; y = x; x = 5; print(y)` and `a = [1, 2]; b = a; b.append(3); print(a)`?",
          options: [
            { id: "A", text: "`10` and `[1, 2, 3]`" },
            { id: "B", text: "`5` and `[1, 2, 3]`" },
            { id: "C", text: "`10` and `[1, 2]`" },
            { id: "D", text: "`5` and `[1, 2]`" }
          ],
          correct: ["A"],
          explanation: "Rebinding `x = 5` leaves `y` bound to `10`, while `b.append(3)` mutates the shared list object `a`."
        },
        {
          id: "d4_mcq_5",
          topic: "Matrix Ops & Errors",
          isNegativeStem: true,
          stem: "Which statement about PyTorch operations and errors is FALSE?",
          options: [
            { id: "A", text: "`*` performs elementwise multiplication while `@` performs matrix multiplication." },
            { id: "B", text: "Assigning a float into an `int64` (`Long`) tensor can trigger a dtype `RuntimeError`." },
            { id: "C", text: "For `X` of shape `(8, 6)`, `W` of shape `(6, 4)`, `b` of shape `(4,)`, `X @ W + b` has shape `(8, 4)`." },
            { id: "D", text: "For `X` of shape `(8, 6)` and `W` of shape `(6, 4)`, `X * W` produces shape `(8, 4)`." }
          ],
          correct: ["D"],
          explanation: "Watch the negative stem (FALSE): `X * W` is elementwise, so `(8, 6) * (6, 4)` fails with a shape mismatch!"
        }
      ],
      codeQuestions: [
        {
          id: "d4_code_1",
          title: "Fix Row-Wise Standardization Shape Bug",
          topic: "keepdim=True",
          marks: 6,
          prompt: "The code below tries to standardize each row of `A` (zero mean, unit std), but crashes on `A - mu`. Fix `mu` and `sd` using `keepdim=True`.",
          starterCode: "import torch as t\nt.manual_seed(0)\nA = t.randn(5, 4)\nmu = A.mean(dim=1)\nsd = t.sqrt(((A - mu) ** 2).mean(dim=1))\nZ = (A - mu) / sd\nprint(Z.shape)",
          hints: [
            "Pass `keepdim=True` to both `.mean(dim=1, keepdim=True)` calls.",
            "Check that `mu.shape` and `sd.shape` are `(5, 1)`."
          ],
          solution: "<p>Add <code>keepdim=True</code> to both <code>mean(dim=1, keepdim=True)</code> calls so shapes are <code>(5, 1)</code> and broadcast cleanly with <code>(5, 4)</code>.</p>",
          solutionCode: "import torch as t\nt.manual_seed(0)\nA = t.randn(5, 4)\nmu = A.mean(dim=1, keepdim=True)\nsd = t.sqrt(((A - mu) ** 2).mean(dim=1, keepdim=True))\nZ = (A - mu) / sd\nprint('Z shape:', Z.shape, 'row means:', Z.mean(dim=1))"
        },
        {
          id: "d4_code_2",
          title: "Batch Linear Projection & Device-Safe Setup",
          topic: "Matmul & Broadcasting",
          marks: 6,
          prompt: "Given `X` of shape `(8, 6)`, `W` of shape `(6, 4)`, and `b` of shape `(4,)`, compute `Y = X @ W + b` and verify its shape and row-wise sum.",
          starterCode: "import torch as t\n\nX = t.ones(8, 6)\nW = t.ones(6, 4)\nb = t.tensor([1.0, 2.0, 3.0, 4.0])\n# TODO: compute Y = X @ W + b and print Y.shape and Y[0]\n",
          hints: [
            "`X @ W` has shape `(8, 4)` and every entry is `6.0`.",
            "Adding `b` broadcasts `(4,)` across all 8 rows."
          ],
          solution: "<p>Compute <code>Y = X @ W + b</code>; <code>Y.shape</code> is <code>(8, 4)</code> and <code>Y[0]</code> is <code>[7., 8., 9., 10.]</code>.</p>",
          solutionCode: "import torch as t\n\nX = t.ones(8, 6)\nW = t.ones(6, 4)\nb = t.tensor([1.0, 2.0, 3.0, 4.0])\nY = X @ W + b\nprint('Y.shape:', Y.shape, 'Y[0]:', Y[0])"
        }
      ],
      analyticQuestions: [
        {
          id: "d4_ana_1",
          title: "Warmup: Broadcasting Shape Prediction",
          topic: "Broadcasting",
          marks: 6,
          prompt: "Determine the output shape (or state 'Error' and why) for each elementwise operation on tensors of the given shapes:\n1. `(4, 1, 3) + (2, 3)`\n2. `(5, 4) * (5,)`\n3. `(2, 1, 7, 1) + (8, 1, 4)`",
          hints: [
            "Align dimensions from the RIGHT and pad missing left dims with 1.",
            "Two dims match iff equal or one of them is 1."
          ],
          solution: "<ol><li>`(4, 1, 3)` + `(2, 3)` &rarr; pad to `(4, 1, 3)` + `(1, 2, 3)` &rarr; <strong>`(4, 2, 3)`</strong>.</li><li>`(5, 4)` * `(5,)` &rarr; pad to `(5, 4)` * `(1, 5)` &rarr; <strong>Error</strong> (trailing dim `4 != 5`).</li><li>`(2, 1, 7, 1)` + `(8, 1, 4)` &rarr; pad to `(2, 1, 7, 1)` + `(1, 8, 1, 4)` &rarr; <strong>`(2, 8, 7, 4)`</strong>.</li></ol>"
        },
        {
          id: "d4_ana_2",
          title: "Standard: Reduction & Normalization Shapes (Ex 5.3)",
          topic: "keepdim=True",
          marks: 8,
          prompt: "Let `A` have shape `(5, 4)`:\n1. What is the shape of `mu1 = A.mean(dim=0)`? Does `A - mu1` work?\n2. What is the shape of `mu2 = A.mean(dim=1)`? Does `A - mu2` work?\n3. How do you fix `mu2`?",
          hints: [
            "Compare `(5, 4)` with `(4,)` vs `(5,)` from the right.",
            "Use `keepdim=True`."
          ],
          solution: "<p>1) `mu1` has shape `(4,)`. `A - mu1` works because right-aligning `(5, 4)` and `(4,)` matches `4 == 4`.</p><p>2) `mu2` has shape `(5,)`. `A - mu2` FAILS because right-aligning `(5, 4)` and `(5,)` compares `4` with `5`.</p><p>3) Fix: `mu2 = A.mean(dim=1, keepdim=True)`, which has shape `(5, 1)` and broadcasts cleanly with `(5, 4)`.</p>"
        },
        {
          id: "d4_ana_3",
          title: "Hard: Device, Mutability & Efficiency Code Audit",
          topic: "PyTorch Debugging",
          marks: 10,
          prompt: "Identify ALL 3 bugs or inefficiencies in this snippet and write the corrected version:\n```python\ndevice = torch.device('cuda')\nX = torch.randn(100000, 128)\nX.to(device)\nW = torch.randn(128, 10, device=device)\nout = []\nfor i in range(100000): out.append(X[i] @ W)\n```",
          hints: [
            "Check whether `X.to(device)` was reassigned.",
            "Check if `X` could be created on `device` directly, and replace the 100k loop with one `@`."
          ],
          solution: "<p><strong>1.</strong> `X.to(device)` does NOT mutate `X` in-place, so `X` stays on CPU and `X[i] @ W` crashes with a device mismatch `RuntimeError`.</p><p><strong>2.</strong> Creating `X` on CPU then moving wastes a transfer; create directly with `device=device`.</p><p><strong>3.</strong> Looping 100,000 times in Python is orders of magnitude slower than `out = X @ W` (shape `(100000, 10)`).</p>"
        }
      ]
    }
  };

  var day5 = {
    day: 5,
    slug: "day-5",
    title: "Neural Networks, ReLU Regions & PyTorch Training Loops",
    shortTitle: "Neural Networks & MLPs",
    lecture: "Lecture 5 · Week 5",
    examinable: true,
    estimatedHours: "4 hrs",
    examWeight: "Very High (Part I + Part II nn.Module + Part III Shapes/Params)",
    summary: "Understand how shallow and deep neural networks build piecewise-linear functions with ReLU joints, why nonlinear activations prevent layer collapse, how to count parameters and write matrix forward passes, and how to build/debug `nn.Module` training loops.",
    learningGoals: [
      "Compute ReLU joints $w_{i0}^{(1)} + w_{i1}^{(1)}x = 0$, count linear regions ($H$ units $\\implies$ up to $H+1$ regions in 1D), and compute region slopes $\\sum_{i\\in\\mathcal{A}} w_i^{(2)} w_{i1}^{(1)}$.",
      "Prove why stacking linear layers without a nonlinear activation collapses to a single linear transformation.",
      "Write deep network forward equations $\\mathbf{h}_{\\ell+1} = \\mathbf{a}[\\boldsymbol{\\beta}_\\ell + \\mathbf{W}_\\ell \\mathbf{h}_\\ell]$ and count trainable parameters $\\sum (D_\\ell D_{\\ell+1} + D_{\\ell+1})$.",
      "Implement MLPs using `nn.Module`, `nn.Linear(in, out)` (weight shape `(out, in)`), `nn.ReLU`, and `nn.Sequential`.",
      "Write the 5-step training loop (`zero_grad` &rarr; forward &rarr; loss &rarr; `backward` &rarr; `step`) and switch `model.train()` / `model.eval()` + `torch.no_grad()`."
    ],
    resources: [
      { label: "Lecture 5 Slides", path: "../course_materials/05_Neural_Networks/lecture5-nn.pdf", type: "pdf" },
      { label: "Exercise Sheet 5", path: "../course_materials/05_Neural_Networks/exercises5-pytorch-nn.pdf", type: "pdf" },
      { label: "Exercise 5 Hints", path: "../course_materials/05_Neural_Networks/exercises5-pytorch-nn_solution_hints.pdf", type: "pdf" },
      { label: "Lecture 5 Lab", path: "../course_materials/05_Neural_Networks/lecture_5_lab.ipynb", type: "ipynb" },
      { label: "Lecture 5 MNIST Lab", path: "../course_materials/05_Neural_Networks/lecture_5_lab_mnist.ipynb", type: "ipynb" },
      { label: "Day 5 Study Notes", path: "../study_notes/05_Neural_Networks.md", type: "md" }
    ],
    visualizer: "mlp-regions",
    sections: [
      {
        id: "d5-s1",
        title: "Shallow ReLU Networks & Piecewise-Linear Regions",
        intuition: "Each ReLU hidden unit is a hinge that is flat ($0$) on one side and a straight ramp on the other. Adding $H$ hinges together bends a line into up to $H+1$ connected straight segments!",
        content: "<p>A shallow 1D network with $H=3$ hidden units computes:</p>$$y = f(x, \\mathbf{W}) = w_0^{(2)} + \\sum_{i=1}^3 w_i^{(2)}\\,\\text{ReLU}(w_{i0}^{(1)} + w_{i1}^{(1)}x)$$<p><strong>Joints &amp; Linear Regions (Lecture 5):</strong></p><ul><li><strong>Joint (hinge):</strong> Unit $h_i$ switches on/off where $w_{i0}^{(1)} + w_{i1}^{(1)}x = 0$, i.e. at $x = -w_{i0}^{(1)}/w_{i1}^{(1)}$.</li><li><strong>Regions:</strong> $H$ distinct joints split the 1D input line into at most $H + 1$ linear regions (so $3$ hidden units give up to $4$ linear regions).</li><li><strong>Region slope:</strong> In any region where active set $\\mathcal{A} = \\{i : w_{i0}^{(1)} + w_{i1}^{(1)}x > 0\\}$, the slope is simply the sum of active unit slopes: $$\\frac{dy}{dx} = \\sum_{i \\in \\mathcal{A}} w_i^{(2)} w_{i1}^{(1)}$$</li></ul>",
        diagram: "<svg viewBox=\"0 0 560 170\" xmlns=\"http://www.w3.org/2000/svg\" style=\"width:100%;max-width:560px;height:auto;\"><line x1=\"40\" y1=\"130\" x2=\"520\" y2=\"130\" stroke=\"currentColor\" stroke-opacity=\"0.4\"/><polyline points=\"60,110 170,85 280,120 390,45 500,60\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"3\"/><circle cx=\"170\" cy=\"85\" r=\"5\" fill=\"#f59e0b\"/><circle cx=\"280\" cy=\"120\" r=\"5\" fill=\"#f59e0b\"/><circle cx=\"390\" cy=\"45\" r=\"5\" fill=\"#f59e0b\"/><text x=\"170\" y=\"72\" text-anchor=\"middle\" fill=\"#f59e0b\" font-size=\"11\" font-weight=\"700\">joint 1</text><text x=\"280\" y=\"146\" text-anchor=\"middle\" fill=\"#f59e0b\" font-size=\"11\" font-weight=\"700\">joint 2</text><text x=\"390\" y=\"33\" text-anchor=\"middle\" fill=\"#f59e0b\" font-size=\"11\" font-weight=\"700\">joint 3</text><text x=\"280\" y=\"165\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"12\" font-weight=\"700\">3 ReLU hidden units → 3 joints → up to 4 linear regions</text></svg>",
        diagramCaption: "A 1D shallow ReLU network with $3$ hidden units creates $3$ joints where units switch on/off, yielding up to $4$ continuous piecewise-linear regions.",
        workedExample: "<p>Let $y(x) = 1 + 2\\,\\text{ReLU}(x - 1) - 3\\,\\text{ReLU}(x - 3)$.</p><ul><li>Joints at $x = 1$ and $x = 3$ (3 regions: $x < 1$, $1 < x < 3$, $x > 3$).</li><li>For $x < 1$: both ReLUs off &rarr; $y = 1$, slope $= 0$.</li><li>For $1 < x < 3$: unit 1 on &rarr; slope $= 2(1) = 2$, $y(2) = 1 + 2(1) = 3$.</li><li>For $x > 3$: both on &rarr; slope $= 2(1) + (-3)(1) = -1$, $y(4) = 1 + 2(3) - 3(1) = 4$.</li></ul>",
        examTip: "Always check which units are active ($w_{i0}^{(1)} + w_{i1}^{(1)}x > 0$) in each interval — only active units contribute $w_i^{(2)}w_{i1}^{(1)}$ to the slope!",
        inlineQuizzes: [
          {
            id: "d5_s1_q1",
            type: "input",
            topic: "ReLU Linear Regions",
            prompt: "For $y(x) = 2 + 3\\,\\text{ReLU}(x - 1) - 5\\,\\text{ReLU}(2x - 6)$, what is the slope $\\frac{dy}{dx}$ for $x > 3$?",
            acceptedAnswers: ["-7", "-7.0"],
            placeholder: "Enter a number",
            hint: "For $x > 3$, both units are active. Slope is $3(1) + (-5)(2)$.",
            explanation: "Both units are active for $x > 3$: $\\frac{dy}{dx} = 3 \\cdot 1 + (-5) \\cdot 2 = 3 - 10 = -7$."
          }
        ]
      },
      {
        id: "d5-s2",
        title: "Activation Functions & Why Nonlinearity is Essential",
        intuition: "Stacking two linear layers without an activation function is like multiplying by $2$ and then multiplying by $3$ — it's just multiplying by $6$! Without a nonlinearity, a 100-layer network is no smarter than 1 linear layer.",
        content: "<p><strong>Linear Layer Collapse Proof:</strong> Suppose $\\mathbf{h} = \\mathbf{W}_0\\mathbf{x} + \\boldsymbol{\\beta}_0$ and $\\mathbf{y} = \\mathbf{W}_1\\mathbf{h} + \\boldsymbol{\\beta}_1$ (no activation!). Substituting $\\mathbf{h}$ gives:</p>$$\\mathbf{y} = \\mathbf{W}_1(\\mathbf{W}_0\\mathbf{x} + \\boldsymbol{\\beta}_0) + \\boldsymbol{\\beta}_1 = \\underbrace{(\\mathbf{W}_1\\mathbf{W}_0)}_{\\mathbf{W}_{\\text{eff}}}\\mathbf{x} + \\underbrace{(\\mathbf{W}_1\\boldsymbol{\\beta}_0 + \\boldsymbol{\\beta}_1)}_{\\boldsymbol{\\beta}_{\\text{eff}}}$$<p>It collapses to a <strong>single linear layer</strong> and cannot even solve <strong>XOR</strong>!</p><p><strong>Common Activations:</strong></p><ul><li><strong>ReLU:</strong> $\\max(0, z)$ — fast, sparse, avoids vanishing gradient for $z > 0$ (can suffer 'dying ReLU' if $z < 0$ always).</li><li><strong>Sigmoid:</strong> $\\sigma(z) \\in (0, 1)$ — saturates for $|z| \\gg 0$ (vanishing gradients in deep hidden layers).</li><li><strong>Tanh:</strong> $\\tanh(z) \\in (-1, 1)$ — zero-centered, still saturates for large $|z|$.</li></ul>",
        diagram: "<svg viewBox=\"0 0 560 140\" xmlns=\"http://www.w3.org/2000/svg\" style=\"width:100%;max-width:560px;height:auto;\"><line x1=\"30\" y1=\"95\" x2=\"165\" y2=\"95\" stroke=\"currentColor\" stroke-opacity=\"0.4\"/><line x1=\"97\" y1=\"25\" x2=\"97\" y2=\"110\" stroke=\"currentColor\" stroke-opacity=\"0.4\"/><polyline points=\"40,95 97,95 155,35\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"2.5\"/><text x=\"97\" y=\"128\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"12\" font-weight=\"700\">ReLU(z)</text><line x1=\"210\" y1=\"95\" x2=\"345\" y2=\"95\" stroke=\"currentColor\" stroke-opacity=\"0.4\"/><line x1=\"277\" y1=\"25\" x2=\"277\" y2=\"110\" stroke=\"currentColor\" stroke-opacity=\"0.4\"/><path d=\"M 218 93 C 258 93, 268 35, 338 35\" fill=\"none\" stroke=\"#a855f7\" stroke-width=\"2.5\"/><text x=\"277\" y=\"128\" text-anchor=\"middle\" fill=\"#a855f7\" font-size=\"12\" font-weight=\"700\">Sigmoid σ(z)</text><line x1=\"390\" y1=\"65\" x2=\"525\" y2=\"65\" stroke=\"currentColor\" stroke-opacity=\"0.4\"/><line x1=\"457\" y1=\"25\" x2=\"457\" y2=\"110\" stroke=\"currentColor\" stroke-opacity=\"0.4\"/><path d=\"M 398 98 C 438 98, 448 32, 518 32\" fill=\"none\" stroke=\"#22c55e\" stroke-width=\"2.5\"/><text x=\"457\" y=\"128\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"12\" font-weight=\"700\">tanh(z)</text></svg>",
        diagramCaption: "Standard activation functions: ReLU (unbounded for $z>0$), Sigmoid $(0, 1)$, and Tanh $(-1, 1)$.",
        workedExample: "<p>If $\\mathbf{W}_0 = \\begin{pmatrix} 1 & 2 \\\\ 0 & -1 \\end{pmatrix}$ and $\\mathbf{W}_1 = \\begin{pmatrix} 3 & 1 \\end{pmatrix}$ with zero biases and no activation, then $y = \\mathbf{W}_1\\mathbf{W}_0\\mathbf{x} = \\begin{pmatrix} 3 & 5 \\end{pmatrix}\\mathbf{x}$ — a single linear classifier!</p>",
        examTip: "On the exam, if a question asks what happens when you remove all `ReLU`s from a 5-layer MLP, the exact answer is: it collapses to a single linear (affine) transformation.",
        inlineQuizzes: [
          {
            id: "d5_s2_q1",
            type: "multi",
            topic: "Nonlinearity",
            prompt: "Which statements about activation functions and linear collapse are TRUE? (Select 1–3)",
            options: [
              { id: "A", text: "An MLP with 10 linear layers and no nonlinear activations has the same expressive power as 1 linear layer." },
              { id: "B", text: "A single linear layer without activations cannot separate the XOR dataset." },
              { id: "C", text: "ReLU has derivative $1$ for $z > 0$, helping avoid vanishing gradients compared to sigmoid." },
              { id: "D", text: "Adding a nonlinear activation after the final output layer is always required for regression." }
            ],
            correct: ["A", "B", "C"],
            hint: "Regression outputs can be any real number, so the final layer has no activation.",
            explanation: "A, B, and C are true. D is false: regression and logit-based classification leave the final linear layer raw (no activation)."
          },
          {
            id: "d5_s2_q2",
            type: "input",
            topic: "Linear Regions",
            prompt: "At most how many piecewise-linear regions can a 1D shallow ReLU network with $H = 5$ hidden units create?",
            acceptedAnswers: ["6", "6.0"],
            placeholder: "Enter an integer",
            hint: "$H$ joints split a 1D line into at most $H + 1$ segments.",
            explanation: "$5$ hidden units create at most $5$ joints, which divide $\\mathbb{R}$ into at most $5 + 1 = 6$ linear regions."
          }
        ]
      },
      {
        id: "d5-s3",
        title: "Deep Networks, Matrix Notation & Parameter Counting",
        intuition: "A deep network just feeds the output vector of one layer into the next: $\\mathbf{h}_1 = \\mathbf{a}[\\boldsymbol{\\beta}_0 + \\mathbf{W}_0\\mathbf{x}]$, $\\mathbf{h}_2 = \\mathbf{a}[\\boldsymbol{\\beta}_1 + \\mathbf{W}_1\\mathbf{h}_1]$, and so on.",
        content: "<p>For a network with layer widths $D_0$ (input), $D_1, D_2, \\dots$ (hidden), and $D_L$ (output) (Exercises 5.7–5.10):</p><ul><li><strong>Forward pass (2 hidden layers):</strong> $$\\mathbf{h}_1 = \\mathbf{a}[\\boldsymbol{\\beta}_0 + \\mathbf{W}_0\\mathbf{x}], \\quad \\mathbf{h}_2 = \\mathbf{a}[\\boldsymbol{\\beta}_1 + \\mathbf{W}_1\\mathbf{h}_1], \\quad \\mathbf{y} = \\boldsymbol{\\beta}_2 + \\mathbf{W}_2\\mathbf{h}_2$$</li><li><strong>Exact Matrix &amp; Bias Shapes:</strong> Weight $\\mathbf{W}_\\ell \\in \\mathbb{R}^{D_{\\ell+1} \\times D_\\ell}$ (<strong>out $\\times$ in</strong>!), bias $\\boldsymbol{\\beta}_\\ell \\in \\mathbb{R}^{D_{\\ell+1}}$.</li><li><strong>Trainable Parameters:</strong> Total weights + biases $= \\sum_{\\ell} (D_\\ell D_{\\ell+1} + D_{\\ell+1})$.</li></ul><p><strong>Universal Approximation vs Depth Efficiency:</strong> A 1-hidden-layer network can approximate any continuous function (guarantees <em>existence</em>, not easy training). Deep networks create exponentially more linear regions per parameter via repeated folding of input space.</p>",
        diagram: "<svg viewBox=\"0 0 580 175\" xmlns=\"http://www.w3.org/2000/svg\" style=\"width:100%;max-width:580px;height:auto;\"><circle cx=\"60\" cy=\"55\" r=\"16\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"2\"/><text x=\"60\" y=\"60\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"12\">x₁</text><circle cx=\"60\" cy=\"105\" r=\"16\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"2\"/><text x=\"60\" y=\"110\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"12\">x₂</text><text x=\"60\" y=\"145\" text-anchor=\"middle\" fill=\"#38bdf8\" font-size=\"11\" font-weight=\"700\">D₀=2</text><circle cx=\"220\" cy=\"35\" r=\"15\" fill=\"none\" stroke=\"#a855f7\" stroke-width=\"2\"/><text x=\"220\" y=\"39\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"11\">h₁⁽¹⁾</text><circle cx=\"220\" cy=\"80\" r=\"15\" fill=\"none\" stroke=\"#a855f7\" stroke-width=\"2\"/><text x=\"220\" y=\"84\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"11\">h₂⁽¹⁾</text><circle cx=\"220\" cy=\"125\" r=\"15\" fill=\"none\" stroke=\"#a855f7\" stroke-width=\"2\"/><text x=\"220\" y=\"129\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"11\">h₃⁽¹⁾</text><text x=\"220\" y=\"158\" text-anchor=\"middle\" fill=\"#a855f7\" font-size=\"11\" font-weight=\"700\">D₁=3</text><circle cx=\"380\" cy=\"55\" r=\"15\" fill=\"none\" stroke=\"#22c55e\" stroke-width=\"2\"/><text x=\"380\" y=\"59\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"11\">h₁⁽²⁾</text><circle cx=\"380\" cy=\"105\" r=\"15\" fill=\"none\" stroke=\"#22c55e\" stroke-width=\"2\"/><text x=\"380\" y=\"109\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"11\">h₂⁽²⁾</text><text x=\"380\" y=\"145\" text-anchor=\"middle\" fill=\"#22c55e\" font-size=\"11\" font-weight=\"700\">D₂=2</text><circle cx=\"510\" cy=\"80\" r=\"16\" fill=\"none\" stroke=\"#f59e0b\" stroke-width=\"2\"/><text x=\"510\" y=\"85\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"12\">y₁</text><text x=\"510\" y=\"145\" text-anchor=\"middle\" fill=\"#f59e0b\" font-size=\"11\" font-weight=\"700\">D₃=1</text><line x1=\"76\" y1=\"55\" x2=\"205\" y2=\"35\" stroke=\"currentColor\" stroke-opacity=\"0.35\"/><line x1=\"76\" y1=\"55\" x2=\"205\" y2=\"80\" stroke=\"currentColor\" stroke-opacity=\"0.35\"/><line x1=\"76\" y1=\"55\" x2=\"205\" y2=\"125\" stroke=\"currentColor\" stroke-opacity=\"0.35\"/><line x1=\"76\" y1=\"105\" x2=\"205\" y2=\"35\" stroke=\"currentColor\" stroke-opacity=\"0.35\"/><line x1=\"76\" y1=\"105\" x2=\"205\" y2=\"80\" stroke=\"currentColor\" stroke-opacity=\"0.35\"/><line x1=\"76\" y1=\"105\" x2=\"205\" y2=\"125\" stroke=\"currentColor\" stroke-opacity=\"0.35\"/><line x1=\"235\" y1=\"35\" x2=\"365\" y2=\"55\" stroke=\"currentColor\" stroke-opacity=\"0.35\"/><line x1=\"235\" y1=\"35\" x2=\"365\" y2=\"105\" stroke=\"currentColor\" stroke-opacity=\"0.35\"/><line x1=\"235\" y1=\"80\" x2=\"365\" y2=\"55\" stroke=\"currentColor\" stroke-opacity=\"0.35\"/><line x1=\"235\" y1=\"80\" x2=\"365\" y2=\"105\" stroke=\"currentColor\" stroke-opacity=\"0.35\"/><line x1=\"235\" y1=\"125\" x2=\"365\" y2=\"55\" stroke=\"currentColor\" stroke-opacity=\"0.35\"/><line x1=\"235\" y1=\"125\" x2=\"365\" y2=\"105\" stroke=\"currentColor\" stroke-opacity=\"0.35\"/><line x1=\"395\" y1=\"55\" x2=\"494\" y2=\"80\" stroke=\"currentColor\" stroke-opacity=\"0.35\"/><line x1=\"395\" y1=\"105\" x2=\"494\" y2=\"80\" stroke=\"currentColor\" stroke-opacity=\"0.35\"/><text x=\"140\" y=\"18\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"10\">W₀ (3×2)</text><text x=\"300\" y=\"18\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"10\">W₁ (2×3)</text><text x=\"445\" y=\"18\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"10\">W₂ (1×2)</text></svg>",
        diagramCaption: "2-hidden-layer MLP showing 1-based neuron indexing and weight matrix shapes $\\mathbf{W}_\\ell \\in \\mathbb{R}^{D_{\\ell+1}\\times D_\\ell}$.",
        workedExample: "<p><strong>Ex 5.7 &amp; 5.10 style:</strong> Let $D_0 = 3, D_1 = 5, D_2 = 4, D_3 = 2$.</p><ul><li>Layer 0 ($3 \\to 5$): $\\mathbf{W}_0 \\in \\mathbb{R}^{5\\times 3}$, $\\mathbf{b}_0 \\in \\mathbb{R}^5$ &rarr; $5(3) + 5 = 20$ params.</li><li>Layer 1 ($5 \\to 4$): $\\mathbf{W}_1 \\in \\mathbb{R}^{4\\times 5}$, $\\mathbf{b}_1 \\in \\mathbb{R}^4$ &rarr; $4(5) + 4 = 24$ params.</li><li>Layer 2 ($4 \\to 2$): $\\mathbf{W}_2 \\in \\mathbb{R}^{2\\times 4}$, $\\mathbf{b}_2 \\in \\mathbb{R}^2$ &rarr; $2(4) + 2 = 10$ params.</li><li>Total trainable parameters $= 20 + 24 + 10 = 54$.</li></ul>",
        examTip: "Do NOT forget the biases! Each layer $\\ell$ has $D_{\\ell+1}$ bias parameters in addition to $D_\\ell D_{\\ell+1}$ weights.",
        inlineQuizzes: [
          {
            id: "d5_s3_q1",
            type: "input",
            topic: "Parameter Counting",
            prompt: "How many total trainable parameters (weights + biases) are in a fully-connected network with $D_0=4, D_1=6, D_2=3, D_3=5$ (Ex 5.10)?",
            acceptedAnswers: ["71", "71.0"],
            placeholder: "Enter an integer",
            hint: "$(4\\times 6 + 6) + (6\\times 3 + 3) + (3\\times 5 + 5)$.",
            explanation: "$(24+6) + (18+3) + (15+5) = 30 + 21 + 20 = 71$ parameters."
          }
        ]
      },
      {
        id: "d5-s4",
        title: "Building Models with nn.Module, nn.Linear & Batching",
        intuition: "In PyTorch, `nn.Module` is a smart container that automatically tracks all `nn.Linear` weights and biases so `model.parameters()` can hand them to the optimizer.",
        content: "<p><strong>1. <code>nn.Linear(in_features, out_features)</code>:</strong></p><ul><li>Stores <code>.weight</code> of shape <code>(out_features, in_features)</code> and <code>.bias</code> of shape <code>(out_features,)</code>.</li><li>Expects batched inputs of shape <code>(N, in_features)</code> and returns <code>(N, out_features)</code> (computing $X W^T + b$).</li><li>For a single sample of shape <code>(5,)</code>, add a batch dimension via <code>x.unsqueeze(0)</code> &rarr; <code>(1, 5)</code>.</li></ul><p><strong>2. Subclassing <code>nn.Module</code>:</strong> Always call <code>super().__init__()</code> in <code>__init__</code>, define layers, and wire them in <code>forward(self, x)</code> (including flattening images via <code>x.view(x.size(0), -1)</code> or <code>nn.Flatten()</code>).</p>",
        workedExample: "<pre><code>class MLP(nn.Module):\n    def __init__(self):\n        super().__init__()\n        self.fc1 = nn.Linear(784, 128)\n        self.fc2 = nn.Linear(128, 10)\n    def forward(self, x):\n        x = x.view(x.size(0), -1)\n        x = F.relu(self.fc1(x))\n        return self.fc2(x)</code></pre><p>For input <code>(32, 1, 28, 28)</code>, <code>x.view(32, -1)</code> gives <code>(32, 784)</code>, and output logits have shape <code>(32, 10)</code>.</p>",
        examTip: "Note that `nn.Linear(1, 13).weight.shape` is `(13, 1)` — `(out_features, in_features)`, NOT `(1, 13)`!",
        inlineQuizzes: [
          {
            id: "d5_s4_q1",
            type: "single",
            topic: "nn.Linear Shapes",
            prompt: "If `layer = nn.Linear(in_features=1, out_features=13)`, what are `layer.weight.shape` and `layer.bias.shape`?",
            options: [
              { id: "A", text: "`torch.Size([1, 13])` and `torch.Size([13])`" },
              { id: "B", text: "`torch.Size([13, 1])` and `torch.Size([13])`" },
              { id: "C", text: "`torch.Size([13, 1])` and `torch.Size([1])`" },
              { id: "D", text: "`torch.Size([1, 13])` and `torch.Size([1])`" }
            ],
            correct: ["B"],
            hint: "PyTorch stores `weight` as `(out_features, in_features)`.",
            explanation: "`weight` has shape `(13, 1)` and `bias` has shape `(13,)`."
          }
        ]
      },
      {
        id: "d5-s5",
        title: "The PyTorch Training Loop & Train vs Eval Modes",
        intuition: "Every PyTorch training step is a 5-beat rhythm: wipe old gradients (`zero_grad`), predict (`model(x)`), score (`criterion`), backprop (`backward`), and update (`step`).",
        content: "<p><strong>The Standard Training Loop:</strong></p><pre><code>for x, y in loader:\n    optimizer.zero_grad()       # 1. Clear accumulated .grad\n    logits = model(x)           # 2. Forward pass (raw logits)\n    loss = criterion(logits, y) # 3. Compute scalar loss\n    loss.backward()             # 4. Autograd computes .grad\n    optimizer.step()            # 5. Update weights</code></pre><p><strong>Train vs Evaluation Modes:</strong></p><ul><li><code>model.train()</code> during training; <code>model.eval()</code> + <code>with torch.no_grad():</code> during validation/testing.</li><li><strong>Why?</strong> Layers like <strong>Dropout</strong> and <strong>BatchNorm</strong> behave differently at train vs test time (and <code>no_grad()</code> saves memory by disabling autograd).</li></ul>",
        workedExample: "<p>During evaluation, forgetting <code>model.eval()</code> leaves Dropout randomly zeroing neurons and BatchNorm using noisy mini-batch statistics instead of running averages!</p>",
        examTip: "Memorize the exact roles of `zero_grad()`, `backward()`, and `step()` — mixing up their order or omitting `zero_grad()` is a favorite Part II debugging question.",
        inlineQuizzes: [
          {
            id: "d5_s5_q1",
            type: "multi",
            topic: "Training & Eval Modes",
            prompt: "Which statements about the PyTorch training/evaluation loop are TRUE? (Select 1–3)",
            options: [
              { id: "A", text: "`optimizer.zero_grad()` prevents gradients from accumulating across batches." },
              { id: "B", text: "`model.eval()` disables gradient computation automatically (so `torch.no_grad()` is redundant)." },
              { id: "C", text: "`model.eval()` changes the behavior of layers like Dropout and BatchNorm." },
              { id: "D", text: "`optimizer.step()` updates parameters using `.grad` computed by `loss.backward()`." }
            ],
            correct: ["A", "C", "D"],
            hint: "`model.eval()` does NOT disable autograd — you still need `torch.no_grad()`!",
            explanation: "A, C, and D are true. B is false: `model.eval()` only switches layer modes (Dropout/BatchNorm); `torch.no_grad()` is what disables gradient tracking."
          }
        ]
      },
      {
        id: "d5-s6",
        title: "Debugging Neural Networks: 4 Classic Exam Bugs",
        intuition: "Most PyTorch bugs come from four places: forgetting to flatten images, passing probabilities into `CrossEntropyLoss`, forgetting `zero_grad()`, or mixing CPU/GPU.",
        content: "<p><strong>4-Point Debugging Checklist:</strong></p><ol><li><strong>Flattening mismatch:</strong> Feeding `(N, 1, 28, 28)` directly into `nn.Linear(784, 128)` crashes; flatten with `x.view(x.size(0), -1)` first.</li><li><strong>Double-Softmax bug:</strong> Using `F.softmax` before `nn.CrossEntropyLoss` corrupts gradients; return raw logits from `forward`.</li><li><strong>Gradient accumulation:</strong> Missing `optimizer.zero_grad()` sums gradients across all past batches.</li><li><strong>Dtype / Target shape:</strong> `nn.CrossEntropyLoss` expects 1D `int64` (`Long`) class indices of shape `(N,)`, NOT one-hot floats!</li></ol>",
        workedExample: "<p>If `logits` has shape `(32, 10)` and `targets` has shape `(32, 1)` or dtype `float32`, `nn.CrossEntropyLoss()(logits, targets)` raises a shape/dtype error. Fix with `targets.squeeze(-1).long()`.</p>",
        examTip: "In Part II code questions, always check: (1) input/output shapes of every `nn.Linear`, (2) raw logits vs softmax, (3) `zero_grad()`, and (4) `model.eval()` + `torch.no_grad()`.",
        inlineQuizzes: [
          {
            id: "d5_s6_q1",
            type: "single",
            topic: "CrossEntropyLoss Target",
            prompt: "For `logits` of shape `(16, 10)` in `nn.CrossEntropyLoss()(logits, targets)`, what should `targets` be?",
            options: [
              { id: "A", text: "Shape `(16,)` with integer (`Long` / `int64`) class indices $0\\dots 9$" },
              { id: "B", text: "Shape `(16, 10)` probabilities" },
              { id: "C", text: "Shape `(16, 1)` float values" },
              { id: "D", text: "Shape `(10,)`" }
            ],
            correct: ["A"],
            hint: "PyTorch's `CrossEntropyLoss` takes 1D integer class indices.",
            explanation: "`nn.CrossEntropyLoss` expects raw logits `(N, C)` and 1D integer class indices `(N,)`."
          }
        ]
      }
    ],
    videos: [
      {
        title: "But what is a neural network? | Deep learning chapter 1",
        channel: "3Blue1Brown",
        youtubeId: "aircAruvnKk",
        duration: "19:13",
        whatToFocusOn: "How layers of weights, biases, and activations transform raw pixels into class logits."
      },
      {
        title: "The Essential Main Ideas of Neural Networks",
        channel: "StatQuest with Josh Starmer",
        youtubeId: "CqOfi41LfDw",
        duration: "17:45",
        whatToFocusOn: "How combining weighted activation curves bends straight lines into arbitrary functions."
      },
      {
        title: "Neural Networks Pt. 2: Backpropagation Main Ideas",
        channel: "StatQuest with Josh Starmer",
        youtubeId: "IN2XmBhILt4",
        duration: "19:53",
        whatToFocusOn: "How chain-rule derivatives flow backward through hidden layers to update every weight."
      }
    ],
    codeExamples: [
      {
        title: "Shallow ReLU Network: Joints & Piecewise-Linear Regions",
        badge: "Lab 5 · Regions",
        description: "Plot 3 weighted ReLU hidden units and their sum to see how joints form 4 linear regions.",
        code: "import torch as t\nimport matplotlib.pyplot as plt\n\nx = t.linspace(0, 2, 200)\nh1 = -0.6 * t.relu(-0.2 + 0.5 * x)   # joint at x = 0.4\nh2 =  1.2 * t.relu(-1.0 + 1.0 * x)   # joint at x = 1.0\nh3 =  0.8 * t.relu( 1.2 - 0.8 * x)   # joint at x = 1.5\ny = -0.2 + h1 + h2 + h3\n\nplt.figure(figsize=(5.5, 3))\nplt.plot(x.numpy(), h1.numpy(), '--', alpha=0.7, label='w1*h1 (joint 0.4)')\nplt.plot(x.numpy(), h2.numpy(), '--', alpha=0.7, label='w2*h2 (joint 1.0)')\nplt.plot(x.numpy(), h3.numpy(), '--', alpha=0.7, label='w3*h3 (joint 1.5)')\nplt.plot(x.numpy(), y.numpy(), color='#0f172a', lw=2.5, label='Output y(x)')\nplt.legend(fontsize=8)\nplt.title('Shallow ReLU Network: 4 Linear Regions')\nplt.xlabel('x'); plt.ylabel('y')\nprint('Output at x=0, 1, 2:', y[0].item(), y[100].item(), y[-1].item())",
        walkthrough: [
          "Each ReLU unit switches on/off at its joint w0 + w1*x = 0.",
          "Summing the 3 weighted hinges produces 4 linear segments."
        ]
      },
      {
        title: "Full nn.Module MLP Training Loop on XOR",
        badge: "Lab 5 · Training",
        description: "Train a 2-layer MLP with ReLU on XOR using nn.Module, CrossEntropyLoss, and SGD, and plot the loss curve.",
        code: "import torch as t\nimport torch.nn as nn\nimport matplotlib.pyplot as plt\n\nt.manual_seed(42)\nX = t.tensor([[0.0, 0.0], [0.0, 1.0], [1.0, 0.0], [1.0, 1.0]])\ny = t.tensor([0, 1, 1, 0])\n\nclass XORNet(nn.Module):\n    def __init__(self):\n        super().__init__()\n        self.net = nn.Sequential(\n            nn.Linear(2, 8),\n            nn.ReLU(),\n            nn.Linear(8, 2)\n        )\n    def forward(self, x):\n        return self.net(x)\n\nmodel = XORNet()\ncriterion = nn.CrossEntropyLoss()\noptimizer = t.optim.SGD(model.parameters(), lr=0.2)\n\nlosses = []\nfor epoch in range(400):\n    optimizer.zero_grad()\n    logits = model(X)\n    loss = criterion(logits, y)\n    loss.backward()\n    optimizer.step()\n    losses.append(loss.item())\n\nmodel.eval()\nwith t.no_grad():\n    preds = model(X).argmax(dim=-1)\nprint('Final loss:', round(losses[-1], 4), 'Predictions:', preds.numpy().tolist())\n\nplt.figure(figsize=(5, 2.8))\nplt.plot(losses)\nplt.title('XOR MLP Training Loss')\nplt.xlabel('Epoch'); plt.ylabel('Cross-Entropy Loss')",
        walkthrough: [
          "nn.Sequential chains Linear(2, 8) -> ReLU -> Linear(8, 2).",
          "The 5-step loop (zero_grad, forward, loss, backward, step) solves XOR cleanly."
        ]
      }
    ],
    practice: {
      mcqs: [
        {
          id: "d5_mcq_1",
          topic: "Parameter Counting & Shapes",
          isNegativeStem: false,
          stem: "Consider an MLP with $D_0=3$ inputs, hidden layers $D_1=5, D_2=4$, and $D_3=2$ outputs (with biases). Which statements are TRUE? (Select 1–3)",
          options: [
            { id: "A", text: "The weight matrix $\\mathbf{W}_0$ has shape $(5, 3)$." },
            { id: "B", text: "The total number of trainable parameters is $54$." },
            { id: "C", text: "In PyTorch, `nn.Linear(3, 5).weight` has shape `torch.Size([3, 5])`." },
            { id: "D", text: "The output bias $\\mathbf{b}_2$ has $2$ parameters." }
          ],
          correct: ["A", "B", "D"],
          explanation: "Layer 0: $5\\times 3 + 5 = 20$; Layer 1: $4\\times 5 + 4 = 24$; Layer 2: $2\\times 4 + 2 = 10$; Total $= 54$. C is false: `nn.Linear(3, 5).weight` has shape `(5, 3)`."
        },
        {
          id: "d5_mcq_2",
          topic: "ReLU & Linear Collapse",
          isNegativeStem: true,
          stem: "Which of the following statements about ReLU neural networks is FALSE?",
          options: [
            { id: "A", text: "A 1D shallow network with $H$ ReLU hidden units can create at most $H+1$ linear regions." },
            { id: "B", text: "Removing all ReLU activations from a 3-layer MLP reduces it to a single linear transformation." },
            { id: "C", text: "The Universal Approximation Theorem guarantees that gradient descent will efficiently find the global optimum." },
            { id: "D", text: "Deep ReLU networks can create more linear regions per parameter than shallow networks." }
          ],
          correct: ["C"],
          explanation: "Watch the negative stem (FALSE): Universal Approximation guarantees *existence* of weights, NOT efficient training or finding the global optimum!"
        },
        {
          id: "d5_mcq_3",
          topic: "PyTorch Training Loop",
          isNegativeStem: false,
          stem: "Which statements about `nn.Module` and PyTorch training loops are TRUE? (Select 1–3)",
          options: [
            { id: "A", text: "`super().__init__()` must be called in `nn.Module.__init__` so parameters are registered." },
            { id: "B", text: "Calling `model.eval()` is sufficient to disable gradient computation during validation." },
            { id: "C", text: "`optimizer.zero_grad()` clears `.grad` before computing new gradients with `loss.backward()`." },
            { id: "D", text: "A single input vector of shape `(784,)` should be reshaped to `(1, 784)` via `.unsqueeze(0)` before `nn.Linear(784, 128)`." }
          ],
          correct: ["A", "C", "D"],
          explanation: "A, C, and D are true. B is false: you must use `with torch.no_grad():` to disable autograd."
        },
        {
          id: "d5_mcq_4",
          topic: "ReLU Joints & Slopes",
          isNegativeStem: false,
          stem: "For $y(x) = w_0^{(2)} + \\sum_{i=1}^3 w_i^{(2)}\\text{ReLU}(w_{i0}^{(1)} + w_{i1}^{(1)}x)$, which statements are TRUE? (Select 1–3)",
          options: [
            { id: "A", text: "Hidden unit $i$ has its joint at $x = -w_{i0}^{(1)} / w_{i1}^{(1)}$ (for $w_{i1}^{(1)} \\neq 0$)." },
            { id: "B", text: "In any region, the slope $\\frac{dy}{dx}$ equals $\\sum_{i \\in \\mathcal{A}} w_i^{(2)} w_{i1}^{(1)}$ over active units $\\mathcal{A}$." },
            { id: "C", text: "Inactive units ($w_{i0}^{(1)} + w_{i1}^{(1)}x < 0$) still contribute $w_i^{(2)}w_{i1}^{(1)}$ to the slope." },
            { id: "D", text: "Changing $w_0^{(2)}$ shifts the entire curve vertically without moving any joints." }
          ],
          correct: ["A", "B", "D"],
          explanation: "A, B, and D are true. C is false: inactive ReLU units output $0$ and have slope $0$."
        },
        {
          id: "d5_mcq_5",
          topic: "Debugging PyTorch MLPs",
          isNegativeStem: true,
          stem: "Which of the following is NOT a valid fix for a PyTorch classification training loop?",
          options: [
            { id: "A", text: "Flattening `(N, 1, 28, 28)` to `(N, 784)` before `nn.Linear(784, 128)`." },
            { id: "B", text: "Passing raw logits (without `softmax`) into `nn.CrossEntropyLoss`." },
            { id: "C", text: "Adding `nn.Softmax(dim=-1)` to the end of `forward()` when using `nn.CrossEntropyLoss`." },
            { id: "D", text: "Calling `model.eval()` and `with torch.no_grad():` during test evaluation." }
          ],
          correct: ["C"],
          explanation: "Watch the negative stem (NOT valid): adding `nn.Softmax` before `nn.CrossEntropyLoss` applies Softmax twice and breaks training!"
        }
      ],
      codeQuestions: [
        {
          id: "d5_code_1",
          title: "Fix the 3 Bugs in This MNIST-Style MLP",
          topic: "nn.Module Debugging",
          marks: 8,
          prompt: "This MLP crashes or trains wrongly due to 3 bugs: missing flatten, double softmax, and missing `zero_grad()`. Fix all 3 so it runs a clean training step on `(16, 1, 28, 28)`.",
          starterCode: "import torch as t\nimport torch.nn as nn\n\nclass BadNet(nn.Module):\n    def __init__(self):\n        super().__init__()\n        self.fc1 = nn.Linear(784, 64)\n        self.fc2 = nn.Linear(64, 10)\n    def forward(self, x):\n        x = t.relu(self.fc1(x))\n        return t.softmax(self.fc2(x), dim=-1)\n\nmodel = BadNet()\nopt = t.optim.SGD(model.parameters(), lr=0.1)\ncrit = nn.CrossEntropyLoss()\nx = t.randn(16, 1, 28, 28)\ny = t.tensor([i % 10 for i in range(16)])\n\nlogits = model(x)\nloss = crit(logits, y)\nloss.backward()\nopt.step()\nprint('Loss:', loss.item())",
          hints: [
            "Flatten `x` with `x = x.reshape(x.size(0), -1)` at the start of `forward`.",
            "Return raw `self.fc2(x)` (no `t.softmax`), and call `opt.zero_grad()` before `loss.backward()`."
          ],
          solution: "<p>1) Flatten <code>x</code> to <code>(N, 784)</code>; 2) return raw logits without <code>t.softmax</code>; 3) call <code>opt.zero_grad()</code>.</p>",
          solutionCode: "import torch as t\nimport torch.nn as nn\n\nclass GoodNet(nn.Module):\n    def __init__(self):\n        super().__init__()\n        self.fc1 = nn.Linear(784, 64)\n        self.fc2 = nn.Linear(64, 10)\n    def forward(self, x):\n        x = x.reshape(x.size(0), -1)\n        x = t.relu(self.fc1(x))\n        return self.fc2(x)\n\nmodel = GoodNet()\nopt = t.optim.SGD(model.parameters(), lr=0.1)\ncrit = nn.CrossEntropyLoss()\nx = t.randn(16, 1, 28, 28)\ny = t.tensor([i % 10 for i in range(16)])\n\nopt.zero_grad()\nlogits = model(x)\nloss = crit(logits, y)\nloss.backward()\nopt.step()\nprint('Clean loss:', round(loss.item(), 4))"
        },
        {
          id: "d5_code_2",
          title: "Build a 2-Hidden-Layer MLP & Count Parameters",
          topic: "nn.Sequential & Parameters",
          marks: 6,
          prompt: "Create a `nn.Sequential` MLP matching Exercise 5.7 ($D_0=3, D_1=5, D_2=4, D_3=2$ with `nn.ReLU()`) and verify that `sum(p.numel() for p in model.parameters()) == 54`.",
          starterCode: "import torch as t\nimport torch.nn as nn\n\n# TODO: build model with Linear(3,5) -> ReLU -> Linear(5,4) -> ReLU -> Linear(4,2)\nmodel = None\n# n_params = sum(p.numel() for p in model.parameters())\n# print('Total params:', n_params)\n",
          hints: [
            "Use `nn.Sequential(nn.Linear(3, 5), nn.ReLU(), nn.Linear(5, 4), nn.ReLU(), nn.Linear(4, 2))`.",
            "Pass a dummy batch `t.randn(4, 3)` through `model` to check output shape `(4, 2)`."
          ],
          solution: "<p>Chain the three <code>nn.Linear</code> layers with two <code>nn.ReLU()</code> activations inside <code>nn.Sequential</code>; total parameters = 54.</p>",
          solutionCode: "import torch as t\nimport torch.nn as nn\n\nmodel = nn.Sequential(\n    nn.Linear(3, 5),\n    nn.ReLU(),\n    nn.Linear(5, 4),\n    nn.ReLU(),\n    nn.Linear(4, 2)\n)\nn_params = sum(p.numel() for p in model.parameters())\ny = model(t.randn(4, 3))\nprint('Total params:', n_params, '| Output shape:', y.shape)"
        }
      ],
      analyticQuestions: [
        {
          id: "d5_ana_1",
          title: "Warmup: Parameter Count & Weight Shapes (Ex 5.7 & 5.10)",
          topic: "MLP Architecture",
          marks: 6,
          prompt: "A fully-connected network has $D_0 = 4$ inputs, two hidden layers of widths $D_1 = 6$ and $D_2 = 3$, and $D_3 = 5$ outputs (all with biases):\n1. Write the shapes of $\\mathbf{W}_0, \\mathbf{b}_0, \\mathbf{W}_1, \\mathbf{b}_1, \\mathbf{W}_2, \\mathbf{b}_2$.\n2. Compute the total number of trainable parameters.",
          hints: [
            "Use $\\mathbf{W}_\\ell \\in \\mathbb{R}^{D_{\\ell+1} \\times D_\\ell}$ and $\\mathbf{b}_\\ell \\in \\mathbb{R}^{D_{\\ell+1}}$.",
            "Sum $D_\\ell D_{\\ell+1} + D_{\\ell+1}$ across all 3 layers."
          ],
          solution: "<p><strong>1. Shapes:</strong> $\\mathbf{W}_0: (6, 4)$, $\\mathbf{b}_0: (6,)$, $\\mathbf{W}_1: (3, 6)$, $\\mathbf{b}_1: (3,)$, $\\mathbf{W}_2: (5, 3)$, $\\mathbf{b}_2: (5,)$.</p><p><strong>2. Total parameters:</strong> $(6\\cdot 4 + 6) + (3\\cdot 6 + 3) + (5\\cdot 3 + 5) = 30 + 21 + 20 = 71$.</p>"
        },
        {
          id: "d5_ana_2",
          title: "Standard: Compute ReLU Joints, Regions & Output Values",
          topic: "Piecewise-Linear Regions",
          marks: 10,
          prompt: "Consider the 1D shallow network $y(x) = -1 + 2\\,\\text{ReLU}(x + 1) - 4\\,\\text{ReLU}(x - 1) + 3\\,\\text{ReLU}(x - 2)$:\n1. Find the 3 joint locations.\n2. Find the slope $\\frac{dy}{dx}$ in each of the 4 linear regions.\n3. Evaluate $y(-2), y(0), y(1.5), y(3)$.",
          hints: [
            "Set each argument $w_{i0} + w_{i1}x = 0$ to find the joints.",
            "Sum $w_i^{(2)} w_{i1}^{(1)}$ over active units in each interval."
          ],
          solution: "<p><strong>1. Joints:</strong> $x = -1$, $x = 1$, $x = 2$.</p><p><strong>2. Slopes:</strong></p><ul><li>$x < -1$: none active &rarr; slope $0$.</li><li>$-1 < x < 1$: unit 1 active &rarr; slope $2$.</li><li>$1 < x < 2$: units 1, 2 active &rarr; slope $2 - 4 = -2$.</li><li>$x > 2$: units 1, 2, 3 active &rarr; slope $2 - 4 + 3 = 1$.</li></ul><p><strong>3. Values:</strong> $y(-2) = -1$; $y(0) = -1 + 2(1) = 1$; $y(1.5) = -1 + 2(2.5) - 4(0.5) = 2$; $y(3) = -1 + 2(4) - 4(2) + 3(1) = 2$.</p>"
        },
        {
          id: "d5_ana_3",
          title: "Hard: Prove Linear Collapse & Matrix Forward Pass",
          topic: "Deep Networks",
          marks: 10,
          prompt: "1. Write the compact matrix forward pass equations for a 2-hidden-layer network ($D_0=3, D_1=5, D_2=4, D_3=2$) with activation $a(\\cdot)$ on the hidden layers.\n2. Prove algebraically that if $a(z) = z$ (identity), the entire 3-layer network collapses to a single affine map $\\mathbf{y} = \\mathbf{W}_{\\text{eff}}\\mathbf{x} + \\boldsymbol{\\beta}_{\\text{eff}}$, and give $\\mathbf{W}_{\\text{eff}}$ and $\\boldsymbol{\\beta}_{\\text{eff}}$ explicitly.",
          hints: [
            "$\\mathbf{h}_1 = a(\\boldsymbol{\\beta}_0 + \\mathbf{W}_0\\mathbf{x})$, $\\mathbf{h}_2 = a(\\boldsymbol{\\beta}_1 + \\mathbf{W}_1\\mathbf{h}_1)$, $\\mathbf{y} = \\boldsymbol{\\beta}_2 + \\mathbf{W}_2\\mathbf{h}_2$.",
            "Substitute $\\mathbf{h}_1$ into $\\mathbf{h}_2$, then $\\mathbf{h}_2$ into $\\mathbf{y}$, and collect terms multiplying $\\mathbf{x}$."
          ],
          solution: "<p><strong>1. Forward pass:</strong> $\\mathbf{h}_1 = \\mathbf{a}[\\boldsymbol{\\beta}_0 + \\mathbf{W}_0\\mathbf{x}]$, $\\mathbf{h}_2 = \\mathbf{a}[\\boldsymbol{\\beta}_1 + \\mathbf{W}_1\\mathbf{h}_1]$, $\\mathbf{y} = \\boldsymbol{\\beta}_2 + \\mathbf{W}_2\\mathbf{h}_2$, with $\\mathbf{W}_0 \\in \\mathbb{R}^{5\\times 3}, \\mathbf{W}_1 \\in \\mathbb{R}^{4\\times 5}, \\mathbf{W}_2 \\in \\mathbb{R}^{2\\times 4}$.</p><p><strong>2. Collapse when $a(z) = z$:</strong></p>$$\\mathbf{h}_2 = \\boldsymbol{\\beta}_1 + \\mathbf{W}_1(\\boldsymbol{\\beta}_0 + \\mathbf{W}_0\\mathbf{x}) = (\\boldsymbol{\\beta}_1 + \\mathbf{W}_1\\boldsymbol{\\beta}_0) + \\mathbf{W}_1\\mathbf{W}_0\\mathbf{x}$$$$\\mathbf{y} = \\boldsymbol{\\beta}_2 + \\mathbf{W}_2\\mathbf{h}_2 = \\underbrace{(\\mathbf{W}_2\\mathbf{W}_1\\mathbf{W}_0)}_{\\mathbf{W}_{\\text{eff}} \\in \\mathbb{R}^{2\\times 3}}\\mathbf{x} + \\underbrace{(\\boldsymbol{\\beta}_2 + \\mathbf{W}_2\\boldsymbol{\\beta}_1 + \\mathbf{W}_2\\mathbf{W}_1\\boldsymbol{\\beta}_0)}_{\\boldsymbol{\\beta}_{\\text{eff}} \\in \\mathbb{R}^2}$$<p>Thus without nonlinearity, depth adds zero expressive power beyond a single linear layer.</p>"
        }
      ]
    }
  };

  global.DAYS_1_TO_5 = [day1, day2, day3, day4, day5];

})(typeof window !== 'undefined' ? window : globalThis);
