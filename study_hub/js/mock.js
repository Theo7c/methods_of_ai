/* ==========================================================================
   SEMT20003 Study Hub — Random Mixed Mock Exam Generator (Days 1–8)
   Defines window.StudyMock (no ES module imports)
   ========================================================================== */

(function (global) {
  'use strict';

  var mockState = {
    phase: 'config', // 'config' | 'active' | 'results'
    count: 10,
    minutes: 20,
    questions: [],
    answers: {}, // index -> ['A', ...]
    currentIndex: 0,
    startedAt: 0,
    remainingSec: 0,
    timerId: null,
    lastResult: null
  };

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function shuffle(arr) {
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function formatTimer(sec) {
    var s = Math.max(0, Math.floor(sec));
    var mm = String(Math.floor(s / 60)).padStart(2, '0');
    var ss = String(s % 60).padStart(2, '0');
    return mm + ':' + ss;
  }

  function stopTimer() {
    if (mockState.timerId) {
      clearInterval(mockState.timerId);
      mockState.timerId = null;
    }
  }

  function sampleStratifiedMcqs(days, targetCount) {
    var byDay = {};
    var dayNums = [];
    (days || []).forEach(function (d) {
      if (d.day < 1 || d.day > 8) return;
      var mcqs = (d.practice && Array.isArray(d.practice.mcqs)) ? d.practice.mcqs : [];
      if (!mcqs.length) return;
      dayNums.push(d.day);
      byDay[d.day] = shuffle(mcqs.map(function (q, i) {
        return {
          day: d.day,
          dayTitle: d.shortTitle || d.title || ('Day ' + d.day),
          itemId: q.id || ('d' + d.day + '_mcq_' + i),
          mcq: q
        };
      }));
    });

    var picked = [];
    var round = 0;
    while (picked.length < targetCount && dayNums.length > 0) {
      var addedInRound = false;
      shuffle(dayNums).forEach(function (dn) {
        if (picked.length >= targetCount) return;
        if (byDay[dn].length > round) {
          picked.push(byDay[dn][round]);
          addedInRound = true;
        }
      });
      if (!addedInRound) break;
      round += 1;
    }
    return picked;
  }

  function submitMock(main, days, onChromeUpdate) {
    stopTimer();
    var total = mockState.questions.length;
    var correctCount = 0;
    var byDay = {};
    var wrongItems = [];
    var eqFn = (global.StudyQuiz && global.StudyQuiz.arraysEqualSorted)
      ? global.StudyQuiz.arraysEqualSorted
      : function (a, b) { return a.slice().sort().join(',') === b.slice().sort().join(','); };

    mockState.questions.forEach(function (item, idx) {
      var selected = (mockState.answers[idx] || []).slice().sort();
      var expected = (item.mcq.correct || []).slice().sort();
      var ok = selected.length >= 1 && selected.length <= 3 && eqFn(selected, expected);

      if (!byDay[item.day]) {
        byDay[item.day] = { day: item.day, title: item.dayTitle, total: 0, correct: 0 };
      }
      byDay[item.day].total += 1;
      if (ok) {
        correctCount += 1;
        byDay[item.day].correct += 1;
      } else {
        wrongItems.push({
          idx: idx,
          item: item,
          selected: selected,
          expected: expected
        });
      }
    });

    var pct = total ? Math.round((correctCount / total) * 100) : 0;
    var elapsedSec = mockState.startedAt ? Math.round((Date.now() - mockState.startedAt) / 1000) : 0;

    if (global.StudyStorage) {
      global.StudyStorage.recordAttempt({
        day: 0,
        kind: 'mock',
        itemId: 'mock_' + Date.now(),
        topic: 'Mixed Mock (' + total + ' MCQs)',
        title: 'Stratified Days 1–8 Mock Exam',
        correct: pct >= 50,
        score: total ? (correctCount / total) : 0,
        details: correctCount + '/' + total + ' (' + pct + '%) in ' + formatTimer(elapsedSec)
      });
    }

    mockState.lastResult = {
      total: total,
      correctCount: correctCount,
      pct: pct,
      elapsedSec: elapsedSec,
      byDay: Object.keys(byDay).map(function (k) { return byDay[k]; }).sort(function (a, b) { return a.day - b.day; }),
      wrongItems: wrongItems
    };
    mockState.phase = 'results';
    if (typeof onChromeUpdate === 'function') onChromeUpdate();
    render(main, days, onChromeUpdate);
  }

  function renderConfig(main, days, onChromeUpdate) {
    stopTimer();
    var totalPool = 0;
    (days || []).forEach(function (d) {
      if (d.day >= 1 && d.day <= 8 && d.practice && Array.isArray(d.practice.mcqs)) {
        totalPool += d.practice.mcqs.length;
      }
    });

    main.innerHTML =
      '<div class="page-header">' +
      '  <div>' +
      '    <h1>⏱ Random Mixed Mock Exam</h1>' +
      '    <p class="page-subtitle">Stratified across examinable Days 1–8 (' + totalPool + ' Part I MCQs in pool). Exam rules: select 1–3 of A–D, no feedback until submit.</p>' +
      '  </div>' +
      '</div>' +
      '<div class="card">' +
      '  <div class="card-header"><h3 class="card-title">Configure Mock Session</h3></div>' +
      '  <div class="mock-config-grid">' +
      '    <div class="viz-field">' +
      '      <label for="mock-count-select">Number of MCQs</label>' +
      '      <select id="mock-count-select">' +
      '        <option value="10">10 MCQs (Quick Drill)</option>' +
      '        <option value="20">20 MCQs (Standard Mock)</option>' +
      '        <option value="30">30 MCQs (Full Endurance)</option>' +
      '      </select>' +
      '    </div>' +
      '    <div class="viz-field">' +
      '      <label for="mock-time-select">Time Limit</label>' +
      '      <select id="mock-time-select">' +
      '        <option value="15">15 minutes</option>' +
      '        <option value="20">20 minutes</option>' +
      '        <option value="30">30 minutes</option>' +
      '        <option value="45">45 minutes</option>' +
      '        <option value="0">Untimed</option>' +
      '      </select>' +
      '    </div>' +
      '  </div>' +
      '  <div class="callout" style="margin:14px 0;">' +
      '    <strong>Exam Rules:</strong> Each question has 4 options (A–D) with <strong>1 to 3 correct answers</strong>. You must score an exact set match to earn the mark. Answers are hidden until you submit.' +
      '  </div>' +
      '  <button type="button" id="mock-start-btn" class="btn btn-primary">Start Mock Exam →</button>' +
      '</div>';

    var countSel = document.getElementById('mock-count-select');
    var timeSel = document.getElementById('mock-time-select');
    countSel.value = String(mockState.count);
    timeSel.value = String(mockState.minutes);

    document.getElementById('mock-start-btn').addEventListener('click', function () {
      mockState.count = Number(countSel.value) || 10;
      mockState.minutes = Number(timeSel.value);
      mockState.questions = sampleStratifiedMcqs(days, mockState.count);
      mockState.answers = {};
      mockState.currentIndex = 0;
      mockState.startedAt = Date.now();
      mockState.remainingSec = mockState.minutes > 0 ? mockState.minutes * 60 : 0;
      mockState.lastResult = null;
      mockState.phase = 'active';
      render(main, days, onChromeUpdate);
    });
  }

  function renderActive(main, days, onChromeUpdate) {
    stopTimer();
    var total = mockState.questions.length;
    if (!total) {
      mockState.phase = 'config';
      renderConfig(main, days, onChromeUpdate);
      return;
    }

    var idx = mockState.currentIndex;
    var item = mockState.questions[idx];
    var mcq = item.mcq;
    var selected = mockState.answers[idx] || [];
    var fmt = (global.StudyQuiz && global.StudyQuiz.formatContentHtml)
      ? global.StudyQuiz.formatContentHtml
      : function (s) { return String(s || ''); };

    var answeredCount = 0;
    for (var k = 0; k < total; k++) {
      if (mockState.answers[k] && mockState.answers[k].length >= 1) answeredCount += 1;
    }

    main.innerHTML =
      '<div class="page-header">' +
      '  <div>' +
      '    <h1>⏱ Mock Exam in Progress</h1>' +
      '    <p class="page-subtitle">Question ' + (idx + 1) + ' of ' + total + ' · Answered ' + answeredCount + '/' + total + ' · Select 1–3 options</p>' +
      '  </div>' +
      '  <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">' +
      (mockState.minutes > 0
        ? '<span id="mock-timer-badge" class="badge badge-warning">⏳ ' + formatTimer(mockState.remainingSec) + '</span>'
        : '<span class="badge">Untimed</span>') +
      '    <button type="button" id="mock-submit-btn" class="btn btn-primary btn-sm">Submit Mock (' + answeredCount + '/' + total + ')</button>' +
      '    <button type="button" id="mock-quit-btn" class="btn btn-sm">Cancel</button>' +
      '  </div>' +
      '</div>' +
      '<div class="mock-nav-pills" id="mock-nav-pills"></div>' +
      '<div class="card quiz-key-target is-active" id="mock-q-card"></div>';

    var pillsWrap = document.getElementById('mock-nav-pills');
    mockState.questions.forEach(function (_q, i) {
      var btn = document.createElement('button');
      btn.type = 'button';
      var isAns = mockState.answers[i] && mockState.answers[i].length >= 1;
      btn.className = 'mock-pill' + (i === idx ? ' current' : '') + (isAns ? ' answered' : '');
      btn.textContent = String(i + 1);
      btn.addEventListener('click', function () {
        mockState.currentIndex = i;
        renderActive(main, days, onChromeUpdate);
      });
      pillsWrap.appendChild(btn);
    });

    var card = document.getElementById('mock-q-card');
    var stemText = mcq.stem || mcq.prompt || '';
    card.innerHTML =
      '<div class="card-header">' +
      '  <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">' +
      '    <strong>Q' + (idx + 1) + '</strong>' +
      '    <span class="badge badge-accent">Day ' + item.day + '</span>' +
      '    <span class="badge">' + escapeHtml(mcq.topic || item.dayTitle) + '</span>' +
      (mcq.isNegativeStem ? '<span class="badge badge-warning">⚠ Negative Stem</span>' : '') +
      '    <span class="badge badge-purple">Select 1–3 of A–D</span>' +
      '  </div>' +
      '</div>' +
      '<div style="margin-bottom:12px;font-weight:600;">' + fmt(stemText) + '</div>' +
      '<div class="quiz-options" id="mock-opts"></div>' +
      '<div class="quiz-actions" style="justify-content:space-between;margin-top:14px;">' +
      '  <button type="button" id="mock-prev-btn" class="btn btn-sm" ' + (idx === 0 ? 'disabled' : '') + '>← Previous</button>' +
      '  <button type="button" id="mock-next-btn" class="btn btn-primary btn-sm flow-next-btn">' +
      (idx === total - 1 ? 'Review Q1 →' : 'Next (N) →') + '</button>' +
      '</div>';

    var optsDiv = document.getElementById('mock-opts');
    (mcq.options || []).forEach(function (opt) {
      var isChecked = selected.indexOf(opt.id) !== -1;
      var label = document.createElement('label');
      label.className = 'quiz-option' + (isChecked ? ' selected' : '');
      label.dataset.optId = opt.id;

      var inp = document.createElement('input');
      inp.type = 'checkbox';
      inp.value = opt.id;
      inp.checked = isChecked;
      inp.addEventListener('change', function () {
        var nextSel = [];
        optsDiv.querySelectorAll('input:checked').forEach(function (c) { nextSel.push(c.value); });
        if (nextSel.length > 3) {
          inp.checked = false;
          return;
        }
        mockState.answers[idx] = nextSel;
        optsDiv.querySelectorAll('.quiz-option').forEach(function (el) {
          el.classList.toggle('selected', el.querySelector('input').checked);
        });
        var pill = pillsWrap.children[idx];
        if (pill) pill.classList.toggle('answered', nextSel.length >= 1);
      });

      var idSpan = document.createElement('span');
      idSpan.className = 'option-id';
      idSpan.textContent = opt.id + '.';

      var textDiv = document.createElement('div');
      textDiv.style.flex = '1';
      textDiv.innerHTML = fmt(opt.text);

      label.appendChild(inp);
      label.appendChild(idSpan);
      label.appendChild(textDiv);
      optsDiv.appendChild(label);
    });

    document.getElementById('mock-prev-btn').addEventListener('click', function () {
      if (mockState.currentIndex > 0) {
        mockState.currentIndex -= 1;
        renderActive(main, days, onChromeUpdate);
      }
    });

    document.getElementById('mock-next-btn').addEventListener('click', function () {
      mockState.currentIndex = (mockState.currentIndex + 1) % total;
      renderActive(main, days, onChromeUpdate);
    });

    document.getElementById('mock-submit-btn').addEventListener('click', function () {
      submitMock(main, days, onChromeUpdate);
    });

    document.getElementById('mock-quit-btn').addEventListener('click', function () {
      stopTimer();
      mockState.phase = 'config';
      render(main, days, onChromeUpdate);
    });

    if (mockState.minutes > 0) {
      mockState.timerId = setInterval(function () {
        var badge = document.getElementById('mock-timer-badge');
        if (!badge) {
          stopTimer();
          return;
        }
        mockState.remainingSec -= 1;
        badge.textContent = '⏳ ' + formatTimer(mockState.remainingSec);
        if (mockState.remainingSec <= 60) {
          badge.className = 'badge badge-danger';
        }
        if (mockState.remainingSec <= 0) {
          submitMock(main, days, onChromeUpdate);
        }
      }, 1000);
    }

    if (global.StudyQuiz && global.StudyQuiz.renderMath) {
      global.StudyQuiz.renderMath(card);
    }
  }

  function renderResults(main, days, onChromeUpdate) {
    stopTimer();
    var res = mockState.lastResult;
    if (!res) {
      mockState.phase = 'config';
      renderConfig(main, days, onChromeUpdate);
      return;
    }

    var fmt = (global.StudyQuiz && global.StudyQuiz.formatContentHtml)
      ? global.StudyQuiz.formatContentHtml
      : function (s) { return String(s || ''); };

    main.innerHTML =
      '<div class="page-header">' +
      '  <div>' +
      '    <h1>📊 Mock Exam Results</h1>' +
      '    <p class="page-subtitle">Completed ' + res.total + ' stratified MCQs in ' + formatTimer(res.elapsedSec) + '</p>' +
      '  </div>' +
      '  <button type="button" id="mock-new-btn" class="btn btn-primary btn-sm">New Mock Exam →</button>' +
      '</div>' +
      '<div class="kpi-grid">' +
      '  <div class="kpi-card"><div class="kpi-label">Score</div><div class="kpi-value">' + res.correctCount + '/' + res.total + '</div><div class="kpi-sub">Exact set match</div></div>' +
      '  <div class="kpi-card"><div class="kpi-label">Accuracy</div><div class="kpi-value">' + res.pct + '%</div><div class="kpi-sub">' + (res.pct >= 70 ? 'Strong pass' : (res.pct >= 50 ? 'Pass' : 'Needs review')) + '</div></div>' +
      '  <div class="kpi-card"><div class="kpi-label">Wrong / Unanswered</div><div class="kpi-value">' + res.wrongItems.length + '</div><div class="kpi-sub">Reviewed below</div></div>' +
      '</div>' +
      '<div class="card">' +
      '  <div class="card-header"><h3 class="card-title">Per-Day / Topic Breakdown</h3></div>' +
      '  <div class="history-table-wrap"><table class="history-table"><thead><tr><th>Day</th><th>Topic</th><th>Score</th><th>Accuracy</th></tr></thead><tbody>' +
      res.byDay.map(function (b) {
        var bpct = b.total ? Math.round((b.correct / b.total) * 100) : 0;
        return '<tr><td>Day ' + b.day + '</td><td>' + escapeHtml(b.title) + '</td><td>' + b.correct + '/' + b.total + '</td><td><span class="badge ' + (bpct >= 70 ? 'badge-success' : 'badge-warning') + '">' + bpct + '%</span></td></tr>';
      }).join('') +
      '  </tbody></table></div>' +
      '</div>' +
      '<div id="mock-wrong-review"></div>';

    document.getElementById('mock-new-btn').addEventListener('click', function () {
      mockState.phase = 'config';
      render(main, days, onChromeUpdate);
    });

    var wrongHost = document.getElementById('mock-wrong-review');
    if (!res.wrongItems.length) {
      wrongHost.innerHTML = '<div class="callout callout-success"><strong>100% Perfect!</strong> Zero wrong answers in this mock.</div>';
    } else {
      wrongHost.innerHTML = '<h2>Review of Wrong Items (' + res.wrongItems.length + ')</h2>';
      res.wrongItems.forEach(function (w) {
        var q = w.item.mcq;
        var card = document.createElement('div');
        card.className = 'card';
        card.innerHTML =
          '<div class="card-header">' +
          '  <div><strong>Q' + (w.idx + 1) + '</strong> <span class="badge badge-accent">Day ' + w.item.day + '</span> <span class="badge">' + escapeHtml(q.topic || '') + '</span></div>' +
          '  <span class="badge badge-danger">Selected [' + (w.selected.length ? w.selected.join(', ') : 'None') + '] · Correct [' + w.expected.join(', ') + ']</span>' +
          '</div>' +
          '<div style="margin-bottom:10px;font-weight:600;">' + fmt(q.stem || q.prompt || '') + '</div>' +
          '<div class="quiz-options">' +
          (q.options || []).map(function (opt) {
            var isExp = w.expected.indexOf(opt.id) !== -1;
            var isSel = w.selected.indexOf(opt.id) !== -1;
            var cls = isExp ? 'correct' : (isSel ? 'incorrect' : '');
            return '<div class="quiz-option ' + cls + '" style="cursor:default;">' +
              '<span class="option-id">' + opt.id + '.</span>' +
              '<div style="flex:1;"><div>' + fmt(opt.text) + '</div>' +
              (opt.why ? '<div class="option-why">' + fmt(opt.why) + '</div>' : '') +
              '</div></div>';
          }).join('') +
          '</div>' +
          (q.explanation ? '<div class="quiz-feedback fail" style="margin-top:10px;">' + fmt(q.explanation) + '</div>' : '');
        wrongHost.appendChild(card);
      });
      if (global.StudyQuiz && global.StudyQuiz.renderMath) {
        global.StudyQuiz.renderMath(wrongHost);
      }
    }
  }

  function render(main, days, onChromeUpdate) {
    if (mockState.phase === 'active') renderActive(main, days, onChromeUpdate);
    else if (mockState.phase === 'results') renderResults(main, days, onChromeUpdate);
    else renderConfig(main, days, onChromeUpdate);
  }

  global.StudyMock = {
    render: render
  };
})(window);
