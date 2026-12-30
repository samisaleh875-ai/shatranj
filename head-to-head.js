/* head-to-head.js — local match log. Imported ids are escaped; CSV cells are formula-safe. */
(function () {
  'use strict';
  var EN = document.documentElement.lang === 'en' || document.documentElement.getAttribute('data-force-lang') === 'en';
  function T(ar, en) { return EN ? en : ar; }
  var KEY = 'sc.head.to.head.v1';
  var TIMES = { classic: 1, rapid: 1, blitz: 1, bullet: 1, untimed: 1 };
  var RESULTS = { pending: 1, white: 1, black: 1, draw: 1 };
  var matches = load(), activeEdit = null;
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function timeLabel(v) {
    return ({ classic: T('كلاسيكي', 'Classical'), rapid: T('سريع', 'Rapid'), blitz: T('خاطف', 'Blitz'), bullet: T('رصاصة', 'Bullet'), untimed: T('بلا توقيت', 'Untimed') })[v] || v;
  }
  function resultLabel(v) {
    return ({ pending: T('قيد الانتظار', 'Pending'), white: T('فوز الأبيض', 'White wins'), black: T('فوز الأسود', 'Black wins'), draw: T('تعادل', 'Draw') })[v] || v;
  }
  function fmtDate(iso) {
    var d = new Date(iso + 'T00:00:00');
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleDateString(EN ? 'en-GB' : 'ar', { year: 'numeric', month: 'short', day: 'numeric' });
  }
  function fmt(n) { return new Intl.NumberFormat(EN ? 'en' : 'ar').format(n); }
  function dateNow() {
    var d = new Date();
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  }
  function valid(x) {
    return x && typeof x.id === 'string' && x.id.length > 0 && x.id.length < 80 && typeof x.white === 'string' && typeof x.black === 'string' && RESULTS[x.result] && TIMES[x.time] && /^\d{4}-\d{2}-\d{2}$/.test(x.date);
  }
  function load() {
    try {
      var x = JSON.parse(localStorage.getItem(KEY) || '[]');
      return Array.isArray(x) ? x.filter(valid) : [];
    } catch (e) { return []; }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(matches)); return true; }
    catch (e) { $('hhFeedback').textContent = T('تعذّر الحفظ: مساحة التخزين غير متاحة.', 'Save failed: storage is unavailable.'); return false; }
  }
  function players() {
    var seen = {}, out = [];
    matches.forEach(function (m) { [m.white, m.black].forEach(function (name) { if (!seen[name]) { seen[name] = 1; out.push(name); } }); });
    return out.sort(function (a, b) { return a.localeCompare(b, EN ? 'en' : 'ar'); });
  }
  function csvCell(value) {
    var s = String(value == null ? '' : value);
    if (/^[=+\-@]/.test(s.replace(/^[\s]+/, ''))) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }
  function download(name, data, type) {
    var blob = new Blob([data], { type: type });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = name; a.click();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }
  function rival() {
    var a = $('hhRivalA').value, b = $('hhRivalB').value, box = $('hhRivalScore');
    if (!a || !b || a === b) {
      box.innerHTML = '<div><b>—</b><small>' + esc(T('فوز الأول', 'First player wins')) + '</small></div><strong>VS</strong><div><b>—</b><small>' + esc(T('فوز الثاني', 'Second player wins')) + '</small></div>';
      $('hhRivalMeta').textContent = a && a === b ? T('اختر اسمين مختلفين.', 'Choose two different names.') : T('اختر لاعبين لعرض المقارنة.', 'Choose two players to compare.');
      return;
    }
    var games = matches.filter(function (m) { return (m.white === a && m.black === b) || (m.white === b && m.black === a); });
    var winsA = games.filter(function (m) { return (m.white === a && m.result === 'white') || (m.black === a && m.result === 'black'); }).length;
    var winsB = games.filter(function (m) { return (m.white === b && m.result === 'white') || (m.black === b && m.result === 'black'); }).length;
    var draw = games.filter(function (m) { return m.result === 'draw'; }).length;
    var pending = games.filter(function (m) { return m.result === 'pending'; }).length;
    box.innerHTML = '<div><b>' + fmt(winsA) + '</b><small>' + esc(T('فوز ', 'Wins for ') + a) + '</small></div><strong>VS</strong><div><b>' + fmt(winsB) + '</b><small>' + esc(T('فوز ', 'Wins for ') + b) + '</small></div>';
    $('hhRivalMeta').textContent = fmt(games.length) + T(' مواجهة · ', ' games · ') + fmt(draw) + T(' تعادل · ', ' draws · ') + fmt(pending) + T(' معلّقة', ' pending');
  }
  function render() {
    var done = matches.filter(function (m) { return m.result !== 'pending'; });
    $('hhTotal').textContent = fmt(matches.length);
    $('hhFinished').textContent = fmt(done.length);
    $('hhDraws').textContent = fmt(done.filter(function (m) { return m.result === 'draw'; }).length);
    $('hhPending').textContent = fmt(matches.length - done.length);
    var a = $('hhRivalA').value, b = $('hhRivalB').value, opts = players();
    [['hhRivalA', a], ['hhRivalB', b]].forEach(function (pair) {
      var el = $(pair[0]);
      el.innerHTML = '<option value="">' + esc(T('اختر لاعبًا', 'Choose a player')) + '</option>' + opts.map(function (p) { return '<option value="' + esc(p) + '">' + esc(p) + '</option>'; }).join('');
      el.value = opts.indexOf(pair[1]) >= 0 ? pair[1] : '';
    });
    rival();
    var q = $('hhSearch').value.trim().toLowerCase(), f = $('hhFilter').value, sort = $('hhSort').value;
    var list = matches.filter(function (m) {
      return (!q || (m.white + ' ' + m.black + ' ' + (m.note || '')).toLowerCase().indexOf(q) >= 0) && (f === 'all' || m.result === f);
    }).sort(function (x, y) {
      return sort === 'new' ? (y.date.localeCompare(x.date) || (y.created || 0) - (x.created || 0)) : (x.date.localeCompare(y.date) || (x.created || 0) - (y.created || 0));
    });
    $('hhRows').innerHTML = list.map(function (m) {
      return '<tr><td><strong>' + esc(m.white) + ' <span class="lab-vs">vs</span> ' + esc(m.black) + '</strong><small class="lab-note-line">' + esc(m.note || T('مواجهة ودية', 'Friendly game')) + '</small></td><td><span class="lab-when">' + esc(timeLabel(m.time)) + '<span class="lab-when-sep" aria-hidden="true"> · </span><small>' + esc(fmtDate(m.date)) + '</small></span></td><td>' + esc(resultLabel(m.result)) + '</td><td><div class="lab-row"><button type="button" class="lab-btn" data-edit="' + esc(m.id) + '">' + esc(T('النتيجة', 'Result')) + '</button><button type="button" class="lab-btn danger" data-delete="' + esc(m.id) + '">' + esc(T('حذف', 'Delete')) + '</button></div></td></tr>';
    }).join('');
    $('hhEmpty').hidden = !!list.length;
    $('hhCount').textContent = fmt(list.length) + T(' مواجهة معروضة', ' games shown');
  }

  $('hhDate').value = dateNow();
  $('hhForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var white = $('hhWhite').value.trim(), black = $('hhBlack').value.trim();
    if (!white || !black || white.toLowerCase() === black.toLowerCase()) {
      $('hhFeedback').textContent = T('أدخل اسمين مختلفين للاعبين.', 'Enter two different player names.');
      return;
    }
    matches.unshift({
      id: (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2),
      white: white, black: black, time: $('hhTime').value, date: $('hhDate').value, note: $('hhNote').value.trim(), result: 'pending', created: Date.now()
    });
    if (save()) {
      $('hhFeedback').textContent = T('حُفظت المواجهة في السجل المحلي.', 'The game was saved in the local log.');
      $('hhForm').reset();
      $('hhDate').value = dateNow();
      render();
    }
  });
  $('hhRows').addEventListener('click', function (e) {
    var edit = e.target.closest('[data-edit]'), del = e.target.closest('[data-delete]');
    if (edit) {
      var m = matches.filter(function (x) { return x.id === edit.getAttribute('data-edit'); })[0];
      if (!m) return;
      activeEdit = m.id;
      $('hhDialogMatch').textContent = m.white + ' × ' + m.black;
      $('hhDialogChoice').value = m.result;
      $('hhResultDialog').showModal();
    }
    if (del) {
      var gone = matches.filter(function (x) { return x.id === del.getAttribute('data-delete'); })[0];
      if (gone && confirm(T('حذف مواجهة ', 'Delete the game ') + gone.white + T(' ضد ', ' against ') + gone.black + T('؟', '?'))) {
        matches = matches.filter(function (x) { return x.id !== gone.id; });
        save(); render();
      }
    }
  });
  ['hhRivalA', 'hhRivalB'].forEach(function (id) { $(id).addEventListener('change', rival); });
  ['hhSearch', 'hhFilter', 'hhSort'].forEach(function (id) { $(id).addEventListener(id === 'hhSearch' ? 'input' : 'change', render); });
  $('hhExportJson').addEventListener('click', function () {
    download('chess-head-to-head-backup.json', JSON.stringify({ schema: 1, exportedAt: new Date().toISOString(), matches: matches }, null, 2), 'application/json;charset=utf-8');
  });
  $('hhExportCsv').addEventListener('click', function () {
    var rows = [[T('الأبيض', 'White'), T('الأسود', 'Black'), T('النمط', 'Time control'), T('التاريخ', 'Date'), T('النتيجة', 'Result'), T('ملاحظة', 'Note')]];
    matches.forEach(function (m) { rows.push([m.white, m.black, timeLabel(m.time), fmtDate(m.date), resultLabel(m.result), m.note || '']); });
    download('chess-head-to-head.csv', '\uFEFF' + rows.map(function (r) { return r.map(csvCell).join(','); }).join('\r\n'), 'text/csv;charset=utf-8');
  });
  $('hhImport').addEventListener('change', function (e) {
    var file = e.target.files && e.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        if (file.size > 2 * 1024 * 1024) throw new Error(T('حجم الملف أكبر من 2 ميجابايت.', 'The file is larger than 2 MB.'));
        var data = JSON.parse(String(reader.result || ''));
        var arr = Array.isArray(data) ? data : data.matches;
        if (!Array.isArray(arr) || !arr.every(valid)) throw new Error(T('ملف النسخة غير مطابق لبنية سجل المواجهات.', 'The backup does not match the match-log format.'));
        if (!confirm(T('سيتم استبدال السجل الحالي بعدد ', 'This will replace the current log with ') + arr.length + T(' مواجهة. متابعة؟', ' games. Continue?'))) return;
        matches = arr.map(function (m) {
          return { id: String(m.id), white: String(m.white), black: String(m.black), time: m.time, date: m.date, note: String(m.note || ''), result: m.result, created: Number(m.created) || Date.now() };
        });
        save(); render();
        $('hhFeedback').textContent = T('تم استيراد النسخة.', 'The backup was imported.');
      } catch (err) { alert(err.message || T('تعذّرت قراءة الملف.', 'The file could not be read.')); }
      e.target.value = '';
    };
    reader.readAsText(file);
  });
  $('hhResultForm').addEventListener('submit', function (e) {
    if (!e.submitter || e.submitter.id !== 'hhDialogSave') return;
    e.preventDefault();
    var m = matches.filter(function (x) { return x.id === activeEdit; })[0];
    if (!m) return;
    m.result = $('hhDialogChoice').value;
    save();
    $('hhResultDialog').close();
    render();
  });
  $('hhClear').addEventListener('click', function () {
    if (!matches.length) return;
    if (confirm(T('حذف جميع المواجهات من هذا الجهاز؟', 'Delete every game from this device?'))) {
      matches = []; save(); render();
    }
  });
  render();
})();
