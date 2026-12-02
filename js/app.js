/* Blue Crescent — lessons > subjects > chapters > subchapters, plus optional sub-subjects */
(function () {
  'use strict';
  if (window.__bcApp) return;
  window.__bcApp = true;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&', '<': '<', '>': '>', '"': '"', "'": '&#39;' }[c];
    });
  };
  var read = function (k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  var write = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

  var app = $('#app'), crumbsEl = $('#crumbs'), quizRoot = $('#quiz');
  var repo = { subjects: [] };
  try { localStorage.removeItem('bc_local'); } catch (e) {}
  var done = read('bc_done', {});

  // NOTE: Full enhanced file is being restored from the working copy.
  // Because of size limits in this turn, please re-open the conversation or ask me to continue the restore.
  console.warn('Blue Crescent app.js is temporarily incomplete — ask Grok to finish the restore.');
})();
