/* ==========================================================================
   SEMT20003 Study Hub — Review My Mistakes (Leitner 5-Box SRS)
   Defines window.StudyReview (no ES module imports)
   ========================================================================== */

(function (global) {
  'use strict';

  var sessionState = {
    includeUnattempted: true,
    dayFilter: 'all',
    studyAhead: false,
    lastAnsweredId: null,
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

  function buildQueue(days, includeUnattempted, dayFilter, studyAhead) {
    var storage = global.StudyStorage;
    if (!storage) return [];
    var now = Date.now();
    var allItems = storage.collectGradableItems(days);
    var srsMap = storage.getAllSrs();

    var dueOrMistake = [];
    var unattempted = [];

    allItems.forEach(function (item) {
      if (dayFilter !== 'all' && String(item.day) !== String(dayFilter)) return;
      var srs = srsMap[item.itemId];
      var st = storage.getItemStatus(item.itemId);

      if (srs) {
        if (storage.isDueNow(srs, now)) {
          dueOrMistake.push({
            item: item,
            srs: srs,
            status: st,
            priority: srs.box === 1 ? 0 : 1,
            dueMs: storage.parseDueMs(srs)
          });
        } else if (studyAhead) {
          dueOrMistake.push({
            item: item,
            srs: srs,
            status: st,
            priority: 1.5,
            dueMs: storage.parseDueMs(srs),
            isAhead: true
          });
        }
      } else if (st && !st.correct) {
        dueOrMistake.push({ item: item, srs: null, status: st, priority: 0, dueMs: 0 });
      } else if (!st && includeUnattempted) {
        unattempted.push({ item: item, srs: null, status: null, priority: 2, dueMs: 0 });
      }
    });

    dueOrMistake.sort(function (a, b) {
      if (a.priority !== b.priority) return a.priority - b.priority;
      if (a.dueMs !== b.dueMs) return a.dueMs - b.dueMs;
      return a.item.day - b.item.day;
    });

    return dueOrMistake.concat(unattempted);
  }

  function getDueCount(days) {
    return buildQueue(days, false, 'all', false).length;
  }

  function findSoonestUpcoming(days, dayFilter) {
    var storage = global.StudyStorage;
    if (!storage) return null;
    var now = Date.now();
    var allItems = storage.collectGradableItems(days);
    var srsMap = storage.getAllSrs();
    var best = null;
    var bestMs = Infinity;
    allItems.forEach(function (item) {
      if (dayFilter !== 'all' && String(item.day) !== String(dayFilter)) return;
      var srs = srsMap[item.itemId];
      if (!srs || storage.isDueNow(srs, now)) return;
      var ms = storage.parseDueMs(srs);
      if (ms > now && ms < bestMs) {
        bestMs = ms;
        best = srs;
      }
    });
    return best;
  }

  function render(main, days, onChromeUpdate, navigateToDay) {
    var storage = global.StudyStorage;
    sessionState.lastAnsweredId = null;
    sessionState.queue = buildQueue(days, sessionState.includeUnattempted, sessionState.dayFilter, sessionState.studyAhead);
    if (sessionState.index >= sessionState.queue.length) {
      sessionState.index = 0;
    }

    var allGradable = storage.collectGradableItems(days);
    var srsMap = storage.getAllSrs();
    var boxCounts = [0, 0, 0, 0, 0, 0, 0];
    Object.keys(srsMap).forEach(function (k) {
      var b = Number(srsMap[k] && srsMap[k].box) || 1;
      if (b >= 1 && b <= 6) boxCounts[b] += 1;
    });

    main.innerHTML =
      '<div class="page-header">' +
      '  <div>' +
      '    <h1>🔁 Review My Mistakes (Leitner SRS)</h1>' +
      '    <p class="page-subtitle">Boxes 1–6 (10m → 2h → 1d → 2d → 4d → 7d). Correct advances a box; wrong resets to Box 1 (10m).</p>' +
      '  </div>' +
      '  <div class="srs-box-pills">' +
      '    <span class="badge">Box 1 (10m): ' + boxCounts[1] + '</span>' +
      '    <span class="badge">Box 2 (2h): ' + boxCounts[2] + '</span>' +
      '    <span class="badge">Box 3 (1d): ' + boxCounts[3] + '</span>' +
      '    <span class="badge">Box 4 (2d): ' + boxCounts[4] + '</span>' +
      '    <span class="badge">Box 5 (4d): ' + boxCounts[5] + '</span>' +
      '    <span class="badge badge-success">Box 6 (7d): ' + boxCounts[6] + '</span>' +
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
      (sessionState.studyAhead ? '<button type="button" id="rev-exit-ahead-btn" class="btn btn-sm">Exit Study Ahead</button>' : '') +
      '  </div>' +
      '  <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">' +
      '    <span class="badge badge-accent">' + sessionState.queue.length + ' in queue</span>' +
      '    <span class="badge">Session: ' + sessionState.correctCount + '/' + sessionState.reviewedCount + '</span>' +
      '    <span class="badge">' + allGradable.length + ' total gradable</span>' +
      '  </div>' +
      '</div>' +
      '<div id="rev-card-host"></div>';

    var exitAheadBtn = document.getElementById('rev-exit-ahead-btn');
    if (exitAheadBtn) {
      exitAheadBtn.addEventListener('click', function () {
        sessionState.studyAhead = false;
        sessionState.index = 0;
        render(main, days, onChromeUpdate, navigateToDay);
      });
    }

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
      var soonest = findSoonestUpcoming(days, sessionState.dayFilter);
      var soonText = soonest ? (' Next review due <strong>' + escapeHtml(storage.formatDueRelative(soonest)) + '</strong>.') : '';
      host.innerHTML =
        '<div class="card">' +
        '  <div class="callout callout-success" style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">' +
        '    <div><strong>All caught up!</strong> No due mistakes or queued items match your filter right now.' + soonText + '</div>' +
        (soonest ? '<button type="button" id="rev-study-ahead-btn" class="btn btn-sm btn-primary">Study Ahead Now →</button>' : '') +
        '  </div>' +
        '</div>';
      var aheadBtn = document.getElementById('rev-study-ahead-btn');
      if (aheadBtn) {
        aheadBtn.addEventListener('click', function () {
          sessionState.studyAhead = true;
          sessionState.index = 0;
          render(main, days, onChromeUpdate, navigateToDay);
        });
      }
      return;
    }

    var entry = sessionState.queue[sessionState.index];
    var item = entry.item;
    var curBox = entry.srs ? entry.srs.box : 1;
    var reasonLabel = entry.isAhead
      ? ('Ahead · Box ' + curBox + ' (' + storage.formatDueRelative(entry.srs) + ')')
      : (entry.srs ? ('Due (Box ' + curBox + ')') : (entry.status ? 'Incorrect Previously' : 'Unattempted'));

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
      var answeredCurrent = sessionState.lastAnsweredId === item.itemId && !sessionState.studyAhead;
      if (!answeredCurrent) {
        sessionState.index = (sessionState.index + 1) % Math.max(1, sessionState.queue.length);
      }
      render(main, days, onChromeUpdate, navigateToDay);
    });

    var quizOpts = {
      kindOverride: 'review',
      onResult: function (isCorrect) {
        var updated = storage.updateSrs(item.itemId, isCorrect);
        sessionState.lastAnsweredId = item.itemId;
        sessionState.reviewedCount += 1;
        if (isCorrect) sessionState.correctCount += 1;
        var banner = document.getElementById('rev-srs-banner');
        if (banner) {
          var ivLabel = storage.formatInterval(updated.intervalMinutes || 10);
          banner.className = 'callout ' + (isCorrect ? 'callout-success' : 'callout-warning');
          banner.innerHTML = isCorrect
            ? ('<strong>SRS Advanced:</strong> Box ' + curBox + ' → <strong>Box ' + updated.box + '</strong> (next review in <strong>' + ivLabel + '</strong>). Press <kbd>N</kbd> for next.')
            : ('<strong>SRS Reset:</strong> Moved to <strong>Box 1</strong> (due again in <strong>' + ivLabel + '</strong>). Press <kbd>N</kbd> for next.');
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
