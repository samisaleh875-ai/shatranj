/* player.js: صفحة اللاعب العامة /player?u=اسم */
(function () {
  'use strict';
  var SC = window.SCAuth, root = document.getElementById('plRoot');
  if (!SC || !root) return;
  var name = new URLSearchParams(location.search).get('u') || '';
  if (!name) { root.textContent = 'مفيش اسم لاعب في الرابط.'; return; }
  Promise.all([SC.api('/api/profile?u=' + encodeURIComponent(name)), SC.api('/api/history?u=' + encodeURIComponent(name))]).then(function (r) {
    if (!r[0].user) { root.innerHTML = ''; var p = document.createElement('p'); p.textContent = 'اللاعب ده مش موجود.'; root.appendChild(p); return; }
    document.title = r[0].user.username + ' | شطرنج برو';
    SC.renderProfile(root, r[0].user, r[1] && r[1].games ? r[1] : null);
  });
})();
