/* studies-db.js — مخزن «دراساتي» المشترك بين صفحة /studies وزرّ الحفظ في صفحات الموسوعة.
   التخزين على جهاز المستخدم: IndexedDB، ولو المتصفح رافض، localStorage كخطة بديلة.
   مفيش خادم ومفيش مزامنة بين الأجهزة — كل حاجة محلية. */
(function (global) {
  'use strict';

  var DB_NAME = 'sami-studies';
  var DB_VERSION = 1;
  var STORE = 'studies';
  var LS_KEY = 'sami.studies.v1';
  var CHANGE_EVENT = 'sami-studies-changed';

  var dbPromise = null;
  var useLS = false;

  function makeId() {
    return 'st_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
  }

  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise(function (resolve, reject) {
      if (!global.indexedDB) { reject(new Error('no-indexeddb')); return; }
      var req;
      try { req = global.indexedDB.open(DB_NAME, DB_VERSION); } catch (e) { reject(e); return; }
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains(STORE)) {
          var os = db.createObjectStore(STORE, { keyPath: 'id' });
          os.createIndex('createdAt', 'createdAt', { unique: false });
        }
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error || new Error('idb-open-failed')); };
      req.onblocked = function () { reject(new Error('idb-blocked')); };
    });
    dbPromise.catch(function () { useLS = true; });
    return dbPromise;
  }

  /* ---------- localStorage fallback ---------- */
  function lsRead() {
    try {
      var raw = global.localStorage.getItem(LS_KEY);
      var list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch (e) { return []; }
  }
  function lsWrite(list) {
    try { global.localStorage.setItem(LS_KEY, JSON.stringify(list)); return true; } catch (e) { return false; }
  }

  function notify() {
    try { global.dispatchEvent(new CustomEvent(CHANGE_EVENT)); } catch (e) {}
  }

  function validFen(fen) {
    if (typeof fen !== 'string' || fen.length > 100) return false;
    var parts = fen.trim().split(/\\s+/);
    if (parts.length < 4 || parts.length > 6 || !/^[wb]$/.test(parts[1]) ||
        !/^(K?Q?k?q?|-)$/.test(parts[2]) || !/^(?:-|[a-h][36])$/.test(parts[3])) return false;
    var rows = parts[0].split('/');
    if (rows.length !== 8) return false;
    for (var r = 0; r < 8; r++) {
      var width = 0;
      for (var i = 0; i < rows[r].length; i++) {
        var ch = rows[r][i];
        if (/[1-8]/.test(ch)) width += Number(ch);
        else if (/[prnbqkPRNBQK]/.test(ch)) width++;
        else return false;
      }
      if (width !== 8) return false;
    }
    return true;
  }

  function cleanString(value, max, fallback) {
    return typeof value === 'string' ? value.slice(0, max) : (fallback || '');
  }

  function normalize(rec) {
    if (!rec || typeof rec !== 'object' || Array.isArray(rec)) throw new Error('bad-record');
    var fen = cleanString(rec.fen, 100).trim();
    if (fen && !validFen(fen)) throw new Error('bad-fen');
    var now = new Date().toISOString();
    var out = {
      id: rec && rec.id ? String(rec.id) : makeId(),
      title: cleanString(rec.title, 120, 'دراسة بدون عنوان') || 'دراسة بدون عنوان',
      note: cleanString(rec.note, 4000),
      fen: fen,
      pgn: cleanString(rec.pgn, 20000),
      line: cleanString(rec.line, 400),
      type: ['analysis', 'review', 'position', 'note'].indexOf(rec.type) >= 0 ? rec.type : 'position',
      source: cleanString(rec.source, 120),
      sourceName: cleanString(rec.sourceName, 120),
      createdAt: cleanString(rec.createdAt, 40, now) || now,
      updatedAt: cleanString(rec.updatedAt, 40, now) || now
    };
    return out;
  }

  function tx(mode) {
    return openDB().then(function (db) {
      return db.transaction(STORE, mode).objectStore(STORE);
    });
  }

  function add(rec, opts) {
    opts = opts || {};
    var record = normalize(rec);
    return all().then(function (list) {
      if (global.SCEntitlement) {
        global.SCEntitlement.setStudiesCount(list.length);
        var exists = false;
        for (var i = 0; i < list.length; i++) if (list[i].id === record.id) exists = true;
        if (!exists && !opts.force) {
          var gate = global.SCEntitlement.can('study');
          if (!gate.allowed) {
            var err = new Error('study-limit');
            err.code = 'study-limit';
            err.info = gate;
            throw err;
          }
        }
      }
      return putRecord(record);
    });
  }

  function putRecord(record) {
    return openDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        var t = db.transaction(STORE, 'readwrite');
        t.objectStore(STORE).put(record);
        t.oncomplete = function () { notify(); resolve(record); };
        t.onerror = function () { reject(t.error); };
        t.onabort = function () { reject(t.error || new Error('aborted')); };
      });
    }).catch(function () {
      var list = lsRead();
      list.push(record);
      if (!lsWrite(list)) throw new Error('storage-unavailable');
      notify();
      return record;
    });
  }

  function all() {
    return openDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        var out = [];
        var t = db.transaction(STORE, 'readonly');
        var req = t.objectStore(STORE).openCursor();
        req.onsuccess = function () {
          var c = req.result;
          if (c) { out.push(c.value); c.continue(); }
        };
        t.oncomplete = function () {
          out.sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });
          resolve(out);
        };
        t.onerror = function () { reject(t.error); };
      });
    }).catch(function () {
      var list = lsRead();
      list.sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });
      return list;
    });
  }

  function get(id) {
    return all().then(function (list) {
      for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
      return null;
    });
  }

  function update(id, patch) {
    return get(id).then(function (rec) {
      if (!rec) return null;
      var next = normalize(Object.assign({}, rec, patch || {}, { id: id, updatedAt: new Date().toISOString() }));
      return openDB().then(function (db) {
        return new Promise(function (resolve, reject) {
          var t = db.transaction(STORE, 'readwrite');
          t.objectStore(STORE).put(next);
          t.oncomplete = function () { notify(); resolve(next); };
          t.onerror = function () { reject(t.error); };
        });
      }).catch(function () {
        var list = lsRead().map(function (r) { return r.id === id ? next : r; });
        lsWrite(list); notify(); return next;
      });
    });
  }

  function remove(id) {
    return openDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        var t = db.transaction(STORE, 'readwrite');
        t.objectStore(STORE).delete(id);
        t.oncomplete = function () { notify(); resolve(true); };
        t.onerror = function () { reject(t.error); };
      });
    }).catch(function () {
      lsWrite(lsRead().filter(function (r) { return r.id !== id; }));
      notify();
      return true;
    });
  }

  function count() {
    return all().then(function (list) { return list.length; });
  }

  function exportPayload(list) {
    return {
      app: 'موسوعة الشطرنج — دراساتي',
      version: 1,
      exportedAt: new Date().toISOString(),
      count: list.length,
      studies: list
    };
  }

  function importPayload(data) {
    var items = [];
    if (Array.isArray(data)) items = data;
    else if (data && Array.isArray(data.studies)) items = data.studies;
    else if (data && typeof data === 'object' && (data.title || data.fen || data.note)) items = [data];
    else throw new Error('bad-format');

    if (items.length > 1000) throw new Error('too-many-items');
    var valid = items.filter(function (x) {
      if (!x || typeof x !== 'object' || Array.isArray(x)) return false;
      try { var rec = normalize(x); return !!(rec.title || rec.fen || rec.note || rec.pgn || rec.line); }
      catch (e) { return false; }
    });
    if (!valid.length) throw new Error('no-items');

    return all().then(function (existing) {
      var known = {};
      existing.forEach(function (r) { known[r.id] = true; });
      var added = 0, skipped = 0;
      var chain = Promise.resolve();
      valid.forEach(function (raw) {
        var rec = normalize(raw);
        if (known[rec.id]) { skipped++; return; }
        known[rec.id] = true;
        chain = chain.then(function () { return add(rec, { force: true }); }).then(function () { added++; });
      });
      return chain.then(function () {
        return { added: added, skipped: skipped, invalid: items.length - valid.length };
      });
    });
  }

  global.SamiStudies = {
    add: add,
    all: all,
    get: get,
    update: update,
    remove: remove,
    count: count,
    normalize: normalize,
    exportPayload: exportPayload,
    importPayload: importPayload,
    CHANGE_EVENT: CHANGE_EVENT,
    storageKind: function () { return useLS ? 'localStorage' : 'indexedDB'; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
