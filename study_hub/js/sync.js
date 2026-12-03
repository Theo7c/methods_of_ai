/* ==========================================================================
   SEMT20003 Study Hub — Progress Transfer (Deflate + Base64url + QR Sync)
   Defines window.StudySync (no ES module imports)
   ========================================================================== */

(function (global) {
  'use strict';

  var MAX_QR_URL_LEN = 1800;

  function toBase64Url(bytes) {
    var bin = '';
    for (var i = 0; i < bytes.length; i++) {
      bin += String.fromCharCode(bytes[i]);
    }
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function fromBase64Url(str) {
    var b64 = String(str || '').replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    var bin = atob(b64);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    return bytes;
  }

  function streamToBytes(stream) {
    return new Response(stream).arrayBuffer().then(function (buf) {
      return new Uint8Array(buf);
    });
  }

  function encodePayload(obj) {
    var jsonStr = JSON.stringify(obj);
    var rawBytes = new TextEncoder().encode(jsonStr);
    if (typeof global.CompressionStream === 'function') {
      var cs = new global.CompressionStream('deflate');
      var writer = cs.writable.getWriter();
      writer.write(rawBytes);
      writer.close();
      return streamToBytes(cs.readable).then(function (compressed) {
        return 'z1.' + toBase64Url(compressed);
      });
    }
    return Promise.resolve('u1.' + toBase64Url(rawBytes));
  }

  function decodePayload(inputStr) {
    var raw = String(inputStr || '').trim();
    var hashIdx = raw.indexOf('#import=');
    if (hashIdx !== -1) {
      raw = raw.slice(hashIdx + 8);
    }
    if (!raw) return Promise.reject(new Error('Empty share code.'));

    if (raw.charAt(0) === '{') {
      return Promise.resolve(JSON.parse(raw));
    }

    if (raw.indexOf('z1.') === 0) {
      if (typeof global.DecompressionStream !== 'function') {
        return Promise.reject(new Error('DecompressionStream is not supported in this browser.'));
      }
      var compBytes = fromBase64Url(raw.slice(3));
      var ds = new global.DecompressionStream('deflate');
      var writer = ds.writable.getWriter();
      writer.write(compBytes);
      writer.close();
      return streamToBytes(ds.readable).then(function (plain) {
        return JSON.parse(new TextDecoder().decode(plain));
      });
    }

    if (raw.indexOf('u1.') === 0) {
      var uBytes = fromBase64Url(raw.slice(3));
      return Promise.resolve(JSON.parse(new TextDecoder().decode(uBytes)));
    }

    return Promise.reject(new Error('Unrecognized share code format.'));
  }

  function buildShareBundle() {
    var storage = global.StudyStorage;
    var fullState = storage.getRawState();
    var baseUrl = global.location.href.split('#')[0];

    return encodePayload(fullState).then(function (fullCode) {
      var fullUrl = baseUrl + '#import=' + fullCode;
      if (fullUrl.length <= MAX_QR_URL_LEN) {
        return {
          fullCode: fullCode,
          fullUrl: fullUrl,
          qrUrl: fullUrl,
          trimmed: false
        };
      }

      // Trim history progressively so QR stays scannable
      var limits = [30, 10, 0];
      var chain = Promise.resolve(null);
      limits.forEach(function (lim) {
        chain = chain.then(function (found) {
          if (found) return found;
          var trimmedState = Object.assign({}, fullState, {
            history: lim > 0 ? (fullState.history || []).slice(-lim) : []
          });
          return encodePayload(trimmedState).then(function (code) {
            var url = baseUrl + '#import=' + code;
            if (url.length <= MAX_QR_URL_LEN || lim === 0) {
              return {
                fullCode: fullCode,
                fullUrl: fullUrl,
                qrUrl: url,
                trimmed: true,
                qrHistoryCount: trimmedState.history.length
              };
            }
            return null;
          });
        });
      });
      return chain;
    });
  }

  function renderQrInto(container, urlStr) {
    if (!container) return;
    if (typeof global.qrcode !== 'function') {
      container.innerHTML = '<div class="callout callout-warning">QR library unavailable offline — use the copy-paste share code below.</div>';
      return;
    }
    try {
      var qr = global.qrcode(0, 'L');
      qr.addData(urlStr);
      qr.make();
      container.innerHTML = qr.createSvgTag(4, 2);
      var svg = container.querySelector('svg');
      if (svg) {
        svg.style.maxWidth = '220px';
        svg.style.height = 'auto';
        svg.style.background = '#ffffff';
        svg.style.padding = '8px';
        svg.style.borderRadius = '8px';
      }
    } catch (e) {
      container.innerHTML = '<div class="callout callout-warning">Payload too large for QR (' + e.message + '). Use the copy-paste code below.</div>';
    }
  }

  function confirmAndMerge(parsed, confirmModalFn, onMerged) {
    var histLen = Array.isArray(parsed.history) ? parsed.history.length : 0;
    var daysLen = Array.isArray(parsed.completedDays) ? parsed.completedDays.length : 0;
    var itemsLen = parsed.itemStatus ? Object.keys(parsed.itemStatus).length : 0;
    var msg = 'Merge incoming progress? This will union ' + histLen + ' history entries, ' +
      daysLen + ' completed days, and ' + itemsLen + ' item statuses (keeping the most recent status for each item).';

    confirmModalFn('Import & Merge Progress', msg, 'Merge Progress', function () {
      var res = global.StudyStorage.mergeState(parsed);
      if (typeof onMerged === 'function') onMerged(res);
    });
  }

  function checkHashImport(confirmModalFn, onMerged) {
    var h = global.location.hash || '';
    if (h.indexOf('#import=') !== 0) return;
    var code = h.slice(8);
    decodePayload(code)
      .then(function (parsed) {
        try {
          history.replaceState(null, '', global.location.pathname + global.location.search);
        } catch (_e) {
          global.location.hash = '';
        }
        confirmAndMerge(parsed, confirmModalFn, onMerged);
      })
      .catch(function (err) {
        console.warn('Invalid #import= payload:', err);
      });
  }

  function openSyncModal(onMerged) {
    var backdrop = document.getElementById('modal-backdrop');
    var titleEl = document.getElementById('modal-title');
    var bodyEl = document.getElementById('modal-body');
    var actionsEl = document.getElementById('modal-actions');
    if (!backdrop || !titleEl || !bodyEl || !actionsEl) return;

    titleEl.textContent = '📱 Share / Transfer Progress';
    bodyEl.innerHTML =
      '<div class="sync-modal-grid">' +
      '  <div>' +
      '    <div style="font-weight:600;margin-bottom:6px;">Scan QR on Phone / Another Device</div>' +
      '    <div id="sync-qr-box" class="sync-qr-box"><div class="spinner"></div></div>' +
      '    <div id="sync-qr-note" style="font-size:0.78rem;color:var(--text-muted);margin-top:6px;"></div>' +
      '  </div>' +
      '  <div>' +
      '    <div style="font-weight:600;margin-bottom:6px;">Full Compressed Share Code</div>' +
      '    <textarea id="sync-code-out" class="quiz-text-input" rows="3" readonly style="width:100%;font-size:0.75rem;"></textarea>' +
      '    <div style="display:flex;gap:8px;margin-top:6px;flex-wrap:wrap;">' +
      '      <button type="button" id="sync-copy-code-btn" class="btn btn-sm">📋 Copy Code</button>' +
      '      <button type="button" id="sync-copy-url-btn" class="btn btn-sm">🔗 Copy Import URL</button>' +
      '    </div>' +
      '    <hr style="border:0;border-top:1px solid var(--border);margin:12px 0;" />' +
      '    <div style="font-weight:600;margin-bottom:6px;">Import &amp; Merge Share Code</div>' +
      '    <textarea id="sync-code-in" class="quiz-text-input" rows="2" placeholder="Paste share code or #import=... URL" style="width:100%;font-size:0.75rem;"></textarea>' +
      '    <button type="button" id="sync-import-btn" class="btn btn-primary btn-sm" style="margin-top:6px;">Merge Code</button>' +
      '    <div id="sync-import-status" style="font-size:0.8rem;margin-top:6px;"></div>' +
      '  </div>' +
      '</div>';

    actionsEl.innerHTML = '';
    var closeBtn = document.createElement('button');
    closeBtn.className = 'btn btn-sm';
    closeBtn.textContent = 'Close';
    closeBtn.addEventListener('click', function () {
      backdrop.classList.add('hidden');
    });
    actionsEl.appendChild(closeBtn);
    backdrop.classList.remove('hidden');

    buildShareBundle().then(function (bundle) {
      var outEl = document.getElementById('sync-code-out');
      var qrBox = document.getElementById('sync-qr-box');
      var noteEl = document.getElementById('sync-qr-note');
      if (outEl) outEl.value = bundle.fullCode;
      renderQrInto(qrBox, bundle.qrUrl);
      if (noteEl) {
        noteEl.textContent = bundle.trimmed
          ? ('QR trimmed to recent ' + bundle.qrHistoryCount + ' history entries to fit; use Copy Code for full history.')
          : ('Full state encoded (' + bundle.qrUrl.length + ' chars).');
      }

      var copyCodeBtn = document.getElementById('sync-copy-code-btn');
      if (copyCodeBtn && navigator.clipboard) {
        copyCodeBtn.addEventListener('click', function () {
          navigator.clipboard.writeText(bundle.fullCode);
          copyCodeBtn.textContent = '✓ Copied Code';
        });
      }
      var copyUrlBtn = document.getElementById('sync-copy-url-btn');
      if (copyUrlBtn && navigator.clipboard) {
        copyUrlBtn.addEventListener('click', function () {
          navigator.clipboard.writeText(bundle.fullUrl);
          copyUrlBtn.textContent = '✓ Copied URL';
        });
      }
    });

    document.getElementById('sync-import-btn').addEventListener('click', function () {
      var val = document.getElementById('sync-code-in').value;
      var statusEl = document.getElementById('sync-import-status');
      decodePayload(val)
        .then(function (parsed) {
          var res = global.StudyStorage.mergeState(parsed);
          if (statusEl) {
            statusEl.innerHTML = '<span style="color:var(--success);">✓ Merged +' + res.addedHistory + ' history entries (' + res.completedDays + ' days completed).</span>';
          }
          if (typeof onMerged === 'function') onMerged(res);
        })
        .catch(function (err) {
          if (statusEl) {
            statusEl.innerHTML = '<span style="color:var(--danger);">✕ ' + err.message + '</span>';
          }
        });
    });
  }

  global.StudySync = {
    encodePayload: encodePayload,
    decodePayload: decodePayload,
    checkHashImport: checkHashImport,
    openSyncModal: openSyncModal
  };
})(window);
