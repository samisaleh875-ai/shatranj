/* Release information — the single place to change when a new build ships.
   Update version, bytes, date and sha256 here; the home page and the download
   page both read from this file. The APK itself lives at download/<file>.apk
   and /download/latest.apk redirects to it (see _redirects). */
window.RELEASE = {
  version: '1.28.1',
  bytes: 3984432,
  date: '2026-12-16',
  filename: 'ShatranjPro-1.28.1.apk',
  sha256: '366b496c8318595ce4dbe8c111712d67e4ba689ddd9a93a9a32a00c68075d3df',
  url: '/shatranj/download/latest.apk'
};

(function () {
  'use strict';
  var R = window.RELEASE;

  function lang() {
    return document.documentElement.lang || 'ar';
  }
  function locale() {
    var l = lang();
    if (l === 'ar') return 'ar-EG-u-nu-latn';
    if (l === 'ur') return 'ur-PK-u-nu-latn';
    return l;
  }

  window.renderRelease = function () {
    var sizeMb = (R.bytes / 1048576).toFixed(1);
    var dateTxt = R.date;
    try {
      dateTxt = new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'long', year: 'numeric' })
        .format(new Date(R.date + 'T12:00:00'));
    } catch (e) {}

    var numTxt = sizeMb;
    try { numTxt = new Intl.NumberFormat(locale(), { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(R.bytes / 1048576); } catch (e) {}
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      if (el.textContent.indexOf('{size}') > -1) el.textContent = el.textContent.split('{size}').join(numTxt);
    });
    var md = document.querySelector('meta[name="description"]');
    if (md && md.content.indexOf('{size}') > -1) md.content = md.content.split('{size}').join(numTxt);
    document.querySelectorAll('[data-rel="version"]').forEach(function (el) { el.textContent = R.version; });
    document.querySelectorAll('[data-rel="size"]').forEach(function (el) { el.textContent = sizeMb + ' MB'; });
    document.querySelectorAll('[data-rel="bytes"]').forEach(function (el) { el.textContent = R.bytes.toLocaleString('en-US'); });
    document.querySelectorAll('[data-rel="date"]').forEach(function (el) { el.textContent = dateTxt; });
    document.querySelectorAll('[data-rel="filename"]').forEach(function (el) { el.textContent = R.filename; });
    document.querySelectorAll('[data-rel="sha"]').forEach(function (el) { el.textContent = R.sha256; });
    document.querySelectorAll('a[data-rel="apk"]').forEach(function (a) {
      a.setAttribute('href', R.url);
      a.setAttribute('download', R.filename);
    });
  };

  window.renderRelease();

  /* عدّاد الزوار بقى عدّادنا الداخلي (/api/count في counter.js) — مفيش أي خدمة خارجية. */
})();
