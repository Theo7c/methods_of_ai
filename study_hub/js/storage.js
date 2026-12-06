/* ==========================================================================
   SEMT20003 Study Hub — LocalStorage Persistence & Progress Analytics
   Defines window.StudyStorage (no ES module imports)
   ========================================================================== */

(function (global) {
  'use strict';

  var STORAGE_KEY = 'semt20003_study_hub_v1';
  var SRS_MAX_BOX = 6;
  var SRS_INTERVALS_MINUTES = [0, 10, 120, 1440, 2880, 5760, 10080]; // Box 1..6: 10m, 2h, 1d, 2d, 4d, 7d
  var SRS_INTERVALS = [0, 0, 0, 1, 2, 4, 7]; // legacy day view (box 1..6)

  function todayISO() {
    var d = new Date();
    var yyyy = d.getFullYear();
    var mm = String(d.getMonth() + 1).padStart(2, '0');
    var dd = String(d.getDate()).padStart(2, '0');
    return yyyy + '-' + mm + '-' + dd;
  }

  function addDaysISO(isoStr, days) {
    var parts = String(isoStr || todayISO()).split('-');
    var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    d.setDate(d.getDate() + Number(days || 0));
    var yyyy = d.getFullYear();
    var mm = String(d.getMonth() + 1).padStart(2, '0');
    var dd = String(d.getDate()).padStart(2, '0');
    return yyyy + '-' + mm + '-' + dd;
  }

  function isValidISODate(str) {
    return typeof str === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(str);
  }

  function defaultState() {
    return {
      version: 1,
      history: [],
      completedDays: [],
      itemStatus: {},
      studyDates: [],
      a4Checked: {},
      planChecked: {},
      theme: 'dark',
      examDate: null,
      srs: {},
      flashcards: {}
    };
  }

  function sanitizeState(raw) {
    var base = defaultState();
    if (!raw || typeof raw !== 'object') return base;
    return {
      version: 1,
      history: Array.isArray(raw.history) ? raw.history : [],
      completedDays: Array.isArray(raw.completedDays) ? raw.completedDays : [],
      itemStatus: raw.itemStatus && typeof raw.itemStatus === 'object' ? raw.itemStatus : {},
      studyDates: Array.isArray(raw.studyDates) ? raw.studyDates : [],
      a4Checked: raw.a4Checked && typeof raw.a4Checked === 'object' ? raw.a4Checked : {},
      planChecked: raw.planChecked && typeof raw.planChecked === 'object' ? raw.planChecked : {},
      theme: raw.theme === 'light' ? 'light' : 'dark',
      examDate: isValidISODate(raw.examDate) ? raw.examDate : null,
      srs: raw.srs && typeof raw.srs === 'object' ? raw.srs : {},
      flashcards: raw.flashcards && typeof raw.flashcards === 'object' ? raw.flashcards : {}
    };
  }

  var state = load();

  function load() {
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      return sanitizeState(JSON.parse(raw));
    } catch (e) {
      console.warn('StudyStorage load failed, using defaults:', e);
      return defaultState();
    }
  }

  function save() {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('StudyStorage save failed:', e);
    }
  }

  function touchStudyDate() {
    var today = todayISO();
    if (state.studyDates.indexOf(today) === -1) {
      state.studyDates.push(today);
      state.studyDates.sort();
    }
  }

  function recordAttempt(entry) {
    var now = new Date().toISOString();
    touchStudyDate();

    var record = {
      id: 'att_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
      timestamp: now,
      day: Number(entry.day) || 0,
      kind: entry.kind || 'inline', // 'inline' | 'mcq' | 'code' | 'analytic' | 'mock'
      itemId: entry.itemId || 'unknown',
      topic: entry.topic || 'General',
      title: entry.title || entry.itemId || 'Practice Item',
      correct: Boolean(entry.correct),
      score: typeof entry.score === 'number' ? entry.score : (entry.correct ? 1 : 0),
      details: entry.details || ''
    };

    state.history.push(record);

    var prev = state.itemStatus[record.itemId] || { attempts: 0 };
    var statusLabel = record.correct ? 'passed' : 'failed';
    if (record.kind === 'code' || record.kind === 'analytic') {
      statusLabel = record.correct ? 'got_it' : 'need_review';
    }

    state.itemStatus[record.itemId] = {
      status: statusLabel,
      correct: record.correct,
      lastScore: record.score,
      attempts: (prev.attempts || 0) + 1,
      lastTimestamp: now,
      day: record.day,
      kind: record.kind,
      topic: record.topic,
      title: record.title
    };

    save();
    return record;
  }

  function toggleDayComplete(dayNum) {
    var d = Number(dayNum);
    var idx = state.completedDays.indexOf(d);
    if (idx === -1) {
      state.completedDays.push(d);
      touchStudyDate();
    } else {
      state.completedDays.splice(idx, 1);
    }
    state.completedDays.sort(function (a, b) { return a - b; });
    save();
    return idx === -1;
  }

  function isDayComplete(dayNum) {
    return state.completedDays.indexOf(Number(dayNum)) !== -1;
  }

  function toggleA4Item(key) {
    state.a4Checked[key] = !state.a4Checked[key];
    save();
    return Boolean(state.a4Checked[key]);
  }

  function isA4Checked(key) {
    return Boolean(state.a4Checked[key]);
  }

  function getTheme() {
    return state.theme || 'dark';
  }

  function setTheme(theme) {
    state.theme = theme === 'light' ? 'light' : 'dark';
    save();
  }

  function computeStreak() {
    if (!state.studyDates.length) return 0;
    var dateSet = {};
    state.studyDates.forEach(function (d) { dateSet[d] = true; });

    var cursor = new Date();
    var isoToday = todayISO();
    if (!dateSet[isoToday]) {
      cursor.setDate(cursor.getDate() - 1);
    }

    var streak = 0;
    while (true) {
      var yyyy = cursor.getFullYear();
      var mm = String(cursor.getMonth() + 1).padStart(2, '0');
      var dd = String(cursor.getDate()).padStart(2, '0');
      var key = yyyy + '-' + mm + '-' + dd;
      if (dateSet[key]) {
        streak += 1;
        cursor.setDate(cursor.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  }

  function collectAllItems(days) {
    var items = [];
    (days || []).forEach(function (dayObj) {
      var d = dayObj.day;
      (dayObj.sections || []).forEach(function (sec) {
        var quizzes = [];
        if (Array.isArray(sec.inlineQuizzes)) {
          quizzes = quizzes.concat(sec.inlineQuizzes);
        }
        if (sec.inlineQuiz) {
          quizzes.push(sec.inlineQuiz);
        }
        var seenQuizIds = {};
        quizzes.forEach(function (q) {
          if (q && q.id && !seenQuizIds[q.id]) {
            seenQuizIds[q.id] = true;
            items.push({
              day: d,
              kind: 'inline',
              itemId: q.id,
              topic: q.topic || sec.title,
              title: sec.title
            });
          }
        });
      });
      var pr = dayObj.practice || {};
      (pr.mcqs || []).forEach(function (q, i) {
        items.push({
          day: d,
          kind: 'mcq',
          itemId: q.id || ('d' + d + '_mcq_' + i),
          topic: q.topic || ('Day ' + d + ' MCQ'),
          title: q.stem ? q.stem.slice(0, 64) : ('MCQ ' + (i + 1))
        });
      });
      (pr.codeQuestions || []).forEach(function (q, i) {
        items.push({
          day: d,
          kind: 'code',
          itemId: q.id || ('d' + d + '_code_' + i),
          topic: q.topic || ('Day ' + d + ' PyTorch'),
          title: q.title || ('Code Q' + (i + 1))
        });
      });
      (pr.analyticQuestions || []).forEach(function (q, i) {
        items.push({
          day: d,
          kind: 'analytic',
          itemId: q.id || ('d' + d + '_analytic_' + i),
          topic: q.topic || ('Day ' + d + ' Analytic'),
          title: q.title || ('Analytic Q' + (i + 1))
        });
      });
    });
    return items;
  }

  function computeMetrics(days) {
    var allItems = collectAllItems(days);
    var inlineItems = allItems.filter(function (x) { return x.kind === 'inline'; });
    var mcqItems = allItems.filter(function (x) { return x.kind === 'mcq'; });

    var inlinePassed = 0;
    inlineItems.forEach(function (it) {
      var st = state.itemStatus[it.itemId];
      if (st && st.correct) inlinePassed += 1;
    });

    var mcqAttempts = state.history.filter(function (h) { return h.kind === 'mcq'; });
    var mcqCorrect = mcqAttempts.filter(function (h) { return h.correct; }).length;
    var mcqAccuracy = mcqAttempts.length ? Math.round((mcqCorrect / mcqAttempts.length) * 100) : 0;

    var masteredCount = 0;
    allItems.forEach(function (it) {
      var st = state.itemStatus[it.itemId];
      if (st && st.correct) masteredCount += 1;
    });

    var dayMastery = (days || []).map(function (dayObj) {
      var dayItems = allItems.filter(function (x) { return x.day === dayObj.day; });
      var dayPassed = dayItems.filter(function (it) {
        var st = state.itemStatus[it.itemId];
        return st && st.correct;
      }).length;
      var pct = dayItems.length ? Math.round((dayPassed / dayItems.length) * 100) : 0;
      return {
        day: dayObj.day,
        shortTitle: dayObj.shortTitle || dayObj.title,
        total: dayItems.length,
        passed: dayPassed,
        pct: pct,
        completed: isDayComplete(dayObj.day)
      };
    });

    // Overall readiness combines item mastery (70%) + completed days (30%)
    var itemPct = allItems.length ? (masteredCount / allItems.length) * 100 : 0;
    var dayPct = (days && days.length) ? (state.completedDays.length / days.length) * 100 : 0;
    var readiness = Math.round(itemPct * 0.7 + dayPct * 0.3);

    // Weak-Spot Radar: group by (day, topic)
    var topicMap = {};
    allItems.forEach(function (it) {
      var key = it.day + '::' + it.topic;
      if (!topicMap[key]) {
        topicMap[key] = {
          day: it.day,
          topic: it.topic,
          items: [],
          attempts: 0,
          correct: 0
        };
      }
      topicMap[key].items.push(it);
    });

    state.history.forEach(function (h) {
      var key = h.day + '::' + h.topic;
      if (topicMap[key]) {
        topicMap[key].attempts += 1;
        if (h.correct) topicMap[key].correct += 1;
      }
    });

    var weakSpots = Object.keys(topicMap).map(function (k) {
      var entry = topicMap[k];
      var acc = entry.attempts ? Math.round((entry.correct / entry.attempts) * 100) : null;
      return {
        day: entry.day,
        topic: entry.topic,
        attempts: entry.attempts,
        correct: entry.correct,
        accuracy: acc,
        firstItemId: entry.items[0] ? entry.items[0].itemId : null,
        firstKind: entry.items[0] ? entry.items[0].kind : 'inline'
      };
    }).filter(function (w) {
      return w.accuracy === null || w.accuracy < 75;
    });

    return {
      readiness: readiness,
      totalItems: allItems.length,
      masteredCount: masteredCount,
      inlinePassed: inlinePassed,
      inlineTotal: inlineItems.length,
      mcqTotal: mcqItems.length,
      mcqAccuracy: mcqAccuracy,
      mcqAttemptCount: mcqAttempts.length,
      streak: computeStreak(),
      totalAttempts: state.history.length,
      completedDaysCount: state.completedDays.length,
      dayMastery: dayMastery,
      weakSpots: weakSpots
    };
  }

  function getHistory() {
    return state.history.slice();
  }

  function getItemStatus(itemId) {
    return state.itemStatus[itemId] || null;
  }

  function exportJSON() {
    return JSON.stringify(state, null, 2);
  }

  function importJSON(jsonStr) {
    var parsed = JSON.parse(jsonStr);
    state = sanitizeState(parsed);
    save();
    return state;
  }

  function resetAll() {
    var currentTheme = state.theme;
    var currentExam = state.examDate;
    state = defaultState();
    state.theme = currentTheme;
    state.examDate = currentExam;
    save();
  }

  function getExamDate() {
    return state.examDate || null;
  }

  function setExamDate(isoStr) {
    state.examDate = isValidISODate(isoStr) ? isoStr : null;
    save();
    return state.examDate;
  }

  function parseDueMs(entry) {
    if (!entry) return 0;
    if (typeof entry.dueAt === 'number' && !isNaN(entry.dueAt)) return entry.dueAt;
    if (typeof entry.due === 'string') {
      if (/^\d{4}-\d{2}-\d{2}$/.test(entry.due)) {
        var parts = entry.due.split('-');
        return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])).getTime();
      }
      var parsed = Date.parse(entry.due);
      return isNaN(parsed) ? 0 : parsed;
    }
    return 0;
  }

  function isDueNow(entry, nowMs) {
    var now = typeof nowMs === 'number' ? nowMs : Date.now();
    return !entry || parseDueMs(entry) <= now;
  }

  function computeDueAt(minutes, nowMs) {
    var now = typeof nowMs === 'number' ? nowMs : Date.now();
    var dueAt = now + Math.max(0, Number(minutes) || 0) * 60000;
    if (state.examDate && isValidISODate(state.examDate)) {
      var parts = state.examDate.split('-');
      var examCapMs = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])).getTime() - 24 * 60 * 60000;
      if (examCapMs > now + 60 * 60000 && dueAt > examCapMs) {
        dueAt = examCapMs;
      }
    }
    return dueAt;
  }

  function formatInterval(minutes) {
    var m = Math.max(1, Math.round(Number(minutes) || 0));
    if (m < 60) return m + 'm';
    if (m < 1440) {
      var h = m / 60;
      return (m % 60 === 0 ? String(h) : h.toFixed(1).replace(/\.0$/, '')) + 'h';
    }
    var d = Math.round(m / 1440);
    return d + 'd';
  }

  function formatDueRelative(entry, nowMs) {
    var now = typeof nowMs === 'number' ? nowMs : Date.now();
    var dueMs = parseDueMs(entry);
    if (!entry || dueMs <= now) return 'Due now';
    var diffMin = Math.max(1, Math.round((dueMs - now) / 60000));
    return 'in ' + formatInterval(diffMin);
  }

  function getSrsState(itemId) {
    return state.srs[itemId] || null;
  }

  function getAllSrs() {
    return state.srs;
  }

  function updateSrs(itemId, isCorrect) {
    var prev = state.srs[itemId] || null;
    var nextBox;
    if (isCorrect) {
      nextBox = prev ? Math.min(SRS_MAX_BOX, (Number(prev.box) || 1) + 1) : 2;
    } else {
      nextBox = 1;
    }
    var intervalMin = SRS_INTERVALS_MINUTES[nextBox] || 10;
    var dueAt = computeDueAt(intervalMin);
    var entry = {
      box: nextBox,
      dueAt: dueAt,
      due: new Date(dueAt).toISOString(),
      intervalMinutes: intervalMin,
      lastReviewed: new Date().toISOString()
    };
    state.srs[itemId] = entry;
    save();
    return entry;
  }

  function getFlashcardState(cardKey) {
    return state.flashcards[cardKey] || null;
  }

  function getAllFlashcards() {
    return state.flashcards;
  }

  function computeFlashcardOutcome(curBox, rating) {
    var nextBox = curBox < 1 ? 1 : curBox;
    var intervalMin = 10;
    if (rating === 'again') {
      nextBox = 1;
      intervalMin = 10;
    } else if (rating === 'hard') {
      if (curBox <= 1) {
        nextBox = 1;
        intervalMin = 30;
      } else {
        nextBox = curBox;
        intervalMin = Math.max(30, Math.round((SRS_INTERVALS_MINUTES[curBox] || 120) * 0.75));
      }
    } else if (rating === 'good') {
      nextBox = Math.min(SRS_MAX_BOX, curBox < 1 ? 2 : curBox + 1);
      intervalMin = SRS_INTERVALS_MINUTES[nextBox] || 120;
    } else if (rating === 'easy') {
      nextBox = Math.min(SRS_MAX_BOX, curBox < 1 ? 3 : curBox + 2);
      intervalMin = SRS_INTERVALS_MINUTES[nextBox] || 1440;
    }
    return { nextBox: nextBox, intervalMinutes: intervalMin };
  }

  function previewFlashcardIntervals(cardKey) {
    var prev = state.flashcards[cardKey] || null;
    var curBox = prev ? (Number(prev.box) || 1) : 0;
    var now = Date.now();
    function labelFor(rating) {
      var out = computeFlashcardOutcome(curBox, rating);
      var cappedMin = Math.max(1, Math.round((computeDueAt(out.intervalMinutes, now) - now) / 60000));
      return formatInterval(cappedMin);
    }
    return {
      again: labelFor('again'),
      hard: labelFor('hard'),
      good: labelFor('good'),
      easy: labelFor('easy')
    };
  }

  function updateFlashcard(cardKey, rating) {
    var prev = state.flashcards[cardKey] || null;
    var curBox = prev ? (Number(prev.box) || 1) : 0;
    var out = computeFlashcardOutcome(curBox, rating);
    var dueAt = computeDueAt(out.intervalMinutes);
    var entry = {
      box: out.nextBox,
      dueAt: dueAt,
      due: new Date(dueAt).toISOString(),
      intervalMinutes: out.intervalMinutes,
      lastReviewed: new Date().toISOString()
    };
    state.flashcards[cardKey] = entry;
    save();
    return entry;
  }

  function collectGradableItems(days) {
    var items = [];
    (days || []).forEach(function (dayObj) {
      var d = dayObj.day;
      (dayObj.sections || []).forEach(function (sec) {
        var quizzes = [];
        if (Array.isArray(sec.inlineQuizzes)) quizzes = quizzes.concat(sec.inlineQuizzes);
        if (sec.inlineQuiz) quizzes.push(sec.inlineQuiz);
        var seen = {};
        quizzes.forEach(function (q) {
          if (q && q.id && !seen[q.id]) {
            seen[q.id] = true;
            items.push({
              day: d,
              kind: 'inline',
              itemId: q.id,
              topic: q.topic || sec.title,
              title: (q.prompt || sec.title || '').replace(/<[^>]+>/g, '').slice(0, 72),
              data: q
            });
          }
        });
      });
      var pr = dayObj.practice || {};
      (pr.mcqs || []).forEach(function (q, i) {
        var stem = q.stem || q.prompt || '';
        items.push({
          day: d,
          kind: 'mcq',
          itemId: q.id || ('d' + d + '_mcq_' + i),
          topic: q.topic || ('Day ' + d + ' MCQ'),
          title: stem.replace(/<[^>]+>/g, '').slice(0, 72) || ('MCQ ' + (i + 1)),
          data: q
        });
      });
    });
    return items;
  }

  function getRawState() {
    return JSON.parse(JSON.stringify(state));
  }

  function mergeTimestampedMap(target, incoming, tsField) {
    Object.keys(incoming || {}).forEach(function (k) {
      var inc = incoming[k];
      if (!inc || typeof inc !== 'object') return;
      var cur = target[k];
      if (!cur) {
        target[k] = inc;
        return;
      }
      var curTs = cur[tsField] ? Date.parse(cur[tsField]) : 0;
      var incTs = inc[tsField] ? Date.parse(inc[tsField]) : 0;
      if (incTs > curTs || (incTs === curTs && (inc.attempts || 0) > (cur.attempts || 0))) {
        target[k] = inc;
      }
    });
  }

  function mergeState(incomingRaw) {
    var inc = sanitizeState(incomingRaw);
    var seenIds = {};
    state.history.forEach(function (h) { if (h && h.id) seenIds[h.id] = true; });
    var addedHistory = 0;
    inc.history.forEach(function (h) {
      if (h && h.id && !seenIds[h.id]) {
        seenIds[h.id] = true;
        state.history.push(h);
        addedHistory += 1;
      }
    });
    state.history.sort(function (a, b) {
      return String(a.timestamp || '').localeCompare(String(b.timestamp || ''));
    });

    inc.completedDays.forEach(function (d) {
      var num = Number(d);
      if (num && state.completedDays.indexOf(num) === -1) state.completedDays.push(num);
    });
    state.completedDays.sort(function (a, b) { return a - b; });

    inc.studyDates.forEach(function (dt) {
      if (dt && state.studyDates.indexOf(dt) === -1) state.studyDates.push(dt);
    });
    state.studyDates.sort();

    Object.keys(inc.a4Checked).forEach(function (k) {
      if (inc.a4Checked[k]) state.a4Checked[k] = true;
    });

    Object.keys(inc.planChecked || {}).forEach(function (k) {
      if (inc.planChecked[k]) state.planChecked[k] = true;
    });

    mergeTimestampedMap(state.itemStatus, inc.itemStatus, 'lastTimestamp');
    mergeTimestampedMap(state.srs, inc.srs, 'lastReviewed');
    mergeTimestampedMap(state.flashcards, inc.flashcards, 'lastReviewed');

    if (!state.examDate && inc.examDate) {
      state.examDate = inc.examDate;
    }

    save();
    return {
      addedHistory: addedHistory,
      totalHistory: state.history.length,
      completedDays: state.completedDays.length
    };
  }

  function isPlanStepChecked(stepId) {
    return Boolean(state.planChecked && state.planChecked[stepId]);
  }

  function togglePlanStep(stepId) {
    if (!state.planChecked) state.planChecked = {};
    if (state.planChecked[stepId]) {
      delete state.planChecked[stepId];
    } else {
      state.planChecked[stepId] = true;
    }
    save();
    return Boolean(state.planChecked[stepId]);
  }

  global.StudyStorage = {
    STORAGE_KEY: STORAGE_KEY,
    SRS_MAX_BOX: SRS_MAX_BOX,
    SRS_INTERVALS_MINUTES: SRS_INTERVALS_MINUTES,
    SRS_INTERVALS: SRS_INTERVALS,
    todayISO: todayISO,
    addDaysISO: addDaysISO,
    parseDueMs: parseDueMs,
    isDueNow: isDueNow,
    formatInterval: formatInterval,
    formatDueRelative: formatDueRelative,
    previewFlashcardIntervals: previewFlashcardIntervals,
    load: load,
    save: save,
    recordAttempt: recordAttempt,
    toggleDayComplete: toggleDayComplete,
    isDayComplete: isDayComplete,
    toggleA4Item: toggleA4Item,
    isA4Checked: isA4Checked,
    isPlanStepChecked: isPlanStepChecked,
    togglePlanStep: togglePlanStep,
    getTheme: getTheme,
    setTheme: setTheme,
    getExamDate: getExamDate,
    setExamDate: setExamDate,
    getSrsState: getSrsState,
    getAllSrs: getAllSrs,
    updateSrs: updateSrs,
    getFlashcardState: getFlashcardState,
    getAllFlashcards: getAllFlashcards,
    updateFlashcard: updateFlashcard,
    collectGradableItems: collectGradableItems,
    computeMetrics: computeMetrics,
    getHistory: getHistory,
    getItemStatus: getItemStatus,
    getRawState: getRawState,
    mergeState: mergeState,
    exportJSON: exportJSON,
    importJSON: importJSON,
    resetAll: resetAll
  };
})(window);
