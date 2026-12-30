(function () {
  'use strict';
  var EN = document.documentElement.lang === 'en';
  var $ = function (id) { return document.getElementById(id); };
  var KEY = EN ? 'shatranj-book-studio-live-en-v1' : 'shatranj-book-studio-live-ar-v1';
  var MAX = 200;
  var library = [];
  var projects = [];
  var activeId = '';
  var chapters = [];
  var editing = -1;

  function T(ar, en) { return EN ? en : ar; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function status(msg) { $('bsStatus').textContent = msg; }
  function uid() { return 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  function fields() {
    return ['bsTitle', 'bsSubtitle', 'bsAuthor', 'bsEdition', 'bsDescription', 'bsDedication', 'bsIntroduction', 'bsConclusion', 'bsReferences', 'bsLang', 'bsSize', 'bsMargin', 'bsHeader', 'bsDiagram'];
  }
  function readMeta() {
    var m = {};
    fields().forEach(function (id) { m[id] = $(id).value; });
    return m;
  }
  function writeMeta(m) {
    m = m || {};
    fields().forEach(function (id) {
      if (typeof m[id] === 'string') $(id).value = m[id];
    });
  }
  function bookLang() { return $('bsLang').value === 'en' ? 'en' : 'ar'; }
  function bookDir() { return bookLang() === 'en' ? 'ltr' : 'rtl'; }
  function siteUrl(rel) {
    var path = location.pathname || '/';
    var root = '/';
    var marker = '/shatranj/';
    var at = path.indexOf(marker);
    if (at >= 0) root = path.slice(0, at + marker.length);
    else if (path === '/shatranj') root = '/shatranj/';
    else if (/\/en(?:\/|$)/.test(path)) root = path.replace(/\/en(?:\/.*)?$/, '/') || '/';
    else root = path.replace(/\/[^/]*$/, '/') || '/';
    return root + String(rel || '').replace(/^\/+/, '');
  }

  function normalizeDraft(text) {
    return String(text || '').replace(/\\n/g, '\n').replace(/\r/g, '');
  }
  function validFen(fen) {
    var parts = String(fen || '').trim().split(/\s+/);
    if (parts.length < 2) return false;
    var rows = parts[0].split('/');
    if (rows.length !== 8 || !/^[wb]$/.test(parts[1])) return false;
    for (var i = 0; i < 8; i++) {
      var n = 0;
      for (var j = 0; j < rows[i].length; j++) {
        var ch = rows[i][j];
        if (/[1-8]/.test(ch)) n += Number(ch);
        else if (/[prnbqkPRNBQK]/.test(ch)) n += 1;
        else return false;
      }
      if (n !== 8) return false;
    }
    return true;
  }
  function boardFromFen(fen) {
    var rows = fen.split(/\s+/)[0].split('/');
    var board = [];
    rows.forEach(function (row) {
      for (var i = 0; i < row.length; i++) {
        var ch = row[i];
        if (/[1-8]/.test(ch)) { for (var k = 0; k < Number(ch); k++) board.push(''); }
        else board.push(ch);
      }
    });
    return board;
  }
  var GLYPH = { K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘', P: '♙', k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
  function diagramHtml(fen, caption, sideNote) {
    if (!validFen(fen)) return '';
    var board = boardFromFen(fen);
    var side = fen.split(/\s+/)[1];
    var sideText = sideNote || (bookLang() === 'en'
      ? (side === 'b' ? 'Black to move' : 'White to move')
      : (side === 'b' ? 'الدور للأسود' : 'الدور للأبيض'));
    var html = '<figure class="bs-diagram"><div class="bs-board" role="img" aria-label="' + esc(caption || sideText) + '">';
    var r, c, idx, piece, dark;
    for (r = 0; r < 8; r++) {
      html += '<span class="coord">' + (8 - r) + '</span>';
      for (c = 0; c < 8; c++) {
        idx = r * 8 + c;
        piece = board[idx];
        dark = (r + c) % 2 === 1;
        html += '<span class="sq ' + (dark ? 'dark' : 'light') + '">' + (piece ? GLYPH[piece] : '') + '</span>';
      }
    }
    html += '<span class="coord"></span>';
    'abcdefgh'.split('').forEach(function (f) { html += '<span class="coord">' + f + '</span>'; });
    html += '</div><figcaption class="bs-caption"><span class="bs-side">' + esc(sideText) + '</span>' + (caption ? esc(caption) : '') + '</figcaption></figure>';
    return html;
  }

  function inlineFormat(text) {
    return esc(text)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/`([^`]+)`/g, '<code class="bs-ltr" dir="ltr">$1</code>');
  }
  function formatBody(text) {
    var lines = normalizeDraft(text).split('\n');
    var out = [];
    var list = [];
    function flush() {
      if (!list.length) return;
      out.push('<ul>' + list.map(function (x) { return '<li>' + inlineFormat(x) + '</li>'; }).join('') + '</ul>');
      list = [];
    }
    lines.forEach(function (raw) {
      var line = raw.trim();
      var diagram = line.match(/^\[\[diagram:([^|\]]+)(?:\|([^\]]*))?\]\]$/);
      if (!line) { flush(); return; }
      if (diagram) {
        flush();
        var fen = diagram[1].trim();
        var cap = (diagram[2] || '').trim();
        out.push(diagramHtml(fen, cap));
        return;
      }
      var heading = line.match(/^(#{1,3})\s+(.+)$/);
      var bullet = line.match(/^[-*]\s+(.+)$/);
      if (heading) {
        flush();
        var level = heading[1].length + 1;
        out.push('<h' + level + '>' + inlineFormat(heading[2]) + '</h' + level + '>');
      } else if (bullet) list.push(bullet[1]);
      else { flush(); out.push('<p>' + inlineFormat(line) + '</p>'); }
    });
    flush();
    return out.join('');
  }

  var PIECE = { '♔': 'K', '♕': 'Q', '♖': 'R', '♗': 'B', '♘': 'N', '♙': 'P', '♚': 'k', '♛': 'q', '♜': 'r', '♝': 'b', '♞': 'n', '♟': 'p' };
  function fenFromBoard(el) {
    var squares = el.querySelectorAll('.enc-sq, .sq');
    if (squares.length !== 64) return '';
    var rows = [];
    for (var r = 0; r < 8; r++) {
      var empty = 0, row = '';
      for (var c = 0; c < 8; c++) {
        var cell = squares[r * 8 + c];
        var text = (cell.textContent || '').trim();
        var piece = PIECE[text] || '';
        if (!piece && /^[KQRBNP]$/.test(text)) piece = cell.querySelector('.wp') ? text : text.toLowerCase();
        if (!piece) empty++;
        else { if (empty) { row += empty; empty = 0; } row += piece; }
      }
      if (empty) row += empty;
      rows.push(row);
    }
    return rows.join('/') + ' w - - 0 1';
  }
  function textOf(node) {
    return String(node.textContent || '').replace(/\s+/g, ' ').trim();
  }
  function extractStructured(doc) {
    doc.querySelectorAll('script,style,nav,header,footer,aside,noscript,form,.sidebar,.site-nav,.navbar,.ln-nav,.enc-hide').forEach(function (n) { n.remove(); });
    var root = doc.querySelector('main') || doc.querySelector('article') || doc.body;
    var lines = [];
    var h1 = root.querySelector('h1');
    function walk(node) {
      if (!node || node.nodeType !== 1) return;
      var tag = node.tagName;
      if (node.matches && node.matches('[data-fen]')) {
        var fen = node.getAttribute('data-fen');
        var cap = node.getAttribute('aria-label') || node.getAttribute('data-caption') || '';
        if (validFen(fen)) lines.push('[[diagram:' + fen + '|' + cap.replace(/\|/g, ' ') + ']]');
        return;
      }
      if (node.matches && node.matches('[data-fens]')) {
        var fens = [];
        try { fens = JSON.parse(node.getAttribute('data-fens') || '[]'); } catch (e) { fens = []; }
        var sans = [];
        try { sans = JSON.parse(node.getAttribute('data-sans') || '[]'); } catch (e2) { sans = []; }
        fens.forEach(function (fen, i) {
          if (!validFen(fen)) return;
          var cap = i === 0 ? T('وضع البداية', 'Starting position') : (sans[i - 1] ? String(sans[i - 1]) : '');
          lines.push('[[diagram:' + fen + '|' + cap.replace(/\|/g, ' ') + ']]');
        });
        return;
      }
      if (node.classList && node.classList.contains('enc-by')) return;
      if (node.classList && node.classList.contains('enc-board') && !node.classList.contains('pgn-board')) {
        var built = fenFromBoard(node);
        var label = node.getAttribute('aria-label') || '';
        if (built) lines.push('[[diagram:' + built + '|' + label.replace(/\|/g, ' ') + ']]');
        return;
      }
      if (/^H[1-6]$/.test(tag)) {
        var ht = textOf(node);
        if (ht && node !== h1) lines.push((tag === 'H2' ? '## ' : '### ') + ht);
        return;
      }
      if (tag === 'P' || tag === 'LI') {
        var pt = textOf(node);
        if (pt && !/^(العودة|Back to|←)/.test(pt) && !/المحتوى أصلي مكتوب لهذا الموقع|All rights reserved|Original content written for this site/.test(pt)) {
        var prev = lines.length ? lines[lines.length - 1] : '';
        var prevCap = prev.indexOf('[[diagram:') === 0 ? prev.replace(/^\[\[diagram:[^|]*\|/, '').replace(/\]\]$/, '') : '';
        if (pt !== prevCap) lines.push((tag === 'LI' ? '- ' : '') + pt);
      }
        return;
      }
      if (tag === 'UL' || tag === 'OL' || tag === 'DIV' || tag === 'SECTION' || tag === 'ARTICLE' || tag === 'MAIN' || tag === 'FIGURE') {
        Array.prototype.forEach.call(node.children, walk);
      }
    }
    Array.prototype.forEach.call(root.children, walk);
    var body = lines.join('\n\n').replace(/\n{3,}/g, '\n\n').trim();
    body = body.replace(/([^\n])(المصدر:|Source:)/g, '$1\n\n$2');
    return { title: h1 ? textOf(h1) : '', body: body };
  }

  function renderLibrary() {
    var q = ($('bsSearch').value || '').toLowerCase();
    var list = $('bsLibrary');
    list.replaceChildren();
    var shown = 0;
    library.forEach(function (item) {
      if (q && (item.title + ' ' + item.group).toLowerCase().indexOf(q) < 0) return;
      if (shown >= 160) return;
      shown++;
      var row = document.createElement('article');
      row.className = 'bs-source';
      var info = document.createElement('div');
      var strong = document.createElement('strong');
      strong.textContent = item.title;
      var small = document.createElement('small');
      small.textContent = item.group;
      info.append(strong, small);
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bs-btn';
      var added = chapters.some(function (c) { return c.sourcePath === item.path; });
      btn.textContent = added ? T('مضاف', 'Added') : T('إضافة', 'Add');
      btn.disabled = added;
      btn.addEventListener('click', function () { addSource(item, btn); });
      row.append(info, btn);
      list.append(row);
    });
    $('bsLibCount').textContent = library.length + T(' مادة', ' items');
  }
  function renderChapters() {
    var root = $('bsChapters');
    root.replaceChildren();
    $('bsChapterCount').textContent = String(chapters.length);
    if (!chapters.length) {
      var empty = document.createElement('p');
      empty.textContent = T('أضف فصولًا من المكتبة أو أنشئ فصلًا خاصًا.', 'Add chapters from the library or create a custom chapter.');
      root.append(empty);
      return;
    }
    chapters.forEach(function (c, i) {
      var row = document.createElement('article');
      row.className = 'bs-chapter';
      var info = document.createElement('div');
      var strong = document.createElement('strong');
      strong.textContent = (i + 1) + '. ' + c.title;
      var small = document.createElement('small');
      var st = c.editorialStatus === 'approved' ? T('معتمد', 'Approved') : c.editorialStatus === 'review' ? T('قيد المراجعة', 'In review') : T('مسودة', 'Draft');
      small.textContent = st + (c.custom ? T(' · فصل خاص', ' · custom chapter') : T(' · من الموسوعة', ' · from the encyclopedia'));
      info.append(strong, small);
      var actions = document.createElement('div');
      actions.className = 'bs-row';
      [['edit', T('تحرير', 'Edit')], ['up', T('أعلى', 'Up')], ['down', T('أسفل', 'Down')], ['del', T('حذف', 'Delete')]].forEach(function (pair) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'bs-btn';
        b.textContent = pair[1];
        b.addEventListener('click', function () {
          if (pair[0] === 'edit') openEditor(i);
          if (pair[0] === 'up' && i) { var t = chapters[i - 1]; chapters[i - 1] = chapters[i]; chapters[i] = t; refresh(); }
          if (pair[0] === 'down' && i < chapters.length - 1) { var u = chapters[i + 1]; chapters[i + 1] = chapters[i]; chapters[i] = u; refresh(); }
          if (pair[0] === 'del') { chapters.splice(i, 1); refresh(); }
        });
        actions.append(b);
      });
      row.append(info, actions);
      root.append(row);
    });
  }
  function refresh() { renderChapters(); renderLibrary(); save(true); }

  function addSource(item, btn) {
    if (chapters.length >= MAX) { status(T('بلغت الحد الأقصى للفصول.', 'Chapter limit reached.')); return; }
    btn.disabled = true;
    btn.textContent = T('جارٍ الاستخراج', 'Extracting');
    fetch(siteUrl(item.path)).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.text();
    }).then(function (html) {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var extracted = extractStructured(doc);
      if ((extracted.body || '').length < 40) throw new Error(T('النص المستخرج قصير.', 'Extracted text is too short.'));
      chapters.push({
        id: uid(),
        title: extracted.title || item.title,
        body: extracted.body,
        sourcePath: item.path,
        custom: false,
        editorialStatus: 'draft',
        reviewer: '',
        reviewNote: '',
        rightsNote: ''
      });
      refresh();
      status(T('أُضيف الفصل مع عناوينه وفقراته ورقعاته.', 'Chapter added with headings, paragraphs, and diagrams.'));
    }).catch(function (err) {
      btn.disabled = false;
      btn.textContent = T('إضافة', 'Add');
      status(T('تعذر الاستخراج: ', 'Could not extract: ') + err.message);
    });
  }

  function openEditor(index) {
    editing = index;
    var c = index >= 0 ? chapters[index] : { title: '', body: '', editorialStatus: 'draft', reviewer: '', reviewNote: '', rightsNote: '' };
    $('bsChapterTitle').value = c.title || '';
    $('bsChapterBody').value = normalizeDraft(c.body || '');
    $('bsChapterStatus').value = c.editorialStatus || 'draft';
    $('bsChapterReviewer').value = c.reviewer || '';
    $('bsChapterNote').value = c.reviewNote || '';
    $('bsChapterRights').value = c.rightsNote || '';
    $('bsChapterPgn').value = '';
    $('bsDialog').showModal();
  }
  function saveChapter(ev) {
    ev.preventDefault();
    var title = $('bsChapterTitle').value.trim();
    var body = normalizeDraft($('bsChapterBody').value).trim();
    if (!title || !body) return;
    var data = {
      title: title,
      body: body,
      editorialStatus: $('bsChapterStatus').value,
      reviewer: $('bsChapterReviewer').value.trim(),
      reviewNote: $('bsChapterNote').value.trim(),
      rightsNote: $('bsChapterRights').value.trim(),
      custom: true
    };
    if (editing >= 0) Object.assign(chapters[editing], data);
    else chapters.push(Object.assign({ id: uid(), sourcePath: '' }, data));
    $('bsDialog').close();
    refresh();
  }
  function importPgn(all) {
    var raw = $('bsChapterPgn').value.trim();
    if (!raw || !window.PGNLib) { status(T('ألصق مباراة PGN أولًا.', 'Paste a PGN game first.')); return; }
    var games = window.PGNLib.splitGames(raw);
    var made = [];
    games.forEach(function (text) {
      var g;
      try { g = window.PGNLib.load(text); } catch (e) { return; }
      if (!g || g.error || !g.moves || !g.moves.length) return;
      var tags = g.tags || {};
      var lines = [];
      lines.push(T('الأبيض: ', 'White: ') + (tags.White || ''));
      lines.push(T('الأسود: ', 'Black: ') + (tags.Black || ''));
      lines.push(T('النتيجة: ', 'Result: ') + (g.result || tags.Result || '*'));
      lines.push('');
      for (var i = 0; i < g.moves.length; i += 2) {
        lines.push((Math.floor(i / 2) + 1) + '. `' + g.moves[i].san + '`' + (g.moves[i + 1] ? ' `' + g.moves[i + 1].san + '`' : ''));
      }
      if (g.startFen && validFen(g.startFen)) lines.push('[[diagram:' + g.startFen + '|' + T('وضع البداية', 'Starting position') + ']]');
      made.push({
        id: uid(),
        title: (tags.White || T('الأبيض', 'White')) + ' — ' + (tags.Black || T('الأسود', 'Black')),
        body: lines.join('\n'),
        custom: true,
        sourcePath: '',
        editorialStatus: 'draft'
      });
    });
    if (!made.length) { status(T('لا توجد مباراة صالحة.', 'No valid game found.')); return; }
    if (all) {
      made.slice(0, MAX - chapters.length).forEach(function (c) { chapters.push(c); });
      $('bsDialog').close();
      refresh();
    } else {
      $('bsChapterTitle').value = made[0].title;
      $('bsChapterBody').value = made[0].body;
    }
    status(T('تم تحويل المباراة بعد التحقق من النقلات.', 'The game was converted after the moves were checked.'));
  }

  function persist() {
    var p = projects.filter(function (x) { return x.id === activeId; })[0];
    if (p) {
      p.metadata = readMeta();
      p.chapters = chapters;
      p.name = $('bsTitle').value.trim() || T('كتاب دون عنوان', 'Untitled book');
    }
    localStorage.setItem(KEY, JSON.stringify({ version: 1, activeId: activeId, projects: projects }));
  }
  function save(silent) {
    try { persist(); status(silent ? T('محفوظ', 'Saved') : T('حُفظ المشروع على هذا الجهاز.', 'Project saved on this device.')); }
    catch (e) { status(T('تعذر الحفظ المحلي.', 'Local save failed.')); }
  }
  function renderProjects() {
    var sel = $('bsProject');
    sel.replaceChildren();
    projects.forEach(function (p) {
      var o = document.createElement('option');
      o.value = p.id;
      o.textContent = p.name || T('كتاب', 'Book');
      sel.append(o);
    });
    sel.value = activeId;
  }
  function apply(p) {
    activeId = p.id;
    writeMeta(p.metadata);
    chapters = Array.isArray(p.chapters) ? p.chapters : [];
    renderProjects();
    renderChapters();
    renderLibrary();
  }
  function restore() {
    try {
      var saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (saved && Array.isArray(saved.projects) && saved.projects.length) {
        projects = saved.projects.slice(0, 50);
        activeId = saved.activeId;
      }
    } catch (e) { projects = []; }
    if (!projects.length) {
      projects = [{ id: uid(), name: T('كتاب جديد', 'New book'), metadata: {}, chapters: [] }];
      activeId = projects[0].id;
    }
    var active = projects.filter(function (p) { return p.id === activeId; })[0] || projects[0];
    apply(active);
  }

  function preflight() {
    var issues = [];
    var warnings = [];
    if (!$('bsTitle').value.trim()) issues.push(T('عنوان الكتاب مطلوب.', 'Book title is required.'));
    if (!chapters.length) issues.push(T('لا توجد فصول.', 'There are no chapters.'));
    chapters.forEach(function (c, i) {
      var n = T('الفصل ', 'Chapter ') + (i + 1);
      if (c.editorialStatus !== 'approved') warnings.push(n + T(': لم يُعتمد بعد، وستظهر علامة المسودة.', ': not approved yet, so the draft mark will print.'));
      if (!c.rightsNote) warnings.push(n + T(': بيان الحقوق غير مكتمل.', ': rights note is incomplete.'));
      var diagrams = String(c.body || '').match(/\[\[diagram:([^|\]]+)/g) || [];
      diagrams.forEach(function (d) {
        var fen = d.replace('[[diagram:', '');
        if (!validFen(fen)) issues.push(n + T(': وضعية غير سليمة.', ': invalid position.'));
      });
    });
    var box = $('bsPreflight');
    box.replaceChildren();
    var h = document.createElement('strong');
    h.textContent = issues.length ? T('توجد موانع', 'Blocking issues') : T('لا موانع ظاهرة', 'No blocking issues');
    box.append(h);
    [issues, warnings].forEach(function (list) {
      var ul = document.createElement('ul');
      list.forEach(function (item) {
        var li = document.createElement('li');
        li.textContent = item;
        ul.append(li);
      });
      box.append(ul);
    });
    return issues;
  }

  function supportsTargetCounter() {
    try { return !!(window.CSS && CSS.supports && CSS.supports('content', 'target-counter(attr(href), page)')); }
    catch (e) { return false; }
  }
  function pageSizeCss() {
    var size = $('bsSize').value;
    if (size === 'a5') return 'A5';
    if (size === '6x9') return '6in 9in';
    return 'A4';
  }
  function marginMm() {
    var n = Number($('bsMargin').value);
    if (!isFinite(n) || n < 8) n = 16;
    if (n > 30) n = 30;
    return n;
  }
  function buildPrint() {
    var lang = bookLang();
    var dir = bookDir();
    var approvedAll = chapters.every(function (c) { return c.editorialStatus === 'approved'; });
    var title = $('bsTitle').value.trim() || T('كتاب شطرنج', 'Chess book');
    var root = $('bs-print-root');
    var toc = chapters.map(function (c, i) {
      return '<li><a href="#bs-ch-' + i + '"><span>' + esc(c.title) + '</span><span class="bs-page-fallback" data-page-for="bs-ch-' + i + '"></span></a></li>';
    }).join('');
    var draftMark = approvedAll ? '' : '<div class="bs-watermark">' + (lang === 'en' ? 'DRAFT' : 'مسودة') + '</div>';
    var html = '<div class="bs-print' + (supportsTargetCounter() ? ' supports-target' : ' no-target-counter') + '" dir="' + dir + '" lang="' + lang + '" style="--bs-diagram:' + esc($('bsDiagram').value) + 'mm">';
    html += '<section class="bs-print-cover"><div>' + (lang === 'en' ? 'Shatranj Encyclopedia' : 'موسوعة الشطرنج') + '</div><h1>' + esc(title) + '</h1><p>' + esc($('bsSubtitle').value) + '</p><p>' + esc($('bsDescription').value) + '</p><p>' + esc($('bsAuthor').value) + '<br>' + esc($('bsEdition').value) + '</p></section>';
    if ($('bsDedication').value.trim()) html += '<section class="bs-print-front">' + draftMark + '<h2>' + (lang === 'en' ? 'Dedication' : 'الإهداء') + '</h2>' + formatBody($('bsDedication').value) + '</section>';
    if ($('bsIntroduction').value.trim()) html += '<section class="bs-print-front">' + draftMark + '<h2>' + (lang === 'en' ? 'Introduction' : 'المقدمة') + '</h2>' + formatBody($('bsIntroduction').value) + '</section>';
    html += '<section class="bs-print-toc">' + draftMark + '<h2>' + (lang === 'en' ? 'Contents' : 'فهرس المحتويات') + '</h2><ol class="bs-toc">' + toc + '</ol></section>';
    chapters.forEach(function (c, i) {
      html += '<section class="bs-print-chapter" id="bs-ch-' + i + '">' + draftMark;
      if ($('bsHeader').value === 'yes') html += '<div class="bs-runhead">' + esc(title) + (approvedAll ? '' : (lang === 'en' ? ' · DRAFT' : ' · مسودة')) + '</div>';
      html += '<h2>' + (i + 1) + '. ' + esc(c.title) + '</h2>' + formatBody(c.body) + '</section>';
    });
    if ($('bsConclusion').value.trim()) html += '<section class="bs-print-front">' + draftMark + '<h2>' + (lang === 'en' ? 'Conclusion' : 'الخاتمة') + '</h2>' + formatBody($('bsConclusion').value) + '</section>';
    var refs = normalizeDraft($('bsReferences').value).split('\n').map(function (x) { return x.trim(); }).filter(Boolean);
    if (refs.length) {
      html += '<section class="bs-print-refs">' + draftMark + '<h2>' + (lang === 'en' ? 'References' : 'المراجع') + '</h2><ol>' + refs.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol></section>';
    }
    html += '</div>';
    root.innerHTML = html;
    var style = $('bsPageStyle');
    if (!style) {
      style = document.createElement('style');
      style.id = 'bsPageStyle';
      document.head.appendChild(style);
    } else {
      document.head.appendChild(style);
    }
    var m = marginMm();
    style.textContent = '@page{size:' + pageSizeCss() + ';margin:' + m + 'mm;@bottom-center{content:counter(page);font-size:9pt;color:#444}}@media print{html[data-jqt] body:not(#_nx),html[data-jqt="digital"] body:not(#_nx),html[data-jqt][data-theme] body,html body,#bs-print-root,.bs-print{background:#fff!important;background-image:none!important;background-color:#fff!important;color:#111!important}#bs-print-root p,#bs-print-root li,#bs-print-root h1,#bs-print-root h2,#bs-print-root h3,#bs-print-root a,#bs-print-root figcaption{color:#111!important}#bs-print-root .light{background:#f3ead7!important;color:#1a1a1a!important}#bs-print-root .dark{background:#b7a48a!important;color:#1a1a1a!important}}';
    return root;
  }
  function pageBox() {
    var size = $('bsSize').value;
    var margin = marginMm();
    var width = size === 'a5' ? 148 : size === '6x9' ? 152.4 : 210;
    var height = size === 'a5' ? 210 : size === '6x9' ? 228.6 : 297;
    return { width: width - margin * 2, height: height - margin * 2 };
  }
  function mmToPx(mm) {
    var probe = document.createElement('div');
    probe.className = 'bs-measure-probe';
    probe.style.cssText = 'position:absolute;left:-9999px;top:0;height:' + mm + 'mm;width:1mm;display:block;';
    document.body.appendChild(probe);
    var px = probe.getBoundingClientRect().height;
    probe.remove();
    return px;
  }
  function blockHeight(el) {
    var style = window.getComputedStyle(el);
    var rect = el.getBoundingClientRect();
    return rect.height + (parseFloat(style.marginTop) || 0) + (parseFloat(style.marginBottom) || 0);
  }
  function unbreakable(el) {
    return el.classList.contains('bs-diagram') || /^H[1-6]$/.test(el.tagName);
  }
  function measurePrintPages() {
    var root = $('bs-print-root');
    var box = pageBox();
    var pageH = mmToPx(box.height) * 1.02;
    var page = 1;
    var y = 0;
    var starts = {};
    function breakPage() {
      if (y > 0) { page += 1; y = 0; }
    }
    function place(height, keepTogether) {
      if (height <= 0) return page;
      if (keepTogether && y > 0 && y + height > pageH) breakPage();
      var start = page;
      var left = height;
      var guard = 0;
      while (left > 0.5 && guard < 400) {
        guard += 1;
        var room = pageH - y;
        if (!(pageH > 1)) return page;
        if (room < 1) { breakPage(); room = pageH; }
        if (left <= room) { y += left; left = 0; }
        else { left -= room; page += 1; y = 0; }
      }
      return start;
    }
    var sections = root.querySelectorAll('.bs-print-cover, .bs-print-front, .bs-print-toc, .bs-print-chapter, .bs-print-refs');
    sections.forEach(function (section, index) {
      if (index > 0) breakPage();
      if (section.classList.contains('bs-print-chapter')) starts[section.id] = page;
      var kids = section.children;
      if (!kids.length) {
        place(section.getBoundingClientRect().height, false);
        return;
      }
      var prevBottom = 0;
      for (var i = 0; i < kids.length; i++) {
        if (kids[i].classList.contains('bs-watermark')) continue;
        var top = kids[i].offsetTop;
        var gap = Math.max(0, top - prevBottom);
        if (gap) place(gap, false);
        place(kids[i].offsetHeight, unbreakable(kids[i]));
        prevBottom = top + kids[i].offsetHeight;
      }
    });
    return starts;
  }
  function fillFallbackPages() {
    var root = $('bs-print-root');
    var print = root.querySelector('.bs-print');
    if (!print) return;
    document.body.classList.add('bs-measuring');
    root.style.display = 'block';
    root.style.position = 'absolute';
    root.style.left = '-12000px';
    root.style.width = pageBox().width + 'mm';
    var previous = '';
    for (var pass = 0; pass < 6; pass++) {
      var starts = measurePrintPages();
      var signature = '';
      chapters.forEach(function (c, i) {
        var slot = root.querySelector('[data-page-for="bs-ch-' + i + '"]');
        var n = starts['bs-ch-' + i] || '';
        if (slot) slot.textContent = String(n);
        signature += n + ',';
      });
      if (signature === previous) break;
      previous = signature;
    }
    root.style.display = '';
    root.style.position = '';
    root.style.left = '';
    root.style.width = '';
    document.body.classList.remove('bs-measuring');
    if (!supportsTargetCounter()) {
      print.classList.add('no-target-counter');
      status(T('أرقام الفهرس قيست بعد تخطيط الطباعة. في Chrome 109 راجع الأرقام في المعاينة إذا اختلفت صفحة واحدة.', 'Contents page numbers were measured after print layout. In Chrome 109, check the preview if a number differs by one page.'));
    }
  }
  function printBook() {
    var issues = preflight();
    if (issues.length) { status(T('أُوقفت الطباعة بسبب موانع الفحص.', 'Printing stopped because preflight found blocking issues.')); return; }
    buildPrint();
    document.body.classList.add('bs-printing');
    fillFallbackPages();
    window.print();
  }

  function download(data, name) {
    var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
  }
  function importProject(file) {
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var d = JSON.parse(reader.result);
        if (!d || d.format !== 'shatranj-book-project' || !Array.isArray(d.chapters)) throw new Error('format');
        d.chapters.forEach(function (c) {
          if (!c || typeof c.title !== 'string' || typeof c.body !== 'string') throw new Error('chapter');
          c.body = normalizeDraft(c.body);
          c.title = String(c.title).slice(0, 240);
        });
        writeMeta(d.metadata || {});
        chapters = d.chapters.slice(0, MAX);
        refresh();
        status(T('استُورد المشروع.', 'Project imported.'));
      } catch (e) { status(T('ملف المشروع غير صالح.', 'The project file is not valid.')); }
    };
    reader.readAsText(file);
  }

  function bind() {
    $('bsSearch').addEventListener('input', renderLibrary);
    $('bsAdd').addEventListener('click', function () { openEditor(-1); });
    $('bsForm').addEventListener('submit', saveChapter);
    $('bsClose').addEventListener('click', function () { $('bsDialog').close(); });
    $('bsPgnOne').addEventListener('click', function () { importPgn(false); });
    $('bsPgnAll').addEventListener('click', function () { importPgn(true); });
    $('bsSave').addEventListener('click', function () { save(false); });
    $('bsExport').addEventListener('click', function () {
      download({ format: 'shatranj-book-project', version: 2, metadata: readMeta(), chapters: chapters }, 'shatranj-book-project.json');
    });
    $('bsImport').addEventListener('change', function (e) { if (e.target.files[0]) importProject(e.target.files[0]); e.target.value = ''; });
    $('bsBackup').addEventListener('click', function () {
      save(true);
      download({ format: 'shatranj-book-library', version: 1, activeId: activeId, projects: projects }, 'shatranj-book-library-backup.json');
    });
    $('bsRestore').addEventListener('change', function (e) {
      var file = e.target.files[0];
      e.target.value = '';
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var d = JSON.parse(reader.result);
          if (!d || d.format !== 'shatranj-book-library' || !Array.isArray(d.projects) || !d.projects.length) throw new Error('bad');
          projects = d.projects.slice(0, 50);
          activeId = d.activeId || projects[0].id;
          apply(projects.filter(function (p) { return p.id === activeId; })[0] || projects[0]);
          save(true);
          status(T('استُعيدت مكتبة الكتب.', 'Book library restored.'));
        } catch (err) { status(T('النسخة الاحتياطية غير صالحة.', 'The backup is not valid.')); }
      };
      reader.readAsText(file);
    });
    $('bsNew').addEventListener('click', function () {
      save(true);
      var p = { id: uid(), name: T('كتاب جديد', 'New book'), metadata: { bsLang: EN ? 'en' : 'ar', bsSize: 'a4', bsMargin: '16', bsHeader: 'yes', bsDiagram: '92' }, chapters: [] };
      projects.push(p);
      apply(p);
      save(true);
    });
    $('bsProject').addEventListener('change', function () {
      save(true);
      var p = projects.filter(function (x) { return x.id === $('bsProject').value; })[0];
      if (p) apply(p);
    });
    $('bsCheck').addEventListener('click', preflight);
    $('bsPrint').addEventListener('click', printBook);
    fields().forEach(function (id) { $(id).addEventListener('input', function () { status(T('تغييرات غير محفوظة', 'Unsaved changes')); }); });
  }

  restore();
  if (!$('bsLang').value) $('bsLang').value = EN ? 'en' : 'ar';
  if (!$('bsSize').value) $('bsSize').value = 'a4';
  if (!$('bsMargin').value) $('bsMargin').value = '16';
  if (!$('bsHeader').value) $('bsHeader').value = 'yes';
  if (!$('bsDiagram').value) $('bsDiagram').value = '92';
  bind();
  fetch(siteUrl(EN ? 'book-library-en.json' : 'book-library-ar.json')).then(function (r) { return r.json(); }).then(function (data) {
    library = Array.isArray(data.items) ? data.items : [];
    renderLibrary();
  }).catch(function () { status(T('تعذر تحميل مكتبة المواد.', 'Could not load the source library.')); });
  if (!supportsTargetCounter()) {
    $('bsBrowserNote').textContent = T('متصفحك لا يدعم target-counter لأرقام الفهرس. سيُستخدم تقدير احتياطي، وقد تختلف الأرقام قليلًا عن الطباعة النهائية في Chrome 109.', 'Your browser does not support target-counter for contents page numbers. A fallback estimate will be used, and numbers may differ slightly from the final print in Chrome 109.');
  } else {
    $('bsBrowserNote').textContent = T('أرقام الفهرس تُؤخذ من ترقيم الصفحات عند الطباعة.', 'Contents page numbers come from print pagination.');
  }
})();
