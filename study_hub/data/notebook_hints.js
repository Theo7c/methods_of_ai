/* ==========================================================================
   SEMT20003 Study Hub — Progressive Notebook Hints
   Defines window.NOTEBOOK_HINTS[notebookBasename][cellIndex] = [hint1, ...]
   ========================================================================== */

(function (global) {
  'use strict';

  global.NOTEBOOK_HINTS = {
    'linear_regression.ipynb': {
      4: [
        'Create a length-$N$ vector of ones with `t.ones(N)` (same shape as `x`).',
        'Combine `[ones, x]` along a new last axis using `t.stack([ones, x], dim=-1)` (or `dim=1`) so the shape is $(N, 2)$.',
        'Print `X.shape` and verify it is `torch.Size([100, 2])` (not `[2, 100]`).'
      ],
      7: [
        'Use `X.mT` (or `X.T`) for $\\mathbf{X}^T$ and `@` for matrix multiplication.',
        'Compute the $2 \\times 2$ matrix inverse with `t.linalg.inv(X.mT @ X)` first, and multiply `(X.mT @ y)` on the right so you never form an $N \\times N$ matrix.',
        'Sanity check: since data came from $y = 3 + x + 0.2x^2 + \\text{noise}$, expect $w_0 \\approx 3$ and $w_1 \\approx 1$.'
      ],
      10: [
        'Remember Python is 0-indexed: $w_1$ is `w[0]` (intercept) and $w_2$ is `w[1]` (slope).',
        'Compute `yh = w[0] + w[1] * x`.',
        'Plot the line with `plt.plot(x, yh)` and overlay the points with `plt.scatter(x, y)`.'
      ],
      13: [
        '`X` has shape $(N, 2)$ and `w` has shape $(2,)$, so matrix-vector multiplication is `X @ w` (order matters: `X` on the left, `w` on the right!).',
        'Plot with `plt.plot(x, yh)` and `plt.scatter(x, y)`—it should match your plot from 1.3 identically.'
      ],
      16: [
        'Extend the feature matrix to 3 columns: `[ones, x, x*x]` (or `x**2`) stacked with `dim=-1` so `X.shape` is `(N, 3)`.',
        'Reuse the exact same Normal Equation `w = t.linalg.inv(X.mT @ X) @ (X.mT @ y)` and predictions `yh = X @ w`.',
        'Expect weights close to `[3.0, 1.0, 0.2]` and a gently curved line fitting the scatter points.'
      ],
      19: [
        'Inside `def loss(w):`, compute predictions `yh = X @ w`.',
        'Compute squared residuals `(y - yh)**2` and sum them with `.sum()`.',
        'Return the resulting scalar tensor.'
      ],
      22: [
        'Inside `def grad(w):`, compute `yh = X @ w` first.',
        'Translate $-2\\mathbf{X}^T(\\mathbf{y} - \\hat{\\mathbf{y}})$ directly using `-2 * X.mT @ (y - yh)` (shape `(3,)`).',
        'Check the sign: moving in `-grad(w)` should reduce `loss(w)`.'
      ],
      25: [
        'Initialize `w_gd = t.zeros(3)` and pick a small learning rate like `eta = 0.001` (too large will diverge!).',
        'Loop (e.g. `for _ in range(100):`), updating `w_gd = w_gd - eta * grad(w_gd)` and printing `loss(w_gd)`.',
        'The loss will plateau above $0$ because of the irreducible Gaussian noise in $y$, while `w_gd` converges toward the analytic `w` from Part 2.'
      ]
    },
    'linear_classification.ipynb': {
      4: [
        'Compute logits `l = X @ w` (shape `(N, 1)`).',
        'Apply `t.sigmoid(l)` and `t.sigmoid(-l)`, take `t.log(...)`, and combine with `y` and `(1 - y)`.',
        'Sum over all $N$ samples and negate: `-(...).sum()`.'
      ],
      7: [
        'Create a column vector of shape `(2, 1)` filled with `20`: `w = 20 * t.ones(2, 1)`.',
        'Pass it to `loss_sigmoid(w)`—you should see `tensor(nan)`.'
      ],
      10: [
        'Generate evenly spaced logits with `l = t.linspace(-100, 100, 100)`.',
        'Plot `plt.plot(l, t.log(t.sigmoid(l)))` and notice where the curve abruptly disappears on the negative side.'
      ],
      13: [
        'Evaluate `t.sigmoid(t.tensor(-50.))` vs `t.sigmoid(t.tensor(-100.))` in float32.',
        'Around $\\ell \\approx -100$, $\\sigma(\\ell)$ underflows to exact `0.0`, so `t.log(0.0)` returns `-inf`, and `0 * (-inf)` produces `nan`.'
      ],
      16: [
        'Test `t.nn.functional.logsigmoid(t.tensor(-100.))` and `-1000.` — both return finite values ($\\approx \\ell$) instead of `-inf`.',
        'Replace `t.log(t.sigmoid(l))` with `t.nn.functional.logsigmoid(l)` (and likewise for `-l`) inside `def loss(w):`.',
        'Re-run `loss(20 * t.ones(2, 1))` to confirm it returns a finite number instead of `nan`.'
      ],
      20: [
        'Compute `l = X @ w`. Using $\\hat{y} - y = \\sigma(\\ell) - y = -(y\\sigma(-\\ell) - (1-y)\\sigma(\\ell))$, both `X.mT @ (t.sigmoid(l) - y)` and `-X.mT @ (y * t.sigmoid(-l) - (1 - y) * t.sigmoid(l))` are equivalent.',
        'Initialize `w = t.zeros(2, 1)` and run a loop (e.g. `learning_rate = 0.01`, `100` steps) updating `w = w - learning_rate * grad(w)`.',
        'Print `loss(w)` every 10 iterations to verify it decreases monotonically.'
      ]
    },
    'intro_to_pytorch.ipynb': {
      50: [
        'Use `t.arange(start, end)` — remember `end` is **exclusive** in Python/PyTorch!',
        'To include `139`, pass `t.arange(20, 140)` and check `A.shape` is `torch.Size([120])`.'
      ],
      53: [
        'Call `A = A.reshape(2, 3, 20)` (check $2 \\times 3 \\times 20 = 120$).',
        'Print `A.shape` to verify it is `torch.Size([2, 3, 20])`.'
      ],
      56: [
        '`A` has shape `(2, 3, 20)` and `B` has shape `(2, 3)`. Broadcasting aligns trailing dimensions from the right, so `A * B` fails unless you add a trailing size-1 dimension to `B`.',
        'Use `B[:, :, None]` (or `B.unsqueeze(-1)`) to give `B` shape `(2, 3, 1)`, then multiply `C = A * B[:, :, None]`.'
      ],
      59: [
        'Work from the innermost sum outward over `C` of shape `(2, 3, 20)`: sum over dim `1`, apply `.sin()` and square (`.pow(2)` or `** 2`), then sum over the remaining last axis, and finally take `.mean()`.',
        'Watch your dimension indices! Either pass `keepdim=True` on every reduction so indices stay `1`, `2`, `0` and finish with `.squeeze()`, OR omit `keepdim` and note that after summing out dim `1`, the old dim `2` becomes dim `1`.',
        'Check `d.shape == torch.Size([])` (0-D scalar tensor).'
      ]
    }
  };
})(window);
