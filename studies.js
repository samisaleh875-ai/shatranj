/* studies.js — صفحة «دراساتي»: قائمة قابلة للبحث، فتح الدراسة على رقعة، حذف، تصدير واستيراد JSON. */
(function () {
  'use strict';

  var S = window.SamiStudies;
  var elList = document.getElementById('stList');
  var elEmpty = document.getElementById('stEmpty');
  var elCount = document.getElementById('stCount');
  var elMsg = document.getElementById('stMsg');
  var elQ = document.getElementById('stQ');
  var elExport = document.getElementById('stExport');
  var elImport = document.getElementById('stImport');
  var elNew = document.getElementById('stNew');
  var dlg = document.getElementById('stNewDlg');
  var form = document.getElementById('stNewForm');
  var inTitle = document.getElementById('stNewTitleIn');
  var inFen = document.getElementById('stNewFen');
  var inNote = document.getElementById('stNewNote');
  var newErr = document.getElementById('stNewErr');
  var cancelNew = document.getElementById('stNewCancel');

  if (!S || !elList) return;

  var TYPE_LABEL = { analysis: 'تحليل موقف', review: 'مراجعة مباراة', position: 'موقف', note: 'ملاحظة' };
  var PIECES = { p: '♟', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚' };
  var query = '';
  var openId = '';

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (typeof text === 'string') n.textContent = text;
    return n;
  }

  function msg(text, kind) {
    if (!elMsg) return;
    elMsg.textContent = text || '';
    elMsg.className = 'status info st-status' + (kind === 'bad' ? ' st-msg-bad' : kind === 'ok' ? ' st-msg-ok' : '');
  }

  function fmtDate(iso) {
    try {
      return new Date(iso).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' });
    } catch (e) { return String(iso || '').slice(0, 10); }
  }

  function validFen(fen) {
    var f = String(fen || '').trim();
    if (!f) return false;
    var parts = f.split(/\s+/);
    if (parts.length < 4) return false;
    var rows = parts[0].split('/');
    if (rows.length !== 8) return false;
    for (var i = 0; i < 8; i++) {
      var row = rows[i], count = 0;
      for (var j = 0; j < row.length; j++) {
        var ch = row[j];
        if (ch >= '1' && ch <= '8') count += parseInt(ch, 10);
        else if ('prnbqkPRNBQK'.indexOf(ch) >= 0) count += 1;
        else return false;
      }
      if (count !== 8) return false;
    }
    return true;
  }

  function boardEl(fen) {
    var wrap = el('div', 'st-board');
    wrap.setAttribute('role', 'img');
    wrap.setAttribute('aria-label', 'الموقف المحفوظ على الرقعة');
    var rows = String(fen).trim().split(/\s+/)[0].split('/');
    var i, j;
    for (i = 0; i < 8; i++) {
      var row = rows[i] || '8';
      var file = 0;
      for (j = 0; j < row.length; j++) {
        var ch = row[j];
        if (ch >= '1' && ch <= '8') {
          for (var k = 0; k < parseInt(ch, 10); k++) { wrap.appendChild(square(i, file)); file++; }
        } else {
          var piece = PIECES[ch.toLowerCase()];
          var sq = square(i, file);
          if (piece) {
            var b = el('b', ch === ch.toUpperCase() ? 'st-w' : 'st-b', piece);
            sq.appendChild(b);
          }
          wrap.appendChild(sq);
          file++;
        }
      }
      while (file < 8) { wrap.appendChild(square(i, file)); file++; }
    }
    return wrap;
  }

  function square(rowIdx, fileIdx) {
    var light = ((rowIdx + fileIdx) % 2 === 0);
    return el('div', 'st-sq ' + (light ? 'st-light' : 'st-dark'));
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { msg('اتنسخ النص.', 'ok'); })
        .catch(function () { msg('المتصفح مش سامح بالنسخ. حدّد النص وانسخه بإيدك.', 'bad'); });
    } else {
      msg('المتصفح مش سامح بالنسخ. حدّد النص وانسخه بإيدك.', 'bad');
    }
  }

  function viewFor(rec) {
    var box = el('div', 'st-view');
    if (rec.fen && validFen(rec.fen)) {
      box.appendChild(boardEl(rec.fen));
      var turn = String(rec.fen).trim().split(/\s+/)[1] === 'b' ? 'الدور على الأسود' : 'الدور على الأبيض';
      box.appendChild(el('p', 'small muted', turn));
      var fenLine = el('p', 'st-fen', rec.fen);
      fenLine.setAttribute('dir', 'ltr');
      box.appendChild(fenLine);
    } else {
      box.appendChild(el('p', 'small muted', 'الدراسة دي ملاحظة مكتوبة بدون موقف محفوظ.'));
    }
    if (rec.line) box.appendChild(el('p', 'small muted', 'النقلات: ' + rec.line));
    if (rec.note) box.appendChild(el('p', 'st-note', rec.note));
    if (rec.pgn) {
      var pgn = el('p', 'st-fen', rec.pgn);
      pgn.setAttribute('dir', 'ltr');
      box.appendChild(pgn);
    }
    var actions = el('div', 'st-view-actions');
    if (rec.fen) {
      var copy = el('button', 'btn btn-ghost', 'انسخ FEN');
      copy.type = 'button';
      copy.addEventListener('click', function () { copyText(rec.fen); });
      actions.appendChild(copy);
      var analyze = el('a', 'btn btn-ghost', 'افتح في التحليل');
      analyze.href = '/analyze';
      actions.appendChild(analyze);
    }
    if (actions.childNodes.length) box.appendChild(actions);
    return box;
  }

  function cardFor(rec) {
    var card = el('article', 'st-card');
    card.setAttribute('data-id', rec.id);

    var head = el('div', 'st-card-head');
    head.appendChild(el('h2', '', rec.title || 'دراسة بدون عنوان'));
    head.appendChild(el('span', 'st-src', rec.sourceName || TYPE_LABEL[rec.type] || 'دراسة'));
    card.appendChild(head);

    if (rec.note) {
      var note = rec.note.length > 220 ? rec.note.slice(0, 220) + '…' : rec.note;
      card.appendChild(el('p', 'st-note', note));
    }
    card.appendChild(el('p', 'st-meta', fmtDate(rec.createdAt) + (rec.fen ? ' · فيها موقف' : ' · ملاحظة')));

    var actions = el('div', 'st-actions');
    var open = el('button', 'btn btn-ghost', openId === rec.id ? 'اقفل الدراسة' : 'افتح الدراسة');
    open.type = 'button';
    open.setAttribute('aria-expanded', openId === rec.id ? 'true' : 'false');
    open.addEventListener('click', function () {
      openId = (openId === rec.id) ? '' : rec.id;
      render();
    });
    actions.appendChild(open);

    var del = el('button', 'btn btn-ghost st-del', 'حذف');
    del.type = 'button';
    del.addEventListener('click', function () {
      var ok = window.confirm('تحذف الدراسة «' + (rec.title || 'بدون عنوان') + '»؟ الحذف نهائي.');
      if (!ok) return;
      S.remove(rec.id).then(function () {
        if (openId === rec.id) openId = '';
        msg('اتحذفت الدراسة.', 'ok');
        render();
      }).catch(function () { msg('مش قادر أحذف. جرّب تحديث الصفحة.', 'bad'); });
    });
    actions.appendChild(del);
    card.appendChild(actions);

    if (openId === rec.id) card.appendChild(viewFor(rec));
    return card;
  }

  function matches(rec, q) {
    if (!q) return true;
    var hay = [rec.title, rec.note, rec.sourceName, rec.line].join(' ').toLowerCase();
    return hay.indexOf(q) >= 0;
  }

  function render() {
    return S.all().then(function (list) {
      var q = query.trim().toLowerCase();
      var shown = list.filter(function (r) { return matches(r, q); });
      elList.innerHTML = '';
      shown.forEach(function (rec) { elList.appendChild(cardFor(rec)); });
      if (elEmpty) elEmpty.hidden = list.length !== 0;
      if (elCount) {
        elCount.textContent = !list.length ? '' :
          (q ? (shown.length + ' من ' + list.length + ' دراسة') : ('عدد الدراسات: ' + list.length));
      }
    }).catch(function () {
      msg('مش قادر أقرا الدراسات من المتصفح. جرّب تحديث الصفحة.', 'bad');
    });
  }

  if (elQ) {
    elQ.addEventListener('input', function () {
      query = elQ.value || '';
      render();
    });
  }

  if (elExport) {
    elExport.addEventListener('click', function () {
      S.all().then(function (list) {
        var payload = S.exportPayload(list);
        var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        var d = new Date();
        var stamp = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
        a.href = url;
        a.download = 'sami-studies-' + stamp + '.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
        msg('جهزت ملف التصدير فيه ' + list.length + ' دراسة.', 'ok');
      }).catch(function () { msg('التصدير فشل. جرّب تحديث الصفحة.', 'bad'); });
    });
  }

  if (elImport) {
    elImport.addEventListener('change', function () {
      var f = elImport.files && elImport.files[0];
      if (!f) return;
      if (typeof f.size === 'number' && f.size > 3 * 1024 * 1024) {
        msg('حجم الملف أكبر من الحد المسموح (٣ ميجابايت).', 'bad');
        elImport.value = '';
        return;
      }
      var reader = new FileReader();
      reader.onload = function () {
        var data;
        try { data = JSON.parse(String(reader.result || '')); }
        catch (e) { msg('الملف مش JSON صالح.', 'bad'); elImport.value = ''; return; }
        S.importPayload(data).then(function (res) {
          msg('اتضافت ' + res.added + ' دراسة' + (res.skipped ? '، و' + res.skipped + ' كانت موجودة قبل كده' : '') + (res.invalid ? '، و' + res.invalid + ' سطر مش صالح' : '') + '.', 'ok');
          elImport.value = '';
          render();
        }).catch(function (err) {
          msg(err && err.message === 'too-many-items' ? 'الملف يحتوي على أكثر من ١٠٠٠ دراسة.' :
            (err && err.message === 'no-items' ? 'الملف مفيهوش دراسات.' : 'الملف مش بالصيغة المتوقعة.'), 'bad');
          elImport.value = '';
        });
      };
      reader.onerror = function () { msg('مش قادر أقرا الملف.', 'bad'); elImport.value = ''; };
      reader.readAsText(f);
    });
  }

  if (elNew && dlg && dlg.showModal) {
    elNew.addEventListener('click', function () {
      inTitle.value = '';
      inFen.value = '';
      inNote.value = '';
      newErr.textContent = '';
      dlg.showModal();
      setTimeout(function () { try { inTitle.focus(); } catch (e) {} }, 30);
    });
    if (cancelNew) cancelNew.addEventListener('click', function () { dlg.close(); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var title = inTitle.value.trim();
      var fen = inFen.value.trim();
      var note = inNote.value.trim();
      if (!title && !note && !fen) { newErr.textContent = 'اكتب عنوان أو ملاحظة الأول.'; return; }
      if (fen && !validFen(fen)) { newErr.textContent = 'نص FEN مش صحيح. اتأكد إنه ٨ صفوف ومكتوب صح.'; return; }
      S.add({
        title: title || 'دراسة بدون عنوان',
        note: note,
        fen: fen,
        type: fen ? 'position' : 'note',
        source: '/studies',
        sourceName: 'دراساتي'
      }).then(function () {
        dlg.close();
        msg('اتحفظت الدراسة على جهازك.', 'ok');
        render();
      }).catch(function (err) {
        if (err && err.code === 'study-limit' && window.SCEntitlement) {
          newErr.textContent = window.SCEntitlement.limitMessage('study', err.info) + ' — الاشتراك بيفتح الإضافة بلا حد.';
          return;
        }
        newErr.textContent = 'المتصفح مش سامح بالحفظ على الجهاز.';
      });
    });
  }

  window.addEventListener(S.CHANGE_EVENT, function () { render(); });
  render();
})();
