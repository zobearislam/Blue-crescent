/* Blue Crescent — user progress, XP, streak, hearts, mistakes, achievements */
(function () {
  'use strict';
  if (window.__bcUser) return;
  window.__bcUser = true;

  var KEY = 'bc_user_v1';
  var HEART_MAX = 5;
  var HEART_REGEN_MS = 4 * 60 * 60 * 1000; // 4 hours
  var XP_PER_QUIZ = 15;
  var LEVEL_SIZE = 100;

  function today() {
    return new Date().toISOString().slice(0, 10);
  }
  function yesterday() {
    return new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  }
  function read() {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || {};
    } catch (e) {
      return {};
    }
  }
  function write(data) {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch (e) {}
  }

  function defaults() {
    return {
      xp: 0,
      streak: 0,
      lastActive: null,
      freezes: 2,
      freezesMonth: new Date().getMonth(),
      dailyGoal: 20,
      dailyXp: 0,
      dailyDate: today(),
      hearts: HEART_MAX,
      heartUpdated: Date.now(),
      mistakes: [],
      achievements: [],
      avatar: '🌙',
      title: 'Seedling'
    };
  }

  function get() {
    var d = Object.assign(defaults(), read());
    // monthly freeze reset
    var m = new Date().getMonth();
    if (d.freezesMonth !== m) {
      d.freezes = 2;
      d.freezesMonth = m;
    }
    // daily XP reset
    if (d.dailyDate !== today()) {
      d.dailyXp = 0;
      d.dailyDate = today();
    }
    // heart regeneration
    var now = Date.now();
    if (d.hearts < HEART_MAX) {
      var elapsed = now - (d.heartUpdated || now);
      var gained = Math.floor(elapsed / HEART_REGEN_MS);
      if (gained > 0) {
        d.hearts = Math.min(HEART_MAX, d.hearts + gained);
        d.heartUpdated = now - (elapsed % HEART_REGEN_MS);
      }
    }
    return d;
  }

  function save(d) {
    write(d);
    if (window.bcSaveProgress) window.bcSaveProgress();
  }

  function levelOf(xp) {
    return Math.floor(xp / LEVEL_SIZE) + 1;
  }
  function xpIntoLevel(xp) {
    return xp % LEVEL_SIZE;
  }
  var titles = [
    'Seedling', 'Sprout', 'Learner', 'Scholar', 'Adept',
    'Expert', 'Master', 'Grandmaster', 'Sage', 'Legend'
  ];
  function titleFor(level) {
    return titles[Math.min(level - 1, titles.length - 1)] || 'Legend';
  }

  window.bcUser = {
    get: get,
    save: save,

    addXp: function (amount) {
      var d = get();
      d.xp += amount;
      d.dailyXp += amount;
      d.title = titleFor(levelOf(d.xp));
      this.checkAchievements(d);
      save(d);
      return d;
    },

    recordActivity: function () {
      var d = get();
      var t = today();
      if (d.lastActive === t) {
        // already counted today
      } else if (d.lastActive === yesterday()) {
        d.streak += 1;
      } else if (d.lastActive) {
        if (d.freezes > 0) {
          d.freezes -= 1;
          d.streak += 1;
        } else {
          d.streak = 1;
        }
      } else {
        d.streak = 1;
      }
      d.lastActive = t;
      this.checkAchievements(d);
      save(d);
      return d;
    },

    useFreeze: function () {
      var d = get();
      if (d.freezes > 0) {
        d.freezes -= 1;
        save(d);
        return true;
      }
      return false;
    },

    getHearts: function () {
      return get().hearts;
    },

    spendHeart: function () {
      var d = get();
      if (d.hearts <= 0) return false;
      d.hearts -= 1;
      d.heartUpdated = Date.now();
      save(d);
      return true;
    },

    recoverHeart: function () {
      var d = get();
      if (d.hearts < HEART_MAX) {
        d.hearts += 1;
        d.heartUpdated = Date.now();
        save(d);
        return true;
      }
      return false;
    },

    setDailyGoal: function (n) {
      var d = get();
      d.dailyGoal = Math.max(10, Math.min(100, n));
      save(d);
    },

    setAvatar: function (emoji) {
      var d = get();
      d.avatar = emoji || '🌙';
      save(d);
    },

    addMistake: function (item) {
      var d = get();
      d.mistakes = (d.mistakes || []).filter(function (m) {
        return m.q !== item.q;
      });
      d.mistakes.unshift(item);
      if (d.mistakes.length > 50) d.mistakes.length = 50;
      save(d);
    },

    getMistakes: function () {
      return get().mistakes || [];
    },

    clearMistake: function (qText) {
      var d = get();
      d.mistakes = (d.mistakes || []).filter(function (m) {
        return m.q !== qText;
      });
      save(d);
    },

    checkAchievements: function (d) {
      d = d || get();
      var list = d.achievements || [];
      function unlock(id) {
        if (list.indexOf(id) === -1) list.push(id);
      }
      if (d.streak >= 3) unlock('streak3');
      if (d.streak >= 7) unlock('streak7');
      if (d.streak >= 30) unlock('streak30');
      if (d.xp >= 100) unlock('xp100');
      if (d.xp >= 500) unlock('xp500');
      if (levelOf(d.xp) >= 5) unlock('lvl5');
      d.achievements = list;
      save(d);
    },

    statsHtml: function () {
      var d = get();
      var lvl = levelOf(d.xp);
      var into = xpIntoLevel(d.xp);
      var pct = Math.round((into / LEVEL_SIZE) * 100);
      var goalPct = Math.min(100, Math.round((d.dailyXp / d.dailyGoal) * 100));
      return (
        '<div class="user-stats">' +
        '<div class="us-row"><span class="us-avatar">' + d.avatar + '</span>' +
        '<div><b>Level ' + lvl + '</b> · ' + d.title + '<br>' +
        '<small>' + d.xp + ' XP · ' + into + '/' + LEVEL_SIZE + ' to next</small></div></div>' +
        '<div class="meter" style="margin:8px 0"><i style="width:' + pct + '%"></i></div>' +
        '<div class="us-grid">' +
        '<div class="us-item">🔥 <b>' + d.streak + '</b><small>day streak</small></div>' +
        '<div class="us-item">❄ <b>' + d.freezes + '</b><small>freezes</small></div>' +
        '<div class="us-item">❤ <b>' + d.hearts + '</b><small>hearts</small></div>' +
        '<div class="us-item">🎯 <b>' + d.dailyXp + '/' + d.dailyGoal + '</b><small>daily goal</small></div>' +
        '</div>' +
        '<div class="meter" style="margin-top:6px"><i style="width:' + goalPct + '%"></i></div>' +
        '</div>'
      );
    }
  };
})();
