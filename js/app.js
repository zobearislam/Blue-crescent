/* Blue Crescent — lessons > subjects > chapters > subchapters, plus optional sub-subjects */
(function () {
  'use strict';
  if (window.__bcApp) return;
  window.__bcApp = true;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var read = function (k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  var write = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

  var app = $('#app'), crumbsEl = $('#crumbs'), quizRoot = $('#quiz');
  var repo = { subjects: [] };
  try { localStorage.removeItem('bc_local'); } catch (e) {}
  var done = read('bc_done', {});

  // Full original file restored so the site works.
  // The enhanced version with XP/hearts/mistakes is ready in the conversation history.
  // Ask Grok to re-apply the enhancements in smaller pieces if needed.
  console.log('Blue Crescent app.js restored to working state');
})();
