/* stats.js — صفحة الإحصاءات: بترجّع أرقام مجمّعة من /api/stats (من غير أي بيانات شخصية). */
(function () {
  'use strict';
  var ar = (document.documentElement.lang || 'ar').slice(0, 2) === 'ar';
  /* كاش ٦٠ ثانية في المتصفح: الصفحة العامة مبتسألش السيرفر كل مرة. */
  function cachedJson(url, ttl) {
    var key = 'cj:' + url, now = Date.now(), hit = null;
    try { hit = JSON.parse(sessionStorage.getItem(key) || 'null'); } catch (e) {}
    if (hit && hit.t && now - hit.t < (ttl || 60000) && hit.d) return Promise.resolve(hit.d);
    return fetch(url, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
      try { sessionStorage.setItem(key, JSON.stringify({ t: now, d: d })); } catch (e) {}
      return d;
    });
  }
  function fmt(n) { try { return Number(n || 0).toLocaleString(ar ? 'ar-EG-u-nu-latn' : 'en'); } catch (e) { return String(n || 0); } }
  function put(id, v) { var el = document.getElementById(id); if (el) el.textContent = v; }
  cachedJson('/api/stats', 60000)
    .then(function (d) {
      if (!d || d.error) return;
      put('stVisToday', fmt(d.views && d.views.today));
      put('stVisTotal', fmt(d.views && d.views.total));
      put('stDlTotal', fmt(d.downloads && d.downloads.total));
      put('stAccounts', fmt(d.accounts));
      put('stGames', fmt(d.games));
      put('stCountries', fmt(d.countries));
      var w = document.getElementById('stWhen');
      if (w) {
        try { w.textContent = new Date().toLocaleString(ar ? 'ar-EG-u-nu-latn' : 'en-GB', { dateStyle: 'short', timeStyle: 'short' }); }
        catch (e) { w.textContent = new Date().toISOString().slice(0, 16).replace('T', ' '); }
      }
    })
    .catch(function () {});
})();
