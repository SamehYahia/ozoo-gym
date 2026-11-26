import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newDb } from 'pg-mem';
import { openDb } from './db.js';
import { makeApp } from './app.js';

function memPool() {
  const mem = newDb();
  return new (mem.adapters.createPg().Pool)();
}
async function withServer(fn) {
  const db = await openDb(memPool());
  const srv = makeApp(db, { adminKey: 'test-admin-key' }).listen(0);
  await new Promise((r) => srv.once('listening', r));
  const base = `http://localhost:${srv.address().port}`;
  try { await fn(base, db); } finally { srv.close(); await db.end(); }
}
async function login(base, password = 'test-admin-key') {
  const r = await fetch(base + '/api/admin/login', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password }) });
  return r;
}

test('health and security headers', () => withServer(async (base) => {
  const r = await fetch(base + '/api/health');
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { ok: true });
  assert.equal(r.headers.get('x-frame-options'), 'DENY');
  assert.ok(r.headers.get('content-security-policy'));
  assert.equal(r.headers.get('x-content-type-options'), 'nosniff');
}));

test('site settings include brand', () => withServer(async (base) => {
  const site = await (await fetch(base + '/api/site')).json();
  assert.equal(site.brand, 'ozoo');
  assert.ok('captain_name' in site);
}));

test('exercises, advice and photos come from the database with real content', () => withServer(async (base) => {
  const ex = await (await fetch(base + '/api/exercises')).json();
  assert.ok(ex.length >= 8);
  for (const e of ex) {
    assert.ok(e.name.length > 1 && e.muscle && e.level && e.description.length > 20 && e.sets_reps);
    assert.ok(e.photo, `exercise ${e.id} has a visual`);
  }
  const adv = await (await fetch(base + '/api/advice')).json();
  assert.ok(adv.length >= 4);
  const photos = await (await fetch(base + '/api/photos')).json();
  assert.ok(photos.length >= 5);
}));

test('contact message validates input', () => withServer(async (base) => {
  const post = (b) => fetch(base + '/api/messages', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) });
  assert.equal((await post({ name: 'أ', contact: '01000000000', body: 'رسالة كافية الطول' })).status, 400);
  assert.equal((await post({ name: 'أحمد', contact: 'x', body: 'رسالة كافية الطول' })).status, 400);
  assert.equal((await post({ name: 'أحمد', contact: '01000000000', body: 'قصير' })).status, 400);
}));

test('contact message is stored in the database', () => withServer(async (base, db) => {
  const r = await fetch(base + '/api/messages', {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name: 'أحمد تجريبي', contact: '01000000000', body: 'عايز أستفسر عن المتابعة الأونلاين' }),
  });
  assert.equal(r.status, 201);
  const { id } = await r.json();
  const row = (await db.query('SELECT * FROM messages WHERE id=$1', [id])).rows[0];
  assert.equal(row.name, 'أحمد تجريبي');
  assert.equal(row.read, false);
}));

test('message rate limit kicks in', () => withServer(async (base) => {
  const post = () => fetch(base + '/api/messages', {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name: 'أحمد', contact: '01000000000', body: 'رسالة كافية الطول للاختبار' }),
  });
  for (let i = 0; i < 10; i++) assert.equal((await post()).status, 201);
  assert.equal((await post()).status, 429);
}));

test('messages are not public', () => withServer(async (base) => {
  assert.equal((await fetch(base + '/api/messages')).status, 404);
  assert.equal((await fetch(base + '/api/admin/messages')).status, 401);
}));

test('admin login rejects wrong password and lists messages with token', () => withServer(async (base) => {
  assert.equal((await login(base, 'wrong-password')).status, 401);
  const r = await login(base);
  assert.equal(r.status, 200);
  const { token } = await r.json();
  await fetch(base + '/api/messages', {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name: 'سارة', contact: '01011111111', body: 'رسالة تجريبية للوحة الكابتن' }),
  });
  const list = await (await fetch(base + '/api/admin/messages', { headers: { authorization: 'Bearer ' + token } })).json();
  assert.equal(list.length, 1);
  assert.equal(list[0].name, 'سارة');
  assert.ok(list[0].created_at);
}));

test('unknown api route is 404 json', () => withServer(async (base) => {
  const r = await fetch(base + '/api/nope');
  assert.equal(r.status, 404);
  assert.deepEqual(await r.json(), { error: 'not found' });
}));

test('ready endpoint checks the database', () => withServer(async (base) => {
  const r = await fetch(base + '/api/ready');
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { ok: true, db: 'up' });
}));

test('migrate is idempotent and seeds exactly once', async () => {
  const pool = memPool();
  const { migrate } = await import('./db.js');
  await migrate(pool);
  await migrate(pool);
  await migrate(pool);
  const ex = (await pool.query('SELECT count(*)::int c FROM exercises')).rows[0].c;
  const ph = (await pool.query('SELECT count(*)::int c FROM photos')).rows[0].c;
  assert.equal(ex, 8);
  assert.equal(ph, 5);
  await pool.end();
});

async function withServerOpts(opts, fn) {
  const db = await openDb(memPool());
  const srv = makeApp(db, { adminKey: 'test-admin-key', ...opts }).listen(0);
  await new Promise((r) => srv.once('listening', r));
  const base = `http://localhost:${srv.address().port}`;
  try { await fn(base, db); } finally { srv.close(); await db.end(); }
}
const validMsg = { name: 'أحمد', contact: '01000000000', body: 'رسالة تجريبية طويلة كفاية' };
const postFrom = (base, ip) => fetch(base + '/api/messages', {
  method: 'POST', headers: { 'content-type': 'application/json', 'x-forwarded-for': ip },
  body: JSON.stringify(validMsg) });

test('trust proxy on: rate limit is per forwarded IP', () => withServerOpts({ trustProxy: 1 }, async (base) => {
  for (let i = 0; i < 10; i++) assert.equal((await postFrom(base, '1.2.3.4')).status, 201);
  assert.equal((await postFrom(base, '1.2.3.4')).status, 429);
  assert.equal((await postFrom(base, '5.6.7.8')).status, 201);
}));

test('trust proxy off: forwarded headers are ignored, limit is shared', () => withServerOpts({}, async (base) => {
  for (let i = 0; i < 10; i++) assert.equal((await postFrom(base, `10.0.0.${i}`)).status, 201);
  assert.equal((await postFrom(base, '9.9.9.9')).status, 429);
}));
