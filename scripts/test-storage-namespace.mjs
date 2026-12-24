import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../functions/_lib/store.js', import.meta.url), 'utf8');
const loadStore = () => import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));

function makeD1() {
  const rows = new Map();
  return {
    rows,
    prepare(sql) {
      let args = [];
      const statement = {
        bind(...values) { args = values; return statement; },
        async run() {
          if (sql.startsWith('CREATE TABLE')) return { success: true };
          if (sql.startsWith('INSERT INTO kv')) {
            const [key, value, exp] = args;
            if (sql.includes('ON CONFLICT(k) DO UPDATE SET v = CAST')) {
              const current = Number(rows.get(key)?.v || 0);
              rows.set(key, { v: String(current + Number(value)), exp: rows.get(key)?.exp ?? exp });
            } else {
              rows.set(key, { v: String(value), exp });
            }
            return { success: true };
          }
          if (sql.startsWith('DELETE FROM kv')) {
            rows.delete(args[0]);
            return { success: true };
          }
          throw new Error('Unexpected run SQL: ' + sql);
        },
        async first() {
          if (sql.startsWith('SELECT v FROM kv')) {
            const row = rows.get(args[0]);
            return row ? { v: row.v } : null;
          }
          if (sql.includes('RETURNING v')) {
            const [key, value, exp] = args;
            const current = Number(rows.get(key)?.v || 0);
            const next = String(current + Number(value));
            rows.set(key, { v: next, exp: rows.get(key)?.exp ?? exp });
            return { v: next };
          }
          throw new Error('Unexpected first SQL: ' + sql);
        },
        async all() {
          if (sql.startsWith('SELECT k, v FROM kv')) {
            const selected = new Set(args);
            return { results: [...rows.entries()]
              .filter(([key]) => selected.has(key))
              .map(([k, value]) => ({ k, v: value.v })) };
          }
          throw new Error('Unexpected all SQL: ' + sql);
        }
      };
      return statement;
    }
  };
}

{
  const store = await loadStore();
  const db = makeD1();
  const production = { DB: db, CF_PAGES_BRANCH: 'main' };
  const preview = { DB: db, CF_PAGES_BRANCH: 'fix/storage-preview-isolation-and-backups' };

  assert.equal(store.isPreview(production), false);
  assert.equal(store.isPreview(preview), true);
  assert.equal(store.previewNs(production), '');
  assert.equal(store.previewNs(preview), 'pv:fix/storage-preview-isolation-an:');

  await store.setRaw(production, 'counter', '10');
  await store.setRaw(preview, 'counter', '3');
  assert.equal(await store.getRaw(production, 'counter'), '10');
  assert.equal(await store.getRaw(preview, 'counter'), '3');

  assert.equal(await store.bump(preview, 'counter', 2), 5);
  assert.equal(await store.getNum(preview, 'counter'), 5);
  assert.equal(await store.getNum(production, 'counter'), 10);

  await store.delRaw(preview, 'counter');
  assert.equal(await store.getRaw(preview, 'counter'), null);
  assert.equal(await store.getRaw(production, 'counter'), '10');

  await store.setRaw(preview, 'alpha', 'A');
  await store.setRaw(production, 'alpha', 'P');
  const previewMany = await store.getJsonMany(preview, ['alpha']);
  const productionMany = await store.getJsonMany(production, ['alpha']);
  assert.equal(previewMany.alpha, 'A');
  assert.equal(productionMany.alpha, 'P');
}

{
  const store = await loadStore();
  const values = new Map();
  const kv = {
    async get(key) { return values.has(key) ? values.get(key) : null; },
    async put(key, value) { values.set(key, value); },
    async delete(key) { values.delete(key); }
  };
  const production = { KV: kv, CF_PAGES_BRANCH: 'main' };
  const preview = { KV: kv, CF_PAGES_BRANCH: 'preview-ui' };
  await store.setRaw(production, 'session', 'prod');
  await store.setRaw(preview, 'session', 'test');
  await store.delRaw(preview, 'session');
  assert.equal(await store.getRaw(preview, 'session'), null);
  assert.equal(await store.getRaw(production, 'session'), 'prod');
}

console.log('Storage namespace tests passed: D1 read/write/bump/delete/getJsonMany, KV delete isolation, and preview-write guard.');
