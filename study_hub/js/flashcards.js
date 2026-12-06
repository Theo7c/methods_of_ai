/* ==========================================================================
   SEMT20003 Study Hub — Formula Flashcards (from A4_CHEAT_SHEET + SRS)
   Defines window.StudyFlashcards (no ES module imports)
   ========================================================================== */

(function (global) {
  'use strict';

  var fcState = {
    dueOnly: false,
    index: 0,
    flipped: false,
    sessionRated: 0
  };

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function buildCards(a4Data) {
    var cards = [];
    var data = a4Data || { side1: [], side2: [] };
    [
      { key: 'side1', label: 'Side 1' },
      { key: 'side2', label: 'Side 2' }
    ].forEach(function (side) {
      (data[side.key] || []).forEach(function (grp, gIdx) {
        (grp.items || []).forEach(function (item, iIdx) {
          cards.push({
            cardKey: side.key + '_' + gIdx + '_' + iIdx,
            sideLabel: side.label,
            groupTitle: grp.title || side.label,
            label: item.label || 'Formula',
            formula: item.formula || '',
            note: item.note || ''
          });
        });
      });
    });
    return cards;
  }

  function render(main, a4Data, onChromeUpdate) {
    var storage = global.StudyStorage;
    var allCards = buildCards(a4Data);
    var now = Date.now();
    var fcMap = storage ? storage.getAllFlashcards() : {};

    var deck = fcState.dueOnly
      ? allCards.filter(function (c) {
          var st = fcMap[c.cardKey];
          return !storage || storage.isDueNow(st, now);
        })
      : allCards;

    if (fcState.index >= deck.length) fcState.index = 0;

    var dueTotal = allCards.filter(function (c) {
      var st = fcMap[c.cardKey];
      return !storage || storage.isDueNow(st, now);
    }).length;

    main.innerHTML =
      '<div class="page-header">' +
      '  <div>' +
      '    <h1>🃏 Formula Flashcards</h1>' +
      '    <p class="page-subtitle">Active recall over the A4 Cheat Sheet. Press <kbd>Space</kbd> to flip, <kbd>N</kbd> for next.</p>' +
      '  </div>' +
      '  <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">' +
      '    <label style="display:inline-flex;align-items:center;gap:6px;font-size:0.86rem;cursor:pointer;">' +
      '      <input type="checkbox" id="fc-due-only" ' + (fcState.dueOnly ? 'checked' : '') + ' />' +
      '      Due only (' + dueTotal + '/' + allCards.length + ')' +
      '    </label>' +
      '    <span class="badge badge-accent">Session: ' + fcState.sessionRated + ' rated</span>' +
      '  </div>' +
      '</div>' +
      '<div id="fc-stage"></div>';

    document.getElementById('fc-due-only').addEventListener('change', function (e) {
      fcState.dueOnly = e.target.checked;
      fcState.index = 0;
      fcState.flipped = false;
      render(main, a4Data, onChromeUpdate);
    });

    var stage = document.getElementById('fc-stage');
    if (!deck.length) {
      var soonestCard = null;
      var soonestMs = Infinity;
      if (storage) {
        allCards.forEach(function (c) {
          var st = fcMap[c.cardKey];
          if (!st || storage.isDueNow(st, now)) return;
          var ms = storage.parseDueMs(st);
          if (ms > now && ms < soonestMs) {
            soonestMs = ms;
            soonestCard = st;
          }
        });
      }
      var soonMsg = soonestCard ? (' Next flashcard due <strong>' + escapeHtml(storage.formatDueRelative(soonestCard, now)) + '</strong>.') : '';
      stage.innerHTML =
        '<div class="card"><div class="callout callout-success">' +
        '<strong>All flashcards reviewed!</strong>' + soonMsg + ' Uncheck "Due only" to practice the full deck again.' +
        '</div></div>';
      return;
    }

    var card = deck[fcState.index];
    var srs = fcMap[card.cardKey];
    var box = srs ? srs.box : 1;
    var dueBadge = srs && storage ? storage.formatDueRelative(srs, now) : 'New';
    var previews = (storage && typeof storage.previewFlashcardIntervals === 'function')
      ? storage.previewFlashcardIntervals(card.cardKey)
      : { again: '10m', hard: '30m', good: '2h', easy: '1d' };
    var fmt = (global.StudyQuiz && global.StudyQuiz.formatContentHtml)
      ? global.StudyQuiz.formatContentHtml
      : function (s) { return String(s || ''); };

    stage.innerHTML =
      '<div class="card flashcard-container">' +
      '  <div class="card-header">' +
      '    <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">' +
      '      <span class="badge badge-accent">Card ' + (fcState.index + 1) + ' / ' + deck.length + '</span>' +
      '      <span class="badge">' + escapeHtml(card.groupTitle) + '</span>' +
      '      <span class="badge badge-purple">Box ' + box + ' · ' + escapeHtml(dueBadge) + '</span>' +
      '    </div>' +
      '    <div style="display:flex;gap:6px;">' +
      '      <button type="button" id="fc-prev-btn" class="btn btn-sm">← Prev</button>' +
      '      <button type="button" id="fc-next-btn" class="btn btn-sm flow-next-btn">Next (N) →</button>' +
      '    </div>' +
      '  </div>' +
      '  <div class="flashcard-face" id="fc-face">' +
      '    <div class="flashcard-front">' +
      '      <div class="flashcard-kicker">' + escapeHtml(card.sideLabel) + ' · ' + escapeHtml(card.groupTitle) + '</div>' +
      '      <h2 class="flashcard-title">' + escapeHtml(card.label) + '</h2>' +
      '    </div>' +
      '    <div class="flashcard-back ' + (fcState.flipped ? '' : 'hidden') + '" id="fc-back">' +
      '      <div class="flashcard-formula">' + (card.formula || '') + '</div>' +
      (card.note ? '<div class="flashcard-note">' + fmt(card.note) + '</div>' : '') +
      '    </div>' +
      '  </div>' +
      '  <div class="flashcard-controls">' +
      '    <button type="button" id="fc-flip-btn" class="btn btn-primary">' + (fcState.flipped ? 'Hide Answer (Space)' : 'Flip Card (Space)') + '</button>' +
      '    <div class="flashcard-ratings ' + (fcState.flipped ? '' : 'hidden') + '" id="fc-ratings">' +
      '      <button type="button" class="btn btn-danger btn-sm fc-rate-btn" data-rate="again">Again (' + escapeHtml(previews.again) + ')</button>' +
      '      <button type="button" class="btn btn-warning btn-sm fc-rate-btn" data-rate="hard">Hard (' + escapeHtml(previews.hard) + ')</button>' +
      '      <button type="button" class="btn btn-sm fc-rate-btn" data-rate="good">Good (' + escapeHtml(previews.good) + ')</button>' +
      '      <button type="button" class="btn btn-success btn-sm fc-rate-btn" data-rate="easy">Easy (' + escapeHtml(previews.easy) + ')</button>' +
      '    </div>' +
      '  </div>' +
      '</div>';

    document.getElementById('fc-flip-btn').addEventListener('click', function () {
      fcState.flipped = !fcState.flipped;
      var back = document.getElementById('fc-back');
      var ratings = document.getElementById('fc-ratings');
      var btn = document.getElementById('fc-flip-btn');
      if (back) back.classList.toggle('hidden', !fcState.flipped);
      if (ratings) ratings.classList.toggle('hidden', !fcState.flipped);
      if (btn) btn.textContent = fcState.flipped ? 'Hide Answer (Space)' : 'Flip Card (Space)';
      if (fcState.flipped && global.StudyQuiz && global.StudyQuiz.renderMath) {
        global.StudyQuiz.renderMath(back);
      }
    });

    document.getElementById('fc-prev-btn').addEventListener('click', function () {
      fcState.index = (fcState.index - 1 + deck.length) % deck.length;
      fcState.flipped = false;
      render(main, a4Data, onChromeUpdate);
    });

    document.getElementById('fc-next-btn').addEventListener('click', function () {
      fcState.index = (fcState.index + 1) % deck.length;
      fcState.flipped = false;
      render(main, a4Data, onChromeUpdate);
    });

    stage.querySelectorAll('.fc-rate-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var rating = btn.dataset.rate;
        if (storage) {
          storage.updateFlashcard(card.cardKey, rating);
          storage.recordAttempt({
            day: 0,
            kind: 'flashcard',
            itemId: 'fc_' + card.cardKey,
            topic: card.groupTitle,
            title: card.label,
            correct: rating === 'good' || rating === 'easy',
            score: rating === 'easy' ? 1 : (rating === 'good' ? 0.8 : (rating === 'hard' ? 0.5 : 0)),
            details: 'Rated: ' + rating
          });
        }
        fcState.sessionRated += 1;
        if (!fcState.dueOnly) {
          fcState.index = (fcState.index + 1) % Math.max(1, deck.length);
        }
        fcState.flipped = false;
        if (typeof onChromeUpdate === 'function') onChromeUpdate();
        render(main, a4Data, onChromeUpdate);
      });
    });

    if (global.StudyQuiz && global.StudyQuiz.renderMath) {
      global.StudyQuiz.renderMath(document.getElementById('fc-face'));
    }
  }

  global.StudyFlashcards = {
    render: render
  };
})(window);
