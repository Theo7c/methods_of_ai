/* ==========================================================================
   SEMT20003 Study Hub — Main Application Controller
   (No ES module imports; depends on DAYS_1_TO_5, DAYS_6_TO_10, A4_CHEAT_SHEET,
    StudyStorage, StudyQuiz, StudyVisualizers)
   ========================================================================== */

(function (global) {
  'use strict';

  var ALL_DAYS = []
    .concat(Array.isArray(global.DAYS_1_TO_5) ? global.DAYS_1_TO_5 : [])
    .concat(Array.isArray(global.DAYS_6_TO_10) ? global.DAYS_6_TO_10 : [])
    .sort(function (a, b) { return a.day - b.day; });

  var A4_DATA = global.A4_CHEAT_SHEET || { side1: [], side2: [] };

  var savedPlanOpen = null;
  try { savedPlanOpen = global.localStorage && global.localStorage.getItem('semt20003_plan_sidebar_open'); } catch (e) {}

  var appState = {
    view: 'overview', // 'overview' | 'day' | 'progress' | 'cheatsheet' | 'search' | 'markdown' | 'notebook' | 'review' | 'mock' | 'flashcards' | 'tldr'
    currentDay: 1,
    currentTab: 'notes', // 'notes' | 'videos' | 'lab' | 'practice' | 'tldr'
    tldrDay: 1,
    searchQuery: '',
    historyFilterDay: 'all',
    historyFilterKind: 'all',
    markdownDoc: null, // { path, label, returnDay }
    planSidebarOpen: savedPlanOpen === '1' ? true : (savedPlanOpen === '0' ? false : (global.innerWidth >= 1180))
  };

  function el(id) {
    return document.getElementById(id);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function mdInline(str) {
    if (!str) return '';
    return global.StudyMarkdown ? global.StudyMarkdown.renderInline(str) : String(str);
  }

  function mdBlock(str) {
    if (!str) return '';
    return global.StudyMarkdown ? global.StudyMarkdown.renderBlock(str) : String(str);
  }

  function showToast(msg) {
    var container = el('toast-container');
    if (!container) return;
    var t = document.createElement('div');
    t.className = 'toast';
    t.textContent = msg;
    container.appendChild(t);
    setTimeout(function () {
      if (t.parentNode) t.parentNode.removeChild(t);
    }, 2800);
  }

  function openConfirmModal(title, bodyText, confirmLabel, onConfirm) {
    var backdrop = el('modal-backdrop');
    el('modal-title').textContent = title;
    el('modal-body').textContent = bodyText;
    var actions = el('modal-actions');
    actions.innerHTML = '';

    var cancelBtn = document.createElement('button');
    cancelBtn.className = 'btn btn-sm';
    cancelBtn.textContent = 'Cancel';
    cancelBtn.addEventListener('click', closeModal);

    var okBtn = document.createElement('button');
    okBtn.className = 'btn btn-primary btn-sm';
    okBtn.textContent = confirmLabel || 'Confirm';
    okBtn.addEventListener('click', function () {
      closeModal();
      if (typeof onConfirm === 'function') onConfirm();
    });

    actions.appendChild(cancelBtn);
    actions.appendChild(okBtn);
    backdrop.classList.remove('hidden');
  }

  function closeModal() {
    el('modal-backdrop').classList.add('hidden');
  }

  function isStaticDeploy() {
    var cfg = global.STUDY_HUB_CONFIG;
    if (cfg && cfg.staticDeploy) return true;
    var host = (typeof location !== 'undefined' && location.hostname) ? location.hostname : '';
    return Boolean(host && host !== '127.0.0.1' && host !== 'localhost');
  }

  function showBristolMaterialModal() {
    openConfirmModal(
      'University of Bristol Material',
      'Official lecture PDFs, exercises, and past papers are restricted to University of Bristol students via Blackboard (or the site owner\'s Bristol OneDrive link in study_hub/config.js).',
      'Got It',
      null
    );
  }

  function resolveCourseMaterialResource(path, label) {
    if (!isStaticDeploy()) return null;
    var rawPath = String(path || '');
    if (!/(^|\/)course_materials\//i.test(rawPath)) return null;
    var cfg = global.STUDY_HUB_CONFIG || {};
    var relPath = rawPath
      .replace(/^(\.\.\/)+course_materials\//, '')
      .replace(/^(\.\/)?course_materials\//, '');
    var fileUrls = cfg.oneDriveFileUrls || {};
    var url = fileUrls[relPath] || '';
    if (!url && cfg.oneDriveViewerBase && cfg.oneDriveBasePath) {
      var fullPath = String(cfg.oneDriveBasePath).replace(/\/+$/, '') + '/' + relPath.replace(/^\/+/, '');
      var slashIdx = fullPath.lastIndexOf('/');
      var parentPath = slashIdx > 0 ? fullPath.slice(0, slashIdx) : cfg.oneDriveBasePath;
      url = cfg.oneDriveViewerBase + '?id=' + encodeURIComponent(fullPath) + '&parent=' + encodeURIComponent(parentPath);
    } else if (!url) {
      url = cfg.oneDriveFolderUrl || '';
    }
    return {
      relPath: relPath,
      url: url,
      label: label || relPath
    };
  }

  function createCourseMaterialElement(resolved) {
    if (resolved.url) {
      var a = document.createElement('a');
      a.className = 'resource-chip onedrive-chip';
      a.href = resolved.url;
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = '🔒 ' + resolved.label + ' (Bristol OneDrive ↗)';
      return a;
    }
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'resource-chip resource-locked-chip';
    btn.textContent = '🔒 ' + resolved.label + ' (Bristol Only)';
    btn.addEventListener('click', showBristolMaterialModal);
    return btn;
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    var icon = el('theme-toggle-icon');
    if (icon) icon.textContent = theme === 'light' ? '☾' : '☀';
    var hljsLink = el('hljs-theme-link');
    if (hljsLink) {
      hljsLink.href = theme === 'light'
        ? 'https://cdn.jsdelivr.net/npm/highlight.js@11.10.0/styles/github.min.css'
        : 'https://cdn.jsdelivr.net/npm/highlight.js@11.10.0/styles/github-dark.min.css';
    }
  }

  function closeSidebar() {
    var sb = el('sidebar');
    var bd = el('sidebar-backdrop');
    if (sb) sb.classList.remove('open');
    if (bd) bd.classList.add('hidden');
  }

  function toggleSidebar() {
    var sb = el('sidebar');
    var bd = el('sidebar-backdrop');
    if (!sb) return;
    var isOpen = sb.classList.toggle('open');
    if (bd) bd.classList.toggle('hidden', !isOpen);
  }

  function parseLocalDate(isoStr) {
    if (!isoStr || !/^\d{4}-\d{2}-\d{2}$/.test(isoStr)) return null;
    var p = isoStr.split('-');
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }

  function formatShortDate(d) {
    if (!d) return '';
    return d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
  }

  function computeExamCountdown(completedDaysCount) {
    var examIso = global.StudyStorage.getExamDate();
    if (!examIso) return null;
    var examD = parseLocalDate(examIso);
    if (!examD) return null;
    var now = new Date();
    var todayD = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var diffDays = Math.round((examD.getTime() - todayD.getTime()) / 86400000);

    // Day N = examDate - (11 - N) days => Day 10 is examDate - 1, Day 1 is examDate - 10
    var dayDates = {};
    var expectedDone = 0;
    for (var n = 1; n <= 10; n++) {
      var dd = new Date(examD.getTime());
      dd.setDate(dd.getDate() - (11 - n));
      dayDates[n] = dd;
      if (dd.getTime() <= todayD.getTime()) {
        expectedDone += 1;
      }
    }
    var delta = (completedDaysCount || 0) - expectedDone;
    return {
      examIso: examIso,
      examDate: examD,
      daysRemaining: diffDays,
      dayDates: dayDates,
      expectedDone: expectedDone,
      delta: delta
    };
  }

  function openExamDateModal() {
    var backdrop = el('modal-backdrop');
    el('modal-title').textContent = 'Set Exam Date';
    var cur = global.StudyStorage.getExamDate() || '';
    var body = el('modal-body');
    body.innerHTML =
      '<p style="margin-top:0;">Enter your SEMT20003 exam date to activate the header countdown pill, per-day calendar dates (Day N = Exam − (11 − N)), and ahead/behind pacing.</p>' +
      '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">' +
      '  <label for="modal-exam-date-input" style="font-weight:600;">Exam Date:</label>' +
      '  <input type="date" id="modal-exam-date-input" class="date-input" value="' + escapeHtml(cur) + '" />' +
      '</div>';

    var actions = el('modal-actions');
    actions.innerHTML = '';

    if (cur) {
      var clearBtn = document.createElement('button');
      clearBtn.className = 'btn btn-sm';
      clearBtn.textContent = 'Clear Date';
      clearBtn.addEventListener('click', function () {
        global.StudyStorage.setExamDate(null);
        closeModal();
        updateChromeStats();
        renderCurrentView();
        showToast('Exam date cleared.');
      });
      actions.appendChild(clearBtn);
    }

    var cancelBtn = document.createElement('button');
    cancelBtn.className = 'btn btn-sm';
    cancelBtn.textContent = 'Cancel';
    cancelBtn.addEventListener('click', closeModal);

    var saveBtn = document.createElement('button');
    saveBtn.className = 'btn btn-primary btn-sm';
    saveBtn.textContent = 'Save Exam Date';
    saveBtn.addEventListener('click', function () {
      var val = el('modal-exam-date-input').value;
      global.StudyStorage.setExamDate(val || null);
      closeModal();
      updateChromeStats();
      renderCurrentView();
      showToast(val ? ('Exam date set to ' + val) : 'Exam date cleared.');
    });

    actions.appendChild(cancelBtn);
    actions.appendChild(saveBtn);
    backdrop.classList.remove('hidden');
  }

  function updateChromeStats() {
    var metrics = global.StudyStorage.computeMetrics(ALL_DAYS);
    var pill = el('topbar-readiness-text');
    if (pill) pill.textContent = 'Readiness: ' + metrics.readiness + '%';
    var badge = el('sidebar-history-count');
    if (badge) badge.textContent = String(metrics.totalAttempts);

    var examText = el('topbar-exam-text');
    var examPill = el('topbar-exam-pill');
    if (examText && examPill) {
      var cd = computeExamCountdown(metrics.completedDaysCount);
      if (!cd) {
        examText.textContent = 'Set Exam Date';
        examPill.classList.remove('exam-urgent');
      } else if (cd.daysRemaining > 0) {
        examText.textContent = 'Exam in ' + cd.daysRemaining + ' day' + (cd.daysRemaining === 1 ? '' : 's');
        examPill.classList.toggle('exam-urgent', cd.daysRemaining <= 3);
      } else if (cd.daysRemaining === 0) {
        examText.textContent = 'Exam Today!';
        examPill.classList.add('exam-urgent');
      } else {
        examText.textContent = 'Exam ' + Math.abs(cd.daysRemaining) + 'd ago';
        examPill.classList.remove('exam-urgent');
      }
    }

    var revBadge = el('sidebar-review-count');
    if (revBadge && global.StudyReview && typeof global.StudyReview.getDueCount === 'function') {
      revBadge.textContent = String(global.StudyReview.getDueCount(ALL_DAYS));
    }

    renderSidebarDays();
  }

  function renderSidebarDays() {
    var list = el('day-nav-list');
    if (!list) return;
    list.innerHTML = '';

    ALL_DAYS.forEach(function (d) {
      var done = global.StudyStorage.isDayComplete(d.day);
      var btn = document.createElement('button');
      btn.className = 'nav-item day-nav-item' +
        (appState.view === 'day' && appState.currentDay === d.day ? ' active' : '') +
        (done ? ' completed' : '');
      btn.innerHTML =
        '<span class="day-nav-left">' +
        '<span class="day-num">' + (done ? '✓' : d.day) + '</span>' +
        '<span class="day-nav-title">' + escapeHtml(d.shortTitle || d.title) + '</span>' +
        '</span>';
      btn.addEventListener('click', function () {
        navigateToDay(d.day, 'notes');
        closeSidebar();
      });
      list.appendChild(btn);
    });

    document.querySelectorAll('.sidebar .nav-item[data-view]').forEach(function (btn) {
      btn.classList.toggle('active', btn.dataset.view === appState.view);
    });
  }

  function navigateTo(view) {
    appState.view = view;
    renderCurrentView();
    updateChromeStats();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function navigateToDay(dayNum, tab, scrollToItemId) {
    appState.view = 'day';
    appState.currentDay = Number(dayNum);
    appState.currentTab = tab || 'notes';
    renderCurrentView();
    updateChromeStats();
    if (scrollToItemId) {
      setTimeout(function () {
        var target = document.getElementById('item-' + scrollToItemId);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 80);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function jumpToDayTarget(dayNum, tab, targetId) {
    appState.view = 'day';
    appState.currentDay = Number(dayNum);
    appState.currentTab = tab || 'notes';
    renderCurrentView();
    updateChromeStats();
    if (targetId) {
      setTimeout(function () {
        var target = document.getElementById(targetId);
        if (target) {
          var parentDetails = target.closest ? target.closest('details') : null;
          if (parentDetails && !parentDetails.open) parentDetails.open = true;
          if (target.tagName === 'DETAILS' && !target.open) target.open = true;
          var resizeScope = (target.tagName === 'DETAILS' ? target : parentDetails) || target;
          if (resizeScope && resizeScope.querySelectorAll) {
            resizeScope.querySelectorAll('.code-editor').forEach(function (ta) {
              if (!ta.closest('.hidden')) ta.dispatchEvent(new Event('input'));
            });
          }
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          target.classList.remove('jump-flash');
          void target.offsetWidth;
          target.classList.add('jump-flash');
          setTimeout(function () { target.classList.remove('jump-flash'); }, 1600);
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  /* ========================================================================
     View 1: Overview / 10-Day Roadmap
     ======================================================================== */
  function renderOverview(main) {
    var m = global.StudyStorage.computeMetrics(ALL_DAYS);
    var dayMasteryMap = {};
    m.dayMastery.forEach(function (dm) { dayMasteryMap[dm.day] = dm; });
    var cfg = global.STUDY_HUB_CONFIG || {};
    var oneDriveBtnHtml = (isStaticDeploy() && cfg.oneDriveFolderUrl)
      ? '    <a class="btn btn-sm onedrive-chip" href="' + escapeHtml(cfg.oneDriveFolderUrl) + '" target="_blank" rel="noopener">🔒 Bristol Course PDFs (OneDrive ↗)</a>'
      : '';

    var cd = computeExamCountdown(m.completedDaysCount);
    var examBannerHtml = '';
    if (cd) {
      var paceBadge = '';
      if (cd.delta > 0) {
        paceBadge = '<span class="badge badge-success">' + cd.delta + ' day' + (cd.delta === 1 ? '' : 's') + ' ahead</span>';
      } else if (cd.delta === 0) {
        paceBadge = '<span class="badge badge-accent">On Track</span>';
      } else {
        var behind = Math.abs(cd.delta);
        paceBadge = '<span class="badge badge-danger">' + behind + ' day' + (behind === 1 ? '' : 's') + ' behind</span>';
      }
      var cdLabel = cd.daysRemaining > 0
        ? ('Exam in <strong>' + cd.daysRemaining + ' day' + (cd.daysRemaining === 1 ? '' : 's') + '</strong>')
        : (cd.daysRemaining === 0 ? '<strong>Exam Today!</strong>' : ('Exam was ' + Math.abs(cd.daysRemaining) + 'd ago'));
      examBannerHtml =
        '<div class="card exam-countdown-bar">' +
        '  <div class="exam-countdown-info">' +
        '    <span class="badge badge-accent">📅 ' + escapeHtml(cd.examIso) + '</span>' +
        '    <span>' + cdLabel + '</span>' +
        '    ' + paceBadge +
        '    <span style="font-size:0.82rem;color:var(--text-muted);">(' + m.completedDaysCount + '/' + cd.expectedDone + ' target days done by today)</span>' +
        '  </div>' +
        '  <div class="exam-countdown-controls">' +
        '    <label for="ov-exam-date-input" style="font-size:0.82rem;color:var(--text-muted);">Exam Date:</label>' +
        '    <input type="date" id="ov-exam-date-input" class="date-input" value="' + escapeHtml(cd.examIso) + '" />' +
        '  </div>' +
        '</div>';
    } else {
      examBannerHtml =
        '<div class="card exam-countdown-bar">' +
        '  <div class="exam-countdown-info">' +
        '    <span>📅 <strong>Set your exam date</strong> to unlock per-day target dates and ahead/behind pacing.</span>' +
        '  </div>' +
        '  <div class="exam-countdown-controls">' +
        '    <input type="date" id="ov-exam-date-input" class="date-input" value="" />' +
        '  </div>' +
        '</div>';
    }

    var dueReviewCount = (global.StudyReview && typeof global.StudyReview.getDueCount === 'function')
      ? global.StudyReview.getDueCount(ALL_DAYS)
      : 0;

    main.innerHTML =
      '<div class="page-header">' +
      '  <div><h1>SEMT20003 10-Day Zero-to-Exam Roadmap</h1>' +
      '  <p class="page-subtitle">University of Bristol · Methods of Artificial Intelligence · 2h Exam (100 marks)</p></div>' +
      '  <div style="display:flex;gap:8px;flex-wrap:wrap;">' +
      oneDriveBtnHtml +
      '    <button id="ov-go-review" class="btn btn-sm">🔁 Review (' + dueReviewCount + ')</button>' +
      '    <button id="ov-go-mock" class="btn btn-sm">⏱ Mock Exam</button>' +
      '    <button id="ov-go-flashcards" class="btn btn-sm">🃏 Flashcards</button>' +
      '    <button id="ov-go-progress" class="btn btn-sm">📊 Progress</button>' +
      '    <button id="ov-go-a4" class="btn btn-primary btn-sm">📄 A4 Cheat Sheet</button>' +
      '  </div>' +
      '</div>' +
      examBannerHtml +
      '<div class="kpi-grid">' +
      '  <div class="kpi-card"><div class="kpi-label">Overall Readiness</div><div class="kpi-value">' + m.readiness + '%</div><div class="kpi-sub">' + m.masteredCount + '/' + m.totalItems + ' items mastered</div></div>' +
      '  <div class="kpi-card"><div class="kpi-label">Days Completed</div><div class="kpi-value">' + m.completedDaysCount + '/' + ALL_DAYS.length + '</div><div class="kpi-sub">10-day structured plan</div></div>' +
      '  <div class="kpi-card"><div class="kpi-label">Inline Checks</div><div class="kpi-value">' + m.inlinePassed + '/' + m.inlineTotal + '</div><div class="kpi-sub">Concept checks passed</div></div>' +
      '  <div class="kpi-card"><div class="kpi-label">MCQ Accuracy</div><div class="kpi-value">' + m.mcqAccuracy + '%</div><div class="kpi-sub">' + m.mcqAttemptCount + ' MCQ attempts</div></div>' +
      '  <div class="kpi-card"><div class="kpi-label">Study Streak</div><div class="kpi-value">' + m.streak + 'd</div><div class="kpi-sub">' + m.totalAttempts + ' total logged attempts</div></div>' +
      '</div>' +
      '<div class="roadmap-grid" id="roadmap-grid"></div>';

    el('ov-exam-date-input').addEventListener('change', function (e) {
      var val = e.target.value;
      global.StudyStorage.setExamDate(val || null);
      updateChromeStats();
      renderOverview(main);
      showToast(val ? ('Exam date set to ' + val) : 'Exam date cleared.');
    });
    el('ov-go-review').addEventListener('click', function () { navigateTo('review'); });
    el('ov-go-mock').addEventListener('click', function () { navigateTo('mock'); });
    el('ov-go-flashcards').addEventListener('click', function () { navigateTo('flashcards'); });
    el('ov-go-progress').addEventListener('click', function () { navigateTo('progress'); });
    el('ov-go-a4').addEventListener('click', function () { navigateTo('cheatsheet'); });

    var grid = el('roadmap-grid');
    ALL_DAYS.forEach(function (d) {
      var done = global.StudyStorage.isDayComplete(d.day);
      var dm = dayMasteryMap[d.day] || { pct: 0, passed: 0, total: 0 };
      var dayCalDate = cd && cd.dayDates[d.day] ? formatShortDate(cd.dayDates[d.day]) : '';
      var card = document.createElement('div');
      card.className = 'roadmap-card' + (done ? ' completed' : '');
      card.innerHTML =
        '<div class="roadmap-top">' +
        '  <span class="badge ' + (done ? 'badge-success' : 'badge-accent') + '">Day ' + d.day + (done ? ' · ✓ Done' : '') + '</span>' +
        '  <div style="display:flex;gap:6px;flex-wrap:wrap;">' +
        (dayCalDate ? '<span class="badge badge-purple">📅 ' + escapeHtml(dayCalDate) + '</span>' : '') +
        '    <span class="badge">' + escapeHtml(d.estimatedHours || '3-4 hrs') + '</span>' +
        '  </div>' +
        '</div>' +
        '<h3>' + escapeHtml(d.title) + '</h3>' +
        '<p>' + mdInline(d.summary || '') + '</p>' +
        '<div class="roadmap-meta">' +
        '  <span class="badge">' + escapeHtml(d.lecture || '') + '</span>' +
        (d.examinable === false ? '<span class="badge badge-warning">Bonus / Non-Examinable</span>' : '') +
        (d.examWeight ? '<span class="badge badge-purple">' + escapeHtml(d.examWeight) + '</span>' : '') +
        '</div>' +
        '<div>' +
        '  <div style="display:flex;justify-content:space-between;font-size:0.78rem;color:var(--text-muted);margin-bottom:4px;">' +
        '    <span>Mastery</span><span>' + dm.passed + '/' + dm.total + ' (' + dm.pct + '%)</span>' +
        '  </div>' +
        '  <div class="progress-bar-track"><div class="progress-bar-fill" style="width:' + dm.pct + '%;"></div></div>' +
        '</div>' +
        '<div class="roadmap-actions">' +
        '  <button class="btn btn-primary btn-sm open-day-btn">Start / Continue →</button>' +
        '  <button class="btn btn-sm practice-day-btn">Practice</button>' +
        '</div>';

      card.querySelector('.open-day-btn').addEventListener('click', function () {
        navigateToDay(d.day, 'notes');
      });
      card.querySelector('.practice-day-btn').addEventListener('click', function () {
        navigateToDay(d.day, 'practice');
      });
      grid.appendChild(card);
    });

    if (global.StudyQuiz) global.StudyQuiz.renderMath(main);
  }

  /* ========================================================================
     Study Notes Merger & Inline Video Helpers
     ======================================================================== */
  var studyNoteCache = {};

  function parseStudyNoteMarkdown(mdText) {
    var lines = String(mdText || '').replace(/\r\n/g, '\n').split('\n');
    var byNum = {};
    var inFence = false;
    var curNum = null;
    var curTitle = '';
    var curLines = [];

    function flushSection() {
      if (curNum === null) return;
      var body = curLines.join('\n').replace(/(\n\s*---\s*)+$/g, '').trim();
      byNum[curNum] = { title: curTitle, body: body };
    }

    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      if (/^\s*```/.test(line)) {
        inFence = !inFence;
      }
      if (!inFence) {
        var m = /^##\s+(\d+)\.\s+(.*)$/.exec(line);
        if (m) {
          flushSection();
          curNum = Number(m[1]);
          curTitle = m[2].trim();
          curLines = [];
          continue;
        }
      }
      if (curNum !== null) {
        curLines.push(line);
      }
    }
    flushSection();
    return { byNum: byNum };
  }

  function loadStudyNoteSections(notePath) {
    if (!notePath) return Promise.resolve({ byNum: {} });
    if (studyNoteCache[notePath]) return studyNoteCache[notePath];
    studyNoteCache[notePath] = fetch(notePath)
      .then(function (resp) {
        if (!resp.ok) throw new Error('HTTP ' + resp.status);
        return resp.text();
      })
      .then(parseStudyNoteMarkdown)
      .catch(function () {
        return { byNum: {} };
      });
    return studyNoteCache[notePath];
  }

  function upgradeSelfCheckCheckboxes(rootEl) {
    if (!rootEl) return;
    rootEl.querySelectorAll('li').forEach(function (li) {
      var html = li.innerHTML;
      if (/^\s*\[\s\]\s*/.test(html)) {
        li.style.listStyle = 'none';
        li.innerHTML = '<label class="md-selfcheck-item"><input type="checkbox" /> <span>' +
          html.replace(/^\s*\[\s\]\s*/, '') + '</span></label>';
      }
    });
  }

  function parseMarkdownCodeExamples(mdBody) {
    var out = [];
    var re = /^###\s+([^\n]+)\n[\s\S]*?```(?:python)?\r?\n([\s\S]*?)```/gm;
    var m;
    while ((m = re.exec(String(mdBody || ''))) !== null) {
      var title = m[1].replace(/^Example\s+[A-Z0-9]+:\s*/i, '').trim();
      var code = m[2].replace(/\r?\n$/, '');
      out.push({ title: title, code: code });
    }
    return out;
  }

  function buildInlineVideoBox(dayObj, videoIndices) {
    if (!Array.isArray(videoIndices) || !videoIndices.length) return null;
    var videos = dayObj.videos || [];
    var entries = videoIndices
      .map(function (idx) { return { idx: idx, v: videos[idx] }; })
      .filter(function (entry) { return Boolean(entry.v); });
    if (!entries.length) return null;

    var details = document.createElement('details');
    details.className = 'inline-video-details';
    details.open = true;
    var summaryLabel = entries.length === 1
      ? ('🎬 Video Walkthrough: ' + escapeHtml(entries[0].v.title) + (entries[0].v.duration ? ' (' + escapeHtml(entries[0].v.duration) + ')' : ''))
      : ('🎬 Video Walkthroughs (' + entries.length + ' videos)');
    var gridCls = entries.length > 1 ? 'inline-video-grid two-col' : 'inline-video-grid';
    details.innerHTML =
      '<summary>' + summaryLabel + '</summary>' +
      '<div class="' + gridCls + '">' +
      entries.map(function (entry) {
        var v = entry.v;
        var ytUrl = 'https://www.youtube.com/watch?v=' + encodeURIComponent(v.youtubeId || '');
        var embedUrl = 'https://www.youtube.com/embed/' + encodeURIComponent(v.youtubeId || '');
        return (
          '<div class="inline-video-card" id="inline-video-' + entry.idx + '">' +
          '  <div class="inline-video-head">' +
          '    <strong>' + escapeHtml(v.title) + '</strong>' +
          (v.duration ? '<span class="badge">' + escapeHtml(v.duration) + '</span>' : '') +
          '  </div>' +
          '  <div class="inline-video-meta">Channel: <strong>' + escapeHtml(v.channel || '') + '</strong></div>' +
          '  <div class="video-frame-wrap"><iframe src="' + embedUrl + '" title="' + escapeHtml(v.title) + '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>' +
          (v.whatToFocusOn ? '<div class="callout" style="margin:8px 0;"><strong>What to focus on:</strong> ' + escapeHtml(v.whatToFocusOn) + '</div>' : '') +
          '  <div style="display:flex;justify-content:flex-end;margin-top:6px;">' +
          '    <a class="btn btn-sm" href="' + ytUrl + '" target="_blank" rel="noopener">Open on YouTube ↗</a>' +
          '  </div>' +
          '</div>'
        );
      }).join('') +
      '</div>';
    return details;
  }

  /* ========================================================================
     View 2: Day Detail View
     ======================================================================== */
  function renderDayView(main) {
    var dayObj = ALL_DAYS.filter(function (d) { return d.day === appState.currentDay; })[0];
    if (!dayObj) {
      main.innerHTML = '<div class="callout callout-warning">Day ' + appState.currentDay + ' data not found.</div>';
      return;
    }

    var done = global.StudyStorage.isDayComplete(dayObj.day);
    var nbResources = (dayObj.resources || []).filter(function (r) {
      return r.type === 'ipynb' || /\.ipynb$/i.test(r.path || '');
    });
    var hasLab = Boolean(dayObj.visualizer || (dayObj.codeExamples && dayObj.codeExamples.length) || nbResources.length);

    main.innerHTML =
      '<div class="page-header">' +
      '  <div>' +
      '    <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px;">' +
      '      <span class="badge badge-accent">Day ' + dayObj.day + ' of 10</span>' +
      '      <span class="badge">' + escapeHtml(dayObj.lecture || '') + '</span>' +
      (dayObj.examWeight ? '<span class="badge badge-purple">' + escapeHtml(dayObj.examWeight) + '</span>' : '') +
      (dayObj.examinable === false ? '<span class="badge badge-warning">Lecture 9: Non-Examinable Bonus</span>' : '') +
      '    </div>' +
      '    <h1>' + escapeHtml(dayObj.title) + '</h1>' +
      '    <p class="page-subtitle">' + mdInline(dayObj.summary || '') + '</p>' +
      '  </div>' +
      '  <div style="display:flex;gap:8px;flex-wrap:wrap;">' +
      '    <button id="day-complete-btn" class="btn ' + (done ? 'btn-success' : '') + '">' + (done ? '✓ Day Completed' : 'Mark Day Complete') + '</button>' +
      '  </div>' +
      '</div>';

    el('day-complete-btn').addEventListener('click', function () {
      var nowDone = global.StudyStorage.toggleDayComplete(dayObj.day);
      showToast(nowDone ? ('Day ' + dayObj.day + ' marked complete!') : ('Day ' + dayObj.day + ' unmarked.'));
      renderDayView(main);
      updateChromeStats();
    });

    // Learning goals & resources card
    var metaCard = document.createElement('div');
    metaCard.className = 'card';
    var goalsHtml = (dayObj.learningGoals || []).map(function (g) {
      return '<li>' + mdInline(g) + '</li>';
    }).join('');
    var refResources = (dayObj.resources || []).filter(function (r) {
      var isMd = r.type === 'md' || /\.md$/i.test(r.path || '');
      var isNb = r.type === 'ipynb' || /\.ipynb$/i.test(r.path || '');
      return !isMd && !isNb;
    });
    var resHtml = refResources.map(function (r) {
      var resolvedCourseMat = resolveCourseMaterialResource(r.path, r.label);
      if (resolvedCourseMat) {
        if (resolvedCourseMat.url) {
          return '<a class="resource-chip onedrive-chip" href="' + escapeHtml(resolvedCourseMat.url) + '" target="_blank" rel="noopener">🔒 ' + escapeHtml(resolvedCourseMat.label) + ' (Bristol OneDrive ↗)</a>';
        }
        return '<button type="button" class="resource-chip resource-locked-chip">🔒 ' + escapeHtml(resolvedCourseMat.label) + ' (Bristol Only)</button>';
      }
      return '<a class="resource-chip" href="' + escapeHtml(r.path) + '" target="_blank" rel="noopener">📎 ' + escapeHtml(r.label) + ' ↗</a>';
    }).join('');
    var cfgStatic = global.STUDY_HUB_CONFIG || {};
    var unlockTipHtml = (isStaticDeploy() && cfgStatic.oneDriveFolderUrl && resHtml)
      ? '<div style="font-size:0.8rem;color:var(--text-muted);margin-top:8px;">First time opening Bristol PDFs? <a href="' + escapeHtml(cfgStatic.oneDriveFolderUrl) + '" target="_blank" rel="noopener" style="color:var(--accent);text-decoration:underline;">Unlock the shared OneDrive folder once ↗</a> (sign in with your @bristol.ac.uk account, then all individual file links open directly).</div>'
      : '';
    var metaCardTitle = refResources.length ? 'Learning Goals &amp; Reference PDFs' : 'Learning Goals';
    metaCard.innerHTML =
      '<div class="card-header"><h3 class="card-title">' + metaCardTitle + '</h3></div>' +
      (goalsHtml ? '<ul class="goals-list">' + goalsHtml + '</ul>' : '') +
      (resHtml ? '<div class="resources-bar">' + resHtml + '</div>' : '') +
      unlockTipHtml;
    metaCard.querySelectorAll('.resource-locked-chip').forEach(function (btn) {
      btn.addEventListener('click', showBristolMaterialModal);
    });
    main.appendChild(metaCard);

    // Day-specific Recommended Study Order Right Sidebar
    renderPlanSidebar(dayObj);

    if (appState.currentTab === 'videos') {
      appState.currentTab = 'notes';
    }

    // Tabs (4 cohesive tabs: Notes, Interactive & Code, Practice, TL;DR)
    var tabsBar = document.createElement('div');
    tabsBar.className = 'day-tabs';
    var tabs = [
      { id: 'notes', label: '📖 Notes' }
    ];
    if (hasLab) tabs.push({ id: 'lab', label: '🧪 Interactive & Code' });
    tabs.push({ id: 'practice', label: '📝 Practice' });
    if (global.TLDR_CARDS && global.TLDR_CARDS[dayObj.day]) {
      tabs.push({ id: 'tldr', label: '⚡ TL;DR' });
    }

    tabs.forEach(function (t) {
      var b = document.createElement('button');
      b.className = 'tab-btn' + (appState.currentTab === t.id ? ' active' : '');
      b.textContent = t.label;
      b.addEventListener('click', function () {
        appState.currentTab = t.id;
        renderDayView(main);
      });
      tabsBar.appendChild(b);
    });
    main.appendChild(tabsBar);

    var tabBody = document.createElement('div');
    main.appendChild(tabBody);

    var enrich = global.SECTION_ENRICHMENT && global.SECTION_ENRICHMENT[dayObj.day];

    if (appState.currentTab === 'notes') {
      var notesIntroSlot = document.createElement('div');
      notesIntroSlot.id = 'notes-intro-slot';
      tabBody.appendChild(notesIntroSlot);

      (dayObj.sections || []).forEach(function (sec, idx) {
        var secEl = document.createElement('article');
        secEl.className = 'section-card';
        secEl.id = 'sec-' + (sec.id || idx);
        var diagramHtml = '';
        if (sec.diagram) {
          diagramHtml =
            '<figure class="section-diagram">' +
            sec.diagram +
            (sec.diagramCaption ? '<figcaption>' + mdInline(sec.diagramCaption) + '</figcaption>' : '') +
            '</figure>';
        }
        var workedHtml = '';
        if (sec.workedExample) {
          workedHtml =
            '<details class="section-worked-example" open>' +
            '<summary>📐 Step-by-Step Worked Example</summary>' +
            '<div class="section-body">' + mdBlock(sec.workedExample) + '</div>' +
            '</details>';
        }
        secEl.innerHTML =
          '<h2>' + (idx + 1) + '. ' + escapeHtml(sec.title) + '</h2>' +
          (sec.intuition ? '<div class="section-intuition"><strong>Intuition:</strong> ' + mdInline(sec.intuition) + '</div>' : '') +
          '<div class="section-video-slot"></div>' +
          diagramHtml +
          '<div class="section-body">' + mdBlock(sec.content || '') + '</div>' +
          '<div class="section-deep-dive" data-sec-id="' + escapeHtml(sec.id || '') + '"></div>' +
          workedHtml +
          (sec.examTip ? '<div class="callout callout-warning"><strong>Exam Tip:</strong> ' + mdInline(sec.examTip) + '</div>' : '');

        var vSlot = secEl.querySelector('.section-video-slot');
        if (vSlot && enrich && enrich.sectionVideos && enrich.sectionVideos[sec.id]) {
          var vBox = buildInlineVideoBox(dayObj, enrich.sectionVideos[sec.id]);
          if (vBox) vSlot.appendChild(vBox);
        }

        var quizzes = Array.isArray(sec.inlineQuizzes)
          ? sec.inlineQuizzes
          : (sec.inlineQuiz ? [sec.inlineQuiz] : []);
        if (quizzes.length && global.StudyQuiz) {
          var quizGroup = document.createElement('div');
          quizGroup.className = 'inline-quiz-group';
          quizzes.forEach(function (q) {
            if (q) {
              quizGroup.appendChild(global.StudyQuiz.renderInlineQuiz(q, dayObj.day, updateChromeStats));
            }
          });
          if (quizGroup.children.length) {
            secEl.appendChild(quizGroup);
          }
        }
        tabBody.appendChild(secEl);
      });

      var notesFooterSlot = document.createElement('div');
      notesFooterSlot.id = 'notes-footer-slot';
      tabBody.appendChild(notesFooterSlot);

      if (enrich && enrich.notePath) {
        loadStudyNoteSections(enrich.notePath).then(function (parsed) {
          if (!tabBody.isConnected || !parsed || !parsed.byNum) return;
          var byNum = parsed.byNum;

          if (enrich.introH2 && byNum[enrich.introH2]) {
            var introSec = byNum[enrich.introH2];
            var cleanIntroTitle = introSec.title.replace(/^Zero-Prerequisite Intuition:\s*/i, '');
            notesIntroSlot.innerHTML =
              '<div class="card notes-intro-card">' +
              '  <div class="card-header"><h3 class="card-title">💡 ' + escapeHtml(cleanIntroTitle) + '</h3></div>' +
              '  <div class="section-body md-reader">' + mdBlock(introSec.body) + '</div>' +
              '</div>';
          }

          if (enrich.sectionNotes) {
            tabBody.querySelectorAll('.section-deep-dive').forEach(function (slot) {
              var sid = slot.dataset.secId;
              var nums = enrich.sectionNotes[sid];
              if (!Array.isArray(nums) || !nums.length) return;
              nums.forEach(function (n) {
                var chunk = byNum[n];
                if (!chunk || !chunk.body) return;
                var det = document.createElement('details');
                det.className = 'section-deep-details';
                det.innerHTML =
                  '<summary>📖 Extended Notes &amp; Derivations</summary>' +
                  '<div class="section-body md-reader">' + mdBlock(chunk.body) + '</div>';
                slot.appendChild(det);
              });
            });
          }

          var footerCards = [];
          if (enrich.workedH2 && byNum[enrich.workedH2]) {
            var wk = byNum[enrich.workedH2];
            footerCards.push(
              '<details class="card section-deep-details" style="margin-top:16px;">' +
              '  <summary>📐 Extra Worked Numerical Examples</summary>' +
              '  <div class="section-body md-reader">' + mdBlock(wk.body) + '</div>' +
              '</details>'
            );
          }
          if (enrich.trapsH2 && byNum[enrich.trapsH2]) {
            var tr = byNum[enrich.trapsH2];
            footerCards.push(
              '<div class="card" style="margin-top:14px;">' +
              '  <div class="card-header"><h3 class="card-title">⚠️ Exam Traps &amp; Self-Check</h3></div>' +
              '  <div class="section-body md-reader" id="notes-traps-body">' + mdBlock(tr.body) + '</div>' +
              '</div>'
            );
          }
          if (footerCards.length) {
            notesFooterSlot.innerHTML = footerCards.join('');
            upgradeSelfCheckCheckboxes(notesFooterSlot);
          }

          if (global.StudyRunner) global.StudyRunner.upgradeMarkdownCodeBlocks(tabBody);
          if (global.StudyQuiz) global.StudyQuiz.renderMath(tabBody);
        });
      }
    } else if (appState.currentTab === 'lab') {
      if (dayObj.visualizer && global.StudyVisualizers) {
        var vizHost = document.createElement('div');
        vizHost.id = 'lab-visualizer';
        tabBody.appendChild(vizHost);
        global.StudyVisualizers.render(dayObj.visualizer, vizHost, dayObj.day, updateChromeStats);
      }

      if (global.StudyRunner && typeof global.StudyRunner.preload === 'function') {
        global.StudyRunner.preload(true);
      }

      var hasKeepExamples = Boolean(enrich && enrich.notePath && enrich.codeH2 && Array.isArray(enrich.keepExamples) && enrich.keepExamples.length);
      if ((dayObj.codeExamples && dayObj.codeExamples.length) || hasKeepExamples) {
        var ceHeaderRow = document.createElement('div');
        ceHeaderRow.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;';
        var ceHeading = document.createElement('h2');
        ceHeading.className = 'lab-section-heading';
        ceHeading.textContent = '🐍 Interactive Python Examples';
        ceHeaderRow.appendChild(ceHeading);

        var statusEl = null;
        if (global.StudyRunner && typeof global.StudyRunner.getStatus === 'function') {
          statusEl = document.createElement('span');
          statusEl.id = 'lab-py-status';
          statusEl.className = 'badge';
          ceHeaderRow.appendChild(statusEl);
        }

        tabBody.appendChild(ceHeaderRow);

        if (statusEl) {
          var applyPyStatus = function (st) {
            if (!statusEl.isConnected) return;
            if (st === 'ready') {
              statusEl.textContent = '⚡ Python ready';
              statusEl.className = 'badge badge-success';
            } else if (st === 'loading') {
              statusEl.textContent = '⏳ Warming up Python...';
              statusEl.className = 'badge badge-accent';
            } else if (st === 'local') {
              statusEl.textContent = '⚡ Local Python';
              statusEl.className = 'badge badge-success';
            } else {
              statusEl.textContent = 'Python loads on Run';
              statusEl.className = 'badge';
            }
          };
          applyPyStatus(global.StudyRunner.getStatus());
          if (typeof global.StudyRunner.onStatusChange === 'function') {
            var unsub = global.StudyRunner.onStatusChange(function (st) {
              if (!statusEl.isConnected) {
                unsub();
                return;
              }
              applyPyStatus(st);
            });
          }
        }
      }

      var codeExamplesHost = document.createElement('div');
      codeExamplesHost.id = 'lab-code-examples';
      tabBody.appendChild(codeExamplesHost);

      (dayObj.codeExamples || []).forEach(function (ex, exIdx) {
        var card = document.createElement('div');
        card.className = 'card';
        card.id = 'code-ex-' + exIdx;
        card.innerHTML =
          '<div class="card-header"><h3 class="card-title">' + escapeHtml(ex.title) + '</h3>' +
          (ex.badge ? '<span class="badge badge-purple">' + escapeHtml(ex.badge) + '</span>' : '') + '</div>' +
          (ex.description ? '<p>' + mdInline(ex.description) + '</p>' : '');
        if (global.StudyRunner) {
          card.appendChild(global.StudyRunner.createCell({
            code: ex.code || '',
            label: ex.badge || 'Runnable Example'
          }));
        } else {
          var pre = document.createElement('pre');
          pre.innerHTML = '<code class="language-python">' + escapeHtml(ex.code || '') + '</code>';
          card.appendChild(pre);
        }
        if (ex.walkthrough && ex.walkthrough.length) {
          var ul = document.createElement('ul');
          ul.className = 'code-walkthrough';
          ul.innerHTML = ex.walkthrough.map(function (w) { return '<li>' + mdInline(w) + '</li>'; }).join('');
          card.appendChild(ul);
        }
        codeExamplesHost.appendChild(card);
      });

      if (hasKeepExamples) {
        loadStudyNoteSections(enrich.notePath).then(function (parsed) {
          if (!codeExamplesHost.isConnected || !parsed || !parsed.byNum) return;
          var codeChunk = parsed.byNum[enrich.codeH2];
          if (!codeChunk || !codeChunk.body) return;
          var parsedExamples = parseMarkdownCodeExamples(codeChunk.body);
          enrich.keepExamples.forEach(function (exIdx) {
            var item = parsedExamples[exIdx];
            if (!item) return;
            var card = document.createElement('div');
            card.className = 'card';
            card.innerHTML =
              '<div class="card-header"><h3 class="card-title">' + mdInline(item.title) + '</h3>' +
              '<span class="badge badge-purple">PyTorch Example</span></div>';
            if (global.StudyRunner) {
              card.appendChild(global.StudyRunner.createCell({
                code: item.code,
                label: 'Runnable Example'
              }));
            } else {
              var pre = document.createElement('pre');
              pre.innerHTML = '<code class="language-python">' + escapeHtml(item.code) + '</code>';
              card.appendChild(pre);
            }
            codeExamplesHost.appendChild(card);
            if (global.StudyQuiz) global.StudyQuiz.renderMath(card);
          });
        });
      }

      if (nbResources.length) {
        var nbSection = document.createElement('div');
        nbSection.id = 'lab-notebooks';
        nbSection.innerHTML = '<h2 class="lab-section-heading">📓 Course Lab Notebooks</h2>';

        nbResources.forEach(function (nbRes, nbIdx) {
          if (isStaticDeploy()) {
            var resolvedNb = resolveCourseMaterialResource(nbRes.path, nbRes.label);
            var staticCard = document.createElement('div');
            staticCard.className = 'card';
            staticCard.id = 'lab-notebook-' + nbIdx;
            staticCard.innerHTML =
              '<div class="card-header"><h3 class="card-title">💻 ' + escapeHtml(nbRes.label) + '</h3>' +
              '<span class="badge badge-purple">Jupyter Notebook</span></div>' +
              (nbRes.scopeNote ? '<div class="callout callout-info">' + mdInline(nbRes.scopeNote) + '</div>' : '') +
              '<p style="font-size:0.86rem;color:var(--text-muted);margin:8px 0 12px;">Interactive in-page <code>.ipynb</code> execution runs locally via <code>start_study_hub.py</code>. On GitHub Pages, open the notebook directly on Bristol OneDrive:</p>' +
              (resolvedNb && resolvedNb.url
                ? '<a class="btn btn-primary btn-sm" href="' + escapeHtml(resolvedNb.url) + '" target="_blank" rel="noopener">🔒 Open ' + escapeHtml(nbRes.label) + ' on Bristol OneDrive ↗</a>'
                : '<button type="button" class="btn btn-sm resource-locked-chip">🔒 Bristol Only</button>');
            var lockBtn = staticCard.querySelector('.resource-locked-chip');
            if (lockBtn) lockBtn.addEventListener('click', showBristolMaterialModal);
            nbSection.appendChild(staticCard);
            return;
          }

          var drawer = document.createElement('details');
          drawer.className = 'card lab-nb-drawer';
          drawer.id = 'lab-notebook-' + nbIdx;
          if (nbIdx === 0) drawer.open = true;

          drawer.innerHTML =
            '<summary class="lab-nb-summary">💻 ' + escapeHtml(nbRes.label) + '</summary>' +
            '<div class="lab-nb-toolbar">' +
            '  <span class="page-subtitle" style="margin:0;">Cells share a persistent Python session kernel. Edit any cell and press Shift+Enter.</span>' +
            '  <div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            '    <button type="button" class="btn btn-primary btn-sm lab-nb-run-all">▶▶ Run All Cells</button>' +
            '    <button type="button" class="btn btn-warning btn-sm lab-nb-reset">↺ Restart Kernel</button>' +
            '  </div>' +
            '</div>' +
            '<div class="lab-nb-cells"><div class="loading-state"><div class="spinner"></div><p>Loading notebook...</p></div></div>';

          var cellsHost = drawer.querySelector('.lab-nb-cells');
          var runAllBtn = drawer.querySelector('.lab-nb-run-all');
          var resetBtn = drawer.querySelector('.lab-nb-reset');
          var nbWidgets = [];

          resetBtn.addEventListener('click', function () {
            if (!global.StudyRunner) return;
            global.StudyRunner.resetKernel(nbRes.path).then(function () {
              showToast('Notebook kernel restarted.');
            });
          });

          runAllBtn.addEventListener('click', function () {
            runAllBtn.disabled = true;
            runAllBtn.textContent = 'Running all...';
            var chain = Promise.resolve();
            nbWidgets.forEach(function (w) {
              chain = chain.then(function () { return w._runCell(); });
            });
            chain.finally(function () {
              runAllBtn.disabled = false;
              runAllBtn.textContent = '▶▶ Run All Cells';
            });
          });

          drawer.addEventListener('toggle', function () {
            if (drawer.open) {
              cellsHost.querySelectorAll('.code-editor').forEach(function (ta) {
                if (!ta.closest('.hidden')) ta.dispatchEvent(new Event('input'));
              });
            }
          });

          nbSection.appendChild(drawer);
          renderNotebookIntoContainer(cellsHost, {
            path: nbRes.path,
            label: nbRes.label,
            cellRange: nbRes.cellRange || null,
            setupCells: nbRes.setupCells || null,
            scopeNote: nbRes.scopeNote || null
          }, nbWidgets);
        });

        tabBody.appendChild(nbSection);
      }
    } else if (appState.currentTab === 'practice') {
      if (global.StudyQuiz) {
        tabBody.appendChild(global.StudyQuiz.renderPracticeTab(dayObj, updateChromeStats, openConfirmModal));
      }
    } else if (appState.currentTab === 'tldr') {
      var tldrData = global.TLDR_CARDS && global.TLDR_CARDS[dayObj.day];
      if (tldrData) {
        tabBody.appendChild(buildTldrCardElement(dayObj.day, tldrData));
      } else {
        tabBody.innerHTML = '<div class="callout">TL;DR card for Day ' + dayObj.day + ' is not available yet.</div>';
      }
    }

    if (global.StudyQuiz) global.StudyQuiz.renderMath(main);
  }

  /* ========================================================================
     View 3: Progress & History Dashboard
     ======================================================================== */
  function renderProgressView(main) {
    var m = global.StudyStorage.computeMetrics(ALL_DAYS);
    var history = global.StudyStorage.getHistory().slice().reverse();

    main.innerHTML =
      '<div class="page-header">' +
      '  <div><h1>Progress &amp; History Dashboard</h1>' +
      '  <p class="page-subtitle">Live mastery tracking, weak-spot radar, and chronological attempt log.</p></div>' +
      '  <div style="display:flex;gap:8px;flex-wrap:wrap;">' +
      '    <button id="ph-share-btn" class="btn btn-primary btn-sm">📱 Share / QR Sync</button>' +
      '    <button id="ph-export-btn" class="btn btn-sm">⬇ Export JSON</button>' +
      '    <label class="btn btn-sm" style="cursor:pointer;">⬆ Import JSON<input id="ph-import-input" type="file" accept="application/json" class="hidden" /></label>' +
      '    <button id="ph-reset-btn" class="btn btn-danger btn-sm">Reset Progress</button>' +
      '  </div>' +
      '</div>' +
      '<div class="kpi-grid">' +
      '  <div class="kpi-card"><div class="kpi-label">Overall Readiness</div><div class="kpi-value">' + m.readiness + '%</div><div class="kpi-sub">' + m.masteredCount + '/' + m.totalItems + ' items</div></div>' +
      '  <div class="kpi-card"><div class="kpi-label">Inline Checks Passed</div><div class="kpi-value">' + m.inlinePassed + '/' + m.inlineTotal + '</div><div class="kpi-sub">Notes concept checks</div></div>' +
      '  <div class="kpi-card"><div class="kpi-label">Exam MCQ Accuracy</div><div class="kpi-value">' + m.mcqAccuracy + '%</div><div class="kpi-sub">' + m.mcqAttemptCount + ' graded MCQs</div></div>' +
      '  <div class="kpi-card"><div class="kpi-label">Study Streak</div><div class="kpi-value">' + m.streak + 'd</div><div class="kpi-sub">Active study days</div></div>' +
      '  <div class="kpi-card"><div class="kpi-label">Total Attempts</div><div class="kpi-value">' + m.totalAttempts + '</div><div class="kpi-sub">All logged checks</div></div>' +
      '</div>' +
      '<div class="card">' +
      '  <div class="card-header"><h3 class="card-title">Per-Day Mastery Chart</h3><span class="badge">% Items Mastered</span></div>' +
      '  <div id="ph-chart-wrap"></div>' +
      '</div>' +
      '<div class="card">' +
      '  <div class="card-header"><h3 class="card-title">Weak-Spot Radar (&lt;75% Accuracy or Unattempted)</h3>' +
      '  <span class="badge badge-warning">' + m.weakSpots.length + ' topics</span></div>' +
      '  <div id="ph-weak-spots" class="weak-spot-list"></div>' +
      '</div>' +
      '<div class="card">' +
      '  <div class="card-header"><h3 class="card-title">Chronological History Log</h3></div>' +
      '  <div class="filter-bar">' +
      '    <select id="ph-filter-day"><option value="all">All Days</option>' +
      ALL_DAYS.map(function (d) { return '<option value="' + d.day + '">Day ' + d.day + '</option>'; }).join('') +
      '    </select>' +
      '    <select id="ph-filter-kind">' +
      '      <option value="all">All Types</option>' +
      '      <option value="inline">Inline Check</option>' +
      '      <option value="mcq">Part I MCQ</option>' +
      '      <option value="review">SRS Review</option>' +
      '      <option value="mock">Mock Exam</option>' +
      '      <option value="flashcard">Flashcard</option>' +
      '      <option value="code">Part II Code</option>' +
      '      <option value="analytic">Part III Analytic</option>' +
      '    </select>' +
      '  </div>' +
      '  <div class="history-table-wrap" id="ph-history-table"></div>' +
      '</div>';

    // Render SVG Bar Chart
    var svgW = 760, svgH = 210, padL = 36, padB = 30, barGap = 14;
    var count = m.dayMastery.length || 10;
    var barW = Math.floor((svgW - padL - 20) / count) - barGap;
    var barsSvg = m.dayMastery.map(function (dm, i) {
      var x = padL + i * (barW + barGap);
      var h = Math.round((dm.pct / 100) * (svgH - padB - 20));
      var y = svgH - padB - h;
      var fill = dm.pct >= 75 ? '#22c55e' : (dm.pct > 0 ? '#38bdf8' : '#334155');
      return '<g>' +
        '<rect x="' + x + '" y="' + y + '" width="' + barW + '" height="' + Math.max(4, h) + '" rx="5" fill="' + fill + '" />' +
        '<text x="' + (x + barW / 2) + '" y="' + (y - 6) + '" text-anchor="middle" fill="currentColor" font-size="11">' + dm.pct + '%</text>' +
        '<text x="' + (x + barW / 2) + '" y="' + (svgH - 10) + '" text-anchor="middle" fill="#94a3b8" font-size="11">D' + dm.day + '</text>' +
        '</g>';
    }).join('');
    el('ph-chart-wrap').innerHTML =
      '<svg viewBox="0 0 ' + svgW + ' ' + svgH + '" style="width:100%;max-width:820px;height:auto;display:block;">' +
      '<line x1="' + padL + '" y1="' + (svgH - padB) + '" x2="' + (svgW - 10) + '" y2="' + (svgH - padB) + '" stroke="#3e5275" />' +
      barsSvg + '</svg>';

    // Weak-Spot Radar
    var weakWrap = el('ph-weak-spots');
    if (!m.weakSpots.length) {
      weakWrap.innerHTML = '<div class="callout callout-success">All topics are at 75%+ mastery!</div>';
    } else {
      m.weakSpots.slice(0, 12).forEach(function (w) {
        var item = document.createElement('div');
        item.className = 'weak-spot-item';
        var accBadge = w.accuracy === null
          ? '<span class="badge">Unattempted</span>'
          : '<span class="badge badge-danger">' + w.accuracy + '% (' + w.correct + '/' + w.attempts + ')</span>';
        item.innerHTML =
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">' +
          '<span class="badge badge-accent">Day ' + w.day + '</span>' + accBadge +
          '</div>' +
          '<strong>' + escapeHtml(w.topic) + '</strong>' +
          '<button class="btn btn-sm jump-weak-btn">Jump to Topic →</button>';
        item.querySelector('.jump-weak-btn').addEventListener('click', function () {
          var tab = w.firstKind === 'inline' ? 'notes' : 'practice';
          navigateToDay(w.day, tab, w.firstItemId);
        });
        weakWrap.appendChild(item);
      });
    }

    // History filter & table
    var dayFilter = el('ph-filter-day');
    var kindFilter = el('ph-filter-kind');
    dayFilter.value = appState.historyFilterDay;
    kindFilter.value = appState.historyFilterKind;

    function renderHistoryTable() {
      var fd = dayFilter.value;
      var fk = kindFilter.value;
      appState.historyFilterDay = fd;
      appState.historyFilterKind = fk;

      var rows = history.filter(function (h) {
        if (fd !== 'all' && String(h.day) !== fd) return false;
        if (fk !== 'all' && h.kind !== fk) return false;
        return true;
      });

      var tableWrap = el('ph-history-table');
      if (!rows.length) {
        tableWrap.innerHTML = '<p class="page-subtitle">No matching attempts recorded yet.</p>';
        return;
      }

      var html = '<table class="history-table"><thead><tr>' +
        '<th>Time</th><th>Day</th><th>Type</th><th>Topic / Item</th><th>Result</th><th>Details</th><th>Action</th>' +
        '</tr></thead><tbody>';
      rows.slice(0, 100).forEach(function (h, idx) {
        var dt = new Date(h.timestamp);
        var timeStr = isNaN(dt.getTime()) ? h.timestamp : dt.toLocaleString();
        html += '<tr>' +
          '<td>' + escapeHtml(timeStr) + '</td>' +
          '<td>Day ' + h.day + '</td>' +
          '<td><span class="badge">' + escapeHtml(h.kind) + '</span></td>' +
          '<td><strong>' + escapeHtml(h.topic) + '</strong><div style="font-size:0.78rem;color:var(--text-muted);">' + escapeHtml(h.title) + '</div></td>' +
          '<td>' + (h.correct ? '<span class="badge badge-success">✓ Pass</span>' : '<span class="badge badge-danger">✕ Review</span>') + '</td>' +
          '<td style="font-size:0.78rem;color:var(--text-muted);">' + escapeHtml(h.details) + '</td>' +
          '<td><button class="btn btn-sm retry-hist-btn" data-idx="' + idx + '">Retry →</button></td>' +
          '</tr>';
      });
      html += '</tbody></table>';
      tableWrap.innerHTML = html;

      tableWrap.querySelectorAll('.retry-hist-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var row = rows[Number(btn.dataset.idx)];
          if (!row) return;
          var tab = row.kind === 'inline' ? 'notes' : (row.kind === 'mock' ? 'lab' : 'practice');
          navigateToDay(row.day, tab, row.itemId);
        });
      });
    }

    dayFilter.addEventListener('change', renderHistoryTable);
    kindFilter.addEventListener('change', renderHistoryTable);
    renderHistoryTable();

    // Share / QR Sync
    var shareBtn = el('ph-share-btn');
    if (shareBtn) {
      shareBtn.addEventListener('click', function () {
        if (global.StudySync && typeof global.StudySync.openSyncModal === 'function') {
          global.StudySync.openSyncModal(function () {
            renderProgressView(main);
            updateChromeStats();
          });
        } else {
          showToast('Sync module not loaded.');
        }
      });
    }

    // Export / Import / Reset
    el('ph-export-btn').addEventListener('click', function () {
      var blob = new Blob([global.StudyStorage.exportJSON()], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'semt20003_study_progress.json';
      a.click();
      URL.revokeObjectURL(url);
      showToast('Progress exported as JSON.');
    });

    el('ph-import-input').addEventListener('change', function (e) {
      var file = e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          global.StudyStorage.importJSON(reader.result);
          showToast('Progress imported!');
          renderProgressView(main);
          updateChromeStats();
        } catch (err) {
          showToast('Invalid JSON file.');
        }
      };
      reader.readAsText(file);
    });

    el('ph-reset-btn').addEventListener('click', function () {
      openConfirmModal(
        'Reset All Progress?',
        'This will permanently clear your quiz history, completed days, and A4 checklist.',
        'Yes, Reset Everything',
        function () {
          global.StudyStorage.resetAll();
          showToast('Progress reset.');
          renderProgressView(main);
          updateChromeStats();
        }
      );
    });
  }

  /* ========================================================================
     View 4: A4 Cheat Sheet Blueprint
     ======================================================================== */
  function renderCheatSheet(main) {
    main.innerHTML =
      '<div class="page-header">' +
      '  <div><h1>A4 Handwritten Cheat Sheet Blueprint</h1>' +
      '  <p class="page-subtitle">Allowed in exam: 1 double-sided handwritten A4 sheet. Check off formulas as you copy them onto your sheet.</p></div>' +
      '  <button id="a4-print-btn" class="btn btn-primary btn-sm no-print">🖨 Print Blueprint</button>' +
      '</div>' +
      '<div class="a4-sides-grid" id="a4-sides-grid"></div>';

    el('a4-print-btn').addEventListener('click', function () { window.print(); });

    var grid = el('a4-sides-grid');
    [
      { key: 'side1', title: 'Side 1 — Foundations, Regression, Classification & Backprop', groups: A4_DATA.side1 || [] },
      { key: 'side2', title: 'Side 2 — PyTorch, Optimization, Regularization, Metrics & CNNs', groups: A4_DATA.side2 || [] }
    ].forEach(function (side) {
      var col = document.createElement('div');
      col.innerHTML = '<h2>' + side.title + '</h2>';

      side.groups.forEach(function (grp, gIdx) {
        var card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = '<div class="card-header"><h3 class="card-title">' + escapeHtml(grp.title) + '</h3></div>';

        (grp.items || []).forEach(function (item, iIdx) {
          var itemKey = side.key + '_' + gIdx + '_' + iIdx;
          var checked = global.StudyStorage.isA4Checked(itemKey);
          var row = document.createElement('label');
          row.className = 'a4-item' + (checked ? ' checked' : '');
          row.innerHTML =
            '<input type="checkbox" ' + (checked ? 'checked' : '') + ' style="margin-top:4px;" />' +
            '<div style="flex:1;">' +
            '  <div><strong>' + escapeHtml(item.label) + '</strong></div>' +
            '  <div style="margin:4px 0;">' + (item.formula || '') + '</div>' +
            (item.note ? '<div style="font-size:0.82rem;color:var(--text-muted);">' + mdInline(item.note) + '</div>' : '') +
            '</div>';
          row.querySelector('input').addEventListener('change', function () {
            var nowChecked = global.StudyStorage.toggleA4Item(itemKey);
            row.classList.toggle('checked', nowChecked);
          });
          card.appendChild(row);
        });

        col.appendChild(card);
      });

      grid.appendChild(col);
    });

    if (global.StudyQuiz) global.StudyQuiz.renderMath(main);
  }

  /* ========================================================================
     View 5: Global Search
     ======================================================================== */
  function cleanSearchSnippet(raw) {
    var s = String(raw || '').replace(/<[^>]+>/g, '').slice(0, 140);
    var matches = s.match(/(^|[^\\])\$/g);
    if (matches && matches.length % 2 === 1) {
      var lastIdx = s.lastIndexOf('$');
      if (lastIdx !== -1) s = s.slice(0, lastIdx).trim();
    }
    return s;
  }

  function renderSearchView(main) {
    var q = appState.searchQuery.trim().toLowerCase();
    if (!q) {
      renderOverview(main);
      return;
    }

    var results = [];
    ALL_DAYS.forEach(function (d) {
      (d.sections || []).forEach(function (s) {
        var quizzes = Array.isArray(s.inlineQuizzes)
          ? s.inlineQuizzes
          : (s.inlineQuiz ? [s.inlineQuiz] : []);
        var quizText = quizzes.map(function (qz) {
          if (!qz) return '';
          return (qz.topic || '') + ' ' + (qz.prompt || '') + ' ' + (qz.explanation || '');
        }).join(' ');
        var hay = (
          s.title + ' ' +
          (s.intuition || '') + ' ' +
          (s.content || '') + ' ' +
          (s.workedExample || '') + ' ' +
          quizText
        ).toLowerCase();
        if (hay.indexOf(q) !== -1) {
          var firstQuizId = quizzes[0] && quizzes[0].id ? quizzes[0].id : (s.inlineQuiz ? s.inlineQuiz.id : null);
          results.push({
            day: d.day,
            tab: 'notes',
            itemId: firstQuizId,
            badge: 'Day ' + d.day + ' · Notes',
            title: s.title,
            snippet: cleanSearchSnippet(s.intuition || s.content || s.workedExample || '')
          });
        }
      });
      var pr = d.practice || {};
      (pr.mcqs || []).forEach(function (mcq, idx) {
        var mcqStem = mcq.stem || mcq.prompt || '';
        if ((mcqStem + ' ' + (mcq.topic || '')).toLowerCase().indexOf(q) !== -1) {
          results.push({
            day: d.day,
            tab: 'practice',
            itemId: mcq.id || ('d' + d.day + '_mcq_' + idx),
            badge: 'Day ' + d.day + ' · Part I MCQ',
            title: mcq.topic || ('MCQ ' + (idx + 1)),
            snippet: cleanSearchSnippet(mcqStem)
          });
        }
      });
    });

    main.innerHTML =
      '<div class="page-header">' +
      '  <div><h1>Search Results for "' + escapeHtml(appState.searchQuery) + '"</h1>' +
      '  <p class="page-subtitle">' + results.length + ' matching items found across Days 1–10</p></div>' +
      '  <button id="sr-clear-btn" class="btn btn-sm">Clear Search</button>' +
      '</div>' +
      '<div id="sr-list"></div>';

    el('sr-clear-btn').addEventListener('click', function () {
      el('global-search-input').value = '';
      appState.searchQuery = '';
      navigateTo('overview');
    });

    var list = el('sr-list');
    if (!results.length) {
      list.innerHTML = '<div class="callout">No results found. Try terms like <code>broadcasting</code>, <code>adam</code>, <code>focal</code>, or <code>normal equation</code>.</div>';
      return;
    }

    results.slice(0, 40).forEach(function (r) {
      var card = document.createElement('div');
      card.className = 'card';
      card.innerHTML =
        '<div class="card-header"><strong>' + escapeHtml(r.title) + '</strong><span class="badge badge-accent">' + escapeHtml(r.badge) + '</span></div>' +
        '<p style="font-size:0.86rem;color:var(--text-muted);margin:0 0 10px;">' + mdInline(r.snippet) + '...</p>' +
        '<button class="btn btn-primary btn-sm">Open →</button>';
      card.querySelector('button').addEventListener('click', function () {
        navigateToDay(r.day, r.tab, r.itemId);
      });
      list.appendChild(card);
    });
    if (global.StudyQuiz) global.StudyQuiz.renderMath(list);
  }

  function openMarkdownDoc(path, label, returnDay) {
    appState.markdownDoc = {
      path: path,
      label: label || path,
      returnDay: returnDay || appState.currentDay || 1
    };
    navigateTo('markdown');
  }

  function renderMarkdownView(main) {
    var doc = appState.markdownDoc;
    if (!doc || !doc.path) {
      renderOverview(main);
      return;
    }

    main.innerHTML =
      '<div class="page-header">' +
      '  <div>' +
      '    <span class="badge badge-accent">Study Note Reader</span>' +
      '    <h1 style="margin-top:6px;">' + escapeHtml(doc.label) + '</h1>' +
      '  </div>' +
      '  <div style="display:flex;gap:8px;flex-wrap:wrap;">' +
      '    <button id="md-back-btn" class="btn btn-sm">← Back to Day ' + escapeHtml(String(doc.returnDay)) + '</button>' +
      '    <a class="btn btn-sm" href="' + escapeHtml(doc.path) + '" target="_blank" rel="noopener">Open Raw .md ↗</a>' +
      '  </div>' +
      '</div>' +
      '<div class="card section-body md-reader" id="md-reader-body">' +
      '  <div class="loading-state"><div class="spinner"></div><p>Loading note...</p></div>' +
      '</div>';

    el('md-back-btn').addEventListener('click', function () {
      navigateToDay(doc.returnDay, 'notes');
    });

    fetch(doc.path)
      .then(function (resp) {
        if (!resp.ok) throw new Error('HTTP ' + resp.status);
        return resp.text();
      })
      .then(function (mdText) {
        var body = el('md-reader-body');
        if (!body) return;
        body.innerHTML = mdBlock(mdText);
        // Intercept relative .md links inside study_notes/ and course_materials/ in static deploy
        body.querySelectorAll('a[href]').forEach(function (a) {
          var href = a.getAttribute('href') || '';
          var resolvedCourseMat = resolveCourseMaterialResource(href, a.textContent || href);
          if (resolvedCourseMat) {
            var replacement = createCourseMaterialElement(resolvedCourseMat);
            if (a.parentNode) a.parentNode.replaceChild(replacement, a);
            return;
          }
          if (/\.md$/i.test(href) && !/^https?:/i.test(href)) {
            var resolved = href.indexOf('study_notes/') === -1 && href.indexOf('../') !== 0
              ? '../study_notes/' + href.replace(/^\.\//, '')
              : href;
            a.addEventListener('click', function (e) {
              e.preventDefault();
              openMarkdownDoc(resolved, a.textContent || resolved, doc.returnDay);
            });
          }
        });
        if (global.StudyRunner) global.StudyRunner.upgradeMarkdownCodeBlocks(body);
        if (global.StudyQuiz) global.StudyQuiz.renderMath(body);
      })
      .catch(function (err) {
        var body = el('md-reader-body');
        if (body) {
          body.innerHTML = '<div class="callout callout-danger">Could not load Markdown note (' + escapeHtml(err.message) + '). Make sure you opened the Study Hub via <code>start_study_hub.py</code>.</div>';
        }
      });
  }

  function openNotebookDoc(path, label, returnDay, opts) {
    opts = opts || {};
    appState.markdownDoc = {
      path: path,
      label: label || path,
      returnDay: returnDay || appState.currentDay || 1,
      cellRange: opts.cellRange || null,
      setupCells: opts.setupCells || null,
      scopeNote: opts.scopeNote || null
    };
    navigateTo('notebook');
  }

  function isNotebookAnswerCell(cell, src) {
    if (!cell) return false;
    if (cell.metadata && cell.metadata.cellView === 'form') return true;
    var firstLine = String(src || '').trim().split(/\r?\n/)[0] || '';
    return /^#\s*@title\b/i.test(firstLine);
  }

  function extractNotebookAnswerTitle(src) {
    var firstLine = String(src || '').trim().split(/\r?\n/)[0] || '';
    var title = firstLine
      .replace(/^#\s*@title\s*/i, '')
      .replace(/\(\s*click\b[^)]*\)/ig, '')
      .replace(/:\s*$/, '')
      .trim();
    return title || 'Answer';
  }

  function getNotebookCellHints(docPath, cellIdx) {
    var clean = String(docPath || '').split(/[?#]/)[0];
    var parts = clean.split(/[\\/]/);
    var basename = parts[parts.length - 1] || '';
    var nbMap = global.NOTEBOOK_HINTS && global.NOTEBOOK_HINTS[basename];
    return (nbMap && nbMap[cellIdx]) || [];
  }

  function renderNotebookIntoContainer(container, doc, cellWidgets) {
    if (!container || !doc || !doc.path) return;
    fetch(doc.path)
      .then(function (resp) {
        if (!resp.ok) throw new Error('HTTP ' + resp.status);
        return resp.json();
      })
      .then(function (nb) {
        if (!container.isConnected) return;
        container.innerHTML = '';
        var cells = nb.cells || [];
        var codeCounter = 0;

        function renderCellInto(targetEl, c, cellIdx, pushToRunAll) {
          var src = Array.isArray(c.source) ? c.source.join('') : String(c.source || '');
          if (!src.trim()) return;
          if (c.cell_type === 'markdown') {
            if (/^#{1,4}\s*answer\s*$/i.test(src.trim()) && cellIdx + 1 < cells.length) {
              var nextCell = cells[cellIdx + 1];
              var nextSrc = Array.isArray(nextCell.source) ? nextCell.source.join('') : String(nextCell.source || '');
              if (nextCell.cell_type === 'code' && isNotebookAnswerCell(nextCell, nextSrc)) {
                return;
              }
            }
            var mdCard = document.createElement('div');
            mdCard.className = 'card section-body md-reader';
            mdCard.innerHTML = mdBlock(src);
            targetEl.appendChild(mdCard);
          } else if (c.cell_type === 'code' && global.StudyRunner) {
            if (!isNotebookAnswerCell(c, src)) {
              codeCounter += 1;
              var widget = global.StudyRunner.createCell({
                code: src,
                sessionId: doc.path,
                label: 'In [' + codeCounter + ']'
              });
              if (pushToRunAll && Array.isArray(cellWidgets)) cellWidgets.push(widget);
              targetEl.appendChild(widget);
              return;
            }

            var answerTitle = extractNotebookAnswerTitle(src);
            var hints = getNotebookCellHints(doc.path, cellIdx);
            var answerCard = document.createElement('div');
            answerCard.className = 'card nb-answer-card';

            var header = document.createElement('div');
            header.className = 'nb-answer-header';
            header.innerHTML =
              '<div class="nb-answer-meta">' +
              '  <span class="badge badge-warning">🔒 ' + escapeHtml(answerTitle) + '</span>' +
              '  <span class="nb-answer-status">Hidden — try the cell above first</span>' +
              '</div>' +
              '<div class="nb-answer-actions">' +
              (hints.length ? '<button type="button" class="btn btn-sm nb-hint-btn">💡 Show Hint (1/' + hints.length + ')</button>' : '') +
              '  <button type="button" class="btn btn-sm nb-toggle-answer-btn">👁 Show Answer</button>' +
              '</div>';
            answerCard.appendChild(header);

            var hintsBox = document.createElement('div');
            hintsBox.className = 'nb-hints-box hidden';
            answerCard.appendChild(hintsBox);

            var answerBody = document.createElement('div');
            answerBody.className = 'nb-answer-body hidden';
            var answerWidget = global.StudyRunner.createCell({
              code: src,
              sessionId: doc.path,
              label: answerTitle
            });
            answerBody.appendChild(answerWidget);
            answerCard.appendChild(answerBody);

            var hintIdx = 0;
            var hintBtn = header.querySelector('.nb-hint-btn');
            if (hintBtn) {
              hintBtn.addEventListener('click', function () {
                if (hintIdx >= hints.length) return;
                hintsBox.classList.remove('hidden');
                var hEl = document.createElement('div');
                hEl.className = 'nb-hint-item';
                hEl.innerHTML = '<strong>Hint ' + (hintIdx + 1) + ':</strong> ' + mdInline(hints[hintIdx]);
                hintsBox.appendChild(hEl);
                if (global.StudyQuiz) global.StudyQuiz.renderMath(hEl);
                hintIdx += 1;
                if (hintIdx < hints.length) {
                  hintBtn.textContent = '💡 Next Hint (' + (hintIdx + 1) + '/' + hints.length + ')';
                } else {
                  hintBtn.textContent = 'All Hints Shown';
                  hintBtn.disabled = true;
                }
              });
            }

            var toggleBtn = header.querySelector('.nb-toggle-answer-btn');
            var statusEl = header.querySelector('.nb-answer-status');
            toggleBtn.addEventListener('click', function () {
              var isHidden = answerBody.classList.toggle('hidden');
              if (isHidden) {
                toggleBtn.textContent = '👁 Show Answer';
                statusEl.textContent = 'Hidden — try the cell above first';
              } else {
                toggleBtn.textContent = '🙈 Hide Answer';
                statusEl.textContent = 'Answer revealed — you can still run or copy it below';
                var ta = answerWidget.querySelector('.code-editor');
                if (ta) ta.dispatchEvent(new Event('input'));
              }
            });

            targetEl.appendChild(answerCard);
          }
        }

        if (doc.scopeNote) {
          var scopeBanner = document.createElement('div');
          scopeBanner.className = 'callout callout-info nb-scope-banner';
          scopeBanner.innerHTML = mdInline(doc.scopeNote);
          container.appendChild(scopeBanner);
        }

        if (Array.isArray(doc.setupCells) && doc.setupCells.length && global.StudyRunner) {
          var setupDetails = document.createElement('details');
          setupDetails.className = 'card nb-scope-details';
          setupDetails.open = true;
          setupDetails.innerHTML =
            '<summary class="nb-scope-summary">📦 Prerequisite Setup (run before exercises below)</summary>' +
            '<div class="nb-scope-body"></div>';
          var setupBody = setupDetails.querySelector('.nb-scope-body');
          doc.setupCells.forEach(function (sIdx) {
            var sc = cells[sIdx];
            if (!sc || sc.cell_type !== 'code') return;
            var sSrc = Array.isArray(sc.source) ? sc.source.join('') : String(sc.source || '');
            if (!sSrc.trim()) return;
            var setupWidget = global.StudyRunner.createCell({
              code: sSrc,
              sessionId: doc.path,
              label: 'Setup [cell ' + sIdx + ']'
            });
            if (Array.isArray(cellWidgets)) cellWidgets.push(setupWidget);
            setupBody.appendChild(setupWidget);
          });
          container.appendChild(setupDetails);
        }

        var startIdx = Array.isArray(doc.cellRange) ? Math.max(0, doc.cellRange[0]) : 0;
        var endIdx = Array.isArray(doc.cellRange) ? Math.min(cells.length - 1, doc.cellRange[1]) : cells.length - 1;
        for (var ci = startIdx; ci <= endIdx; ci++) {
          renderCellInto(container, cells[ci], ci, true);
        }

        if (Array.isArray(doc.cellRange) && endIdx < cells.length - 1) {
          var laterDetails = document.createElement('details');
          laterDetails.className = 'card nb-scope-details';
          laterDetails.innerHTML =
            '<summary class="nb-scope-summary">⏭ Later topic in this notebook (covered on Day 3 — click to preview)</summary>' +
            '<div class="nb-scope-body"></div>';
          var laterBody = laterDetails.querySelector('.nb-scope-body');
          for (var li = endIdx + 1; li < cells.length; li++) {
            renderCellInto(laterBody, cells[li], li, false);
          }
          laterDetails.addEventListener('toggle', function () {
            if (laterDetails.open) {
              laterBody.querySelectorAll('.code-editor').forEach(function (ta) {
                if (!ta.closest('.hidden')) ta.dispatchEvent(new Event('input'));
              });
            }
          });
          container.appendChild(laterDetails);
        }

        if (global.StudyQuiz) global.StudyQuiz.renderMath(container);
      })
      .catch(function (err) {
        if (container && container.isConnected) {
          container.innerHTML = '<div class="callout callout-danger">Could not load notebook (' + escapeHtml(err.message) + ').</div>';
        }
      });
  }

  function renderNotebookView(main) {
    var doc = appState.markdownDoc;
    if (!doc || !doc.path) {
      renderOverview(main);
      return;
    }

    main.innerHTML =
      '<div class="page-header">' +
      '  <div>' +
      '    <span class="badge badge-purple">Interactive Notebook Runner</span>' +
      '    <h1 style="margin-top:6px;">' + escapeHtml(doc.label) + '</h1>' +
      '    <p class="page-subtitle">Cells share a persistent Python session kernel. Edit any cell and press Shift+Enter to run.</p>' +
      '  </div>' +
      '  <div style="display:flex;gap:8px;flex-wrap:wrap;">' +
      '    <button id="nb-back-btn" class="btn btn-sm">← Back to Day ' + escapeHtml(String(doc.returnDay)) + '</button>' +
      '    <button id="nb-run-all-btn" class="btn btn-primary btn-sm">▶▶ Run All Cells</button>' +
      '    <button id="nb-reset-kernel-btn" class="btn btn-warning btn-sm">↺ Restart Kernel</button>' +
      '  </div>' +
      '</div>' +
      '<div id="nb-cells-container">' +
      '  <div class="loading-state"><div class="spinner"></div><p>Loading notebook...</p></div>' +
      '</div>';

    el('nb-back-btn').addEventListener('click', function () {
      navigateToDay(doc.returnDay, 'notes');
    });

    var cellWidgets = [];

    el('nb-reset-kernel-btn').addEventListener('click', function () {
      if (!global.StudyRunner) return;
      global.StudyRunner.resetKernel(doc.path).then(function () {
        showToast('Notebook kernel restarted.');
      });
    });

    el('nb-run-all-btn').addEventListener('click', function () {
      var btn = el('nb-run-all-btn');
      btn.disabled = true;
      btn.textContent = 'Running all...';
      var chain = Promise.resolve();
      cellWidgets.forEach(function (w) {
        chain = chain.then(function () { return w._runCell(); });
      });
      chain.finally(function () {
        btn.disabled = false;
        btn.textContent = '▶▶ Run All Cells';
      });
    });

    renderNotebookIntoContainer(el('nb-cells-container'), doc, cellWidgets);
  }

  /* ========================================================================
     View 8: TL;DR Sheets (Days 1–8)
     ======================================================================== */
  function renderTldrListItems(list) {
    if (!Array.isArray(list) || !list.length) return '<p class="page-subtitle">None listed.</p>';
    return '<ul class="tldr-list">' + list.map(function (item) {
      if (typeof item === 'string') {
        return '<li>' + mdInline(item) + '</li>';
      }
      var label = item.label || item.title || item.name || '';
      var detail = item.formula || item.shape || item.detail || item.text || item.note || '';
      return '<li>' +
        (label ? '<strong>' + escapeHtml(label) + ':</strong> ' : '') +
        mdInline(detail) +
        (item.note && item.formula ? '<div class="tldr-note">' + mdInline(item.note) + '</div>' : '') +
        '</li>';
    }).join('') + '</ul>';
  }

  function buildTldrCardElement(dayNum, cardData) {
    var wrap = document.createElement('div');
    wrap.className = 'tldr-card-wrap';
    var title = (cardData && cardData.title) ? cardData.title : ('Day ' + dayNum + ' TL;DR');
    wrap.innerHTML =
      '<div class="card tldr-hero-card">' +
      '  <div class="card-header">' +
      '    <div><span class="badge badge-accent">Day ' + dayNum + ' TL;DR</span>' +
      '    <h2 style="margin:6px 0 0;">' + escapeHtml(title) + '</h2></div>' +
      '    <button type="button" class="btn btn-sm tldr-open-day-btn">Open Full Day ' + dayNum + ' →</button>' +
      '  </div>' +
      '  <div class="tldr-grid">' +
      '    <div class="tldr-block tldr-mustknow">' +
      '      <h3>🎯 Must-Know Formulas &amp; Rules</h3>' +
      renderTldrListItems(cardData.mustKnow) +
      '    </div>' +
      '    <div class="tldr-block tldr-shapes">' +
      '      <h3>📐 Key Tensor Shapes &amp; Dimensions</h3>' +
      renderTldrListItems(cardData.shapes) +
      '    </div>' +
      '    <div class="tldr-block tldr-traps">' +
      '      <h3>⚠️ Exam Traps &amp; Gotchas</h3>' +
      renderTldrListItems(cardData.traps) +
      '    </div>' +
      '  </div>' +
      '</div>';

    var openBtn = wrap.querySelector('.tldr-open-day-btn');
    if (openBtn) {
      openBtn.addEventListener('click', function () {
        navigateToDay(dayNum, 'notes');
      });
    }
    return wrap;
  }

  function renderTldrView(main) {
    var cards = global.TLDR_CARDS || {};
    var availableDays = Object.keys(cards).map(Number).filter(function (n) { return !isNaN(n); }).sort(function (a, b) { return a - b; });

    main.innerHTML =
      '<div class="page-header">' +
      '  <div><h1>⚡ Rapid TL;DR Cheat Sheets</h1>' +
      '  <p class="page-subtitle">High-yield formulas, tensor shapes, and exam traps per examinable topic (Days 1–8).</p></div>' +
      '</div>';

    if (!availableDays.length) {
      main.innerHTML += '<div class="callout callout-warning">TL;DR summary data is not loaded yet. Check that <code>data/tldr_1_to_5.js</code> and <code>data/tldr_6_to_8.js</code> are present.</div>';
      return;
    }

    if (availableDays.indexOf(appState.tldrDay) === -1) {
      appState.tldrDay = availableDays[0];
    }

    var pillBar = document.createElement('div');
    pillBar.className = 'day-tabs';
    availableDays.forEach(function (dNum) {
      var dayMeta = ALL_DAYS.filter(function (x) { return x.day === dNum; })[0];
      var shortLbl = dayMeta && dayMeta.shortTitle ? dayMeta.shortTitle : ('Day ' + dNum);
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tab-btn' + (appState.tldrDay === dNum ? ' active' : '');
      btn.textContent = 'Day ' + dNum + ' · ' + shortLbl;
      btn.addEventListener('click', function () {
        appState.tldrDay = dNum;
        renderTldrView(main);
      });
      pillBar.appendChild(btn);
    });
    main.appendChild(pillBar);

    main.appendChild(buildTldrCardElement(appState.tldrDay, cards[appState.tldrDay]));
    if (global.StudyQuiz) global.StudyQuiz.renderMath(main);
  }

  function setPlanSidebarOpen(isOpen, persist) {
    appState.planSidebarOpen = Boolean(isOpen);
    if (persist) {
      try {
        if (global.localStorage) {
          global.localStorage.setItem('semt20003_plan_sidebar_open', appState.planSidebarOpen ? '1' : '0');
        }
      } catch (e) {}
    }
    var aside = el('plan-sidebar');
    var backdrop = el('plan-backdrop');
    var btn = el('topbar-plan-btn');
    if (aside) aside.classList.toggle('hidden', !appState.planSidebarOpen);
    if (backdrop) {
      var showBackdrop = appState.planSidebarOpen && global.innerWidth <= 1100;
      backdrop.classList.toggle('hidden', !showBackdrop);
    }
    if (btn) {
      btn.setAttribute('aria-expanded', appState.planSidebarOpen ? 'true' : 'false');
      btn.classList.toggle('active', appState.planSidebarOpen);
    }
  }

  function hidePlanSidebar() {
    var aside = el('plan-sidebar');
    var backdrop = el('plan-backdrop');
    var btn = el('topbar-plan-btn');
    if (aside) aside.classList.add('hidden');
    if (backdrop) backdrop.classList.add('hidden');
    if (btn) {
      btn.classList.add('hidden');
      btn.classList.remove('active');
      btn.setAttribute('aria-expanded', 'false');
    }
  }

  function renderPlanSidebar(dayObj) {
    var aside = el('plan-sidebar');
    var btn = el('topbar-plan-btn');
    var btnText = el('topbar-plan-text');
    var dayPlan = dayObj && global.DAY_STUDY_PLANS && global.DAY_STUDY_PLANS[dayObj.day];

    if (appState.view !== 'day' || !dayPlan || !Array.isArray(dayPlan.steps) || !dayPlan.steps.length || !aside) {
      hidePlanSidebar();
      return;
    }

    var checkedCount = dayPlan.steps.filter(function (st) {
      return global.StudyStorage.isPlanStepChecked(st.id);
    }).length;

    if (btn) btn.classList.remove('hidden');
    if (btnText) btnText.textContent = 'Approach (' + checkedCount + '/' + dayPlan.steps.length + ')';

    var phaseClass = function (p) {
      var k = String(p || '').toLowerCase();
      if (k.indexOf('watch') !== -1) return 'phase-watch';
      if (k.indexOf('read') !== -1) return 'phase-read';
      if (k.indexOf('lab') !== -1) return 'phase-lab';
      if (k.indexOf('practice') !== -1) return 'phase-practice';
      if (k.indexOf('warm') !== -1) return 'phase-warmup';
      return 'phase-wrapup';
    };

    aside.innerHTML =
      '<div class="plan-sidebar-header">' +
      '  <div class="plan-sidebar-title-row">' +
      '    <span class="day-plan-title">🧭 Day ' + dayObj.day + ' Approach</span>' +
      '    <button type="button" id="plan-sidebar-close-btn" class="icon-btn" aria-label="Close approach sidebar" title="Close">✕</button>' +
      '  </div>' +
      '  <div class="plan-sidebar-badges">' +
      (dayPlan.totalTime ? '<span class="badge">' + escapeHtml(dayPlan.totalTime) + '</span>' : '') +
      '    <span class="badge badge-accent day-plan-count">' + checkedCount + '/' + dayPlan.steps.length + ' done</span>' +
      '  </div>' +
      '</div>' +
      '<div class="plan-sidebar-body"></div>';

    var closeBtn = aside.querySelector('#plan-sidebar-close-btn');
    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        setPlanSidebarOpen(false, true);
      });
    }

    var bodyDiv = aside.querySelector('.plan-sidebar-body');
    if (dayPlan.strategy) {
      var stratP = document.createElement('p');
      stratP.className = 'day-plan-strategy';
      stratP.innerHTML = mdInline(dayPlan.strategy);
      bodyDiv.appendChild(stratP);
    }

    var listOl = document.createElement('ol');
    listOl.className = 'day-plan-list';

    dayPlan.steps.forEach(function (st, sIdx) {
      var isDone = global.StudyStorage.isPlanStepChecked(st.id);
      var li = document.createElement('li');
      li.className = 'day-plan-step' + (isDone ? ' done' : '');

      var cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.className = 'day-plan-checkbox';
      cb.checked = isDone;
      cb.setAttribute('aria-label', 'Mark step ' + (sIdx + 1) + ' done');

      var numSpan = document.createElement('span');
      numSpan.className = 'day-plan-num';
      numSpan.textContent = String(sIdx + 1);

      var contentDiv = document.createElement('div');
      contentDiv.className = 'day-plan-step-content';
      contentDiv.innerHTML =
        '<div class="day-plan-step-top">' +
        '  <span class="badge ' + phaseClass(st.phase) + '">' + escapeHtml(st.phase || 'Step') + '</span>' +
        (st.optional ? '<span class="badge badge-warning">Optional</span>' : '') +
        (st.time ? '<span class="day-plan-time">' + escapeHtml(st.time) + '</span>' : '') +
        '</div>' +
        '<div class="day-plan-step-title">' + mdInline(st.title || '') + '</div>' +
        (st.detail ? '<div class="day-plan-step-detail">' + mdInline(st.detail) + '</div>' : '');

      cb.addEventListener('change', function () {
        var nowChecked = global.StudyStorage.togglePlanStep(st.id);
        li.classList.toggle('done', nowChecked);
        var newCount = dayPlan.steps.filter(function (x) {
          return global.StudyStorage.isPlanStepChecked(x.id);
        }).length;
        var badgeEl = aside.querySelector('.day-plan-count');
        if (badgeEl) badgeEl.textContent = newCount + '/' + dayPlan.steps.length + ' done';
        var topText = el('topbar-plan-text');
        if (topText) topText.textContent = 'Approach (' + newCount + '/' + dayPlan.steps.length + ')';
      });

      li.appendChild(cb);
      li.appendChild(numSpan);
      li.appendChild(contentDiv);

      if (st.action && st.action.label) {
        var actBtn = document.createElement('button');
        actBtn.type = 'button';
        actBtn.className = 'btn btn-sm day-plan-jump-btn';
        actBtn.textContent = st.action.label;
        actBtn.addEventListener('click', function () {
          if (st.action.type === 'view' && st.action.view) {
            navigateTo(st.action.view);
          } else if (st.action.type === 'day-tab') {
            jumpToDayTarget(dayObj.day, st.action.tab || 'notes', st.action.targetId || null);
          }
          if (global.innerWidth <= 1100) {
            setPlanSidebarOpen(false, false);
          }
        });
        li.appendChild(actBtn);
      }

      listOl.appendChild(li);
    });

    bodyDiv.appendChild(listOl);
    if (global.StudyQuiz) global.StudyQuiz.renderMath(aside);
    setPlanSidebarOpen(appState.planSidebarOpen, false);
  }

  function renderCurrentView() {
    var main = el('main-content');
    if (!main) return;
    if (appState.view !== 'day') hidePlanSidebar();
    if (appState.view === 'overview') renderOverview(main);
    else if (appState.view === 'day') renderDayView(main);
    else if (appState.view === 'progress') renderProgressView(main);
    else if (appState.view === 'cheatsheet') renderCheatSheet(main);
    else if (appState.view === 'search') renderSearchView(main);
    else if (appState.view === 'markdown') renderMarkdownView(main);
    else if (appState.view === 'notebook') renderNotebookView(main);
    else if (appState.view === 'tldr') renderTldrView(main);
    else if (appState.view === 'review' && global.StudyReview) {
      global.StudyReview.render(main, ALL_DAYS, updateChromeStats, navigateToDay);
    } else if (appState.view === 'mock' && global.StudyMock) {
      global.StudyMock.render(main, ALL_DAYS, updateChromeStats);
    } else if (appState.view === 'flashcards' && global.StudyFlashcards) {
      global.StudyFlashcards.render(main, A4_DATA, updateChromeStats);
    }
  }

  /* ========================================================================
     Bootstrap
     ======================================================================== */
  function init() {
    applyTheme(global.StudyStorage.getTheme());

    el('theme-toggle-btn').addEventListener('click', function () {
      var next = global.StudyStorage.getTheme() === 'dark' ? 'light' : 'dark';
      global.StudyStorage.setTheme(next);
      applyTheme(next);
    });

    el('brand-home-btn').addEventListener('click', function () { navigateTo('overview'); });
    el('topbar-readiness-pill').addEventListener('click', function () { navigateTo('progress'); });
    var examPill = el('topbar-exam-pill');
    if (examPill) examPill.addEventListener('click', openExamDateModal);
    el('modal-close-btn').addEventListener('click', closeModal);

    el('sidebar-toggle-btn').addEventListener('click', toggleSidebar);
    var sbBackdrop = el('sidebar-backdrop');
    if (sbBackdrop) sbBackdrop.addEventListener('click', closeSidebar);

    var planToggleBtn = el('topbar-plan-btn');
    if (planToggleBtn) {
      planToggleBtn.addEventListener('click', function () {
        setPlanSidebarOpen(!appState.planSidebarOpen, true);
      });
    }
    var planBackdrop = el('plan-backdrop');
    if (planBackdrop) {
      planBackdrop.addEventListener('click', function () {
        setPlanSidebarOpen(false, false);
      });
    }

    document.querySelectorAll('.sidebar .nav-item[data-view]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        navigateTo(btn.dataset.view);
        closeSidebar();
      });
    });

    var searchInput = el('global-search-input');
    searchInput.addEventListener('input', function () {
      appState.searchQuery = searchInput.value;
      appState.view = appState.searchQuery.trim() ? 'search' : 'overview';
      renderCurrentView();
      updateChromeStats();
    });

    function isTextEditingFocus(target) {
      if (!target) return false;
      var tag = target.tagName;
      if (tag === 'TEXTAREA' || tag === 'SELECT') return true;
      if (target.isContentEditable) return true;
      if (target.classList && target.classList.contains('code-editor')) return true;
      if (tag === 'INPUT') {
        var t = (target.type || 'text').toLowerCase();
        return t !== 'checkbox' && t !== 'radio' && t !== 'button' && t !== 'submit';
      }
      return false;
    }

    function findActiveQuizTarget() {
      var active = document.activeElement;
      if (active && active.closest) {
        var closest = active.closest('.quiz-key-target');
        if (closest) return closest;
      }
      var explicit = document.querySelector('#main-content .quiz-key-target.is-active');
      if (explicit) return explicit;
      var targets = document.querySelectorAll('#main-content .quiz-key-target');
      for (var i = 0; i < targets.length; i++) {
        var fb = targets[i].querySelector('.quiz-feedback');
        if (!fb || fb.classList.contains('hidden')) return targets[i];
      }
      return targets.length ? targets[0] : null;
    }

    document.addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      var backdrop = el('modal-backdrop');
      if (backdrop && !backdrop.classList.contains('hidden')) {
        if (e.key === 'Escape') closeModal();
        return;
      }
      if (isTextEditingFocus(document.activeElement)) return;

      if (e.key === '/') {
        e.preventDefault();
        searchInput.focus();
        return;
      }

      if (e.key === ' ' && appState.view === 'flashcards') {
        var flipBtn = el('fc-flip-btn');
        if (flipBtn) {
          e.preventDefault();
          flipBtn.click();
          return;
        }
      }

      if ((e.key === 'n' || e.key === 'N')) {
        var nextBtn = document.querySelector('#main-content .flow-next-btn');
        if (nextBtn && !nextBtn.disabled) {
          e.preventDefault();
          nextBtn.click();
          return;
        }
      }

      var optIdx = -1;
      var upper = e.key.toUpperCase();
      if (e.key >= '1' && e.key <= '4') optIdx = Number(e.key) - 1;
      else if (upper === 'A' || upper === 'B' || upper === 'C' || upper === 'D') {
        optIdx = upper.charCodeAt(0) - 65;
      }

      if (optIdx >= 0) {
        var qt = findActiveQuizTarget();
        if (qt) {
          var opts = qt.querySelectorAll('.quiz-option input');
          if (opts[optIdx]) {
            e.preventDefault();
            opts[optIdx].click();
          }
        }
        return;
      }

      if (e.key === 'Enter') {
        var activeEl = document.activeElement;
        if (activeEl && (activeEl.tagName === 'BUTTON' || activeEl.tagName === 'A')) return;
        var qtEnter = findActiveQuizTarget();
        if (qtEnter) {
          var subBtn = qtEnter.querySelector('.quiz-submit-btn');
          if (subBtn && !subBtn.disabled) {
            e.preventDefault();
            subBtn.click();
          }
        }
      }
    });

    updateChromeStats();
    renderCurrentView();

    if (global.StudySync) {
      global.StudySync.checkHashImport(openConfirmModal, function () {
        updateChromeStats();
        renderCurrentView();
      });
      global.addEventListener('hashchange', function () {
        global.StudySync.checkHashImport(openConfirmModal, function () {
          updateChromeStats();
          renderCurrentView();
        });
      });
    }

    if ('serviceWorker' in navigator) {
      var proto = location.protocol;
      var host = location.hostname;
      if (proto === 'https:' || host === 'localhost' || host === '127.0.0.1') {
        navigator.serviceWorker.register('sw.js').catch(function (err) {
          console.warn('ServiceWorker registration failed:', err);
        });
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
