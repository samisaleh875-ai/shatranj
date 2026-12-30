/* tournament-prep.js — local tournament preparation notes, several rounds, print and JSON. */
(function () {
  'use strict';
  var EN = document.documentElement.lang === 'en' || document.documentElement.getAttribute('data-force-lang') === 'en';
  function T(ar, en) { return EN ? en : ar; }
  var ids = ['event', 'opponent', 'color', 'time', 'games', 'observed', 'hypothesis', 'repertoire', 'alternatives', 'critical', 'strategic', 'clock', 'review'];
  var checks = Array.prototype.slice.call(document.querySelectorAll('#tpChecks input'));
  var status = document.getElementById('tpStatus');
  var roundSel = document.getElementById('tpRound');
  var KEY = 'sc.tournament.prep.v1';
  var state = { rounds: [blankRound()], active: 0 };

  function blankRound() {
    var fields = {};
    ids.forEach(function (id) { fields[id] = id === 'color' ? 'unset' : (id === 'time' ? '30' : ''); });
    return { fields: fields, checks: checks.map(function () { return false; }) };
  }
  function $(id) { return document.getElementById(id); }
  function say(text) { if (status) status.textContent = text || ''; }
  function readFields() {
    var fields = {};
    ids.forEach(function (id) { fields[id] = $(id).value; });
    return { fields: fields, checks: checks.map(function (x) { return !!x.checked; }) };
  }
  function writeFields(round) {
    ids.forEach(function (id) {
      var value = round && round.fields && typeof round.fields[id] === 'string' ? round.fields[id] : blankRound().fields[id];
      if (id === 'color' && ['unset', 'white', 'black'].indexOf(value) < 0) value = 'unset';
      if (id === 'time' && ['15', '30', '45', '60', '90'].indexOf(value) < 0) value = '30';
      $(id).value = value;
    });
    checks.forEach(function (box, i) { box.checked = !!(round && round.checks && round.checks[i]); });
    paint();
  }
  function paint() {
    var n = checks.filter(function (x) { return x.checked; }).length;
    $('tpProgress').textContent = T('الجاهزية: ', 'Ready: ') + n + T(' من ', ' of ') + checks.length;
    $('tpBar').style.width = (checks.length ? (n / checks.length * 100) : 0) + '%';
  }
  function paintRounds() {
    roundSel.innerHTML = '';
    state.rounds.forEach(function (round, i) {
      var opt = document.createElement('option');
      opt.value = String(i);
      var label = (round.fields && round.fields.event) || (round.fields && round.fields.opponent) || '';
      opt.textContent = T('الجولة ', 'Round ') + (i + 1) + (label ? ' — ' + label : '');
      roundSel.appendChild(opt);
    });
    roundSel.value = String(state.active);
  }
  function stash() { state.rounds[state.active] = readFields(); }
  function save() {
    stash();
    try { localStorage.setItem(KEY, JSON.stringify({ schema: 'tournament-prep-v2', rounds: state.rounds, active: state.active })); say(T('حُفظت الخطة على هذا الجهاز.', 'The plan was saved on this device.')); }
    catch (e) { say(T('تعذّر الحفظ المحلي.', 'Local save failed.')); }
  }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return;
      var data = JSON.parse(raw);
      if (data && Array.isArray(data.rounds) && data.rounds.length) {
        state.rounds = data.rounds;
        state.active = Math.max(0, Math.min(data.rounds.length - 1, data.active || 0));
      } else if (data && data.fields) {
        state.rounds = [{ fields: data.fields, checks: data.checks || [] }];
        state.active = 0;
      }
    } catch (e) { say(T('تعذّرت استعادة الحفظ السابق.', 'The previous save could not be restored.')); }
  }
  function download(name, text) {
    var blob = new Blob([text], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = name; a.click();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  checks.forEach(function (box) { box.addEventListener('change', paint); });
  roundSel.addEventListener('change', function () {
    stash();
    state.active = parseInt(roundSel.value, 10) || 0;
    writeFields(state.rounds[state.active]);
  });
  $('tpAddRound').addEventListener('click', function () {
    stash();
    state.rounds.push(blankRound());
    state.active = state.rounds.length - 1;
    paintRounds();
    writeFields(state.rounds[state.active]);
    say(T('أُضيفت جولة جديدة.', 'A new round was added.'));
  });
  $('tpSave').addEventListener('click', save);
  $('tpExport').addEventListener('click', function () {
    stash();
    download('chess-tournament-preparation.json', JSON.stringify({ schema: 'tournament-prep-v2', rounds: state.rounds }, null, 2));
    say(T('تم تجهيز ملف التصدير.', 'The export file is ready.'));
  });
  $('tpImport').addEventListener('change', function (ev) {
    var file = ev.target.files && ev.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var data = JSON.parse(String(reader.result || ''));
        var rounds = data && Array.isArray(data.rounds) ? data.rounds : (data && data.fields ? [{ fields: data.fields, checks: data.checks || [] }] : null);
        if (!rounds || !rounds.length) throw new Error('bad');
        if (!confirm(T('سيستبدل الاستيراد الخطة الحالية. هل تتابع؟', 'Import will replace the current plan. Continue?'))) return;
        state.rounds = rounds;
        state.active = 0;
        paintRounds();
        writeFields(state.rounds[0]);
        say(T('تم استيراد الملف.', 'The file was imported.'));
      } catch (e) { say(T('تعذّرت قراءة ملف الخطة.', 'The plan file could not be read.')); }
      ev.target.value = '';
    };
    reader.readAsText(file);
  });
  $('tpPrint').addEventListener('click', function () { window.print(); });
  $('tpClear').addEventListener('click', function () {
    if (!confirm(T('مسح كل الجولات والنسخة المحفوظة؟', 'Clear every round and the saved copy?'))) return;
    state = { rounds: [blankRound()], active: 0 };
    try { localStorage.removeItem(KEY); } catch (e) {}
    paintRounds();
    writeFields(state.rounds[0]);
    say(T('تم مسح النموذج.', 'The form was cleared.'));
  });

  load();
  paintRounds();
  writeFields(state.rounds[state.active] || blankRound());
})();
