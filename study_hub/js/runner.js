/* ==========================================================================
   SEMT20003 Study Hub — Interactive Python / PyTorch Code Cell Runner
   Defines window.StudyRunner (no ES module imports)
   ========================================================================== */

(function (global) {
  'use strict';

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function autoResizeTextarea(ta) {
    ta.style.height = 'auto';
    var lines = Math.max(2, ta.value.split('\n').length);
    var minH = Math.max(64, lines * 20 + 18);
    ta.style.height = Math.max(minH, ta.scrollHeight) + 'px';
  }

  var PYODIDE_VERSION = 'v0.26.4';
  var PYODIDE_BASE = 'https://cdn.jsdelivr.net/pyodide/' + PYODIDE_VERSION + '/full/';
  var PYODIDE_ENGINE_LABEL = 'Pyodide (In-Browser) + NumPy PyTorch-Compat';
  var SHIM_FILES = [
    { url: 'py_shims/torch/__init__.py', dest: '/home/pyodide/torch/__init__.py' },
    { url: 'py_shims/torch/linalg.py', dest: '/home/pyodide/torch/linalg.py' },
    { url: 'py_shims/torch/nn/__init__.py', dest: '/home/pyodide/torch/nn/__init__.py' },
    { url: 'py_shims/torch/nn/functional.py', dest: '/home/pyodide/torch/nn/functional.py' },
    { url: 'py_shims/torch/optim/__init__.py', dest: '/home/pyodide/torch/optim/__init__.py' }
  ];

  var PYTHON_RUNNER_BOOTSTRAP = [
    'import sys, io, json, time, base64, traceback, contextlib',
    "if '/home/pyodide' not in sys.path:",
    "    sys.path.insert(0, '/home/pyodide')",
    'import matplotlib',
    "matplotlib.use('Agg', force=True)",
    'import matplotlib.pyplot as plt',
    'import torch',
    '_STUDY_SESSIONS = {}',
    'def _study_exec(code, session_id):',
    "    plt.close('all')",
    '    stdout_buf = io.StringIO()',
    '    stderr_buf = io.StringIO()',
    '    if session_id:',
    '        env = _STUDY_SESSIONS.setdefault(session_id, {})',
    '    else:',
    '        env = {}',
    "    env.setdefault('__name__', '__main__')",
    '    ok = True',
    '    t0 = time.perf_counter()',
    '    with contextlib.redirect_stdout(stdout_buf), contextlib.redirect_stderr(stderr_buf):',
    '        try:',
    "            compiled = compile(code, '<cell>', 'exec')",
    '            exec(compiled, env)',
    '        except Exception:',
    '            ok = False',
    '            traceback.print_exc(file=stderr_buf)',
    '    images = []',
    '    for fignum in plt.get_fignums():',
    '        fig = plt.figure(fignum)',
    '        buf = io.BytesIO()',
    "        fig.savefig(buf, format='png', bbox_inches='tight', dpi=120)",
    '        buf.seek(0)',
    "        images.append(base64.b64encode(buf.read()).decode('ascii'))",
    "    plt.close('all')",
    '    duration_ms = int((time.perf_counter() - t0) * 1000)',
    '    return json.dumps({',
    "        'ok': ok,",
    "        'stdout': stdout_buf.getvalue(),",
    "        'stderr': stderr_buf.getvalue(),",
    "        'images': images,",
    "        'durationMs': duration_ms,",
    "        'engine': " + JSON.stringify(PYODIDE_ENGINE_LABEL),
    '    })'
  ].join('\n');

  var forcePyodide = false;
  var pyodidePromise = null;
  var pyodideInstance = null;
  var statusListeners = [];

  function shouldUsePyodide() {
    if (forcePyodide) return true;
    if (global.STUDY_HUB_CONFIG && global.STUDY_HUB_CONFIG.staticDeploy) return true;
    var host = global.location && global.location.hostname;
    if (host && host !== '127.0.0.1' && host !== 'localhost') return true;
    return false;
  }

  function getStatus() {
    if (!shouldUsePyodide()) return 'local';
    if (pyodideInstance) return 'ready';
    if (pyodidePromise) return 'loading';
    return 'idle';
  }

  function notifyStatus() {
    var st = getStatus();
    statusListeners.forEach(function (cb) {
      try { cb(st); } catch (_) {}
    });
  }

  function onStatusChange(cb) {
    if (typeof cb !== 'function') return function () {};
    statusListeners.push(cb);
    return function () {
      statusListeners = statusListeners.filter(function (fn) { return fn !== cb; });
    };
  }

  function preload(force) {
    if (!shouldUsePyodide()) return Promise.resolve(null);
    if (pyodideInstance) return Promise.resolve(pyodideInstance);
    if (!force && navigator && navigator.connection && navigator.connection.saveData) {
      return Promise.resolve(null);
    }
    return ensurePyodide().catch(function () {
      return null;
    });
  }

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      if (typeof global.loadPyodide === 'function') {
        resolve();
        return;
      }
      var script = document.createElement('script');
      script.src = src;
      script.async = true;
      script.onload = function () { resolve(); };
      script.onerror = function () { reject(new Error('Failed to load ' + src)); };
      document.head.appendChild(script);
    });
  }

  function isHtmlResponse(resp, text) {
    var ct = (resp.headers && resp.headers.get('content-type')) || '';
    if (ct.toLowerCase().indexOf('text/html') !== -1) return true;
    return /^\s*(<!doctype\s+html|<html\b)/i.test(String(text || ''));
  }

  function fetchPythonShim(url) {
    return fetch(url).then(function (resp) {
      if (!resp.ok) throw new Error('Failed to fetch shim ' + url + ' (HTTP ' + resp.status + ')');
      return resp.text().then(function (text) {
        if (!isHtmlResponse(resp, text)) return text;
        var bustUrl = url + (url.indexOf('?') === -1 ? '?v=' : '&v=') + Date.now();
        return fetch(bustUrl, { cache: 'reload' }).then(function (retryResp) {
          if (!retryResp.ok) throw new Error('Failed to fetch shim ' + url + ' (HTTP ' + retryResp.status + ')');
          return retryResp.text().then(function (retryText) {
            if (isHtmlResponse(retryResp, retryText)) {
              throw new Error('Received HTML instead of Python shim for ' + url + '. Hard-refresh (Ctrl+F5) and retry.');
            }
            return retryText;
          });
        });
      });
    });
  }

  function ensurePyodide(onStatus) {
    if (pyodideInstance) return Promise.resolve(pyodideInstance);
    if (onStatus) {
      onStatus('Loading in-browser Python (Pyodide + NumPy + Matplotlib)... first run takes ~10s');
    }
    if (pyodidePromise) return pyodidePromise;

    pyodidePromise = loadScript(PYODIDE_BASE + 'pyodide.js')
      .then(function () {
        return global.loadPyodide({ indexURL: PYODIDE_BASE });
      })
      .then(function (pyodide) {
        return pyodide.loadPackage(['numpy', 'matplotlib']).then(function () {
          return pyodide;
        });
      })
      .then(function (pyodide) {
        return Promise.all(SHIM_FILES.map(function (item) {
          return fetchPythonShim(item.url).then(function (text) {
            return { dest: item.dest, text: text };
          });
        })).then(function (loadedShims) {
          pyodide.FS.mkdirTree('/home/pyodide/torch');
          pyodide.FS.mkdirTree('/home/pyodide/torch/nn');
          pyodide.FS.mkdirTree('/home/pyodide/torch/optim');
          loadedShims.forEach(function (item) {
            pyodide.FS.writeFile(item.dest, item.text);
          });
          return pyodide.runPythonAsync(PYTHON_RUNNER_BOOTSTRAP).then(function () {
            pyodideInstance = pyodide;
            notifyStatus();
            return pyodide;
          });
        });
      })
      .catch(function (err) {
        pyodidePromise = null;
        notifyStatus();
        throw err;
      });

    notifyStatus();
    return pyodidePromise;
  }

  function runViaPyodide(code, sessionId, onStatus) {
    return ensurePyodide(onStatus).then(function (pyodide) {
      if (onStatus) {
        onStatus('Executing in browser (Pyodide)...');
      }
      pyodide.globals.set('_study_req_code', String(code || ''));
      pyodide.globals.set('_study_req_sid', sessionId || '');
      return pyodide.runPythonAsync('_study_exec(_study_req_code, _study_req_sid)');
    }).then(function (jsonStr) {
      return JSON.parse(jsonStr);
    });
  }

  function runPython(code, sessionId, onStatus) {
    if (shouldUsePyodide()) {
      return runViaPyodide(code, sessionId, onStatus);
    }
    return fetch('/api/run-python', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: code, sessionId: sessionId || null })
    }).then(function (resp) {
      if (!resp.ok) {
        forcePyodide = true;
        return runViaPyodide(code, sessionId, onStatus);
      }
      return resp.json();
    }).catch(function () {
      forcePyodide = true;
      return runViaPyodide(code, sessionId, onStatus);
    });
  }

  function clearPyodideSession(sessionId) {
    if (pyodideInstance && sessionId) {
      pyodideInstance.globals.set('_study_reset_sid', sessionId);
      pyodideInstance.runPython('_STUDY_SESSIONS.pop(_study_reset_sid, None)');
    }
    return Promise.resolve({ ok: true });
  }

  function resetKernel(sessionId) {
    if (shouldUsePyodide()) {
      return clearPyodideSession(sessionId);
    }
    return fetch('/api/reset-kernel', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId: sessionId || '' })
    }).then(function (resp) {
      if (!resp.ok) {
        forcePyodide = true;
        return clearPyodideSession(sessionId);
      }
      return resp.json();
    }).catch(function () {
      forcePyodide = true;
      return clearPyodideSession(sessionId);
    });
  }

  function createCell(opts) {
    var options = opts || {};
    var initialCode = String(options.code || '').replace(/\r\n/g, '\n');
    var sessionId = options.sessionId || null;
    var label = options.label || (sessionId ? 'Notebook Cell' : 'Python / PyTorch');

    var wrap = document.createElement('div');
    wrap.className = 'code-cell';

    var toolbar = document.createElement('div');
    toolbar.className = 'code-cell-toolbar';
    toolbar.innerHTML =
      '<div class="code-cell-meta">' +
      '<span class="badge badge-accent">' + escapeHtml(label) + '</span>' +
      '<span class="code-cell-hint">Shift+Enter to run</span>' +
      '</div>' +
      '<div class="code-cell-actions">' +
      '<button type="button" class="btn btn-primary btn-sm run-cell-btn">▶ Run</button>' +
      '<button type="button" class="btn btn-sm reset-cell-btn" title="Restore original code">↺ Reset</button>' +
      '<button type="button" class="btn btn-sm copy-cell-btn" title="Copy code">📋 Copy</button>' +
      '<button type="button" class="btn btn-sm clear-cell-btn" title="Clear output">Clear</button>' +
      '</div>';
    wrap.appendChild(toolbar);

    var editor = document.createElement('textarea');
    editor.className = 'code-editor';
    editor.spellcheck = false;
    editor.value = initialCode;
    wrap.appendChild(editor);

    setTimeout(function () { autoResizeTextarea(editor); }, 0);
    editor.addEventListener('input', function () { autoResizeTextarea(editor); });

    editor.addEventListener('keydown', function (e) {
      if (e.key === 'Tab') {
        e.preventDefault();
        var start = editor.selectionStart;
        var end = editor.selectionEnd;
        editor.value = editor.value.substring(0, start) + '    ' + editor.value.substring(end);
        editor.selectionStart = editor.selectionEnd = start + 4;
        autoResizeTextarea(editor);
      } else if (e.key === 'Enter' && (e.shiftKey || e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        execute();
      }
    });

    var outputBox = document.createElement('div');
    outputBox.className = 'code-output hidden';
    wrap.appendChild(outputBox);

    var runBtn = toolbar.querySelector('.run-cell-btn');
    var resetBtn = toolbar.querySelector('.reset-cell-btn');
    var copyBtn = toolbar.querySelector('.copy-cell-btn');
    var clearBtn = toolbar.querySelector('.clear-cell-btn');

    function setStatus(msg) {
      outputBox.classList.remove('hidden');
      outputBox.innerHTML = '<div class="code-output-status">' + escapeHtml(msg) + '</div>';
    }

    function execute() {
      runBtn.disabled = true;
      runBtn.textContent = 'Running...';
      setStatus(shouldUsePyodide() ? 'Executing in browser (Pyodide)...' : 'Executing locally...');

      return runPython(editor.value, sessionId, setStatus)
        .then(function (res) {
          var statusCls = res.ok ? 'badge-success' : 'badge-danger';
          var statusText = res.ok ? '✓ Executed' : '✕ Error';
          var html =
            '<div class="code-output-header">' +
            '<span class="badge ' + statusCls + '">' + statusText + '</span>' +
            '<span class="badge">' + escapeHtml(res.durationMs + ' ms') + '</span>' +
            (res.engine ? '<span class="badge badge-purple">' + escapeHtml(res.engine) + '</span>' : '') +
            '</div>';

          if (res.stdout) {
            html += '<pre class="code-stdout">' + escapeHtml(res.stdout) + '</pre>';
          }
          if (res.stderr) {
            html += '<pre class="code-stderr">' + escapeHtml(res.stderr) + '</pre>';
          }
          if (res.images && res.images.length) {
            html += '<div class="code-plots">' +
              res.images.map(function (b64) {
                return '<img class="code-plot-img" src="data:image/png;base64,' + b64 + '" alt="Matplotlib plot output" />';
              }).join('') +
              '</div>';
          }
          if (!res.stdout && !res.stderr && (!res.images || !res.images.length)) {
            html += '<div class="code-output-empty">(No stdout or plot output)</div>';
          }
          outputBox.innerHTML = html;
          return res;
        })
        .catch(function (err) {
          outputBox.innerHTML =
            '<pre class="code-stderr">Python execution failed (' + escapeHtml(err.message) + ').\n' +
            'If running offline or behind a strict firewall, launch via start_study_hub.py or check network access to cdn.jsdelivr.net.</pre>';
          return { ok: false };
        })
        .finally(function () {
          runBtn.disabled = false;
          runBtn.textContent = '▶ Run';
        });
    }

    runBtn.addEventListener('click', execute);

    resetBtn.addEventListener('click', function () {
      editor.value = initialCode;
      autoResizeTextarea(editor);
    });

    copyBtn.addEventListener('click', function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(editor.value).then(function () {
          copyBtn.textContent = '✓ Copied';
          setTimeout(function () { copyBtn.textContent = '📋 Copy'; }, 1400);
        });
      }
    });

    clearBtn.addEventListener('click', function () {
      outputBox.classList.add('hidden');
      outputBox.innerHTML = '';
    });

    wrap._runCell = execute;
    return wrap;
  }

  function upgradeMarkdownCodeBlocks(container, sessionId) {
    if (!container) return;
    var pres = container.querySelectorAll('pre');
    pres.forEach(function (pre) {
      var codeEl = pre.querySelector('code');
      if (!codeEl) return;
      var cls = codeEl.className || '';
      if (cls.indexOf('language-python') !== -1 || cls.indexOf('language-py') !== -1 || (!cls && /import\s+torch|def\s+|print\(|=\s*torch\./.test(codeEl.textContent))) {
        var cell = createCell({
          code: codeEl.textContent,
          sessionId: sessionId || null,
          label: 'Runnable Python'
        });
        pre.parentNode.replaceChild(cell, pre);
      }
    });
  }

  function scheduleIdlePreload() {
    if (!shouldUsePyodide()) return;
    var trigger = function () { preload(false); };
    if (typeof global.requestIdleCallback === 'function') {
      global.requestIdleCallback(trigger, { timeout: 3000 });
    } else {
      global.setTimeout(trigger, 1800);
    }
  }

  if (global.addEventListener) {
    if (document.readyState === 'complete') {
      scheduleIdlePreload();
    } else {
      global.addEventListener('load', scheduleIdlePreload, { once: true });
    }
  }

  global.StudyRunner = {
    createCell: createCell,
    upgradeMarkdownCodeBlocks: upgradeMarkdownCodeBlocks,
    runPython: runPython,
    resetKernel: resetKernel,
    preload: preload,
    getStatus: getStatus,
    onStatusChange: onStatusChange
  };
})(window);
