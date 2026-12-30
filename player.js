/* player.js: صفحة اللاعب العامة /player?u=اسم */
(function () {
  'use strict';
  var SC = window.SCAuth, root = document.getElementById('plRoot');
  if (!SC || !root) return;
  var name = new URLSearchParams(location.search).get('u') || '';
  var EN = (document.documentElement.getAttribute('data-force-lang') === 'en') || ((document.documentElement.lang || '').slice(0, 2) === 'en') || /^\/(?:shatranj\/)?en(\/|$)/.test(location.pathname);
  function tx(ar, en) { return EN ? en : ar; }
  if (!name || name.length > 20) { root.textContent = tx('اسم اللاعب في الرابط غير صالح.', 'The player name in the link is not valid.'); return; }

  function showMessage(message) {
    root.replaceChildren();
    var p = document.createElement('p');
    p.className = 'muted';
    p.textContent = message;
    root.appendChild(p);
  }

  root.textContent = tx('بحمّل بيانات اللاعب...', 'Loading player data...');
  Promise.all([
    SC.api('/api/profile?u=' + encodeURIComponent(name)),
    SC.api('/api/history?u=' + encodeURIComponent(name))
  ]).then(function (responses) {
    var profile = responses[0], history = responses[1];
    if (!profile || !profile.user || typeof profile.user !== 'object') {
      showMessage(profile && profile.message ? String(profile.message).slice(0, 180) : 'اللاعب ده مش موجود.');
      return;
    }
    var username = typeof profile.user.username === 'string' ? profile.user.username.slice(0, 20) : '';
    if (!username) { showMessage('بيانات اللاعب غير مكتملة.'); return; }
    document.title = username + ' | شطرنج برو';
    var safeHistory = history && typeof history === 'object' &&
      Array.isArray(history.games) ? history : null;
    SC.renderProfile(root, profile.user, safeHistory);
  }).catch(function () {
    showMessage('حصلت مشكلة أثناء تحميل بيانات اللاعب. جرّب تاني.');
  });
})();