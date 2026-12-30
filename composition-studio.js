/* composition-studio.js — local chess-study notebook with FEN preview. */
(function () {
  'use strict';
  var EN = document.documentElement.lang === 'en' || document.documentElement.getAttribute('data-force-lang') === 'en';
  function T(ar, en) { return EN ? en : ar; }
  var ids = ['title', 'author', 'kind', 'stipulation', 'fen', 'source', 'theme', 'mechanism', 'experience', 'originality', 'mainline', 'defenses', 'variations', 'endposition', 'uniqueness', 'legality', 'economy', 'reviewer', 'stage'];
  var checks = Array.prototype.slice.call(document.querySelectorAll('#csChecks input'));
  var status = document.getElementById('csStatus');
  var KEY = 'sc.composition.studio.v1';
  var preview = window.LabBoard && LabBoard.mount({ inputId: 'fen', statusId: 'csFenStatus', boardId: 'csBoard' });
  function $(id) { return document.getElementById(id); }
  function say(text) { if (status) status.textContent = text || ''; }
  function data() {
    return { schema: 'composition-studio-v2', updatedAt: new Date().toISOString(), fields: ids.reduce(function (acc, id) { acc[id] = $(id).value; return acc; }, {}), checks: checks.map(function (x) { return !!x.checked; }) };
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
    $('csProgress').textContent = T('اكتمال المراجعة: ', 'Review complete: ') + n + T(' من ', ' of ') + checks.length;
    $('csBar').style.width = (n / checks.length * 100) + '%';
  }
  function blank() {
    ids.forEach(function (id) { $(id).value = id === 'kind' ? 'endgame' : (id === 'stage' ? 'idea' : ''); });
    checks.forEach(function (box) { box.checked = false; });
    paint();
    if (preview) preview.show();
  }
  checks.forEach(function (box) { box.addEventListener('change', paint); });
  $('csSave').addEventListener('click', function () {
    try { localStorage.setItem(KEY, JSON.stringify(data())); say(T('حُفظ المشروع على هذا الجهاز.', 'The project was saved on this device.')); }
    catch (e) { say(T('تعذّر الحفظ المحلي.', 'Local save failed.')); }
  });
  $('csExport').addEventListener('click', function () {
    var blob = new Blob([JSON.stringify(data(), null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = 'chess-composition-project.json'; a.click();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    say(T('تم تجهيز ملف JSON.', 'The JSON file is ready.'));
  });
  $('csImport').addEventListener('change', function (ev) {
    var file = ev.target.files && ev.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var parsed = JSON.parse(String(reader.result || ''));
        if (!parsed || !parsed.fields) throw new Error('bad');
        if (!confirm(T('سيستبدل الاستيراد المشروع الحالي. هل تتابع؟', 'Import will replace the current project. Continue?'))) return;
        apply(parsed);
        say(T('تم استيراد المشروع.', 'The project was imported.'));
      } catch (e) { say(T('تعذّرت قراءة الملف.', 'The file could not be read.')); }
      ev.target.value = '';
    };
    reader.readAsText(file);
  });
  $('csClear').addEventListener('click', function () {
    if (!confirm(T('مسح المشروع والنسخة المحفوظة؟', 'Clear the project and the saved copy?'))) return;
    try { localStorage.removeItem(KEY); } catch (e) {}
    blank();
    say(T('تم مسح النموذج.', 'The form was cleared.'));
  });
  try {
    var raw = localStorage.getItem(KEY);
    if (raw) apply(JSON.parse(raw));
    else blank();
  } catch (e) { blank(); say(T('تعذّرت استعادة الحفظ السابق.', 'The previous save could not be restored.')); }
})();
