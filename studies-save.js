/* studies-save.js — زرار «احفظ في دراساتي» في صفحات التحليل والمراجعة والافتتاحيات.
   بيقرا الموقف الحالي من الصفحة (window.SamiStudySource) ويحفظه في مخزن دراساتي على الجهاز. */
(function (global) {
  'use strict';

  var PAGES = {
    analyze: { anchor: '#anFenGo', label: 'احفظ الموقف في دراساتي', type: 'analysis', sourceName: 'تحليل المواقف' },
    'game-review': { anchor: '#grSample', label: 'احفظ الموقف في دراساتي', type: 'review', sourceName: 'مراجعة مباراة' },
    openings: { anchor: '#opReview', label: 'احفظ الافتتاحية في دراساتي', type: 'position', sourceName: 'موسوعة الافتتاحيات' }
  };

  function pageKey() {
    var m = (location.pathname || '').replace(/\/+$/, '').match(/(analyze|game-review|openings)$/);
    return m ? m[1] : '';
  }

  function squareName(i) {
    var FILES = 'abcdefgh';
    return FILES[i % 8] + (8 - Math.floor(i / 8));
  }

  /* FEN من موقف مكتبة الشطرنج في الموقع ({b,turn,castling,ep,half,full}) */
  function fenOf(pos) {
    if (!pos || !pos.b) return '';
    var rows = [];
    for (var r = 0; r < 8; r++) {
      var line = '', empty = 0;
      for (var f = 0; f < 8; f++) {
        var p = pos.b[r * 8 + f];
        if (!p) { empty++; continue; }
        if (empty) { line += empty; empty = 0; }
        line += (p.c === 'w') ? String(p.t).toUpperCase() : String(p.t);
      }
      if (empty) line += empty;
      rows.push(line);
    }
    var ep = (pos.ep === null || typeof pos.ep === 'undefined') ? '-' : squareName(pos.ep);
    return rows.join('/') + ' ' + (pos.turn === 'b' ? 'b' : 'w') + ' ' + (pos.castling || '-') + ' ' + ep + ' ' + (pos.half || 0) + ' ' + (pos.full || 1);
  }

  function readSource() {
    var raw = null;
    try { raw = (typeof global.SamiStudySource === 'function') ? global.SamiStudySource() : null; } catch (e) { raw = null; }
    if (!raw) return null;
    var fen = raw.fen || (raw.pos ? fenOf(raw.pos) : '');
    if (!fen && !raw.note) return null;
    return {
      fen: fen,
      pgn: raw.pgn || '',
      line: raw.line || '',
      title: raw.title || '',
      type: raw.type || ''
    };
  }

  function ensureStyles() {
    if (document.getElementById('studies-css')) return;
    var link = document.createElement('link');
    link.id = 'studies-css';
    link.rel = 'stylesheet';
    link.href = '/studies.css?v=1';
    document.head.appendChild(link);
  }

  function buildDialog() {
    var wrap = document.createElement('div');
    wrap.className = 'ss-backdrop';
    wrap.hidden = true;
    wrap.innerHTML =
      '<div class="ss-dialog" role="dialog" aria-modal="true" aria-labelledby="ssTitle">' +
      '<h2 id="ssTitle">احفظ في دراساتي</h2>' +
      '<p class="ss-hint">بتتحفظ على جهازك ده بس، ومفيش مزامنة بين الأجهزة.</p>' +
      '<label class="ss-field"><span>عنوان الدراسة</span><input id="ssName" type="text" maxlength="120" autocomplete="off"></label>' +
      '<label class="ss-field"><span>ملاحظتك (اختياري)</span><textarea id="ssNote" rows="4" maxlength="4000"></textarea></label>' +
      '<p class="ss-fenline">الموقف: <span dir="ltr" id="ssFen"></span></p>' +
      '<div class="ss-row"><button type="button" class="ss-primary" id="ssSave">حفظ</button><button type="button" class="ss-ghost" id="ssCancel">إلغاء</button></div>' +
      '<p class="ss-status" id="ssStatus" role="status" aria-live="polite"></p>' +
      '</div>';
    document.body.appendChild(wrap);
    return wrap;
  }

  function toast(msg) {
    var el = document.createElement('div');
    el.className = 'ss-toast';
    el.setAttribute('role', 'status');
    el.innerHTML = msg;
    document.body.appendChild(el);
    setTimeout(function () { el.classList.add('out'); }, 4200);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 5200);
  }

  function start() {
    var key = pageKey();
    var cfg = PAGES[key];
    if (!cfg) return;
    var anchor = document.querySelector(cfg.anchor);
    if (!anchor || !anchor.parentNode) return;
    ensureStyles();

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-ghost ss-save';
    btn.innerHTML = '<span aria-hidden="true">☆</span> ' + cfg.label;
    anchor.parentNode.insertBefore(btn, anchor.nextSibling);

    var dialog = null;
    var current = null;

    function close() { if (dialog) { dialog.hidden = true; } }
    function open() {
      current = readSource();
      if (!current) {
        toast('حمّل موقف أو مباراة الأول، وبعدين احفظ.');
        return;
      }
      if (!dialog) dialog = buildDialog();
      var name = dialog.querySelector('#ssName');
      var note = dialog.querySelector('#ssNote');
      var fenEl = dialog.querySelector('#ssFen');
      var statusEl = dialog.querySelector('#ssStatus');
      var stamp = new Date().toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' });
      name.value = current.title || (cfg.sourceName + ' — ' + stamp);
      note.value = '';
      fenEl.textContent = current.fen || 'بدون موقف';
      statusEl.textContent = '';
      dialog.hidden = false;
      setTimeout(function () { try { name.focus(); name.select(); } catch (e) {} }, 30);

      var save = dialog.querySelector('#ssSave');
      var cancel = dialog.querySelector('#ssCancel');
      function onSave() {
        var rec = {
          title: name.value.trim() || cfg.sourceName,
          note: note.value.trim(),
          fen: current.fen,
          pgn: current.pgn,
          line: current.line,
          type: current.type || cfg.type,
          source: '/' + key,
          sourceName: cfg.sourceName
        };
        save.disabled = true;
        statusEl.textContent = 'بنحفظ…';
        global.SamiStudies.add(rec).then(function () {
          save.disabled = false;
          close();
          toast('اتحفظت في دراساتي. <a href="/studies">افتح دراساتي</a>');
        }).catch(function (err) {
          save.disabled = false;
          if (err && err.code === 'study-limit' && global.SCEntitlement) {
            statusEl.textContent = global.SCEntitlement.limitMessage('study', err.info);
            statusEl.innerHTML = '';
            var span = document.createElement('span');
            span.textContent = global.SCEntitlement.limitMessage('study', err.info) + ' ';
            var link = document.createElement('a');
            link.href = '/vip';
            link.textContent = 'اشترك في VIP';
            link.style.color = '#e0b552';
            link.style.fontWeight = '700';
            statusEl.appendChild(span);
            statusEl.appendChild(link);
            return;
          }
          statusEl.textContent = 'المتصفح مش سامح بالحفظ على الجهاز. جرّب من غير وضع التصفح الخاص.';
        });
      }
      save.onclick = onSave;
      cancel.onclick = close;
      dialog.onclick = function (e) { if (e.target === dialog) close(); };
    }

    btn.addEventListener('click', open);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && dialog && !dialog.hidden) close();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})(typeof window !== 'undefined' ? window : globalThis);
