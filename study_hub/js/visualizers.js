/* ==========================================================================
   SEMT20003 Study Hub — Interactive Visualizers
   Defines window.StudyVisualizers (no ES module imports)
   ========================================================================== */

(function (global) {
  'use strict';

  function renderMath(el) {
    if (global.StudyQuiz && typeof global.StudyQuiz.renderMath === 'function') {
      global.StudyQuiz.renderMath(el);
    }
  }

  function getCanvasTheme() {
    var cs = global.getComputedStyle ? global.getComputedStyle(document.documentElement) : null;
    function v(name, fallback) {
      if (!cs) return fallback;
      var val = cs.getPropertyValue(name);
      return val ? val.trim() || fallback : fallback;
    }
    var isLight = document.documentElement.getAttribute('data-theme') === 'light';
    return {
      isLight: isLight,
      bg: v('--bg-muted', isLight ? '#f8fafc' : '#0b1220'),
      card: v('--bg-card', isLight ? '#ffffff' : '#162033'),
      grid: v('--border', isLight ? '#cbd5e1' : '#1e293b'),
      axis: v('--border-strong', isLight ? '#64748b' : '#475569'),
      text: v('--text', isLight ? '#1e293b' : '#e2e8f0'),
      muted: v('--text-muted', isLight ? '#64748b' : '#94a3b8'),
      accent: v('--accent', isLight ? '#0284c7' : '#38bdf8'),
      success: v('--success', isLight ? '#16a34a' : '#22c55e'),
      warning: v('--warning', isLight ? '#d97706' : '#f59e0b'),
      danger: v('--danger', isLight ? '#dc2626' : '#ef4444'),
      purple: v('--purple', isLight ? '#7c3aed' : '#a78bfa')
    };
  }

  /* ------------------------------------------------------------------------
     Linear Algebra Helpers for Normal Equation
     ------------------------------------------------------------------------ */
  function matTranspose(A) {
    var rows = A.length, cols = A[0].length;
    var T = [];
    for (var j = 0; j < cols; j++) {
      T[j] = [];
      for (var i = 0; i < rows; i++) T[j][i] = A[i][j];
    }
    return T;
  }

  function matMul(A, B) {
    var r = A.length, c = B[0].length, kLen = B.length;
    var C = [];
    for (var i = 0; i < r; i++) {
      C[i] = [];
      for (var j = 0; j < c; j++) {
        var sum = 0;
        for (var k = 0; k < kLen; k++) sum += A[i][k] * B[k][j];
        C[i][j] = sum;
      }
    }
    return C;
  }

  function matInv(M) {
    var n = M.length;
    var aug = [];
    for (var i = 0; i < n; i++) {
      aug[i] = [];
      for (var j = 0; j < n; j++) aug[i][j] = M[i][j];
      for (var j2 = 0; j2 < n; j2++) aug[i][n + j2] = i === j2 ? 1 : 0;
    }
    for (var col = 0; col < n; col++) {
      var pivot = col;
      for (var r = col + 1; r < n; r++) {
        if (Math.abs(aug[r][col]) > Math.abs(aug[pivot][col])) pivot = r;
      }
      if (Math.abs(aug[pivot][col]) < 1e-10) return null;
      var tmp = aug[col];
      aug[col] = aug[pivot];
      aug[pivot] = tmp;

      var div = aug[col][col];
      for (var j3 = 0; j3 < 2 * n; j3++) aug[col][j3] /= div;
      for (var r2 = 0; r2 < n; r2++) {
        if (r2 !== col) {
          var factor = aug[r2][col];
          for (var j4 = 0; j4 < 2 * n; j4++) {
            aug[r2][j4] -= factor * aug[col][j4];
          }
        }
      }
    }
    var inv = [];
    for (var i2 = 0; i2 < n; i2++) inv[i2] = aug[i2].slice(n);
    return inv;
  }

  function fmtNum(x) {
    if (Math.abs(x) < 1e-9) return '0';
    return Number(x.toFixed(4)).toString();
  }

  function formatMatrixHtml(M, label) {
    var html = '<div style="margin-bottom:10px;"><strong>' + label + '</strong><div class="matrix-grid" style="grid-template-columns:repeat(' + M[0].length + ', auto);margin-top:4px;">';
    M.forEach(function (row) {
      row.forEach(function (val) {
        html += '<div class="matrix-cell">' + fmtNum(val) + '</div>';
      });
    });
    html += '</div></div>';
    return html;
  }

  /* ========================================================================
     1. Normal Equation Visualizer (Day 1)
     ======================================================================== */
  function renderNormalEq(container) {
    var presets = {
      'ex14': {
        label: 'Ex 1.4: Line Fit y = w0 + w1*x',
        mode: 'bias_x',
        rows: '1, 2\n2, 3\n3, 5\n4, 6'
      },
      'ex15': {
        label: 'Ex 1.5: Two Features (w1=2.5, w2=5)',
        mode: 'two_feat',
        rows: '2, 0, 5\n0, 1, 5\n2, 1, 10\n4, 0, 10'
      },
      'quad': {
        label: 'Quadratic Fit y = w0 + w1*x + w2*x^2',
        mode: 'poly2',
        rows: '-1, 2\n0, 1\n1, 2\n2, 5'
      }
    };

    container.innerHTML =
      '<div class="card">' +
      '<div class="card-header"><h3 class="card-title">Normal Equation Solver: $\\mathbf{w}^* = (\\mathbf{X}^\\top \\mathbf{X})^{-1} \\mathbf{X}^\\top \\mathbf{y}$</h3>' +
      '<span class="badge badge-accent">Day 1 Visualizer</span></div>' +
      '<div class="viz-controls">' +
      '  <div class="viz-field" style="max-width:100%;min-width:0;"><label>Preset</label><select id="ne-preset" style="max-width:100%;">' +
      '    <option value="ex14">' + presets.ex14.label + '</option>' +
      '    <option value="ex15">' + presets.ex15.label + '</option>' +
      '    <option value="quad">' + presets.quad.label + '</option>' +
      '  </select></div>' +
      '  <div class="viz-field"><label>Design Matrix Mode</label><select id="ne-mode">' +
      '    <option value="bias_x">[1, x] (with intercept)</option>' +
      '    <option value="poly2">[1, x, x²] (quadratic)</option>' +
      '    <option value="two_feat">[x1, x2] (2 features, no intercept)</option>' +
      '  </select></div>' +
      '  <div class="viz-field" style="flex:1;min-width:220px;"><label>Data Rows (x, y) or (x1, x2, y) per line</label>' +
      '    <textarea id="ne-rows" rows="4"></textarea></div>' +
      '  <button id="ne-solve-btn" class="btn btn-primary btn-sm">Solve $\\mathbf{w}^*$</button>' +
      '</div>' +
      '<div class="viz-grid-2">' +
      '  <div id="ne-matrices"></div>' +
      '  <div><canvas id="ne-canvas" class="viz-canvas" width="520" height="340"></canvas>' +
      '  <div id="ne-summary" style="margin-top:10px;"></div></div>' +
      '</div></div>';

    var presetSel = container.querySelector('#ne-preset');
    var modeSel = container.querySelector('#ne-mode');
    var rowsInput = container.querySelector('#ne-rows');
    var matricesDiv = container.querySelector('#ne-matrices');
    var summaryDiv = container.querySelector('#ne-summary');
    var canvas = container.querySelector('#ne-canvas');

    function applyPreset(key) {
      var p = presets[key];
      modeSel.value = p.mode;
      rowsInput.value = p.rows;
      solve();
    }

    function solve() {
      var mode = modeSel.value;
      var lines = rowsInput.value.split('\n').map(function (l) { return l.trim(); }).filter(Boolean);
      var X = [], y = [], pts = [];

      lines.forEach(function (line) {
        var nums = line.split(/[,\s]+/).map(Number).filter(function (n) { return !isNaN(n); });
        if (mode === 'two_feat' && nums.length >= 3) {
          X.push([nums[0], nums[1]]);
          y.push([nums[2]]);
          pts.push(nums);
        } else if (mode !== 'two_feat' && nums.length >= 2) {
          var x = nums[0], target = nums[1];
          if (mode === 'poly2') X.push([1, x, x * x]);
          else X.push([1, x]);
          y.push([target]);
          pts.push([x, target]);
        }
      });

      if (X.length < 2) {
        matricesDiv.innerHTML = '<div class="callout callout-warning">Enter at least 2 valid data rows.</div>';
        return;
      }

      var XT = matTranspose(X);
      var XTX = matMul(XT, X);
      var XTXInv = matInv(XTX);
      var XTy = matMul(XT, y);

      if (!XTXInv) {
        matricesDiv.innerHTML = formatMatrixHtml(X, 'Design Matrix X') +
          formatMatrixHtml(XTX, 'X^T X (Singular!)') +
          '<div class="callout callout-warning">$\\mathbf{X}^\\top \\mathbf{X}$ is singular (not invertible). Add linearly independent points or use Ridge ($\\lambda I$).</div>';
        renderMath(container);
        return;
      }

      var w = matMul(XTXInv, XTy);
      var yHat = matMul(X, w);
      var sse = 0;
      for (var i = 0; i < y.length; i++) {
        var diff = yHat[i][0] - y[i][0];
        sse += diff * diff;
      }
      var mse = sse / y.length;

      matricesDiv.innerHTML =
        formatMatrixHtml(X, 'Design Matrix X') +
        formatMatrixHtml(XTX, 'X^T X') +
        formatMatrixHtml(XTXInv, '(X^T X)^(-1)') +
        formatMatrixHtml(XTy, 'X^T y') +
        formatMatrixHtml(w, 'Optimal Weights w*');

      var wStr = w.map(function (r, idx) {
        var name = mode === 'two_feat' ? ('w_' + (idx + 1)) : ('w_' + idx);
        return name + ' = ' + fmtNum(r[0]);
      }).join(', ');

      summaryDiv.innerHTML =
        '<div class="callout callout-success">' +
        '<div><strong>Solution:</strong> <code>' + wStr + '</code></div>' +
        '<div><strong>SSE:</strong> ' + fmtNum(sse) + ' &nbsp;|&nbsp; <strong>MSE:</strong> ' + fmtNum(mse) + '</div>' +
        '</div>';

      drawPlot(canvas, mode, pts, w);
      renderMath(container);
    }

    function drawPlot(cvs, mode, pts, w) {
      var ctx = cvs.getContext('2d');
      var W = cvs.width, H = cvs.height;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#0b1220';
      ctx.fillRect(0, 0, W, H);

      if (mode === 'two_feat') {
        ctx.fillStyle = '#94a3b8';
        ctx.font = '14px sans-serif';
        ctx.fillText('2-Feature plane fit: y_hat = ' + fmtNum(w[0][0]) + '*x1 + ' + fmtNum(w[1][0]) + '*x2', 24, 40);
        ctx.fillText('Data points: ' + pts.length + ' rows', 24, 70);
        return;
      }

      var xs = pts.map(function (p) { return p[0]; });
      var ys = pts.map(function (p) { return p[1]; });
      var minX = Math.min.apply(null, xs) - 1;
      var maxX = Math.max.apply(null, xs) + 1;
      var minY = Math.min.apply(null, ys) - 1;
      var maxY = Math.max.apply(null, ys) + 1;

      function sx(x) { return 45 + ((x - minX) / (maxX - minX || 1)) * (W - 70); }
      function sy(y) { return H - 35 - ((y - minY) / (maxY - minY || 1)) * (H - 60); }

      // Grid & axes
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(45, 25); ctx.lineTo(45, H - 35); ctx.lineTo(W - 25, H - 35);
      ctx.stroke();

      // Fitted curve
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (var s = 0; s <= 80; s++) {
        var xv = minX + (s / 80) * (maxX - minX);
        var yv = mode === 'poly2'
          ? w[0][0] + w[1][0] * xv + w[2][0] * xv * xv
          : w[0][0] + w[1][0] * xv;
        if (s === 0) ctx.moveTo(sx(xv), sy(yv));
        else ctx.lineTo(sx(xv), sy(yv));
      }
      ctx.stroke();

      // Data points
      pts.forEach(function (p) {
        ctx.fillStyle = '#22c55e';
        ctx.beginPath();
        ctx.arc(sx(p[0]), sy(p[1]), 5, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    presetSel.addEventListener('change', function () { applyPreset(presetSel.value); });
    container.querySelector('#ne-solve-btn').addEventListener('click', solve);
    applyPreset('ex14');
  }

  /* ========================================================================
     2. PyTorch Broadcasting & Shape Validator (Day 4)
     ======================================================================== */
  function renderBroadcasting(container) {
    var presets = {
      'ex_a': { label: 'Example A: (16, 8) + (8,) [Batch + Bias]', a: '16, 8', b: '8' },
      'ex_b': { label: 'Example B: (48, 96) * (48,) [Trap!]', a: '48, 96', b: '48' },
      'ex51': { label: 'Ex 5.1: (4, 3) + (4, 1)', a: '4, 3', b: '4, 1' },
      'ex52': { label: 'Ex 5.2: (2, 3, 4) + (3, 1)', a: '2, 3, 4', b: '3, 1' },
      'ex53': { label: 'Ex 5.3: (5, 1, 6) + (1, 4, 1)', a: '5, 1, 6', b: '1, 4, 1' },
      'ex54': { label: 'Ex 5.4: (3, 4) + (3,) [Mismatch]', a: '3, 4', b: '3' }
    };

    container.innerHTML =
      '<div class="card">' +
      '<div class="card-header"><h3 class="card-title">PyTorch Broadcasting &amp; Shape Validator</h3>' +
      '<span class="badge badge-accent">Day 4 Visualizer</span></div>' +
      '<div class="viz-controls">' +
      '  <div class="viz-field" style="max-width:100%;min-width:0;"><label>Preset</label><select id="bc-preset" style="max-width:100%;">' +
      Object.keys(presets).map(function (k) {
        return '<option value="' + k + '">' + presets[k].label + '</option>';
      }).join('') +
      '  </select></div>' +
      '  <div class="viz-field"><label>Tensor A Shape</label><input id="bc-a" type="text" value="16, 8" /></div>' +
      '  <div class="viz-field"><label>Tensor B Shape</label><input id="bc-b" type="text" value="8" /></div>' +
      '  <button id="bc-check-btn" class="btn btn-primary btn-sm">Check Broadcast</button>' +
      '</div>' +
      '<div id="bc-result"></div></div>';

    var presetSel = container.querySelector('#bc-preset');
    var aInp = container.querySelector('#bc-a');
    var bInp = container.querySelector('#bc-b');
    var resDiv = container.querySelector('#bc-result');

    function parseShape(str) {
      return str.split(/[,\s]+/).map(Number).filter(function (n) { return Number.isInteger(n) && n > 0; });
    }

    function check() {
      var A = parseShape(aInp.value);
      var B = parseShape(bInp.value);
      if (!A.length || !B.length) {
        resDiv.innerHTML = '<div class="callout callout-warning">Enter positive integer dimensions separated by commas.</div>';
        return;
      }

      var maxLen = Math.max(A.length, B.length);
      var padA = [];
      var padB = [];
      for (var i = 0; i < maxLen; i++) {
        var idxA = A.length - maxLen + i;
        var idxB = B.length - maxLen + i;
        padA.push(idxA >= 0 ? A[idxA] : 1);
        padB.push(idxB >= 0 ? B[idxB] : 1);
      }

      var ok = true;
      var out = [];
      var rowsHtml = '';
      for (var j = 0; j < maxLen; j++) {
        var da = padA[j], db = padB[j];
        var match = (da === db) || da === 1 || db === 1;
        if (!match) ok = false;
        var outDim = match ? Math.max(da, db) : 'ERR';
        out.push(outDim);
        rowsHtml += '<tr>' +
          '<td>Dim ' + (j - maxLen) + '</td>' +
          '<td><code>' + da + '</code>' + (j < maxLen - A.length ? ' <small>(padded 1)</small>' : '') + '</td>' +
          '<td><code>' + db + '</code>' + (j < maxLen - B.length ? ' <small>(padded 1)</small>' : '') + '</td>' +
          '<td>' + (match ? '<span class="badge badge-success">✓ → ' + outDim + '</span>' : '<span class="badge badge-danger">✕ Mismatch</span>') + '</td>' +
          '</tr>';
      }

      var fixHtml = '';
      if (!ok) {
        fixHtml = '<div class="callout callout-warning" style="margin-top:10px;">' +
          '<strong>Fix Suggestion:</strong> PyTorch aligns shapes from the <strong>right</strong>. ' +
          'If you meant to align B with an earlier axis of A, use <code>B.unsqueeze(-1)</code> (or <code>keepdim=True</code> in <code>sum</code>/<code>mean</code>) so B has trailing size <code>1</code>.' +
          '</div>';
      }

      resDiv.innerHTML =
        '<div class="callout ' + (ok ? 'callout-success' : 'callout-warning') + '">' +
        (ok
          ? '<strong>✓ Compatible!</strong> Output shape: <code>(' + out.join(', ') + ')</code>'
          : '<strong>✕ RuntimeError:</strong> The size of tensor a (' + A.join(',') + ') must match tensor b (' + B.join(',') + ') at non-singleton dimension.') +
        '</div>' +
        '<div class="history-table-wrap"><table class="history-table"><thead><tr><th>Axis (Right-Aligned)</th><th>Tensor A</th><th>Tensor B</th><th>Result</th></tr></thead><tbody>' +
        rowsHtml + '</tbody></table></div>' + fixHtml;
    }

    presetSel.addEventListener('change', function () {
      var p = presets[presetSel.value];
      aInp.value = p.a;
      bInp.value = p.b;
      check();
    });
    container.querySelector('#bc-check-btn').addEventListener('click', check);
    check();
  }

  /* ========================================================================
     3. 2D Conv, Max Pool & Avg Pool Grid Stepper (Day 8)
     ======================================================================== */
  function renderConvPool(container) {
    var presets = {
      'ex_a': {
        label: 'Example A: Padded AvgPool 3x3 (k=2, s=1, p=1)',
        mode: 'avgpool',
        k: 2, s: 1, p: 1,
        input: '2, 4, 1\n0, 3, 5\n6, 1, 2',
        kernel: '1, 1\n1, 1'
      },
      'ex91': {
        label: 'Ex 9.1: 2D Conv 4x4 (k=3, s=1, p=0)',
        mode: 'conv',
        k: 3, s: 1, p: 0,
        input: '1, 2, 0, 1\n0, 1, 2, 3\n1, 0, 1, 2\n2, 1, 0, 1',
        kernel: '1, 0, -1\n1, 0, -1\n1, 0, -1'
      },
      'ex92': {
        label: 'Ex 9.2: MaxPool 4x4 (k=2, s=2, p=0)',
        mode: 'maxpool',
        k: 2, s: 2, p: 0,
        input: '1, 3, 2, 4\n5, 6, 1, 2\n0, 2, 8, 3\n4, 1, 2, 7',
        kernel: '1, 1\n1, 1'
      },
      'ex_b': {
        label: 'Example B: Stride-2 Conv 4x4 (k=2, s=2, p=0)',
        mode: 'conv',
        k: 2, s: 2, p: 0,
        input: '1, 3, 0, 2\n4, 1, 2, 1\n0, 2, 1, 3\n3, 0, 2, 1',
        kernel: '2, -1\n1, 0'
      }
    };

    container.innerHTML =
      '<div class="card">' +
      '<div class="card-header"><h3 class="card-title">2D Conv, Max Pool &amp; Avg Pool Grid Stepper</h3>' +
      '<span class="badge badge-accent">Day 8 Visualizer</span></div>' +
      '<div class="viz-controls">' +
      '  <div class="viz-field" style="max-width:100%;min-width:0;"><label>Preset</label><select id="cp-preset" style="max-width:100%;">' +
      Object.keys(presets).map(function (k) {
        return '<option value="' + k + '">' + presets[k].label + '</option>';
      }).join('') +
      '  </select></div>' +
      '  <div class="viz-field"><label>Operation</label><select id="cp-mode">' +
      '    <option value="avgpool">AvgPool2d</option>' +
      '    <option value="maxpool">MaxPool2d</option>' +
      '    <option value="conv">Conv2d (Cross-Correlation)</option>' +
      '  </select></div>' +
      '  <div class="viz-field"><label>k</label><input id="cp-k" type="number" min="1" max="5" value="2" style="width:60px;" /></div>' +
      '  <div class="viz-field"><label>s (stride)</label><input id="cp-s" type="number" min="1" max="5" value="1" style="width:60px;" /></div>' +
      '  <div class="viz-field"><label>p (pad)</label><input id="cp-p" type="number" min="0" max="3" value="1" style="width:60px;" /></div>' +
      '</div>' +
      '<div class="viz-controls">' +
      '  <div class="viz-field" style="flex:1;min-width:180px;"><label>Input Matrix (rows by newline)</label><textarea id="cp-input" rows="4"></textarea></div>' +
      '  <div class="viz-field" style="flex:1;min-width:160px;"><label>Kernel (for Conv2d)</label><textarea id="cp-kernel" rows="4"></textarea></div>' +
      '  <div style="display:flex;gap:6px;flex-wrap:wrap;">' +
      '    <button id="cp-build-btn" class="btn btn-primary btn-sm">Compute Grid</button>' +
      '    <button id="cp-prev-btn" class="btn btn-sm">◀ Prev</button>' +
      '    <button id="cp-next-btn" class="btn btn-sm">Next ▶</button>' +
      '    <button id="cp-play-btn" class="btn btn-sm">Play ▶</button>' +
      '  </div>' +
      '</div>' +
      '<div id="cp-formula" class="callout"></div>' +
      '<div class="viz-grid-2">' +
      '  <div id="cp-padded-view" style="overflow-x:auto;max-width:100%;min-width:0;"></div>' +
      '  <div id="cp-output-view" style="overflow-x:auto;max-width:100%;min-width:0;"></div>' +
      '</div>' +
      '<div id="cp-arith" class="callout callout-success" style="margin-top:12px;overflow-x:auto;word-break:break-word;"></div>' +
      '</div>';

    var presetSel = container.querySelector('#cp-preset');
    var modeSel = container.querySelector('#cp-mode');
    var kInp = container.querySelector('#cp-k');
    var sInp = container.querySelector('#cp-s');
    var pInp = container.querySelector('#cp-p');
    var inArea = container.querySelector('#cp-input');
    var kerArea = container.querySelector('#cp-kernel');
    var playBtn = container.querySelector('#cp-play-btn');

    var state = { padded: [], out: [], steps: [], stepIdx: 0, k: 2, s: 1, p: 1, timer: null };

    function parseMat(str) {
      return str.split('\n').map(function (r) { return r.trim(); }).filter(Boolean).map(function (r) {
        return r.split(/[,\s]+/).map(Number).filter(function (n) { return !isNaN(n); });
      });
    }

    function applyPreset(key) {
      var pr = presets[key];
      modeSel.value = pr.mode;
      kInp.value = pr.k;
      sInp.value = pr.s;
      pInp.value = pr.p;
      inArea.value = pr.input;
      kerArea.value = pr.kernel;
      build();
    }

    function build() {
      stopPlay();
      var mat = parseMat(inArea.value);
      var ker = parseMat(kerArea.value);
      var mode = modeSel.value;
      var k = Math.max(1, parseInt(kInp.value, 10) || 2);
      var s = Math.max(1, parseInt(sInp.value, 10) || 1);
      var p = Math.max(0, parseInt(pInp.value, 10) || 0);

      if (!mat.length || !mat[0].length) return;
      var H = mat.length, W = mat[0].length;
      var pH = H + 2 * p, pW = W + 2 * p;

      var padded = [];
      for (var i = 0; i < pH; i++) {
        padded[i] = [];
        for (var j = 0; j < pW; j++) {
          var r = i - p, c = j - p;
          padded[i][j] = (r >= 0 && r < H && c >= 0 && c < W) ? mat[r][c] : 0;
        }
      }

      var outH = Math.floor((H + 2 * p - k) / s) + 1;
      var outW = Math.floor((W + 2 * p - k) / s) + 1;
      if (outH < 1 || outW < 1) {
        container.querySelector('#cp-formula').innerHTML = 'Invalid dimensions: kernel larger than padded input.';
        return;
      }

      var out = [];
      var steps = [];
      for (var oh = 0; oh < outH; oh++) {
        out[oh] = [];
        for (var ow = 0; ow < outW; ow++) {
          var r0 = oh * s, c0 = ow * s;
          var vals = [];
          var terms = [];
          var sum = 0;
          var maxVal = -Infinity;

          for (var kr = 0; kr < k; kr++) {
            for (var kc = 0; kc < k; kc++) {
              var v = padded[r0 + kr][c0 + kc];
              vals.push(v);
              if (v > maxVal) maxVal = v;
              if (mode === 'conv') {
                var kv = (ker[kr] && typeof ker[kr][kc] === 'number') ? ker[kr][kc] : 0;
                sum += v * kv;
                terms.push('(' + v + '×' + kv + ')');
              } else {
                sum += v;
              }
            }
          }

          var resVal = mode === 'maxpool' ? maxVal : (mode === 'avgpool' ? sum / (k * k) : sum);
          out[oh][ow] = resVal;
          var expr = mode === 'maxpool'
            ? 'max(' + vals.join(', ') + ') = ' + fmtNum(resVal)
            : (mode === 'avgpool'
              ? '(' + vals.join(' + ') + ') / ' + (k * k) + ' = ' + fmtNum(resVal)
              : terms.join(' + ') + ' = ' + fmtNum(resVal));

          steps.push({ oh: oh, ow: ow, r0: r0, c0: c0, expr: expr, val: resVal });
        }
      }

      state.padded = padded;
      state.out = out;
      state.steps = steps;
      state.stepIdx = 0;
      state.k = k;
      state.s = s;
      state.p = p;

      container.querySelector('#cp-formula').innerHTML =
        'Output size: $\\lfloor \\frac{' + H + ' + 2(' + p + ') - ' + k + '}{' + s + '} \\rfloor + 1 = ' + outH + ' \\times ' + outW + '$ ' +
        '&nbsp;|&nbsp; Total steps: <strong>' + steps.length + '</strong>';
      renderStep();
      renderMath(container);
    }

    function renderStep() {
      var st = state.steps[state.stepIdx];
      if (!st) return;

      var pH = state.padded.length, pW = state.padded[0].length;
      var padHtml = '<strong>Padded Input (' + pH + '×' + pW + ')</strong><div class="matrix-grid" style="grid-template-columns:repeat(' + pW + ', auto);margin-top:6px;">';
      for (var i = 0; i < pH; i++) {
        for (var j = 0; j < pW; j++) {
          var isPad = i < state.p || j < state.p || i >= pH - state.p || j >= pW - state.p;
          var inWin = i >= st.r0 && i < st.r0 + state.k && j >= st.c0 && j < st.c0 + state.k;
          var cls = 'matrix-cell' + (isPad ? ' padded' : '') + (inWin ? ' active-window' : '');
          padHtml += '<div class="' + cls + '">' + fmtNum(state.padded[i][j]) + '</div>';
        }
      }
      padHtml += '</div>';
      container.querySelector('#cp-padded-view').innerHTML = padHtml;

      var outH = state.out.length, outW = state.out[0].length;
      var outHtml = '<strong>Output (' + outH + '×' + outW + ')</strong><div class="matrix-grid" style="grid-template-columns:repeat(' + outW + ', auto);margin-top:6px;">';
      for (var oh = 0; oh < outH; oh++) {
        for (var ow = 0; ow < outW; ow++) {
          var isCur = oh === st.oh && ow === st.ow;
          outHtml += '<div class="matrix-cell' + (isCur ? ' active-output' : '') + '">' + fmtNum(state.out[oh][ow]) + '</div>';
        }
      }
      outHtml += '</div>';
      container.querySelector('#cp-output-view').innerHTML = outHtml;

      container.querySelector('#cp-arith').innerHTML =
        '<strong>Step ' + (state.stepIdx + 1) + '/' + state.steps.length + ' — Output[' + st.oh + ', ' + st.ow + ']:</strong> <code>' + st.expr + '</code>';
    }

    function stopPlay() {
      if (state.timer) {
        clearInterval(state.timer);
        state.timer = null;
        playBtn.textContent = 'Play ▶';
      }
    }

    presetSel.addEventListener('change', function () { applyPreset(presetSel.value); });
    container.querySelector('#cp-build-btn').addEventListener('click', build);
    container.querySelector('#cp-prev-btn').addEventListener('click', function () {
      stopPlay();
      state.stepIdx = (state.stepIdx - 1 + state.steps.length) % state.steps.length;
      renderStep();
    });
    container.querySelector('#cp-next-btn').addEventListener('click', function () {
      stopPlay();
      state.stepIdx = (state.stepIdx + 1) % state.steps.length;
      renderStep();
    });
    playBtn.addEventListener('click', function () {
      if (state.timer) {
        stopPlay();
      } else {
        playBtn.textContent = 'Pause ⏸';
        state.timer = setInterval(function () {
          state.stepIdx = (state.stepIdx + 1) % state.steps.length;
          renderStep();
        }, 700);
      }
    });

    applyPreset('ex_a');
  }

  /* ========================================================================
     4. Optimizers 2D Valley Visualizer (Day 6)
     ======================================================================== */
  function renderOptimizers(container) {
    container.innerHTML =
      '<div class="card">' +
      '<div class="card-header"><h3 class="card-title">2D Valley Optimizer Comparison: SGD vs Momentum vs RMSProp vs Adam</h3>' +
      '<span class="badge badge-accent">Day 6 Visualizer</span></div>' +
      '<div class="viz-controls">' +
      '  <div class="viz-field"><label>Learning Rate $\\eta$: <span id="opt-eta-val">0.12</span></label>' +
      '    <input id="opt-eta" type="range" min="0.02" max="0.45" step="0.01" value="0.12" /></div>' +
      '  <div class="viz-field"><label>$\\beta_1$ (Momentum): <span id="opt-b1-val">0.9</span></label>' +
      '    <input id="opt-b1" type="range" min="0" max="0.98" step="0.02" value="0.9" /></div>' +
      '  <div class="viz-field"><label>$\\beta_2$ (RMS/Adam): <span id="opt-b2-val">0.99</span></label>' +
      '    <input id="opt-b2" type="range" min="0.5" max="0.999" step="0.01" value="0.99" /></div>' +
      '  <div class="viz-field"><label>Steps: <span id="opt-steps-val">35</span></label>' +
      '    <input id="opt-steps" type="range" min="10" max="80" step="5" value="35" /></div>' +
      '</div>' +
      '<div class="viz-grid-2">' +
      '  <canvas id="opt-canvas" class="viz-canvas" width="560" height="340"></canvas>' +
      '  <div id="opt-legend"></div>' +
      '</div></div>';

    var etaEl = container.querySelector('#opt-eta');
    var b1El = container.querySelector('#opt-b1');
    var b2El = container.querySelector('#opt-b2');
    var stepsEl = container.querySelector('#opt-steps');
    var canvas = container.querySelector('#opt-canvas');
    var legend = container.querySelector('#opt-legend');

    function grad(x, y) {
      // f(x, y) = 0.1 * x^2 + 2.0 * y^2
      return [0.2 * x, 4.0 * y];
    }

    function simulate() {
      var eta = parseFloat(etaEl.value);
      var b1 = parseFloat(b1El.value);
      var b2 = parseFloat(b2El.value);
      var N = parseInt(stepsEl.value, 10);

      container.querySelector('#opt-eta-val').textContent = eta.toFixed(2);
      container.querySelector('#opt-b1-val').textContent = b1.toFixed(2);
      container.querySelector('#opt-b2-val').textContent = b2.toFixed(2);
      container.querySelector('#opt-steps-val').textContent = N;

      var start = [-4.2, 1.4];
      var eps = 1e-8;

      function runSGD() {
        var p = start.slice(), path = [p.slice()];
        for (var t = 0; t < N; t++) {
          var g = grad(p[0], p[1]);
          p[0] -= eta * g[0];
          p[1] -= eta * g[1];
          path.push(p.slice());
        }
        return path;
      }

      function runMom() {
        var p = start.slice(), v = [0, 0], path = [p.slice()];
        for (var t = 0; t < N; t++) {
          var g = grad(p[0], p[1]);
          v[0] = b1 * v[0] + (1 - b1) * g[0];
          v[1] = b1 * v[1] + (1 - b1) * g[1];
          p[0] -= eta * v[0];
          p[1] -= eta * v[1];
          path.push(p.slice());
        }
        return path;
      }

      function runRMS() {
        var p = start.slice(), s = [0, 0], path = [p.slice()];
        for (var t = 0; t < N; t++) {
          var g = grad(p[0], p[1]);
          s[0] = b2 * s[0] + (1 - b2) * g[0] * g[0];
          s[1] = b2 * s[1] + (1 - b2) * g[1] * g[1];
          p[0] -= eta * g[0] / (Math.sqrt(s[0]) + eps);
          p[1] -= eta * g[1] / (Math.sqrt(s[1]) + eps);
          path.push(p.slice());
        }
        return path;
      }

      function runAdam() {
        var p = start.slice(), m = [0, 0], v = [0, 0], path = [p.slice()];
        for (var t = 1; t <= N; t++) {
          var g = grad(p[0], p[1]);
          m[0] = b1 * m[0] + (1 - b1) * g[0];
          m[1] = b1 * m[1] + (1 - b1) * g[1];
          v[0] = b2 * v[0] + (1 - b2) * g[0] * g[0];
          v[1] = b2 * v[1] + (1 - b2) * g[1] * g[1];
          var mHat0 = m[0] / (1 - Math.pow(b1, t));
          var mHat1 = m[1] / (1 - Math.pow(b1, t));
          var vHat0 = v[0] / (1 - Math.pow(b2, t));
          var vHat1 = v[1] / (1 - Math.pow(b2, t));
          p[0] -= eta * mHat0 / (Math.sqrt(vHat0) + eps);
          p[1] -= eta * mHat1 / (Math.sqrt(vHat1) + eps);
          path.push(p.slice());
        }
        return path;
      }

      var tracks = [
        { name: 'SGD', color: '#ef4444', path: runSGD() },
        { name: 'Momentum (EMA)', color: '#f59e0b', path: runMom() },
        { name: 'RMSProp', color: '#a78bfa', path: runRMS() },
        { name: 'Adam (Bias-Corrected)', color: '#22c55e', path: runAdam() }
      ];

      draw(tracks);
      legend.innerHTML = tracks.map(function (tr) {
        var last = tr.path[tr.path.length - 1];
        var loss = 0.1 * last[0] * last[0] + 2.0 * last[1] * last[1];
        return '<div class="card" style="padding:10px 12px;margin-bottom:8px;border-left:4px solid ' + tr.color + ';">' +
          '<strong>' + tr.name + '</strong>' +
          '<div style="font-size:0.84rem;color:var(--text-muted);">Final $(x,y) = (' + fmtNum(last[0]) + ', ' + fmtNum(last[1]) + ')$ · Loss = <code>' + fmtNum(loss) + '</code></div>' +
          '</div>';
      }).join('');
      renderMath(container);
    }

    function draw(tracks) {
      var ctx = canvas.getContext('2d');
      var W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#0b1220';
      ctx.fillRect(0, 0, W, H);

      function sx(x) { return W / 2 + (x / 5.0) * (W / 2 - 20); }
      function sy(y) { return H / 2 - (y / 2.2) * (H / 2 - 20); }

      // Contours of 0.1*x^2 + 2*y^2 = c
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1;
      [0.2, 0.6, 1.5, 3.0, 5.0].forEach(function (c) {
        var rx = Math.sqrt(c / 0.1);
        var ry = Math.sqrt(c / 2.0);
        ctx.beginPath();
        ctx.ellipse(sx(0), sy(0), (rx / 5.0) * (W / 2 - 20), (ry / 2.2) * (H / 2 - 20), 0, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Optimum star
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(sx(0), sy(0), 5, 0, Math.PI * 2);
      ctx.fill();

      tracks.forEach(function (tr) {
        ctx.strokeStyle = tr.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        tr.path.forEach(function (pt, idx) {
          var cx = Math.max(-20, Math.min(W + 20, sx(pt[0])));
          var cy = Math.max(-20, Math.min(H + 20, sy(pt[1])));
          if (idx === 0) ctx.moveTo(cx, cy);
          else ctx.lineTo(cx, cy);
        });
        ctx.stroke();
      });
    }

    [etaEl, b1El, b2El, stepsEl].forEach(function (el) {
      el.addEventListener('input', simulate);
    });
    simulate();
  }

  /* ========================================================================
     5. Confusion Matrix & Focal Loss Visualizer (Day 7)
     ======================================================================== */
  function renderFocalMetrics(container) {
    container.innerHTML =
      '<div class="card">' +
      '<div class="card-header"><h3 class="card-title">Confusion Matrix Metrics &amp; Focal Loss Explorer</h3>' +
      '<span class="badge badge-accent">Day 7 Visualizer</span></div>' +
      '<div class="viz-grid-2">' +
      '  <div>' +
      '    <h4>Confusion Matrix (Ex 7.5)</h4>' +
      '    <div class="viz-controls">' +
      '      <button id="fm-ex75-a" class="btn btn-sm">Preset: Balanced (Ex 7.5a)</button>' +
      '      <button id="fm-ex75-b" class="btn btn-sm">Preset: Imbalanced (Ex 7.5b)</button>' +
      '    </div>' +
      '    <div class="viz-controls">' +
      '      <div class="viz-field"><label>TP</label><input id="fm-tp" type="number" min="0" value="40" style="width:70px;" /></div>' +
      '      <div class="viz-field"><label>FP</label><input id="fm-fp" type="number" min="0" value="10" style="width:70px;" /></div>' +
      '      <div class="viz-field"><label>FN</label><input id="fm-fn" type="number" min="0" value="5" style="width:70px;" /></div>' +
      '      <div class="viz-field"><label>TN</label><input id="fm-tn" type="number" min="0" value="45" style="width:70px;" /></div>' +
      '    </div>' +
      '    <div id="fm-metrics-out"></div>' +
      '  </div>' +
      '  <div>' +
      '    <h4>Focal Loss $FL(p_t) = -\\alpha (1 - p_t)^\\gamma \\log(p_t)$ (Ex 7.6)</h4>' +
      '    <div class="viz-controls">' +
      '      <div class="viz-field"><label>$\\gamma$: <span id="fl-g-val">2.0</span></label><input id="fl-g" type="range" min="0" max="5" step="0.5" value="2" /></div>' +
      '      <div class="viz-field"><label>$\\alpha$: <span id="fl-a-val">1.0</span></label><input id="fl-a" type="range" min="0.1" max="1" step="0.05" value="1" /></div>' +
      '      <div class="viz-field"><label>$p_t$: <span id="fl-p-val">0.90</span></label><input id="fl-p" type="range" min="0.05" max="0.99" step="0.01" value="0.9" /></div>' +
      '    </div>' +
      '    <div id="fl-out"></div>' +
      '  </div>' +
      '</div>' +
      '<hr style="border:none;border-top:1px solid var(--border);margin:20px 0;" />' +
      '<div>' +
      '  <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">' +
      '    <h4 style="margin:0;">Bias-Variance Tradeoff &amp; Double Descent Explorer</h4>' +
      '    <span id="dd-regime-badge" class="badge badge-accent">Classical Regime</span>' +
      '  </div>' +
      '  <div class="viz-controls">' +
      '    <div class="viz-field" style="min-width:220px;flex:1;"><label>Model Capacity (Parameters $p$, $n=30$ samples): <strong id="dd-cap-val">12</strong></label>' +
      '      <input id="dd-cap" type="range" min="2" max="100" step="1" value="12" /></div>' +
      '    <div class="viz-field"><label>Label Noise ($\\sigma_\\varepsilon$)</label>' +
      '      <button id="dd-noise-btn" class="btn btn-sm btn-warning" type="button">Label Noise: ON</button></div>' +
      '  </div>' +
      '  <div class="viz-grid-2">' +
      '    <canvas id="dd-canvas" class="viz-canvas" width="560" height="300"></canvas>' +
      '    <div id="dd-info"></div>' +
      '  </div>' +
      '</div>' +
      '</div>';

    var tpEl = container.querySelector('#fm-tp');
    var fpEl = container.querySelector('#fm-fp');
    var fnEl = container.querySelector('#fm-fn');
    var tnEl = container.querySelector('#fm-tn');
    var metricsOut = container.querySelector('#fm-metrics-out');

    var gEl = container.querySelector('#fl-g');
    var aEl = container.querySelector('#fl-a');
    var pEl = container.querySelector('#fl-p');
    var flOut = container.querySelector('#fl-out');

    function updateCM() {
      var tp = Math.max(0, Number(tpEl.value) || 0);
      var fp = Math.max(0, Number(fpEl.value) || 0);
      var fn = Math.max(0, Number(fnEl.value) || 0);
      var tn = Math.max(0, Number(tnEl.value) || 0);
      var total = tp + fp + fn + tn;
      var acc = total ? (tp + tn) / total : 0;
      var prec = (tp + fp) ? tp / (tp + fp) : 0;
      var rec = (tp + fn) ? tp / (tp + fn) : 0;
      var f1 = (prec + rec) ? (2 * prec * rec) / (prec + rec) : 0;

      metricsOut.innerHTML =
        '<div class="callout">' +
        '<div><strong>Accuracy:</strong> <code>' + (acc * 100).toFixed(2) + '%</code></div>' +
        '<div><strong>Precision:</strong> <code>' + prec.toFixed(4) + '</code> &nbsp;|&nbsp; <strong>Recall:</strong> <code>' + rec.toFixed(4) + '</code></div>' +
        '<div><strong>F1 Score:</strong> <code>' + f1.toFixed(4) + '</code></div>' +
        '</div>';
    }

    function updateFL() {
      var g = parseFloat(gEl.value);
      var a = parseFloat(aEl.value);
      var p = parseFloat(pEl.value);
      container.querySelector('#fl-g-val').textContent = g.toFixed(1);
      container.querySelector('#fl-a-val').textContent = a.toFixed(2);
      container.querySelector('#fl-p-val').textContent = p.toFixed(2);

      var ce = -Math.log(p);
      var fl = -a * Math.pow(1 - p, g) * Math.log(p);
      var hardP = 0.2;
      var flHard = -a * Math.pow(1 - hardP, g) * Math.log(hardP);

      // Ex 7.6 minibatch share: 99 easy (p=0.9) + 1 hard (p=0.2)
      var easyTotal = 99 * fl;
      var hardTotal = 1 * flHard;
      var hardShare = (hardTotal / (easyTotal + hardTotal || 1)) * 100;

      flOut.innerHTML =
        '<div class="callout callout-success">' +
        '<div><strong>Standard CE ($\\gamma=0$):</strong> <code>' + ce.toFixed(4) + '</code></div>' +
        '<div><strong>Focal Loss ($p_t=' + p.toFixed(2) + '$):</strong> <code>' + fl.toFixed(4) + '</code> (modulating factor $(1-p_t)^\\gamma = ' + Math.pow(1 - p, g).toFixed(4) + '$)</div>' +
        '<div><strong>Ex 7.6 Minibatch (99 easy @ $p_t=' + p.toFixed(2) + '$ vs 1 hard @ $p_t=0.20$):</strong> Hard example accounts for <strong>' + hardShare.toFixed(1) + '%</strong> of total batch loss!</div>' +
        '</div>';
      renderMath(flOut);
    }

    container.querySelector('#fm-ex75-a').addEventListener('click', function () {
      tpEl.value = 40; fpEl.value = 10; fnEl.value = 5; tnEl.value = 45; updateCM();
    });
    container.querySelector('#fm-ex75-b').addEventListener('click', function () {
      tpEl.value = 8; fpEl.value = 2; fnEl.value = 12; tnEl.value = 978; updateCM();
    });

    [tpEl, fpEl, fnEl, tnEl].forEach(function (el) { el.addEventListener('input', updateCM); });
    [gEl, aEl, pEl].forEach(function (el) { el.addEventListener('input', updateFL); });
    updateCM();
    updateFL();

    // --- 3rd Section: Bias-Variance & Double Descent ---
    var ddCapEl = container.querySelector('#dd-cap');
    var ddCapVal = container.querySelector('#dd-cap-val');
    var ddNoiseBtn = container.querySelector('#dd-noise-btn');
    var ddCanvas = container.querySelector('#dd-canvas');
    var ddInfo = container.querySelector('#dd-info');
    var ddBadge = container.querySelector('#dd-regime-badge');
    var noiseOn = true;

    function ddMetrics(p, withNoise) {
      var n = 30;
      var sigma2 = withNoise ? 0.09 : 0.0;
      var bias2 = 0.03 + 0.55 * Math.exp(-0.085 * p);
      var dist = Math.abs(p - n);
      var variance;
      if (p < n) {
        variance = (withNoise ? 0.24 : 0.06) * (p / Math.max(1.8, n - p));
        variance = Math.min(variance, withNoise ? 1.05 : 0.28);
      } else {
        variance = (withNoise ? 0.28 : 0.07) * (n / Math.max(2.0, dist + 1.8));
        variance = Math.min(variance, withNoise ? 1.05 : 0.28);
      }
      var trainErr = p < n ? (0.42 + (withNoise ? 0.08 : 0)) * Math.pow(1 - p / n, 1.35) : 0;
      var testErr = Math.min(1.5, bias2 + variance + sigma2);
      return { bias2: bias2, variance: variance, trainErr: trainErr, testErr: testErr };
    }

    function updateDD() {
      var p = parseInt(ddCapEl.value, 10);
      var n = 30;
      ddCapVal.textContent = p;

      var regime, badgeCls, desc;
      if (p < 24) {
        regime = 'Classical Under-Parameterized (p < n)';
        badgeCls = 'badge badge-accent';
        desc = 'Classical U-curve: increasing capacity reduces <strong>Bias²</strong> faster than <strong>Variance</strong> grows. Training error > 0.';
      } else if (p <= 37) {
        regime = 'Critical Regime / Interpolation Threshold (p ≈ n)';
        badgeCls = 'badge badge-danger';
        desc = 'Model has just enough parameters to interpolate all $n=30$ training points ($\\text{Train Error} \\to 0$). Fitting label noise causes huge weight norms and a sharp <strong>Test Error peak</strong>!';
      } else {
        regime = 'Modern Over-Parameterized Regime (p > n)';
        badgeCls = 'badge badge-success';
        desc = 'Double descent! Among all zero-train-error solutions, SGD/min-norm finds smoother interpolators, reducing <strong>Variance</strong> as $p$ grows.';
      }
      ddBadge.className = badgeCls;
      ddBadge.textContent = regime;

      var cur = ddMetrics(p, noiseOn);
      ddInfo.innerHTML =
        '<div class="callout">' +
        '<div><strong>Capacity $p = ' + p + '$</strong> (Threshold $n = ' + n + '$)</div>' +
        '<div style="margin-top:6px;">Train Error: <code>' + cur.trainErr.toFixed(3) + '</code> &nbsp;|&nbsp; Test Error: <code>' + cur.testErr.toFixed(3) + '</code></div>' +
        '<div>Bias²: <code>' + cur.bias2.toFixed(3) + '</code> &nbsp;|&nbsp; Variance: <code>' + cur.variance.toFixed(3) + '</code></div>' +
        '<div style="margin-top:8px;font-size:0.86rem;color:var(--text-muted);">' + desc + '</div>' +
        '</div>';
      renderMath(ddInfo);

      // Draw canvas
      var th = getCanvasTheme();
      var ctx = ddCanvas.getContext('2d');
      var W = ddCanvas.width, H = ddCanvas.height;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = th.bg;
      ctx.fillRect(0, 0, W, H);

      var padL = 48, padR = 18, padT = 28, padB = 34;
      function sx(pv) { return padL + ((pv - 2) / 98) * (W - padL - padR); }
      function sy(ev) { return H - padB - (Math.min(1.45, Math.max(0, ev)) / 1.45) * (H - padT - padB); }

      // Shaded regime bands
      ctx.fillStyle = th.isLight ? 'rgba(2,132,199,0.06)' : 'rgba(56,189,248,0.06)';
      ctx.fillRect(sx(2), padT, sx(24) - sx(2), H - padT - padB);
      ctx.fillStyle = th.isLight ? 'rgba(220,38,38,0.08)' : 'rgba(239,68,68,0.10)';
      ctx.fillRect(sx(24), padT, sx(37) - sx(24), H - padT - padB);
      ctx.fillStyle = th.isLight ? 'rgba(22,163,74,0.06)' : 'rgba(34,197,94,0.06)';
      ctx.fillRect(sx(37), padT, sx(100) - sx(37), H - padT - padB);

      // Grid & axes
      ctx.strokeStyle = th.grid;
      ctx.lineWidth = 1;
      [0.25, 0.5, 0.75, 1.0, 1.25].forEach(function (yv) {
        ctx.beginPath();
        ctx.moveTo(padL, sy(yv));
        ctx.lineTo(W - padR, sy(yv));
        ctx.stroke();
      });

      ctx.strokeStyle = th.axis;
      ctx.beginPath();
      ctx.moveTo(padL, padT); ctx.lineTo(padL, H - padB); ctx.lineTo(W - padR, H - padB);
      ctx.stroke();

      // Interpolation threshold vertical line
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = th.danger;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(sx(n), padT);
      ctx.lineTo(sx(n), H - padB);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = th.danger;
      ctx.font = '11px sans-serif';
      ctx.fillText('p = n (30)', sx(n) - 24, padT - 8);

      function plotCurve(fn, color, dashed) {
        ctx.save();
        if (dashed) ctx.setLineDash([4, 4]);
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (var pv = 2; pv <= 100; pv++) {
          var val = fn(ddMetrics(pv, noiseOn));
          if (pv === 2) ctx.moveTo(sx(pv), sy(val));
          else ctx.lineTo(sx(pv), sy(val));
        }
        ctx.stroke();
        ctx.restore();
      }

      plotCurve(function (m) { return m.bias2; }, th.purple, true);
      plotCurve(function (m) { return m.trainErr; }, th.success, false);
      plotCurve(function (m) { return m.testErr; }, th.warning, false);

      // Current capacity marker
      ctx.strokeStyle = th.accent;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(sx(p), padT);
      ctx.lineTo(sx(p), H - padB);
      ctx.stroke();

      ctx.fillStyle = th.warning;
      ctx.beginPath();
      ctx.arc(sx(p), sy(cur.testErr), 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = th.success;
      ctx.beginPath();
      ctx.arc(sx(p), sy(cur.trainErr), 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Legend
      ctx.font = '11px sans-serif';
      ctx.fillStyle = th.warning; ctx.fillText('● Test Error', W - 215, padT + 14);
      ctx.fillStyle = th.success; ctx.fillText('● Train Error', W - 135, padT + 14);
      ctx.fillStyle = th.purple; ctx.fillText('-- Bias²', W - 55, padT + 14);
      ctx.fillStyle = th.muted;
      ctx.fillText('Model Capacity (p)', W / 2 - 42, H - 8);
    }

    ddCapEl.addEventListener('input', updateDD);
    ddNoiseBtn.addEventListener('click', function () {
      noiseOn = !noiseOn;
      ddNoiseBtn.textContent = 'Label Noise: ' + (noiseOn ? 'ON' : 'OFF');
      ddNoiseBtn.className = 'btn btn-sm ' + (noiseOn ? 'btn-warning' : '');
      updateDD();
    });
    updateDD();
  }

  /* ========================================================================
     6. 2-Hour Exam Pacing Timer (Days 9 & 10)
     ======================================================================== */
  function renderExamTimer(container, dayNum, onRecorded) {
    var totalSeconds = 120 * 60;
    var remaining = totalSeconds;
    var timerId = null;

    container.innerHTML =
      '<div class="card">' +
      '<div class="card-header"><h3 class="card-title">2-Hour SEMT20003 Mock Exam Pacing Timer</h3>' +
      '<span class="badge badge-purple">100 Marks · 120 Mins</span></div>' +
      '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:18px;margin-bottom:14px;">' +
      '  <div id="et-clock" style="font-size:2.4rem;font-weight:800;font-family:var(--font-mono);color:var(--accent);">120:00</div>' +
      '  <div style="display:flex;gap:8px;flex-wrap:wrap;">' +
      '    <button id="et-start" class="btn btn-primary btn-sm">Start</button>' +
      '    <button id="et-pause" class="btn btn-sm">Pause</button>' +
      '    <button id="et-reset" class="btn btn-sm">Reset (120m)</button>' +
      '    <button id="et-log" class="btn btn-success btn-sm">Log Mock Completion ✓</button>' +
      '  </div>' +
      '</div>' +
      '<div id="et-pacing" class="callout">Recommended pacing: <strong>Part I MCQs (0–35m)</strong> → <strong>Part II PyTorch (35–80m)</strong> → <strong>Part III Analytic (80–115m)</strong> → <strong>Review (115–120m)</strong>.</div>' +
      '</div>';

    var clockEl = container.querySelector('#et-clock');
    var pacingEl = container.querySelector('#et-pacing');

    function fmtClock(sec) {
      var m = Math.floor(sec / 60);
      var s = sec % 60;
      return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
    }

    function updateDisplay() {
      clockEl.textContent = fmtClock(remaining);
      var elapsedMin = Math.floor((totalSeconds - remaining) / 60);
      var phase = elapsedMin < 35 ? 'Part I: Multi-Select MCQs (Target: 0–35m)'
        : (elapsedMin < 80 ? 'Part II: PyTorch & Shapes (Target: 35–80m)'
          : (elapsedMin < 115 ? 'Part III: Analytic Math (Target: 80–115m)' : 'Final 5-Minute Sanity Check!'));
      pacingEl.innerHTML = 'Elapsed: <strong>' + elapsedMin + ' min</strong> · Current Milestone: <strong>' + phase + '</strong>';
    }

    container.querySelector('#et-start').addEventListener('click', function () {
      if (timerId) return;
      timerId = setInterval(function () {
        if (remaining > 0) {
          remaining -= 1;
          updateDisplay();
        } else {
          clearInterval(timerId);
          timerId = null;
        }
      }, 1000);
    });

    container.querySelector('#et-pause').addEventListener('click', function () {
      if (timerId) {
        clearInterval(timerId);
        timerId = null;
      }
    });

    container.querySelector('#et-reset').addEventListener('click', function () {
      if (timerId) { clearInterval(timerId); timerId = null; }
      remaining = totalSeconds;
      updateDisplay();
    });

    container.querySelector('#et-log').addEventListener('click', function () {
      var elapsedMin = Math.round((totalSeconds - remaining) / 60);
      if (global.StudyStorage) {
        global.StudyStorage.recordAttempt({
          day: dayNum || 10,
          kind: 'mock',
          itemId: 'mock_exam_day_' + (dayNum || 10),
          topic: 'Full Timed Mock',
          title: '2-Hour Mock Exam Session (Day ' + (dayNum || 10) + ')',
          correct: true,
          score: 1,
          details: 'Completed mock session (' + elapsedMin + ' mins elapsed)'
        });
      }
      if (typeof onRecorded === 'function') onRecorded();
      pacingEl.className = 'callout callout-success';
      pacingEl.innerHTML = '✓ Mock exam session logged to Progress &amp; History!';
    });
  }

  /* ========================================================================
     7. Classification: Sigmoid, BCE Stability & Softmax (Day 2)
     ======================================================================== */
  function renderClassification(container) {
    container.innerHTML =
      '<div class="card">' +
      '<div class="card-header"><h3 class="card-title">Classification: Sigmoid, BCE Stability &amp; Softmax</h3>' +
      '<span class="badge badge-accent">Day 2 Visualizer</span></div>' +
      '<div class="day-tabs" style="margin-bottom:14px;">' +
      '  <button class="tab-btn active" data-cls-tab="sigmoid">Sigmoid, $\\sigma\'(\\ell)$ &amp; BCE Stability</button>' +
      '  <button class="tab-btn" data-cls-tab="softmax">Multi-Class Softmax &amp; Shift-Invariance</button>' +
      '</div>' +
      '<div id="cls-tab-sigmoid"></div>' +
      '<div id="cls-tab-softmax" class="hidden"></div>' +
      '</div>';

    var tabBtns = container.querySelectorAll('[data-cls-tab]');
    var sigPane = container.querySelector('#cls-tab-sigmoid');
    var smPane = container.querySelector('#cls-tab-softmax');

    tabBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = btn.getAttribute('data-cls-tab');
        tabBtns.forEach(function (b) { b.classList.toggle('active', b === btn); });
        sigPane.classList.toggle('hidden', target !== 'sigmoid');
        smPane.classList.toggle('hidden', target !== 'softmax');
        if (target === 'sigmoid') updateSig();
        else updateSM();
      });
    });

    // --- Tab 1: Sigmoid, Derivative & BCE Stability ---
    sigPane.innerHTML =
      '<div class="viz-controls">' +
      '  <div class="viz-field" style="flex:1;min-width:220px;"><label>Logit $\\ell$: <strong id="cls-l-val">0.0</strong></label>' +
      '    <input id="cls-l" type="range" min="-100" max="20" step="0.5" value="0" /></div>' +
      '  <div class="viz-field"><label>Target $y$</label>' +
      '    <div style="display:flex;gap:6px;">' +
      '      <button id="cls-y1" class="btn btn-sm btn-primary" type="button">y = 1</button>' +
      '      <button id="cls-y0" class="btn btn-sm" type="button">y = 0</button>' +
      '    </div></div>' +
      '  <div class="viz-field"><label>Quick Logits</label>' +
      '    <div style="display:flex;gap:4px;flex-wrap:wrap;">' +
      '      <button class="btn btn-sm cls-preset-l" data-l="-95" type="button">-95</button>' +
      '      <button class="btn btn-sm cls-preset-l" data-l="-40" type="button">-40</button>' +
      '      <button class="btn btn-sm cls-preset-l" data-l="-3" type="button">-3</button>' +
      '      <button class="btn btn-sm cls-preset-l" data-l="0" type="button">0</button>' +
      '      <button class="btn btn-sm cls-preset-l" data-l="3" type="button">+3</button>' +
      '      <button class="btn btn-sm cls-preset-l" data-l="18" type="button">+18</button>' +
      '    </div></div>' +
      '</div>' +
      '<div class="viz-grid-2">' +
      '  <canvas id="cls-sig-canvas" class="viz-canvas" width="540" height="320"></canvas>' +
      '  <div id="cls-sig-readout"></div>' +
      '</div>';

    var lEl = sigPane.querySelector('#cls-l');
    var lValEl = sigPane.querySelector('#cls-l-val');
    var y1Btn = sigPane.querySelector('#cls-y1');
    var y0Btn = sigPane.querySelector('#cls-y0');
    var sigCanvas = sigPane.querySelector('#cls-sig-canvas');
    var sigReadout = sigPane.querySelector('#cls-sig-readout');
    var yTarget = 1;

    function sigmoid(x) {
      if (x >= 0) {
        var z = Math.exp(-x);
        return 1 / (1 + z);
      } else {
        var ez = Math.exp(x);
        return ez / (1 + ez);
      }
    }

    function logsigmoid(x) {
      if (x >= 0) return -Math.log1p(Math.exp(-x));
      return x - Math.log1p(Math.exp(x));
    }

    function updateSig() {
      var l = parseFloat(lEl.value);
      lValEl.textContent = l.toFixed(1);

      var sig = sigmoid(l);
      var deriv = sig * sigmoid(-l); // sigma(l) * sigma(-l)
      var pt = yTarget === 1 ? sig : sigmoid(-l);
      var bceStable = yTarget === 1 ? -logsigmoid(l) : -logsigmoid(-l);

      // Naive float32 comparison (matches PyTorch default torch.float32)
      var f32Sig = Math.fround(1 / (1 + Math.exp(-l)));
      var f32Pt = yTarget === 1 ? f32Sig : Math.fround(1 - f32Sig);
      var naiveF32Loss = -Math.log(f32Pt);
      var f32Underflow = !isFinite(naiveF32Loss);

      var naiveF64Pt = yTarget === 1 ? (1 / (1 + Math.exp(-l))) : (1 - 1 / (1 + Math.exp(-l)));
      var naiveF64Loss = -Math.log(naiveF64Pt);

      sigReadout.innerHTML =
        '<div class="callout">' +
        '<div><strong>$\\sigma(\\ell) = ' + sig.toExponential(4) + '$</strong> &nbsp;|&nbsp; <strong>$\\sigma\'(\\ell) = \\sigma(\\ell)\\sigma(-\\ell) = ' + deriv.toExponential(4) + '$</strong></div>' +
        '<div style="margin-top:4px;">Target $y = ' + yTarget + '$ $\\implies p_t = ' + pt.toExponential(4) + '$</div>' +
        '</div>' +
        '<div class="viz-grid-2" style="margin-top:10px;gap:10px;">' +
        '  <div class="callout ' + (f32Underflow ? 'callout-warning' : '') + '" style="margin:0;">' +
        '    <div style="font-weight:700;margin-bottom:4px;">Naive <code>-log(sigmoid(l))</code></div>' +
        '    <div>float32 $p_t$: <code>' + f32Pt.toExponential(3) + '</code></div>' +
        '    <div>float32 loss: <code>' + (f32Underflow ? 'Infinity (UNDERFLOW!)' : naiveF32Loss.toFixed(4)) + '</code></div>' +
        '    <div style="font-size:0.8rem;color:var(--text-muted);margin-top:4px;">float64 loss: <code>' + (isFinite(naiveF64Loss) ? naiveF64Loss.toFixed(4) : 'Infinity') + '</code></div>' +
        '  </div>' +
        '  <div class="callout callout-success" style="margin:0;">' +
        '    <div style="font-weight:700;margin-bottom:4px;">Stable <code>-F.logsigmoid(' + (yTarget === 1 ? 'l' : '-l') + ')</code></div>' +
        '    <div>Exact BCE: <code>' + bceStable.toFixed(6) + '</code></div>' +
        '    <div style="font-size:0.8rem;color:var(--text-muted);margin-top:4px;">Uses $\\ell - \\log(1+e^\\ell)$ for $\\ell<0$; never underflows to $\\log(0)$!</div>' +
        '  </div>' +
        '</div>';
      renderMath(sigReadout);

      // Draw Canvas over [-10, 10]
      var th = getCanvasTheme();
      var ctx = sigCanvas.getContext('2d');
      var W = sigCanvas.width, H = sigCanvas.height;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = th.bg;
      ctx.fillRect(0, 0, W, H);

      var padL = 44, padR = 16, padT = 26, padB = 32;
      var minX = -10, maxX = 10, maxY = 4.0;
      function sx(x) { return padL + ((x - minX) / (maxX - minX)) * (W - padL - padR); }
      function sy(y) { return H - padB - (Math.min(maxY, Math.max(0, y)) / maxY) * (H - padT - padB); }

      // Grid
      ctx.strokeStyle = th.grid;
      ctx.lineWidth = 1;
      [1, 2, 3, 4].forEach(function (yv) {
        ctx.beginPath(); ctx.moveTo(padL, sy(yv)); ctx.lineTo(W - padR, sy(yv)); ctx.stroke();
      });
      [-5, 0, 5].forEach(function (xv) {
        ctx.beginPath(); ctx.moveTo(sx(xv), padT); ctx.lineTo(sx(xv), H - padB); ctx.stroke();
      });

      ctx.strokeStyle = th.axis;
      ctx.beginPath();
      ctx.moveTo(padL, padT); ctx.lineTo(padL, H - padB); ctx.lineTo(W - padR, H - padB);
      ctx.stroke();

      function plotFn(fn, color) {
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        for (var i = 0; i <= 160; i++) {
          var xv = minX + (i / 160) * (maxX - minX);
          var yv = fn(xv);
          if (i === 0) ctx.moveTo(sx(xv), sy(yv));
          else ctx.lineTo(sx(xv), sy(yv));
        }
        ctx.stroke();
      }

      plotFn(function (x) { return sigmoid(x); }, th.accent);
      plotFn(function (x) { return sigmoid(x) * sigmoid(-x); }, th.purple);
      plotFn(function (x) { return yTarget === 1 ? -logsigmoid(x) : -logsigmoid(-x); }, th.warning);

      // Marker at clamped l
      var clampedL = Math.max(minX, Math.min(maxX, l));
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = th.text;
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(sx(clampedL), padT); ctx.lineTo(sx(clampedL), H - padB); ctx.stroke();
      ctx.restore();

      if (l >= minX && l <= maxX) {
        ctx.fillStyle = th.accent;
        ctx.beginPath(); ctx.arc(sx(l), sy(sig), 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = th.purple;
        ctx.beginPath(); ctx.arc(sx(l), sy(deriv), 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = th.warning;
        ctx.beginPath(); ctx.arc(sx(l), sy(bceStable), 5, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = th.danger;
        ctx.font = '11px sans-serif';
        ctx.fillText('ℓ = ' + l + ' (off-scale)', l < minX ? padL + 6 : W - 110, padT + 14);
      }

      // Legend & axis labels
      ctx.font = '11px sans-serif';
      ctx.fillStyle = th.accent; ctx.fillText('● σ(ℓ)', padL + 8, padT - 8);
      ctx.fillStyle = th.purple; ctx.fillText("● σ'(ℓ)", padL + 62, padT - 8);
      ctx.fillStyle = th.warning; ctx.fillText('● -log(p_t)', padL + 118, padT - 8);
      ctx.fillStyle = th.muted;
      ctx.fillText('ℓ ∈ [-10, +10]', W / 2 - 32, H - 8);
      ctx.fillText('1.0', 14, sy(1) + 4);
      ctx.fillText('4.0', 14, sy(4) + 4);
    }

    lEl.addEventListener('input', updateSig);
    y1Btn.addEventListener('click', function () {
      yTarget = 1;
      y1Btn.className = 'btn btn-sm btn-primary';
      y0Btn.className = 'btn btn-sm';
      updateSig();
    });
    y0Btn.addEventListener('click', function () {
      yTarget = 0;
      y0Btn.className = 'btn btn-sm btn-primary';
      y1Btn.className = 'btn btn-sm';
      updateSig();
    });
    sigPane.querySelectorAll('.cls-preset-l').forEach(function (b) {
      b.addEventListener('click', function () {
        lEl.value = b.getAttribute('data-l');
        updateSig();
      });
    });

    // --- Tab 2: Multi-Class Softmax & Shift-Invariance ---
    smPane.innerHTML =
      '<div class="viz-controls">' +
      '  <div class="viz-field"><label>$\\ell_1$: <strong id="sm-l1-val">2.0</strong></label><input id="sm-l1" type="range" min="-5" max="10" step="0.2" value="2.0" /></div>' +
      '  <div class="viz-field"><label>$\\ell_2$: <strong id="sm-l2-val">1.0</strong></label><input id="sm-l2" type="range" min="-5" max="10" step="0.2" value="1.0" /></div>' +
      '  <div class="viz-field"><label>$\\ell_3$: <strong id="sm-l3-val">0.0</strong></label><input id="sm-l3" type="range" min="-5" max="10" step="0.2" value="0.0" /></div>' +
      '  <div class="viz-field" style="flex:1;min-width:180px;"><label>Global Shift $c$: <strong id="sm-c-val">0</strong></label><input id="sm-c" type="range" min="-50" max="50" step="1" value="0" /></div>' +
      '</div>' +
      '<div id="sm-out"></div>';

    var smL1 = smPane.querySelector('#sm-l1');
    var smL2 = smPane.querySelector('#sm-l2');
    var smL3 = smPane.querySelector('#sm-l3');
    var smC = smPane.querySelector('#sm-c');
    var smOut = smPane.querySelector('#sm-out');

    function stableSoftmax(logits) {
      var m = Math.max.apply(null, logits);
      var exps = logits.map(function (v) { return Math.exp(v - m); });
      var sum = exps.reduce(function (a, b) { return a + b; }, 0);
      return {
        probs: exps.map(function (e) { return e / sum; }),
        lse: m + Math.log(sum),
        maxLogit: m
      };
    }

    function updateSM() {
      var l1 = parseFloat(smL1.value);
      var l2 = parseFloat(smL2.value);
      var l3 = parseFloat(smL3.value);
      var c = parseFloat(smC.value);

      smPane.querySelector('#sm-l1-val').textContent = l1.toFixed(1);
      smPane.querySelector('#sm-l2-val').textContent = l2.toFixed(1);
      smPane.querySelector('#sm-l3-val').textContent = l3.toFixed(1);
      smPane.querySelector('#sm-c-val').textContent = c.toFixed(0);

      var base = stableSoftmax([l1, l2, l3]);
      var shifted = stableSoftmax([l1 + c, l2 + c, l3 + c]);
      var sumProbs = shifted.probs.reduce(function (a, b) { return a + b; }, 0);
      var naiveSumExp = Math.exp(l1 + c) + Math.exp(l2 + c) + Math.exp(l3 + c);
      var colors = ['var(--accent)', 'var(--success)', 'var(--purple)'];

      var barsHtml = shifted.probs.map(function (p, idx) {
        var pct = (p * 100).toFixed(2);
        return '<div style="margin-bottom:10px;">' +
          '<div style="display:flex;justify-content:space-between;font-size:0.86rem;margin-bottom:3px;">' +
          '  <span>Class ' + (idx + 1) + ' ($\\ell_' + (idx + 1) + '+c = ' + ([l1, l2, l3][idx] + c).toFixed(1) + '$)</span>' +
          '  <span><code>p_' + (idx + 1) + ' = ' + p.toFixed(6) + '</code> (' + pct + '%) &nbsp;|&nbsp; unshifted: <code>' + base.probs[idx].toFixed(6) + '</code></span>' +
          '</div>' +
          '<div style="height:18px;background:var(--bg-muted);border:1px solid var(--border);border-radius:6px;overflow:hidden;">' +
          '  <div style="height:100%;width:' + pct + '%;background:' + colors[idx] + ';transition:width 0.12s;"></div>' +
          '</div></div>';
      }).join('');

      smOut.innerHTML =
        '<div class="card" style="padding:14px;background:var(--bg-card);margin-bottom:12px;">' +
        barsHtml +
        '<div style="font-size:0.86rem;margin-top:6px;"><strong>Sum of probabilities:</strong> <code>' + sumProbs.toFixed(12) + '</code> &nbsp;|&nbsp; <strong>Max $|p_{\\text{shifted}} - p_{\\text{base}}|$:</strong> <code>' + Math.max.apply(null, shifted.probs.map(function (p, i) { return Math.abs(p - base.probs[i]); })).toExponential(2) + '</code></div>' +
        '</div>' +
        '<div class="callout callout-success">' +
        '<div><strong>Log-Sum-Exp Trick ($m = \\max_k(\\ell_k + c) = ' + shifted.maxLogit.toFixed(1) + '$):</strong></div>' +
        '<div>$\\text{LSE}(\\ell) = ' + base.lse.toFixed(4) + '$ &nbsp;|&nbsp; $\\text{LSE}(\\ell + c) = \\text{LSE}(\\ell) + c = ' + shifted.lse.toFixed(4) + '$</div>' +
        '<div style="font-size:0.84rem;color:var(--text-muted);margin-top:4px;">Naive $\\sum e^{\\ell_k + c} = $ <code>' + (isFinite(naiveSumExp) ? naiveSumExp.toExponential(3) : 'Infinity (OVERFLOW!)') + '</code>' + (naiveSumExp === 0 ? ' (UNDERFLOW!)' : '') + '</div>' +
        '</div>';
      renderMath(smOut);
    }

    [smL1, smL2, smL3, smC].forEach(function (el) { el.addEventListener('input', updateSM); });
    updateSig();
  }

  /* ========================================================================
     8. Gradient Descent Convergence & Backprop Stepper (Day 3)
     ======================================================================== */
  function renderGdBackprop(container) {
    container.innerHTML =
      '<div class="card">' +
      '<div class="card-header"><h3 class="card-title">Gradient Descent Convergence &amp; Backprop Stepper</h3>' +
      '<span class="badge badge-accent">Day 3 Visualizer</span></div>' +
      '<div class="day-tabs" style="margin-bottom:14px;">' +
      '  <button class="tab-btn active" data-gd-tab="conv">1D GD Convergence Explorer</button>' +
      '  <button class="tab-btn" data-gd-tab="backprop">2-Layer Computation Graph &amp; Backprop</button>' +
      '</div>' +
      '<div id="gd-tab-conv"></div>' +
      '<div id="gd-tab-backprop" class="hidden"></div>' +
      '</div>';

    var tabBtns = container.querySelectorAll('[data-gd-tab]');
    var convPane = container.querySelector('#gd-tab-conv');
    var bpPane = container.querySelector('#gd-tab-backprop');

    tabBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = btn.getAttribute('data-gd-tab');
        tabBtns.forEach(function (b) { b.classList.toggle('active', b === btn); });
        convPane.classList.toggle('hidden', target !== 'conv');
        bpPane.classList.toggle('hidden', target !== 'backprop');
        if (target === 'conv') updateConv();
        else updateBP();
      });
    });

    // --- Tab 1: 1D GD Convergence Explorer ---
    // Data: x = [1, 2], y = [2, 4] => <x, x> = 5, w* = 2
    var xs = [1, 2], ys = [2, 4];
    var xx = 5, wStar = 2, w0 = -1.0;
    var eta1Step = 1 / (2 * xx); // 0.10
    var etaMax = 1 / xx;         // 0.20

    convPane.innerHTML =
      '<div class="viz-controls">' +
      '  <div class="viz-field" style="flex:1;min-width:200px;"><label>Learning Rate $\\eta$: <strong id="gd-eta-val">0.040</strong></label>' +
      '    <input id="gd-eta" type="range" min="0.005" max="0.230" step="0.005" value="0.040" /></div>' +
      '  <div class="viz-field"><label>Steps $T$: <strong id="gd-steps-val">10</strong></label>' +
      '    <input id="gd-steps" type="range" min="1" max="25" step="1" value="10" /></div>' +
      '  <div class="viz-field"><label>Presets</label>' +
      '    <div style="display:flex;gap:6px;flex-wrap:wrap;">' +
      '      <button class="btn btn-sm gd-preset" data-eta="0.020" type="button">Slow Convergence</button>' +
      '      <button class="btn btn-sm btn-success gd-preset" data-eta="0.100" type="button">Exact 1-Step!</button>' +
      '      <button class="btn btn-sm btn-warning gd-preset" data-eta="0.175" type="button">Damped Oscillation</button>' +
      '      <button class="btn btn-sm btn-danger gd-preset" data-eta="0.215" type="button">Divergence!</button>' +
      '    </div></div>' +
      '</div>' +
      '<div class="viz-grid-2">' +
      '  <canvas id="gd-canvas" class="viz-canvas" width="540" height="320"></canvas>' +
      '  <div id="gd-conv-info"></div>' +
      '</div>';

    var gdEtaEl = convPane.querySelector('#gd-eta');
    var gdStepsEl = convPane.querySelector('#gd-steps');
    var gdCanvas = convPane.querySelector('#gd-canvas');
    var gdInfo = convPane.querySelector('#gd-conv-info');

    function loss1D(w) {
      var s = 0;
      for (var i = 0; i < xs.length; i++) {
        var d = w * xs[i] - ys[i];
        s += d * d;
      }
      return s;
    }

    function grad1D(w) {
      var g = 0;
      for (var i = 0; i < xs.length; i++) {
        g += 2 * xs[i] * (w * xs[i] - ys[i]);
      }
      return g;
    }

    function updateConv() {
      var eta = parseFloat(gdEtaEl.value);
      var T = parseInt(gdStepsEl.value, 10);
      convPane.querySelector('#gd-eta-val').textContent = eta.toFixed(3);
      convPane.querySelector('#gd-steps-val').textContent = T;

      var path = [w0];
      var w = w0;
      for (var t = 0; t < T; t++) {
        w = w - eta * grad1D(w);
        path.push(w);
      }

      var factor = 1 - 2 * eta * xx;
      var regime, calloutCls;
      if (Math.abs(eta - eta1Step) < 1e-4) {
        regime = 'Exact 1-Step Convergence! ($1 - 2\\eta\\langle x,x\\rangle = 0$)';
        calloutCls = 'callout-success';
      } else if (eta < eta1Step) {
        regime = 'Monotonic Convergence ($0 < \\eta < \\eta_{\\text{1-step}}$)';
        calloutCls = 'callout-success';
      } else if (eta < etaMax) {
        regime = 'Damped Oscillation ($\\eta_{\\text{1-step}} < \\eta < \\eta_{\\max}$)';
        calloutCls = 'callout-warning';
      } else {
        regime = 'Divergence! ($\\eta \\ge \\eta_{\\max}$)';
        calloutCls = 'callout-warning';
      }

      var finalW = path[path.length - 1];
      gdInfo.innerHTML =
        '<div class="callout">' +
        '<div><strong>Objective:</strong> $\\mathcal{L}(w) = \\sum (wx_i - y_i)^2$ with $x=[1,2], y=[2,4]$</div>' +
        '<div>$\\langle x, x\\rangle = ' + xx + '$ &nbsp;|&nbsp; $w^* = ' + wStar + '$ &nbsp;|&nbsp; $w_0 = ' + w0 + '$</div>' +
        '<div style="margin-top:6px;"><strong>Critical Thresholds:</strong></div>' +
        '<div>$\\eta_{\\text{1-step}} = \\frac{1}{2\\langle x, x\\rangle} = $ <code>' + eta1Step.toFixed(3) + '</code></div>' +
        '<div>$\\eta_{\\max} = \\frac{1}{\\langle x, x\\rangle} = $ <code>' + etaMax.toFixed(3) + '</code></div>' +
        '</div>' +
        '<div class="callout ' + calloutCls + '" style="margin-top:10px;">' +
        '<div><strong>Regime:</strong> ' + regime + '</div>' +
        '<div>Contraction factor $1 - 2\\eta\\langle x,x\\rangle = $ <code>' + factor.toFixed(3) + '</code></div>' +
        '<div>After $T=' + T + '$ steps: $w_T = $ <code>' + fmtNum(finalW) + '</code>, $\\mathcal{L}(w_T) = $ <code>' + fmtNum(loss1D(finalW)) + '</code></div>' +
        '</div>';
      renderMath(gdInfo);

      // Draw Parabola + Trajectory
      var th = getCanvasTheme();
      var ctx = gdCanvas.getContext('2d');
      var W = gdCanvas.width, H = gdCanvas.height;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = th.bg;
      ctx.fillRect(0, 0, W, H);

      var padL = 44, padR = 16, padT = 24, padB = 30;
      var minW = -2.0, maxW = 6.0, maxL = 80;
      function sx(wv) { return padL + ((wv - minW) / (maxW - minW)) * (W - padL - padR); }
      function sy(lv) { return H - padB - (Math.min(maxL, Math.max(0, lv)) / maxL) * (H - padT - padB); }

      ctx.strokeStyle = th.grid;
      ctx.lineWidth = 1;
      [20, 40, 60].forEach(function (lv) {
        ctx.beginPath(); ctx.moveTo(padL, sy(lv)); ctx.lineTo(W - padR, sy(lv)); ctx.stroke();
      });
      ctx.strokeStyle = th.axis;
      ctx.beginPath(); ctx.moveTo(padL, padT); ctx.lineTo(padL, H - padB); ctx.lineTo(W - padR, H - padB); ctx.stroke();

      // Parabola
      ctx.strokeStyle = th.accent;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (var i = 0; i <= 120; i++) {
        var wv = minW + (i / 120) * (maxW - minW);
        var lv = loss1D(wv);
        if (i === 0) ctx.moveTo(sx(wv), sy(lv));
        else ctx.lineTo(sx(wv), sy(lv));
      }
      ctx.stroke();

      // Optimum marker
      ctx.fillStyle = th.success;
      ctx.beginPath(); ctx.arc(sx(wStar), sy(0), 5.5, 0, Math.PI * 2); ctx.fill();

      // Trajectory lines & dots
      ctx.strokeStyle = th.warning;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      path.forEach(function (pw, idx) {
        var cx = Math.max(padL, Math.min(W - padR, sx(pw)));
        var cy = Math.max(padT, Math.min(H - padB, sy(loss1D(pw))));
        if (idx === 0) ctx.moveTo(cx, cy);
        else ctx.lineTo(cx, cy);
      });
      ctx.stroke();

      path.forEach(function (pw, idx) {
        if (pw < minW - 0.5 || pw > maxW + 0.5) return;
        var cx = sx(pw), cy = sy(loss1D(pw));
        if (cy < padT - 4) return;
        ctx.fillStyle = idx === 0 ? th.purple : (idx === path.length - 1 ? th.danger : th.warning);
        ctx.beginPath();
        ctx.arc(cx, cy, idx === 0 || idx === path.length - 1 ? 5 : 3.5, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.font = '11px sans-serif';
      ctx.fillStyle = th.muted;
      ctx.fillText('w* = 2', sx(wStar) - 16, H - 10);
      ctx.fillStyle = th.purple; ctx.fillText('● w0', padL + 8, padT + 12);
      ctx.fillStyle = th.danger; ctx.fillText('● wT', padL + 48, padT + 12);
    }

    gdEtaEl.addEventListener('input', updateConv);
    gdStepsEl.addEventListener('input', updateConv);
    convPane.querySelectorAll('.gd-preset').forEach(function (b) {
      b.addEventListener('click', function () {
        gdEtaEl.value = b.getAttribute('data-eta');
        updateConv();
      });
    });

    // --- Tab 2: Interactive 2-Layer Computation Graph & Backprop Stepper ---
    var bpDefaults = {
      x1: 1.0, x2: -0.5, y: 1.0, eta: 0.5,
      w11: 0.4, w12: -0.3, w21: 0.2, w22: 0.6,
      v1: 0.8, v2: -0.4
    };

    bpPane.innerHTML =
      '<div class="viz-controls">' +
      '  <div class="viz-field"><label>$x_1$</label><input id="bp-x1" type="number" step="0.1" value="1.0" style="width:68px;" /></div>' +
      '  <div class="viz-field"><label>$x_2$</label><input id="bp-x2" type="number" step="0.1" value="-0.5" style="width:68px;" /></div>' +
      '  <div class="viz-field"><label>Target $y$</label><input id="bp-y" type="number" step="0.1" value="1.0" style="width:68px;" /></div>' +
      '  <div class="viz-field"><label>$\\eta$</label><input id="bp-eta" type="number" step="0.1" min="0.01" value="0.5" style="width:68px;" /></div>' +
      '  <div class="viz-field"><label>$W^{(1)}$ ($2\\times 2$)</label>' +
      '    <div style="display:flex;gap:4px;">' +
      '      <input id="bp-w11" type="number" step="0.1" value="0.4" style="width:58px;" />' +
      '      <input id="bp-w12" type="number" step="0.1" value="-0.3" style="width:58px;" />' +
      '      <input id="bp-w21" type="number" step="0.1" value="0.2" style="width:58px;" />' +
      '      <input id="bp-w22" type="number" step="0.1" value="0.6" style="width:58px;" />' +
      '    </div></div>' +
      '  <div class="viz-field"><label>$W^{(2)}$ ($1\\times 2$)</label>' +
      '    <div style="display:flex;gap:4px;">' +
      '      <input id="bp-v1" type="number" step="0.1" value="0.8" style="width:58px;" />' +
      '      <input id="bp-v2" type="number" step="0.1" value="-0.4" style="width:58px;" />' +
      '    </div></div>' +
      '  <div style="display:flex;gap:6px;">' +
      '    <button id="bp-step-btn" class="btn btn-primary btn-sm" type="button">Apply 1 GD Step</button>' +
      '    <button id="bp-reset-btn" class="btn btn-sm" type="button">Reset</button>' +
      '  </div>' +
      '</div>' +
      '<div id="bp-svg-wrap" style="overflow-x:auto;margin-bottom:12px;"></div>' +
      '<div id="bp-details" class="viz-grid-2"></div>';

    var bpIds = ['x1', 'x2', 'y', 'eta', 'w11', 'w12', 'w21', 'w22', 'v1', 'v2'];
    function getBPState() {
      var st = {};
      bpIds.forEach(function (id) {
        st[id] = parseFloat(bpPane.querySelector('#bp-' + id).value) || 0;
      });
      return st;
    }

    function sigm(v) { return 1 / (1 + Math.exp(-v)); }

    function computeBP(st) {
      var z1 = st.w11 * st.x1 + st.w12 * st.x2;
      var z2 = st.w21 * st.x1 + st.w22 * st.x2;
      var a1 = sigm(z1), a2 = sigm(z2);
      var yHat = st.v1 * a1 + st.v2 * a2;
      var loss = (yHat - st.y) * (yHat - st.y);

      var dLossDyHat = 2 * (yHat - st.y);
      var dv1 = dLossDyHat * a1;
      var dv2 = dLossDyHat * a2;
      var da1 = dLossDyHat * st.v1;
      var da2 = dLossDyHat * st.v2;
      var dz1 = da1 * a1 * (1 - a1);
      var dz2 = da2 * a2 * (1 - a2);
      var dw11 = dz1 * st.x1, dw12 = dz1 * st.x2;
      var dw21 = dz2 * st.x1, dw22 = dz2 * st.x2;

      return {
        z: [z1, z2], a: [a1, a2], yHat: yHat, loss: loss,
        dYHat: dLossDyHat, dW2: [dv1, dv2], dA: [da1, da2], dZ: [dz1, dz2],
        dW1: [[dw11, dw12], [dw21, dw22]],
        nextW1: [[st.w11 - st.eta * dw11, st.w12 - st.eta * dw12], [st.w21 - st.eta * dw21, st.w22 - st.eta * dw22]],
        nextW2: [st.v1 - st.eta * dv1, st.v2 - st.eta * dv2]
      };
    }

    function updateBP() {
      var st = getBPState();
      var r = computeBP(st);

      function nodeBox(x, y, title, fwd, bwd) {
        return '<g>' +
          '<rect x="' + x + '" y="' + y + '" width="132" height="72" rx="8" fill="var(--bg-card)" stroke="var(--border-strong)" stroke-width="1.5" />' +
          '<text x="' + (x + 66) + '" y="' + (y + 18) + '" text-anchor="middle" fill="var(--text-heading)" font-size="11.5" font-weight="700">' + title + '</text>' +
          '<text x="' + (x + 66) + '" y="' + (y + 38) + '" text-anchor="middle" fill="var(--accent)" font-size="10.5" font-family="var(--font-mono)">' + fwd + '</text>' +
          '<text x="' + (x + 66) + '" y="' + (y + 58) + '" text-anchor="middle" fill="var(--warning)" font-size="10.5" font-family="var(--font-mono)">' + bwd + '</text>' +
          '</g>';
      }
      function arrow(x1, y1, x2, y2, label) {
        return '<g>' +
          '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="var(--text-muted)" stroke-width="1.6" marker-end="url(#bp-arrow)" />' +
          '<text x="' + ((x1 + x2) / 2) + '" y="' + (y1 - 8) + '" text-anchor="middle" fill="var(--text-muted)" font-size="10">' + label + '</text>' +
          '</g>';
      }

      bpPane.querySelector('#bp-svg-wrap').innerHTML =
        '<svg viewBox="0 0 820 110" style="width:100%;height:auto;background:var(--bg-muted);border:1px solid var(--border);border-radius:8px;padding:6px;">' +
        '<defs><marker id="bp-arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="var(--text-muted)" /></marker></defs>' +
        nodeBox(10, 18, 'Input x', '[' + st.x1.toFixed(2) + ', ' + st.x2.toFixed(2) + ']', 'y = ' + st.y.toFixed(2)) +
        arrow(142, 54, 174, 54, 'W(1)') +
        nodeBox(176, 18, 'z = W(1)x', '[' + r.z[0].toFixed(3) + ', ' + r.z[1].toFixed(3) + ']', '∇z: [' + r.dZ[0].toFixed(3) + ', ' + r.dZ[1].toFixed(3) + ']') +
        arrow(308, 54, 340, 54, 'σ(z)') +
        nodeBox(342, 18, 'a = σ(z)', '[' + r.a[0].toFixed(3) + ', ' + r.a[1].toFixed(3) + ']', '∇a: [' + r.dA[0].toFixed(3) + ', ' + r.dA[1].toFixed(3) + ']') +
        arrow(474, 54, 506, 54, 'W(2)') +
        nodeBox(508, 18, 'ŷ = W(2)a', 'ŷ = ' + r.yHat.toFixed(4), '∂L/∂ŷ = ' + r.dYHat.toFixed(4)) +
        arrow(640, 54, 672, 54, 'MSE') +
        nodeBox(674, 18, 'L = (ŷ-y)²', 'L = ' + r.loss.toFixed(4), 'η = ' + st.eta.toFixed(2)) +
        '</svg>';

      bpPane.querySelector('#bp-details').innerHTML =
        '<div class="callout">' +
        '<div><strong>Backward Gradients:</strong></div>' +
        '<div>$\\frac{\\partial\\mathcal{L}}{\\partial\\hat{y}} = 2(\\hat{y}-y) = $ <code>' + r.dYHat.toFixed(4) + '</code></div>' +
        '<div>$d\\mathbf{W}^{(2)} = \\frac{\\partial\\mathcal{L}}{\\partial\\hat{y}}\\mathbf{a}^\\top = $ <code>[' + r.dW2[0].toFixed(4) + ', ' + r.dW2[1].toFixed(4) + ']</code></div>' +
        '<div>$\\nabla_{\\mathbf{a}} = (\\mathbf{W}^{(2)})^\\top \\frac{\\partial\\mathcal{L}}{\\partial\\hat{y}} = $ <code>[' + r.dA[0].toFixed(4) + ', ' + r.dA[1].toFixed(4) + ']</code></div>' +
        '<div>$\\nabla_{\\mathbf{z}} = \\nabla_{\\mathbf{a}} \\odot \\sigma(\\mathbf{z})(1-\\sigma(\\mathbf{z})) = $ <code>[' + r.dZ[0].toFixed(4) + ', ' + r.dZ[1].toFixed(4) + ']</code></div>' +
        '<div>$d\\mathbf{W}^{(1)} = \\nabla_{\\mathbf{z}}\\mathbf{x}^\\top = $ <code>[[' + r.dW1[0][0].toFixed(4) + ', ' + r.dW1[0][1].toFixed(4) + '], [' + r.dW1[1][0].toFixed(4) + ', ' + r.dW1[1][1].toFixed(4) + ']]</code></div>' +
        '</div>' +
        '<div class="callout callout-success">' +
        '<div><strong>Updated Weights After 1 GD Step ($\\mathbf{W} \\leftarrow \\mathbf{W} - \\eta\\,d\\mathbf{W}$):</strong></div>' +
        '<div>$\\mathbf{W}^{(1)}_{\\text{new}} = $ <code>[[' + r.nextW1[0][0].toFixed(4) + ', ' + r.nextW1[0][1].toFixed(4) + '], [' + r.nextW1[1][0].toFixed(4) + ', ' + r.nextW1[1][1].toFixed(4) + ']]</code></div>' +
        '<div>$\\mathbf{W}^{(2)}_{\\text{new}} = $ <code>[' + r.nextW2[0].toFixed(4) + ', ' + r.nextW2[1].toFixed(4) + ']</code></div>' +
        '</div>';
      renderMath(bpPane);
    }

    bpIds.forEach(function (id) {
      bpPane.querySelector('#bp-' + id).addEventListener('input', updateBP);
    });
    bpPane.querySelector('#bp-step-btn').addEventListener('click', function () {
      var r = computeBP(getBPState());
      bpPane.querySelector('#bp-w11').value = r.nextW1[0][0].toFixed(4);
      bpPane.querySelector('#bp-w12').value = r.nextW1[0][1].toFixed(4);
      bpPane.querySelector('#bp-w21').value = r.nextW1[1][0].toFixed(4);
      bpPane.querySelector('#bp-w22').value = r.nextW1[1][1].toFixed(4);
      bpPane.querySelector('#bp-v1').value = r.nextW2[0].toFixed(4);
      bpPane.querySelector('#bp-v2').value = r.nextW2[1].toFixed(4);
      updateBP();
    });
    bpPane.querySelector('#bp-reset-btn').addEventListener('click', function () {
      bpIds.forEach(function (id) { bpPane.querySelector('#bp-' + id).value = bpDefaults[id]; });
      updateBP();
    });

    updateConv();
  }

  /* ========================================================================
     9. MLP Architecture, Parameter Counter & ReLU Linear Regions (Day 5)
     ======================================================================== */
  function renderMlpRegions(container) {
    container.innerHTML =
      '<div class="card">' +
      '<div class="card-header"><h3 class="card-title">MLP Architecture, Parameter Counter &amp; ReLU Linear Regions</h3>' +
      '<span class="badge badge-accent">Day 5 Visualizer</span></div>' +
      '<div class="viz-controls">' +
      '  <div class="viz-field"><label>$D_0$ (Input): <strong id="mlp-d0-val">2</strong></label><input id="mlp-d0" type="range" min="1" max="5" step="1" value="2" /></div>' +
      '  <div class="viz-field"><label>$D_1$ (Hidden 1): <strong id="mlp-d1-val">4</strong></label><input id="mlp-d1" type="range" min="1" max="8" step="1" value="4" /></div>' +
      '  <div class="viz-field"><label>$D_2$ (Hidden 2): <strong id="mlp-d2-val">3</strong></label><input id="mlp-d2" type="range" min="1" max="8" step="1" value="3" /></div>' +
      '  <div class="viz-field"><label>$D_3$ (Output): <strong id="mlp-d3-val">1</strong></label><input id="mlp-d3" type="range" min="1" max="4" step="1" value="1" /></div>' +
      '  <div class="viz-field"><label>Activation</label>' +
      '    <button id="mlp-relu-btn" class="btn btn-sm btn-success" type="button">ReLU: ON (Piecewise Linear)</button></div>' +
      '</div>' +
      '<div class="viz-grid-2">' +
      '  <div>' +
      '    <div id="mlp-svg-wrap" style="margin-bottom:12px;"></div>' +
      '    <div id="mlp-params"></div>' +
      '  </div>' +
      '  <div>' +
      '    <canvas id="mlp-canvas" class="viz-canvas" width="540" height="320"></canvas>' +
      '    <div id="mlp-region-info" style="margin-top:10px;"></div>' +
      '  </div>' +
      '</div></div>';

    var dEls = [0, 1, 2, 3].map(function (i) { return container.querySelector('#mlp-d' + i); });
    var reluBtn = container.querySelector('#mlp-relu-btn');
    var svgWrap = container.querySelector('#mlp-svg-wrap');
    var paramsDiv = container.querySelector('#mlp-params');
    var canvas = container.querySelector('#mlp-canvas');
    var regionInfo = container.querySelector('#mlp-region-info');
    var useRelu = true;

    function seededVal(seed) {
      var s = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
      return (s - Math.floor(s)) * 2 - 1; // [-1, 1]
    }

    function update() {
      var D = dEls.map(function (el, i) {
        var v = parseInt(el.value, 10);
        container.querySelector('#mlp-d' + i + '-val').textContent = v;
        return v;
      });

      // Parameter breakdown
      var p1 = D[1] * (D[0] + 1);
      var p2 = D[2] * (D[1] + 1);
      var p3 = D[3] * (D[2] + 1);
      var totalParams = p1 + p2 + p3;

      paramsDiv.innerHTML =
        '<div class="callout">' +
        '<div><strong>Layer 1:</strong> $W^{(1)} (' + D[1] + '\\times' + D[0] + '),\\; b^{(1)} (' + D[1] + ',) \\implies ' + D[1] + '(' + D[0] + '+1) = ' + p1 + '$</div>' +
        '<div><strong>Layer 2:</strong> $W^{(2)} (' + D[2] + '\\times' + D[1] + '),\\; b^{(2)} (' + D[2] + ',) \\implies ' + D[2] + '(' + D[1] + '+1) = ' + p2 + '$</div>' +
        '<div><strong>Layer 3:</strong> $W^{(3)} (' + D[3] + '\\times' + D[2] + '),\\; b^{(3)} (' + D[3] + ',) \\implies ' + D[3] + '(' + D[2] + '+1) = ' + p3 + '$</div>' +
        '<div style="margin-top:6px;"><strong>Total Parameters:</strong> $\\sum_{\\ell=1}^3 D_\\ell(D_{\\ell-1}+1) = $ <code>' + totalParams + '</code></div>' +
        '</div>';
      renderMath(paramsDiv);

      // SVG Network Diagram
      var Wsvg = 460, Hsvg = 230;
      var xs = [55, 170, 285, 405];
      var layerColors = ['var(--accent)', 'var(--purple)', 'var(--purple)', 'var(--success)'];
      var layerNames = ['Input D0=' + D[0], 'H1 D1=' + D[1], 'H2 D2=' + D[2], 'Out D3=' + D[3]];
      var coords = D.map(function (count, lIdx) {
        var arr = [];
        var span = Math.min(170, count * 24);
        var startY = (Hsvg - 24) / 2 - span / 2 + 12;
        for (var j = 0; j < count; j++) {
          var cy = count === 1 ? (Hsvg - 24) / 2 + 8 : startY + (j / (count - 1)) * span;
          arr.push({ x: xs[lIdx], y: cy });
        }
        return arr;
      });

      var edgesSvg = '';
      for (var l = 0; l < 3; l++) {
        coords[l].forEach(function (src) {
          coords[l + 1].forEach(function (dst) {
            edgesSvg += '<line x1="' + src.x + '" y1="' + src.y + '" x2="' + dst.x + '" y2="' + dst.y + '" stroke="var(--border-strong)" stroke-width="1" opacity="0.65" />';
          });
        });
      }
      var nodesSvg = '';
      coords.forEach(function (layer, lIdx) {
        nodesSvg += '<text x="' + xs[lIdx] + '" y="16" text-anchor="middle" fill="var(--text-muted)" font-size="10.5" font-weight="600">' + layerNames[lIdx] + '</text>';
        layer.forEach(function (pt) {
          nodesSvg += '<circle cx="' + pt.x + '" cy="' + pt.y + '" r="8" fill="var(--bg-card)" stroke="' + layerColors[lIdx] + '" stroke-width="2" />';
        });
      });

      svgWrap.innerHTML =
        '<svg viewBox="0 0 ' + Wsvg + ' ' + Hsvg + '" style="width:100%;height:auto;background:var(--bg-muted);border:1px solid var(--border);border-radius:8px;">' +
        edgesSvg + nodesSvg + '</svg>';

      // 1D Slice Function f(x) over [-3, 3]
      // Build deterministic weights for D[0] -> D[1] -> D[2] -> D[3]
      function buildLayer(inD, outD, seedBase) {
        var W = [], b = [];
        for (var r = 0; r < outD; r++) {
          W[r] = [];
          for (var c = 0; c < inD; c++) W[r][c] = seededVal(seedBase + r * 13 + c * 7) * 1.4;
          b[r] = seededVal(seedBase + r * 31 + 5) * 1.1;
        }
        return { W: W, b: b };
      }
      var L1 = buildLayer(D[0], D[1], 100);
      var L2 = buildLayer(D[1], D[2], 500);
      var L3 = buildLayer(D[2], D[3], 900);

      function forward1D(xScalar) {
        var h0 = [];
        for (var i = 0; i < D[0]; i++) h0.push(i === 0 ? xScalar : 0.4 * Math.cos(i) * xScalar + 0.2 * i);
        function applyLayer(inp, lay, act) {
          var out = [];
          for (var r = 0; r < lay.W.length; r++) {
            var s = lay.b[r];
            for (var c = 0; c < inp.length; c++) s += lay.W[r][c] * inp[c];
            out.push(act ? Math.max(0, s) : s);
          }
          return out;
        }
        var h1 = applyLayer(h0, L1, useRelu);
        var h2 = applyLayer(h1, L2, useRelu);
        var h3 = applyLayer(h2, L3, false);
        return h3[0];
      }

      var N = 240;
      var minX = -3, maxX = 3;
      var xsPlot = [], ysPlot = [];
      for (var k = 0; k <= N; k++) {
        var xv = minX + (k / N) * (maxX - minX);
        xsPlot.push(xv);
        ysPlot.push(forward1D(xv));
      }

      // Detect hinges (slope changes)
      var hinges = [];
      for (var k2 = 1; k2 < N; k2++) {
        var sPrev = ysPlot[k2] - ysPlot[k2 - 1];
        var sNext = ysPlot[k2 + 1] - ysPlot[k2];
        if (Math.abs(sNext - sPrev) > 1e-4) hinges.push({ x: xsPlot[k2], y: ysPlot[k2] });
      }
      var numRegions = useRelu ? (hinges.length + 1) : 1;

      var minY = Math.min.apply(null, ysPlot), maxY = Math.max.apply(null, ysPlot);
      if (Math.abs(maxY - minY) < 1e-3) { minY -= 1; maxY += 1; }
      var yPad = (maxY - minY) * 0.15;
      minY -= yPad; maxY += yPad;

      var th = getCanvasTheme();
      var ctx = canvas.getContext('2d');
      var Wc = canvas.width, Hc = canvas.height;
      ctx.clearRect(0, 0, Wc, Hc);
      ctx.fillStyle = th.bg;
      ctx.fillRect(0, 0, Wc, Hc);

      var padL = 44, padR = 16, padT = 26, padB = 30;
      function sx(x) { return padL + ((x - minX) / (maxX - minX)) * (Wc - padL - padR); }
      function sy(y) { return Hc - padB - ((y - minY) / (maxY - minY)) * (Hc - padT - padB); }

      ctx.strokeStyle = th.grid;
      ctx.lineWidth = 1;
      [-2, -1, 0, 1, 2].forEach(function (xv) {
        ctx.beginPath(); ctx.moveTo(sx(xv), padT); ctx.lineTo(sx(xv), Hc - padB); ctx.stroke();
      });
      ctx.strokeStyle = th.axis;
      ctx.beginPath(); ctx.moveTo(padL, padT); ctx.lineTo(padL, Hc - padB); ctx.lineTo(Wc - padR, Hc - padB); ctx.stroke();

      ctx.strokeStyle = useRelu ? th.accent : th.warning;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (var k3 = 0; k3 <= N; k3++) {
        if (k3 === 0) ctx.moveTo(sx(xsPlot[k3]), sy(ysPlot[k3]));
        else ctx.lineTo(sx(xsPlot[k3]), sy(ysPlot[k3]));
      }
      ctx.stroke();

      if (useRelu) {
        ctx.fillStyle = th.danger;
        hinges.forEach(function (h) {
          ctx.beginPath(); ctx.arc(sx(h.x), sy(h.y), 3.8, 0, Math.PI * 2); ctx.fill();
        });
      }

      ctx.font = '11px sans-serif';
      ctx.fillStyle = th.text;
      ctx.fillText(useRelu ? 'ReLU ON: Piecewise-Linear Function f(x)' : 'ReLU OFF: Linear Collapse (Single Straight Line!)', padL + 8, padT - 8);
      ctx.fillStyle = th.muted;
      ctx.fillText('1D Input Slice x ∈ [-3, 3]', Wc / 2 - 52, Hc - 8);

      regionInfo.innerHTML =
        '<div class="callout ' + (useRelu ? 'callout-success' : 'callout-warning') + '">' +
        (useRelu
          ? '<strong>ReLU ON:</strong> Observed <strong>' + numRegions + ' linear region(s)</strong> (' + hinges.length + ' hinge kink(s)) on $x\\in[-3,3]$. Adding width $D_1, D_2$ creates more piecewise-linear hinges!'
          : '<strong>Linear Collapse (ReLU OFF):</strong> Without non-linearities, $W^{(3)} W^{(2)} W^{(1)} x = W_{\\text{eff}} x$ collapses to <strong>1 linear region</strong> regardless of depth!') +
        '</div>';
      renderMath(regionInfo);
    }

    dEls.forEach(function (el) { el.addEventListener('input', update); });
    reluBtn.addEventListener('click', function () {
      useRelu = !useRelu;
      reluBtn.textContent = useRelu ? 'ReLU: ON (Piecewise Linear)' : 'ReLU: OFF (Linear Collapse)';
      reluBtn.className = 'btn btn-sm ' + (useRelu ? 'btn-success' : 'btn-warning');
      update();
    });
    update();
  }

  /* ========================================================================
     Public Dispatcher
     ======================================================================== */
  function render(type, container, dayNum, onRecorded) {
    if (!container || !type) return;
    if (type === 'normal-eq') renderNormalEq(container);
    else if (type === 'classification') renderClassification(container);
    else if (type === 'gd-backprop') renderGdBackprop(container);
    else if (type === 'broadcasting') renderBroadcasting(container);
    else if (type === 'mlp-regions') renderMlpRegions(container);
    else if (type === 'conv-pool') renderConvPool(container);
    else if (type === 'optimizers') renderOptimizers(container);
    else if (type === 'focal-metrics') renderFocalMetrics(container);
    else if (type === 'exam-timer') renderExamTimer(container, dayNum, onRecorded);
    else container.innerHTML = '<div class="callout">No interactive visualizer for this day.</div>';
  }

  global.StudyVisualizers = {
    render: render
  };
})(window);
