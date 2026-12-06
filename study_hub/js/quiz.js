/* ==========================================================================
   SEMT20003 Study Hub — Inline Concept Quizzes & End-of-Day Practice Engine
   Defines window.StudyQuiz (no ES module imports)
   ========================================================================== */

(function (global) {
  'use strict';

  function renderMath(el) {
    if (!el) return;
    if (typeof global.renderMathInElement === 'function') {
      try {
        global.renderMathInElement(el, {
          delimiters: [
            { left: '$$', right: '$$', display: true },
            { left: '$', right: '$', display: false },
            { left: '\\(', right: '\\)', display: false },
            { left: '\\[', right: '\\]', display: true },
            { left: '\\begin{equation}', right: '\\end{equation}', display: true },
            { left: '\\begin{equation*}', right: '\\end{equation*}', display: true },
            { left: '\\begin{align}', right: '\\end{align}', display: true },
            { left: '\\begin{align*}', right: '\\end{align*}', display: true },
            { left: '\\begin{alignat}', right: '\\end{alignat}', display: true },
            { left: '\\begin{alignat*}', right: '\\end{alignat*}', display: true },
            { left: '\\begin{gather}', right: '\\end{gather}', display: true },
            { left: '\\begin{gather*}', right: '\\end{gather*}', display: true },
            { left: '\\begin{CD}', right: '\\end{CD}', display: true }
          ],
          throwOnError: false
        });
      } catch (e) {
        console.warn('KaTeX render warning:', e);
      }
    }
    if (global.hljs && typeof global.hljs.highlightElement === 'function') {
      var blocks = el.querySelectorAll('pre code');
      blocks.forEach(function (block) {
        if (!block.dataset.highlighted) {
          global.hljs.highlightElement(block);
        }
      });
    }
  }

  function normalizeText(str) {
    return String(str || '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, ' ');
  }

  function arraysEqualSorted(a, b) {
    if (a.length !== b.length) return false;
    var sa = a.slice().sort();
    var sb = b.slice().sort();
    for (var i = 0; i < sa.length; i++) {
      if (sa[i] !== sb[i]) return false;
    }
    return true;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatContentHtml(text, isBlock) {
    if (!text) return '';
    if (global.StudyMarkdown) {
      return isBlock
        ? global.StudyMarkdown.renderBlock(text)
        : global.StudyMarkdown.renderInline(text);
    }
    return String(text);
  }

  function statusBadgeHtml(itemId) {
    var st = global.StudyStorage ? global.StudyStorage.getItemStatus(itemId) : null;
    if (!st) return '<span class="badge">Unattempted</span>';
    if (st.correct) {
      return '<span class="badge badge-success">✓ Passed (' + st.attempts + ')</span>';
    }
    return '<span class="badge badge-warning">↻ Needs Review (' + st.attempts + ')</span>';
  }

  /* ------------------------------------------------------------------------
     Inline Concept Quiz Renderer
     ------------------------------------------------------------------------ */
  function renderInlineQuiz(quiz, dayNum, onRecorded, opts) {
    var options = opts || {};
    var wrap = document.createElement('div');
    wrap.className = 'inline-quiz quiz-key-target';
    wrap.id = 'item-' + quiz.id;

    var typeLabel = quiz.type === 'multi'
      ? 'Multi-Select (1–3)'
      : (quiz.type === 'input' ? 'Short Answer' : 'Single Choice');

    var header = document.createElement('div');
    header.className = 'inline-quiz-header';
    header.innerHTML =
      '<div><span class="badge badge-accent">Concept Check</span> ' +
      '<span class="badge">' + escapeHtml(typeLabel) + '</span> ' +
      '<span class="badge">' + escapeHtml(quiz.topic || 'Concept') + '</span></div>' +
      '<div class="quiz-status-slot">' + statusBadgeHtml(quiz.id) + '</div>';
    wrap.appendChild(header);

    var promptEl = document.createElement('div');
    promptEl.className = 'inline-quiz-prompt';
    promptEl.innerHTML = formatContentHtml(quiz.prompt);
    wrap.appendChild(promptEl);

    var bodyEl = document.createElement('div');
    wrap.appendChild(bodyEl);

    var inputEl = null;
    if (quiz.type === 'input') {
      var inputRow = document.createElement('div');
      inputRow.className = 'quiz-input-row';
      inputEl = document.createElement('input');
      inputEl.type = 'text';
      inputEl.className = 'quiz-text-input';
      inputEl.placeholder = quiz.placeholder || 'Type your answer...';
      inputRow.appendChild(inputEl);
      bodyEl.appendChild(inputRow);
    } else {
      var optsDiv = document.createElement('div');
      optsDiv.className = 'quiz-options';
      var inputType = quiz.type === 'multi' ? 'checkbox' : 'radio';
      var groupName = 'iq_' + quiz.id + '_' + Math.random().toString(36).slice(2, 6);

      (quiz.options || []).forEach(function (opt) {
        var label = document.createElement('label');
        label.className = 'quiz-option';
        label.dataset.optId = opt.id;

        var inp = document.createElement('input');
        inp.type = inputType;
        inp.name = groupName;
        inp.value = opt.id;
        inp.addEventListener('change', function () {
          optsDiv.querySelectorAll('.quiz-option').forEach(function (el) {
            var checked = el.querySelector('input').checked;
            el.classList.toggle('selected', checked);
          });
        });

        var idSpan = document.createElement('span');
        idSpan.className = 'option-id';
        idSpan.textContent = opt.id + '.';

        var textDiv = document.createElement('div');
        textDiv.style.flex = '1';
        textDiv.innerHTML = formatContentHtml(opt.text);

        label.appendChild(inp);
        label.appendChild(idSpan);
        label.appendChild(textDiv);
        optsDiv.appendChild(label);
      });
      bodyEl.appendChild(optsDiv);
    }

    var actions = document.createElement('div');
    actions.className = 'quiz-actions';

    var checkBtn = document.createElement('button');
    checkBtn.type = 'button';
    checkBtn.className = 'btn btn-primary btn-sm quiz-submit-btn';
    checkBtn.textContent = 'Check Answer';
    actions.appendChild(checkBtn);

    var hintBtn = null;
    var hintBox = null;
    if (quiz.hint) {
      hintBtn = document.createElement('button');
      hintBtn.type = 'button';
      hintBtn.className = 'btn btn-sm';
      hintBtn.textContent = 'Show Hint';
      actions.appendChild(hintBtn);

      hintBox = document.createElement('div');
      hintBox.className = 'quiz-hint hidden';
      hintBox.innerHTML = '<strong>Hint:</strong> ' + formatContentHtml(quiz.hint);
      hintBtn.addEventListener('click', function () {
        var isHidden = hintBox.classList.toggle('hidden');
        hintBtn.textContent = isHidden ? 'Show Hint' : 'Hide Hint';
        if (!isHidden) renderMath(hintBox);
      });
    }

    wrap.appendChild(actions);
    if (hintBox) wrap.appendChild(hintBox);

    var feedbackBox = document.createElement('div');
    feedbackBox.className = 'quiz-feedback hidden';
    wrap.appendChild(feedbackBox);

    function evaluate() {
      var isCorrect = false;
      var details = '';

      if (quiz.type === 'input') {
        var userRaw = inputEl ? inputEl.value : '';
        var userNorm = normalizeText(userRaw);
        if (!userNorm) {
          feedbackBox.className = 'quiz-feedback fail';
          feedbackBox.innerHTML = 'Please enter an answer before checking.';
          feedbackBox.classList.remove('hidden');
          return;
        }
        var accepted = (quiz.acceptedAnswers || []).map(normalizeText);
        isCorrect = accepted.indexOf(userNorm) !== -1;
        details = 'Answered: ' + userRaw;
      } else {
        var selected = [];
        bodyEl.querySelectorAll('input:checked').forEach(function (inp) {
          selected.push(inp.value);
        });
        if (quiz.type === 'multi') {
          if (selected.length < 1 || selected.length > 3) {
            feedbackBox.className = 'quiz-feedback fail';
            feedbackBox.innerHTML = '<strong>Selection rule:</strong> Select between <strong>1 and 3</strong> options (you selected ' + selected.length + ').';
            feedbackBox.classList.remove('hidden');
            return;
          }
        } else if (selected.length === 0) {
          feedbackBox.className = 'quiz-feedback fail';
          feedbackBox.innerHTML = 'Please select an option first.';
          feedbackBox.classList.remove('hidden');
          return;
        }

        var expected = quiz.correct || [];
        isCorrect = arraysEqualSorted(selected, expected);
        details = 'Selected [' + selected.join(', ') + '] vs [' + expected.join(', ') + ']';

        bodyEl.querySelectorAll('.quiz-option').forEach(function (optEl) {
          var oid = optEl.dataset.optId;
          optEl.classList.remove('correct', 'incorrect');
          if (expected.indexOf(oid) !== -1) {
            optEl.classList.add('correct');
          } else if (selected.indexOf(oid) !== -1) {
            optEl.classList.add('incorrect');
          }
        });
      }

      if (global.StudyStorage) {
        global.StudyStorage.recordAttempt({
          day: dayNum,
          kind: options.kindOverride || 'inline',
          itemId: quiz.id,
          topic: quiz.topic || 'Concept',
          title: (quiz.prompt || '').replace(/<[^>]+>/g, '').slice(0, 72),
          correct: isCorrect,
          score: isCorrect ? 1 : 0,
          details: details
        });
        if (options.kindOverride !== 'review' && typeof global.StudyStorage.updateSrs === 'function') {
          global.StudyStorage.updateSrs(quiz.id, isCorrect);
        }
      }

      var statusSlot = header.querySelector('.quiz-status-slot');
      if (statusSlot) statusSlot.innerHTML = statusBadgeHtml(quiz.id);

      feedbackBox.className = 'quiz-feedback ' + (isCorrect ? 'pass' : 'fail');
      feedbackBox.innerHTML =
        '<div><strong>' + (isCorrect ? '✓ Correct!' : '✕ Not quite.') + '</strong></div>' +
        (quiz.explanation ? '<div style="margin-top:6px;">' + formatContentHtml(quiz.explanation) + '</div>' : '');
      feedbackBox.classList.remove('hidden');
      renderMath(feedbackBox);

      if (typeof options.onResult === 'function') options.onResult(isCorrect, quiz);
      if (typeof onRecorded === 'function') onRecorded();
    }

    checkBtn.addEventListener('click', evaluate);
    if (inputEl) {
      inputEl.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') evaluate();
      });
    }

    return wrap;
  }

  /* ------------------------------------------------------------------------
     Part I Multi-Select MCQ Card
     ------------------------------------------------------------------------ */
  function renderMcqCard(mcq, idx, dayNum, onRecorded, opts) {
    var options = opts || {};
    var itemId = mcq.id || ('d' + dayNum + '_mcq_' + idx);
    var card = document.createElement('div');
    card.className = 'card quiz-key-target';
    card.id = 'item-' + itemId;

    var header = document.createElement('div');
    header.className = 'card-header';
    header.innerHTML =
      '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">' +
      '<strong>MCQ ' + (idx + 1) + '</strong>' +
      '<span class="badge">' + escapeHtml(mcq.topic || 'Part I') + '</span>' +
      (mcq.isNegativeStem ? '<span class="badge badge-warning">⚠ Negative Stem (FALSE / NOT)</span>' : '') +
      '<span class="badge badge-purple">Select 1–3 of A–D</span>' +
      '</div>' +
      '<div class="quiz-status-slot">' + statusBadgeHtml(itemId) + '</div>';
    card.appendChild(header);

    var stemText = mcq.stem || mcq.prompt || '';
    var stem = document.createElement('div');
    stem.style.marginBottom = '12px';
    stem.style.fontWeight = '600';
    stem.innerHTML = formatContentHtml(stemText);
    card.appendChild(stem);

    var optsDiv = document.createElement('div');
    optsDiv.className = 'quiz-options';

    (mcq.options || []).forEach(function (opt) {
      var label = document.createElement('label');
      label.className = 'quiz-option';
      label.dataset.optId = opt.id;

      var inp = document.createElement('input');
      inp.type = 'checkbox';
      inp.value = opt.id;
      inp.addEventListener('change', function () {
        optsDiv.querySelectorAll('.quiz-option').forEach(function (el) {
          el.classList.toggle('selected', el.querySelector('input').checked);
        });
      });

      var idSpan = document.createElement('span');
      idSpan.className = 'option-id';
      idSpan.textContent = opt.id + '.';

      var textWrap = document.createElement('div');
      textWrap.style.flex = '1';
      textWrap.innerHTML = '<div>' + formatContentHtml(opt.text) + '</div>';

      if (opt.why) {
        var whyDiv = document.createElement('div');
        whyDiv.className = 'option-why hidden';
        whyDiv.innerHTML = formatContentHtml(opt.why);
        textWrap.appendChild(whyDiv);
      }

      label.appendChild(inp);
      label.appendChild(idSpan);
      label.appendChild(textWrap);
      optsDiv.appendChild(label);
    });
    card.appendChild(optsDiv);

    var actions = document.createElement('div');
    actions.className = 'quiz-actions';
    var gradeBtn = document.createElement('button');
    gradeBtn.type = 'button';
    gradeBtn.className = 'btn btn-primary btn-sm quiz-submit-btn';
    gradeBtn.textContent = 'Grade MCQ';
    actions.appendChild(gradeBtn);

    var resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'btn btn-sm';
    resetBtn.textContent = 'Clear';
    actions.appendChild(resetBtn);
    card.appendChild(actions);

    var feedbackBox = document.createElement('div');
    feedbackBox.className = 'quiz-feedback hidden';
    card.appendChild(feedbackBox);

    gradeBtn.addEventListener('click', function () {
      var selected = [];
      optsDiv.querySelectorAll('input:checked').forEach(function (inp) {
        selected.push(inp.value);
      });

      if (selected.length < 1 || selected.length > 3) {
        feedbackBox.className = 'quiz-feedback fail';
        feedbackBox.innerHTML = '<strong>SEMT20003 Rule:</strong> You must select between <strong>1 and 3</strong> options (currently ' + selected.length + ').';
        feedbackBox.classList.remove('hidden');
        return;
      }

      var expected = mcq.correct || [];
      var isCorrect = arraysEqualSorted(selected, expected);

      optsDiv.querySelectorAll('.quiz-option').forEach(function (optEl) {
        var oid = optEl.dataset.optId;
        optEl.classList.remove('correct', 'incorrect');
        if (expected.indexOf(oid) !== -1) {
          optEl.classList.add('correct');
        } else if (selected.indexOf(oid) !== -1) {
          optEl.classList.add('incorrect');
        }
        var whyEl = optEl.querySelector('.option-why');
        if (whyEl) whyEl.classList.remove('hidden');
      });

      if (global.StudyStorage) {
        global.StudyStorage.recordAttempt({
          day: dayNum,
          kind: options.kindOverride || 'mcq',
          itemId: itemId,
          topic: mcq.topic || 'Part I MCQ',
          title: (mcq.stem || mcq.prompt || '').replace(/<[^>]+>/g, '').slice(0, 72),
          correct: isCorrect,
          score: isCorrect ? 1 : 0,
          details: 'Selected [' + selected.join(', ') + '] | Correct [' + expected.join(', ') + ']'
        });
        if (options.kindOverride !== 'review' && typeof global.StudyStorage.updateSrs === 'function') {
          global.StudyStorage.updateSrs(itemId, isCorrect);
        }
      }

      var statusSlot = header.querySelector('.quiz-status-slot');
      if (statusSlot) statusSlot.innerHTML = statusBadgeHtml(itemId);

      feedbackBox.className = 'quiz-feedback ' + (isCorrect ? 'pass' : 'fail');
      feedbackBox.innerHTML =
        '<div><strong>' + (isCorrect ? '✓ Exact Match!' : '✕ Incorrect.') + '</strong> Correct answer: <strong>[' + expected.join(', ') + ']</strong></div>' +
        (mcq.explanation ? '<div style="margin-top:6px;">' + formatContentHtml(mcq.explanation) + '</div>' : '');
      feedbackBox.classList.remove('hidden');
      renderMath(card);

      if (typeof options.onResult === 'function') options.onResult(isCorrect, mcq);
      if (typeof onRecorded === 'function') onRecorded();
    });

    resetBtn.addEventListener('click', function () {
      optsDiv.querySelectorAll('input').forEach(function (inp) { inp.checked = false; });
      optsDiv.querySelectorAll('.quiz-option').forEach(function (optEl) {
        optEl.classList.remove('selected', 'correct', 'incorrect');
        var whyEl = optEl.querySelector('.option-why');
        if (whyEl) whyEl.classList.add('hidden');
      });
      feedbackBox.classList.add('hidden');
    });

    return card;
  }

  /* ------------------------------------------------------------------------
     Part II (Code) & Part III (Analytic) Self-Graded Card
     ------------------------------------------------------------------------ */
  function renderStructuredCard(q, idx, kind, dayNum, onRecorded, confirmModalFn) {
    var itemId = q.id || ('d' + dayNum + '_' + kind + '_' + idx);
    var card = document.createElement('div');
    card.className = 'card';
    card.id = 'item-' + itemId;

    var partLabel = kind === 'code' ? 'Part II · PyTorch & Shapes' : 'Part III · Analytic Math';
    var header = document.createElement('div');
    header.className = 'card-header';
    header.innerHTML =
      '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">' +
      '<strong>' + escapeHtml(q.title || (partLabel + ' #' + (idx + 1))) + '</strong>' +
      '<span class="badge">' + escapeHtml(q.topic || partLabel) + '</span>' +
      (q.marks ? '<span class="badge badge-accent">' + escapeHtml(String(q.marks)) + ' marks</span>' : '') +
      (q.spoilerProtected ? '<span class="badge badge-warning">Spoiler Protected</span>' : '') +
      '</div>' +
      '<div class="quiz-status-slot">' + statusBadgeHtml(itemId) + '</div>';
    card.appendChild(header);

    var promptEl = document.createElement('div');
    promptEl.className = 'section-body';
    promptEl.innerHTML = formatContentHtml(q.prompt, true);
    card.appendChild(promptEl);

    if (q.starterCode) {
      if (global.StudyRunner) {
        card.appendChild(global.StudyRunner.createCell({
          code: q.starterCode,
          label: 'Interactive Starter Code'
        }));
      } else {
        var pre = document.createElement('pre');
        var code = document.createElement('code');
        code.className = 'language-python';
        code.textContent = q.starterCode;
        pre.appendChild(code);
        card.appendChild(pre);
      }
    }

    var hints = Array.isArray(q.hints) ? q.hints : (q.hint ? [q.hint] : []);
    var hintIdx = 0;
    var hintsContainer = document.createElement('div');
    card.appendChild(hintsContainer);

    var solBox = document.createElement('div');
    solBox.className = 'callout callout-success hidden';
    solBox.style.marginTop = '12px';
    var solHtml = '<strong>Full Solution / Rubric:</strong><div class="section-body" style="margin-top:6px;">' + formatContentHtml(q.solution || 'No solution text provided.', true) + '</div>';
    solBox.innerHTML = solHtml;
    if (q.solutionCode) {
      if (global.StudyRunner) {
        solBox.appendChild(global.StudyRunner.createCell({
          code: q.solutionCode,
          label: 'Runnable Solution'
        }));
      } else {
        var solPre = document.createElement('pre');
        var solCode = document.createElement('code');
        solCode.className = 'language-python';
        solCode.textContent = q.solutionCode;
        solPre.appendChild(solCode);
        solBox.appendChild(solPre);
      }
    }

    var actions = document.createElement('div');
    actions.className = 'quiz-actions';
    actions.style.marginTop = '12px';

    if (hints.length) {
      var nextHintBtn = document.createElement('button');
      nextHintBtn.type = 'button';
      nextHintBtn.className = 'btn btn-sm';
      nextHintBtn.textContent = 'Reveal Hint (0/' + hints.length + ')';
      nextHintBtn.addEventListener('click', function () {
        if (hintIdx < hints.length) {
          var hDiv = document.createElement('div');
          hDiv.className = 'quiz-hint';
          hDiv.innerHTML = '<strong>Hint ' + (hintIdx + 1) + ':</strong> ' + formatContentHtml(hints[hintIdx]);
          hintsContainer.appendChild(hDiv);
          renderMath(hDiv);
          hintIdx += 1;
          nextHintBtn.textContent = hintIdx < hints.length
            ? 'Reveal Hint (' + hintIdx + '/' + hints.length + ')'
            : 'All Hints Shown';
          if (hintIdx >= hints.length) nextHintBtn.disabled = true;
        }
      });
      actions.appendChild(nextHintBtn);
    }

    var solBtn = document.createElement('button');
    solBtn.type = 'button';
    solBtn.className = 'btn btn-sm';
    solBtn.textContent = 'Show Full Solution';
    solBtn.addEventListener('click', function () {
      var isHidden = solBox.classList.contains('hidden');
      if (!isHidden) {
        solBox.classList.add('hidden');
        solBtn.textContent = 'Show Full Solution';
        return;
      }
      var reveal = function () {
        solBox.classList.remove('hidden');
        solBtn.textContent = 'Hide Solution';
        renderMath(solBox);
      };
      if (q.spoilerProtected && typeof confirmModalFn === 'function') {
        confirmModalFn(
          'Spoiler Protection',
          'This is an official exam/retake solution rubric. Have you attempted the problem on paper first?',
          'Yes, Reveal Solution',
          reveal
        );
      } else {
        reveal();
      }
    });
    actions.appendChild(solBtn);

    var gotItBtn = document.createElement('button');
    gotItBtn.type = 'button';
    gotItBtn.className = 'btn btn-success btn-sm';
    gotItBtn.textContent = 'I Got It ✓';
    gotItBtn.addEventListener('click', function () {
      if (global.StudyStorage) {
        global.StudyStorage.recordAttempt({
          day: dayNum,
          kind: kind,
          itemId: itemId,
          topic: q.topic || partLabel,
          title: q.title || partLabel,
          correct: true,
          score: 1,
          details: 'Self-graded: I Got It'
        });
      }
      header.querySelector('.quiz-status-slot').innerHTML = statusBadgeHtml(itemId);
      if (typeof onRecorded === 'function') onRecorded();
    });
    actions.appendChild(gotItBtn);

    var reviewBtn = document.createElement('button');
    reviewBtn.type = 'button';
    reviewBtn.className = 'btn btn-warning btn-sm';
    reviewBtn.textContent = 'Need Review ↻';
    reviewBtn.addEventListener('click', function () {
      if (global.StudyStorage) {
        global.StudyStorage.recordAttempt({
          day: dayNum,
          kind: kind,
          itemId: itemId,
          topic: q.topic || partLabel,
          title: q.title || partLabel,
          correct: false,
          score: 0,
          details: 'Self-graded: Need Review'
        });
      }
      header.querySelector('.quiz-status-slot').innerHTML = statusBadgeHtml(itemId);
      if (typeof onRecorded === 'function') onRecorded();
    });
    actions.appendChild(reviewBtn);

    card.appendChild(actions);
    card.appendChild(solBox);
    return card;
  }

  function renderPracticeTab(dayObj, onRecorded, confirmModalFn) {
    var container = document.createElement('div');
    var pr = dayObj.practice || {};
    var dayNum = dayObj.day;

    // Part I
    var p1 = document.createElement('section');
    p1.innerHTML = '<h2 style="margin-top:0;">Part I: Multi-Select MCQs <span class="badge badge-purple">Select 1–3 of A–D</span></h2>';
    if (pr.mcqs && pr.mcqs.length) {
      pr.mcqs.forEach(function (mcq, idx) {
        p1.appendChild(renderMcqCard(mcq, idx, dayNum, onRecorded));
      });
    } else {
      p1.innerHTML += '<p class="page-subtitle">No Part I MCQs for this day.</p>';
    }
    container.appendChild(p1);

    // Part II
    if (pr.codeQuestions && pr.codeQuestions.length) {
      var p2 = document.createElement('section');
      p2.innerHTML = '<h2>Part II: PyTorch Code, Shapes &amp; Debugging</h2>';
      pr.codeQuestions.forEach(function (q, idx) {
        p2.appendChild(renderStructuredCard(q, idx, 'code', dayNum, onRecorded, confirmModalFn));
      });
      container.appendChild(p2);
    }

    // Part III
    if (pr.analyticQuestions && pr.analyticQuestions.length) {
      var p3 = document.createElement('section');
      p3.innerHTML = '<h2>Part III: Analytic Math by Hand</h2>';
      pr.analyticQuestions.forEach(function (q, idx) {
        p3.appendChild(renderStructuredCard(q, idx, 'analytic', dayNum, onRecorded, confirmModalFn));
      });
      container.appendChild(p3);
    }

    renderMath(container);
    return container;
  }

  global.StudyQuiz = {
    renderInlineQuiz: renderInlineQuiz,
    renderMcqCard: renderMcqCard,
    renderPracticeTab: renderPracticeTab,
    renderMath: renderMath,
    arraysEqualSorted: arraysEqualSorted,
    formatContentHtml: formatContentHtml
  };
})(window);
