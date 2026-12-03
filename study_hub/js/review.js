/* ==========================================================================
   SEMT20003 Study Hub — Review My Mistakes (Leitner 5-Box SRS)
   Defines window.StudyReview (no ES module imports)
   ========================================================================== */

(function (global) {
  'use strict';

  var sessionState = {
    includeUnattempted: true,
    dayFilter: 'all',
    queue: [],
    index: 0,
    reviewedCount: 0,
    correctCount: 0
  };

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function buildQueue(days, includeUnattempted, dayFilter) {
    var storage = global.StudyStorage;
    if (!storage) return [];
    var today = storage.todayISO();
    var allItems = storage.collectGradableItems(days);
    var srsMap = storage.getAllSrs();

    var dueOrMistake = [];
    var unattempted = [];

    allItems.forEach(function (item) {
      if (dayFilter !== 'all' && String(item.day) !== String(dayFilter)) return;
      var srs = srsMap[item.itemId];
      var st = storage.getItemStatus(item.itemId);

      if (srs) {
        if (!srs.due || srs.due <= today) {
          dueOrMistake.push({ item: item, srs: srs, status: st, priority: srs.box === 1 ? 0 : 1 });
        }
      } else if (st && !st.correct) {
        dueOrMistake.push({ item: item, srs: null, status: st, priority: 0 });
      } else if (!st && includeUnattempted) {
        unattempted.push({ item: item, srs: null, status: null, priority: 2 });
      }
    });

    dueOrMistake.sort(function (a, b) {
      if (a.priority !== b.priority) return a.priority - b.priority;
      return a.item.day - b.item.day;
    });

    return dueOrMistake.concat(unattempted);
  }

  function getDueCount(days) {
    return buildQueue(days, true, 'all').length;
  }

  function render(main, days, onChromeUpdate, navigateToDay) {
    var storage = global.StudyStorage;
    sessionState.queue = buildQueue(days, sessionState.includeUnattempted, sessionState.dayFilter);
    if (sessionState.index >= sessionState.queue.length) {
      sessionState.index = 0;
    }

    var allGradable = storage.collectGradableItems(days);
    var srsMap = storage.getAllSrs();
    var boxCounts = [0, 0, 0, 0, 0, 0];
    Object.keys(srsMap).forEach(function (k) {
      var b = Number(srsMap[k] && srsMap[k].box) || 1;
      if (b >= 1 && b <= 5) boxCounts[b] += 1;
    });

    main.innerHTML =
      '<div class="page-header">' +
      '  <div>' +
      '    <h1>🔁 Review My Mistakes (Leitner SRS)</h1>' +
      '    <p class="page-subtitle">Boxes 1–5 (intervals 0 / 1 / 2 / 4 / 7 days). Correct advances a box; wrong resets to Box 1.</p>' +
      '  </div>' +
      '  <div class="srs-box-pills">' +
      '    <span class="badge">Box 1 (0d): ' + boxCounts[1] + '</span>' +
      '    <span class="badge">Box 2 (1d): ' + boxCounts[2] + '</span>' +
      '    <span class="badge">Box 3 (2d): ' + boxCounts[3] + '</span>' +
      '    <span class="badge">Box 4 (4d): ' + boxCounts[4] + '</span>' +
      '    <span class="badge badge-success">Box 5 (7d): ' + boxCounts[5] + '</span>' +
      '  </div>' +
      '</div>' +
      '<div class="card filter-bar" style="justify-content:space-between;">' +
      '  <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">' +
      '    <select id="rev-day-filter">' +
      '      <option value="all">All Days (1–10)</option>' +
      (days || []).map(function (d) { return '<option value="' + d.day + '">Day ' + d.day + '</option>'; }).join('') +
      '    </select>' +
      '    <label style="display:inline-flex;align-items:center;gap:6px;font-size:0.86rem;cursor:pointer;">' +
      '      <input type="checkbox" id="rev-include-unattempted" ' + (sessionState.includeUnattempted ? 'checked' : '') + ' />' +
      '      Include unattempted items' +
      '    </label>' +
      '  </div>' +
      '  <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">' +
      '    <span class="badge badge-accent">' + sessionState.queue.length + ' in queue</span>' +
      '    <span class="badge">Session: ' + sessionState.correctCount + '/' + sessionState.reviewedCount + '</span>' +
      '    <span class="badge">' + allGradable.length + ' total gradable</span>' +
      '  </div>' +
      '</div>' +
      '<div id="rev-card-host"></div>';

    var daySel = document.getElementById('rev-day-filter');
    daySel.value = sessionState.dayFilter;
    daySel.addEventListener('change', function () {
      sessionState.dayFilter = daySel.value;
      sessionState.index = 0;
      render(main, days, onChromeUpdate, navigateToDay);
    });

    var unattCb = document.getElementById('rev-include-unattempted');
    unattCb.addEventListener('change', function () {
      sessionState.includeUnattempted = unattCb.checked;
      sessionState.index = 0;
      render(main, days, onChromeUpdate, navigateToDay);
    });

    var host = document.getElementById('rev-card-host');
    if (!sessionState.queue.length) {
      host.innerHTML =
        '<div class="card">' +
        '  <div class="callout callout-success">' +
        '    <strong>All caught up!</strong> No due mistakes or queued items match your filter right now.' +
        '  </div>' +
        '</div>';
      return;
    }

    var entry = sessionState.queue[sessionState.index];
    var item = entry.item;
    var curBox = entry.srs ? entry.srs.box : 1;
    var reasonLabel = entry.srs ? ('Due (Box ' + curBox + ')') : (entry.status ? 'Incorrect Previously' : 'Unattempted');

    var metaBar = document.createElement('div');
    metaBar.className = 'card';
    metaBar.innerHTML =
      '<div class="card-header" style="margin-bottom:0;">' +
      '  <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">' +
      '    <strong>Item ' + (sessionState.index + 1) + ' of ' + sessionState.queue.length + '</strong>' +
      '    <span class="badge badge-accent">Day ' + item.day + '</span>' +
      '    <span class="badge badge-purple">' + escapeHtml(reasonLabel) + '</span>' +
      '    <span class="badge">' + escapeHtml(item.topic) + '</span>' +
      '  </div>' +
      '  <div style="display:flex;gap:8px;flex-wrap:wrap;">' +
      '    <button type="button" id="rev-open-day-btn" class="btn btn-sm">Open in Day ' + item.day + ' ↗</button>' +
      '    <button type="button" id="rev-next-btn" class="btn btn-primary btn-sm flow-next-btn">Next Item (N) →</button>' +
      '  </div>' +
      '</div>' +
      '<div id="rev-srs-banner" class="hidden" style="margin-top:10px;"></div>';
    host.appendChild(metaBar);

    document.getElementById('rev-open-day-btn').addEventListener('click', function () {
      if (typeof navigateToDay === 'function') {
        navigateToDay(item.day, item.kind === 'inline' ? 'notes' : 'practice', item.itemId);
      }
    });

    document.getElementById('rev-next-btn').addEventListener('click', function () {
      sessionState.index = (sessionState.index + 1) % Math.max(1, sessionState.queue.length);
      render(main, days, onChromeUpdate, navigateToDay);
    });

    var quizOpts = {
      kindOverride: 'review',
      onResult: function (isCorrect) {
        var updated = storage.updateSrs(item.itemId, isCorrect);
        sessionState.reviewedCount += 1;
        if (isCorrect) sessionState.correctCount += 1;
        var banner = document.getElementById('rev-srs-banner');
        if (banner) {
          var interval = storage.SRS_INTERVALS[updated.box] || 0;
          banner.className = 'callout ' + (isCorrect ? 'callout-success' : 'callout-warning');
          banner.innerHTML = isCorrect
            ? ('<strong>SRS Advanced:</strong> Box ' + curBox + ' → <strong>Box ' + updated.box + '</strong> (next review in ' + interval + ' day' + (interval === 1 ? '' : 's') + ', ' + updated.due + '). Press <kbd>N</kbd> for next.')
            : ('<strong>SRS Reset:</strong> Moved to <strong>Box 1</strong> (due today for re-testing). Press <kbd>N</kbd> for next.');
          banner.classList.remove('hidden');
        }
        if (typeof onChromeUpdate === 'function') onChromeUpdate();
      }
    };

    var quizEl;
    if (item.kind === 'inline' && global.StudyQuiz.renderInlineQuiz) {
      quizEl = global.StudyQuiz.renderInlineQuiz(item.data, item.day, null, quizOpts);
    } else if (global.StudyQuiz.renderMcqCard) {
      quizEl = global.StudyQuiz.renderMcqCard(item.data, sessionState.index, item.day, null, quizOpts);
    }

    if (quizEl) {
      quizEl.classList.add('is-active');
      host.appendChild(quizEl);
      if (global.StudyQuiz && global.StudyQuiz.renderMath) {
        global.StudyQuiz.renderMath(host);
      }
    }
  }

  global.StudyReview = {
    getDueCount: getDueCount,
    render: render
  };
})(window);
