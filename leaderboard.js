/* leaderboard.js: لوحة الصدارة (أعلى 50 تقييم) */
(function () {
  'use strict';
  var SC = window.SCAuth, root = document.getElementById('lbRoot');
  if (!SC || !root) return;

  function cachedJson(url, ttl) {
    var key = 'cj:' + url, now = Date.now(), hit = null;
    try { hit = JSON.parse(sessionStorage.getItem(key) || 'null'); } catch (e) {}
    if (hit && typeof hit.t === 'number' && now - hit.t >= 0 && now - hit.t < (ttl || 60000) && hit.d && typeof hit.d === 'object') {
      return Promise.resolve(hit.d);
    }
    return fetch(url, { cache: 'no-store', credentials: 'same-origin' })
      .then(function (response) {
        if (!response.ok) throw new Error('HTTP ' + response.status);
        return response.json();
      }).then(function (data) {
        if (!data || typeof data !== 'object') throw new Error('Invalid response');
        try { sessionStorage.setItem(key, JSON.stringify({ t: now, d: data })); } catch (e) {}
        return data;
      });
  }

  function count(value) {
    var n = Number(value);
    return value !== null && value !== '' && isFinite(n) && n >= 0 ? Math.min(1000000000, Math.floor(n)) : 0;
  }
  function rating(value) {
    var n = Number(value);
    return value !== null && value !== '' && isFinite(n) ? Math.max(0, Math.min(10000, Math.round(n))) : 0;
  }
  function validCountry(value) {
    return typeof value === 'string' && /^[A-Z]{2}$/.test(value) && SC.countries.indexOf(value) >= 0;
  }
  function showMessage(message) {
    root.replaceChildren();
    var p = document.createElement('p');
    p.className = 'muted';
    p.textContent = message;
    root.appendChild(p);
  }

  var EN = (document.documentElement.getAttribute('data-force-lang') === 'en') || ((document.documentElement.lang || '').slice(0, 2) === 'en') || /^\/(?:shatranj\/)?en(\/|$)/.test(location.pathname);
  function tx(ar, en) { return EN ? en : ar; }
  root.textContent = tx('بحمّل لوحة الصدارة...', 'Loading the leaderboard...');
  cachedJson('/api/leaderboard', 60000).then(function (response) {
    if (!Array.isArray(response.players)) {
      showMessage(typeof response.message === 'string' ? response.message.slice(0, 180) : tx('مش قادر أحمّل اللوحة دلوقتي.', 'The leaderboard could not be loaded right now.'));
      return;
    }
    var players = response.players.filter(function (player) {
      return player && typeof player === 'object' && !Array.isArray(player) &&
        typeof player.username === 'string' && player.username.trim().length > 0 && player.username.length <= 20;
    }).slice(0, 50);
    root.replaceChildren();
    if (!players.length) {
      var empty = document.createElement('p');
      empty.className = 'muted';
      empty.textContent = tx('اللوحة فاضية لحد دلوقتي. اعمل حساب، العب مباراة أو حل لغز، وكن أول واحد فيها.', 'The board is empty so far. Create an account, play a game or solve a puzzle, and be the first name on it.');
      root.appendChild(empty);
      return;
    }
    var list = document.createElement('ol');
    list.className = 'lb-list';
    players.forEach(function (player, index) {
      var item = document.createElement('li');
      var link = document.createElement('a');
      link.href = '/player?u=' + encodeURIComponent(player.username);
      link.className = 'lb-row';

      var rank = document.createElement('span');
      rank.className = 'lb-n';
      rank.textContent = String(index + 1);
      link.appendChild(rank);
      var avatar = Number(player.avatar);
      link.appendChild(SC.avatarEl(Number.isInteger(avatar) && avatar >= 0 && avatar < SC.avatars.length ? avatar : 0, 38));

      var name = document.createElement('span');
      name.className = 'lb-name';
      name.textContent = (validCountry(player.country) ? SC.flag(player.country) + ' ' : '') + player.username;
      var stats = document.createElement('span');
      stats.className = 'small muted';
      stats.textContent = count(player.games_played) + tx(' مباراة · ', ' games · ') + count(player.puzzles_solved) + tx(' لغز', ' puzzles');
      var nameWrap = document.createElement('span');
      nameWrap.className = 'lb-nm';
      nameWrap.appendChild(name);
      nameWrap.appendChild(stats);

      var score = document.createElement('b');
      score.className = 'lb-rt';
      score.textContent = String(rating(player.rating));
      link.appendChild(nameWrap);
      link.appendChild(score);
      item.appendChild(link);
      list.appendChild(item);
    });
    root.appendChild(list);
  }).catch(function () {
    showMessage(tx('حصلت مشكلة أثناء تحميل لوحة الصدارة. اتأكد من الاتصال وحاول تاني.', 'Something went wrong while loading the leaderboard. Check the connection and try again.'));
  });
})();