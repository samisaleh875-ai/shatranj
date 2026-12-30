/* retrograde-analysis.js — notebook for retrograde reasoning. Not an automatic solver. */
(function () {
  'use strict';
  var EN = document.documentElement.lang === 'en' || document.documentElement.getAttribute('data-force-lang') === 'en';
  function T(ar, en) { return EN ? en : ar; }
  var ids = ['title', 'fen', 'source', 'task', 'checks', 'pawns', 'rights', 'candidate', 'alternatives', 'constraints', 'proof', 'contradiction', 'conclusion', 'confidence'];
  var checks = Array.prototype.slice.call(document.querySelectorAll('#raChecks input'));
  var status = document.getElementById('raStatus');
  var KEY = 'sc.retrograde.lab.v1';
  var preview = window.LabBoard && LabBoard.mount({ inputId: 'fen', statusId: 'raFenStatus', boardId: 'raBoard' });
  function $(id) { return document.getElementById(id); }
  function say(text) { if (status) status.textContent = text || ''; }
  function data() {
    return { schema: 'retrograde-case-v2', updatedAt: new Date().toISOString(), fields: ids.reduce(function (acc, id) { acc[id] = $(id).value; return acc; }, {}), checks: checks.map(function (x) { return !!x.checked; }) };
  }
  function apply(d) {
    if (!d || !d.fields) return;
    ids.forEach(function (id) { if (typeof d.fields[id] === 'string') $(id).value = d.fields[id]; });
    checks.forEach(function (box, i) { box.checked = !!(d.checks && d.checks[i]); });
    paint();
    if (preview) preview.show();
  }
  function paint() {
    var n = checks.filter(function (x) { return x.checked; }).length;
    $('raProgress').textContent = T('اكتمال الفحص: ', 'Checklist: ') + n + T(' من ', ' of ') + checks.length;
    $('raBar').style.width = (n / checks.length * 100) + '%';
  }
  function blank() {
    ids.forEach(function (id) { $(id).value = id === 'conclusion' ? 'open' : ''; });
    checks.forEach(function (box) { box.checked = false; });
    paint();
    if (preview) preview.show();
  }
  checks.forEach(function (box) { box.addEventListener('change', paint); });
  Array.prototype.forEach.call(document.querySelectorAll('[data-example]'), function (btn) {
    btn.addEventListener('click', function () {
      $('fen').value = btn.getAttribute('data-fen') || '';
      $('title').value = btn.getAttribute('data-title') || '';
      $('task').value = btn.getAttribute('data-task') || '';
      if (preview) preview.show();
      say(T('حُمّل المثال على الرقعة. الحل مكتوب تحت المثال، وهذه الصفحة لا تحل المسائل تلقائيًا.', 'The example is on the board. The solution is written under the example; this page does not solve problems automatically.'));
    });
  });
  $('raSave').addEventListener('click', function () {
    try { localStorage.setItem(KEY, JSON.stringify(data())); say(T('حُفظ ملف المسألة على هذا الجهاز.', 'The case was saved on this device.')); }
    catch (e) { say(T('تعذّر الحفظ المحلي.', 'Local save failed.')); }
  });
  $('raExport').addEventListener('click', function () {
    var blob = new Blob([JSON.stringify(data(), null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = 'chess-retrograde-case.json'; a.click();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    say(T('تم تجهيز ملف JSON.', 'The JSON file is ready.'));
  });
  $('raImport').addEventListener('change', function (ev) {
    var file = ev.target.files && ev.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var parsed = JSON.parse(String(reader.result || ''));
        if (!parsed || !parsed.fields) throw new Error('bad');
        if (!confirm(T('سيستبدل الاستيراد المسألة الحالية. هل تتابع؟', 'Import will replace the current case. Continue?'))) return;
        apply(parsed);
        say(T('تم استيراد الملف.', 'The file was imported.'));
      } catch (e) { say(T('تعذّرت قراءة الملف.', 'The file could not be read.')); }
      ev.target.value = '';
    };
    reader.readAsText(file);
  });
  $('raClear').addEventListener('click', function () {
    if (!confirm(T('مسح المسألة والنسخة المحفوظة؟', 'Clear the case and the saved copy?'))) return;
    try { localStorage.removeItem(KEY); } catch (e) {}
    blank();
    say(T('تم مسح النموذج.', 'The form was cleared.'));
  });
  try {
    var raw = localStorage.getItem(KEY);
    if (raw) apply(JSON.parse(raw));
    else blank();
  } catch (e) { blank(); }
})();
