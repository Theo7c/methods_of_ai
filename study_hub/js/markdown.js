/* ==========================================================================
   SEMT20003 Study Hub — Lightweight KaTeX-Safe Markdown Renderer
   Defines window.StudyMarkdown (no ES module imports)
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

  function escapeMathHtml(str) {
    return String(str || '')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function stashTokens(text, tokens) {
    var out = String(text || '');

    function pushToken(html) {
      var key = '@@STASH_' + tokens.length + '@@';
      tokens.push(html);
      return key;
    }

    function pushBlockToken(html) {
      var key = '@@STASH_BLOCK_' + tokens.length + '@@';
      tokens.push(html);
      return key;
    }

    // 1. Fenced code blocks ```lang ... ```
    out = out.replace(/```([a-zA-Z0-9_-]*)\r?\n([\s\S]*?)```/g, function (_, lang, code) {
      var cls = lang ? ' class="language-' + escapeHtml(lang) + '"' : '';
      return pushBlockToken('<pre><code' + cls + '>' + escapeHtml(code.replace(/\r?\n$/, '')) + '</code></pre>');
    });

    // 2. Display math $$...$$, \[...\], and bare LaTeX display environments
    out = out.replace(/\$\$([\s\S]*?)\$\$/g, function (m) {
      return pushBlockToken(escapeMathHtml(m));
    });
    out = out.replace(/\\\[([\s\S]*?)\\\]/g, function (m) {
      return pushBlockToken(escapeMathHtml(m));
    });
    out = out.replace(/\\begin\{(align\*?|equation\*?|gather\*?|alignat\*?|CD|multline\*?)\}[\s\S]*?\\end\{\1\}/g, function (m) {
      return pushBlockToken(escapeMathHtml(m));
    });

    // 3. Inline code `...`
    out = out.replace(/`([^`\r\n]+)`/g, function (_, code) {
      return pushToken('<code>' + escapeHtml(code) + '</code>');
    });

    // 4. Inline math $...$ and \(...\)
    out = out.replace(/\\\(([\s\S]*?)\\\)/g, function (m) {
      return pushToken(escapeMathHtml(m));
    });
    out = out.replace(/\$([^\n$]+?)\$/g, function (m) {
      return pushToken(escapeMathHtml(m));
    });

    return out;
  }

  function restoreTokens(text, tokens) {
    var out = String(text || '');
    // Restore in reverse or iteratively in case a stashed token was nested
    for (var pass = 0; pass < 2; pass++) {
      out = out.replace(/@@STASH_(?:BLOCK_)?(\d+)@@/g, function (_, idx) {
        var val = tokens[Number(idx)];
        return val !== undefined ? val : '';
      });
    }
    return out;
  }

  function formatInlineCore(stashedText) {
    var out = String(stashedText || '');

    // Links: [text](url)
    out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (_, label, url) {
      var safeUrl = escapeHtml(url);
      var isExternalOrFile = /^(https?:|\.\.\/|\/)/i.test(url);
      var attrs = isExternalOrFile ? ' target="_blank" rel="noopener"' : '';
      return '<a href="' + safeUrl + '"' + attrs + '>' + label + '</a>';
    });

    // Bold: **text** or __text__
    out = out.replace(/\*\*([^*]+?)\*\*/g, '<strong>$1</strong>');
    out = out.replace(/(^|[\s(>])__([^_]+?)__(?=[\s.,;:!?)]|$)/g, '$1<strong>$2</strong>');

    // Italic: *text* or _text_
    out = out.replace(/(^|[^*])\*([^*\n]+?)\*(?!\*)/g, '$1<em>$2</em>');
    out = out.replace(/(^|[\s(>])_([^_\n]+?)_(?=[\s.,;:!?)]|$)/g, '$1<em>$2</em>');

    return out;
  }

  function renderInline(text) {
    if (!text) return '';
    var tokens = [];
    var stashed = stashTokens(text, tokens);
    // Avoid mangling inline HTML tags if present
    var parts = stashed.split(/(<[^>]+>)/g);
    for (var i = 0; i < parts.length; i++) {
      if (i % 2 === 0) {
        parts[i] = formatInlineCore(parts[i]);
      }
    }
    return restoreTokens(parts.join(''), tokens);
  }

  function isTableSeparator(line) {
    return /^\s*\|?(\s*:?-{2,}:?\s*\|)+\s*:?-{2,}:?\s*\|?\s*$/.test(line);
  }

  function splitTableRow(line) {
    var trimmed = line.trim();
    if (trimmed.charAt(0) === '|') trimmed = trimmed.slice(1);
    if (trimmed.charAt(trimmed.length - 1) === '|') trimmed = trimmed.slice(0, -1);
    return trimmed.split('|').map(function (c) { return c.trim(); });
  }

  function renderBlock(text) {
    if (!text) return '';
    var raw = String(text);

    // If string already uses block HTML tags (e.g. days_1_to_5.js), keep block structure
    // and only apply inline Markdown outside HTML tags.
    if (/^\s*<(p|ul|ol|div|table|h[1-6]|pre|blockquote)\b/i.test(raw) ||
        /<\/(p|ul|ol|div|table|h[1-6]|pre|blockquote)>/i.test(raw)) {
      var htmlTokens = [];
      var htmlStashed = stashTokens(raw, htmlTokens);
      var htmlParts = htmlStashed.split(/(<[^>]+>)/g);
      for (var p = 0; p < htmlParts.length; p++) {
        if (p % 2 === 0) {
          htmlParts[p] = formatInlineCore(htmlParts[p]);
        }
      }
      return restoreTokens(htmlParts.join(''), htmlTokens);
    }

    var tokens = [];
    var stashed = stashTokens(raw, tokens);
    var lines = stashed.replace(/\r\n/g, '\n').split('\n');
    var out = [];
    var i = 0;

    while (i < lines.length) {
      var line = lines[i];
      var trimmed = line.trim();

      if (!trimmed) {
        i++;
        continue;
      }

      // Stashed block (pre/code or display math alone on a line)
      if (/^@@STASH_(?:BLOCK_)?\d+@@$/.test(trimmed)) {
        out.push('<div class="md-block-token">' + trimmed + '</div>');
        i++;
        continue;
      }

      // Horizontal rule
      if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
        out.push('<hr />');
        i++;
        continue;
      }

      // Headings
      var hMatch = /^(#{1,4})\s+(.*)$/.exec(trimmed);
      if (hMatch) {
        var level = hMatch[1].length;
        out.push('<h' + level + '>' + formatInlineCore(hMatch[2]) + '</h' + level + '>');
        i++;
        continue;
      }

      // Blockquote
      if (/^>\s?/.test(trimmed)) {
        var bqLines = [];
        while (i < lines.length && /^>\s?/.test(lines[i].trim())) {
          bqLines.push(lines[i].trim().replace(/^>\s?/, ''));
          i++;
        }
        out.push('<blockquote>' + formatInlineCore(bqLines.join('<br />')) + '</blockquote>');
        continue;
      }

      // Markdown Table
      if (line.indexOf('|') !== -1 && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
        var headers = splitTableRow(line);
        i += 2; // skip header & separator
        var bodyRows = [];
        while (i < lines.length && lines[i].trim() && lines[i].indexOf('|') !== -1) {
          bodyRows.push(splitTableRow(lines[i]));
          i++;
        }
        var tbl = '<div class="md-table-wrap"><table class="md-table"><thead><tr>' +
          headers.map(function (h) { return '<th>' + formatInlineCore(h) + '</th>'; }).join('') +
          '</tr></thead><tbody>' +
          bodyRows.map(function (row) {
            return '<tr>' + row.map(function (c) { return '<td>' + formatInlineCore(c) + '</td>'; }).join('') + '</tr>';
          }).join('') +
          '</tbody></table></div>';
        out.push(tbl);
        continue;
      }

      // Unordered list
      if (/^[-*]\s+/.test(trimmed)) {
        var ulItems = [];
        while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
          ulItems.push('<li>' + formatInlineCore(lines[i].trim().replace(/^[-*]\s+/, '')) + '</li>');
          i++;
        }
        out.push('<ul>' + ulItems.join('') + '</ul>');
        continue;
      }

      // Ordered list
      if (/^\d+\.\s+/.test(trimmed)) {
        var olItems = [];
        while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
          olItems.push('<li>' + formatInlineCore(lines[i].trim().replace(/^\d+\.\s+/, '')) + '</li>');
          i++;
        }
        out.push('<ol>' + olItems.join('') + '</ol>');
        continue;
      }

      // Paragraph: collect consecutive non-empty, non-block-start lines
      var paraLines = [];
      while (i < lines.length) {
        var cur = lines[i];
        var curTrim = cur.trim();
        if (!curTrim) break;
        if (/^(#{1,4}\s+|[-*]\s+|\d+\.\s+|>\s?|(-{3,}|\*{3,}|_{3,})$)/.test(curTrim)) break;
        if (/^@@STASH_BLOCK_\d+@@$/.test(curTrim)) break;
        if (cur.indexOf('|') !== -1 && i + 1 < lines.length && isTableSeparator(lines[i + 1])) break;
        paraLines.push(formatInlineCore(curTrim));
        i++;
      }
      if (paraLines.length) {
        out.push('<p>' + paraLines.join('<br />') + '</p>');
      }
    }

    return restoreTokens(out.join('\n'), tokens);
  }

  global.StudyMarkdown = {
    renderBlock: renderBlock,
    renderInline: renderInline
  };
})(window);
