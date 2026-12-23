// Logins and saving, against a throwaway database. API=http://... checks a server that is already running.
import test from 'node:test'; import assert from 'node:assert/strict';
import { spawn } from 'node:child_process'; import { mkdtempSync, rmSync } from 'node:fs'; import os from 'node:os'; import path from 'node:path';
let BASE = process.env.API, child, dir; const ADMIN_KEY = process.env.ADMIN_KEY || 'test admin password 42';
test.before(async () => {
  if (BASE) return;
  dir = mkdtempSync(path.join(os.tmpdir(), 'goat-')); BASE = 'http://localhost:8391';
  child = spawn(process.execPath, ['server/local.js'], { env: { ...process.env, PORT: 8391, ADMIN_KEY, GOAT_DB: path.join(dir, 't.db') } });
  await new Promise((ok, no) => { child.stdout.once('data', ok); child.once('exit', no); });
});
test.after(async () => { if (child) { child.kill(); await new Promise(r => child.once('exit', r)); rmSync(dir, { recursive: true, force: true }); } });
const device = () => { let cookie = ''; return async (method, url, body, extra = {}) => {
  const r = await fetch(BASE + url, { method, headers: { ...(method === 'GET' ? {} : { 'content-type': 'application/json' }), cookie, ...extra }, body: method === 'GET' ? undefined : JSON.stringify(body ?? {}) });
  const c = r.headers.get('set-cookie'); if (c) cookie = c.split(';')[0]; return { status: r.status, raw: c, ...await r.json() }; }; };
const K = c => c.repeat(64), name = p => p + Math.random().toString(36).slice(2, 9), kid = (id, x = {}) => ({ id, name: 'Bo', answered: 1, ...x });

test('sign up, save, come back on another device', async () => {
  const a = device(), login = name('kid'), s = await a('POST', '/api/signup', { login: login.toUpperCase(), key: K('a') });
  assert.equal(s.login, login); assert.match(s.code, /^\w{4}-\w{4}-\w{4}$/); assert.match(s.raw, /HttpOnly; SameSite=Lax/);
  assert.equal((await a('PUT', '/api/players/abcd1', { player: kid('abcd1') })).rev, 1);
  assert.equal((await a('PUT', '/api/players/abcd2', { player: kid('abcd2', { name: 'Mia' }) })).rev, 1);
  const b = device(); assert.equal((await b('GET', '/api/me')).status, 401);
  assert.equal((await b('POST', '/api/login', { login, key: K('b') })).status, 403);
  const l = await b('POST', '/api/login', { login, key: K('a') }); assert.deepEqual(l.players.map(p => p.name).sort(), ['Bo', 'Mia']);
  // both devices play: the later one is told instead of overwriting
  assert.equal((await b('PUT', '/api/players/abcd1', { player: kid('abcd1', { rev: 1, answered: 9 }) })).rev, 2);
  const clash = await a('PUT', '/api/players/abcd1', { player: kid('abcd1', { rev: 1, answered: 2 }) }); assert.equal(clash.status, 409); assert.equal(clash.player.answered, 9);
  await b('DELETE', '/api/players/abcd2'); assert.equal((await a('PUT', '/api/players/abcd2', { player: kid('abcd2', { rev: 1 }) })).status, 410);
  await b('POST', '/api/logout'); assert.equal((await b('GET', '/api/me')).status, 401); assert.equal((await a('GET', '/api/me')).players.length, 1);
  assert.equal((await device()('POST', '/api/signup', { login, key: K('c') })).status, 409);
});
test('accounts cannot see or touch each other', async () => {
  const a = device(), b = device(); await a('POST', '/api/signup', { login: name('a'), key: K('1') }); await b('POST', '/api/signup', { login: name('b'), key: K('2') });
  await a('PUT', '/api/players/same1', { player: kid('same1', { name: 'A' }) });
  assert.equal((await b('GET', '/api/me')).players.length, 0);
  assert.equal((await b('PUT', '/api/players/same1', { player: kid('same1', { rev: 1, name: 'B' }) })).status, 410);
  await b('DELETE', '/api/players/same1'); assert.equal((await a('GET', '/api/me')).players[0].name, 'A');
  assert.equal((await device()('PUT', '/api/players/same1', { player: kid('same1') })).status, 401);
});
test('secret code, password change, delete', async () => {
  const a = device(), old = device(), login = name('r'), { code } = await a('POST', '/api/signup', { login, key: K('1') });
  await old('POST', '/api/login', { login, key: K('1') });
  const b = device(); assert.equal((await b('POST', '/api/reset', { login, code: 'AAAA-AAAA-AAAA', key: K('2') })).status, 403);
  const r = await b('POST', '/api/reset', { login, code: code.toLowerCase().replaceAll('-', ' '), key: K('2') }); assert.equal(r.status, 200); assert.notEqual(r.code, code);
  assert.equal((await old('GET', '/api/me')).status, 401); // logged out everywhere else
  assert.equal((await device()('POST', '/api/reset', { login, code, key: K('3') })).status, 403); // a code works once
  assert.equal((await b('POST', '/api/password', { key: K('9'), newKey: K('3') })).status, 403);
  assert.equal((await b('POST', '/api/password', { key: K('2'), newKey: K('3') })).status, 200);
  assert.equal((await b('DELETE', '/api/account', { key: K('2') })).status, 403); assert.equal((await b('DELETE', '/api/account', { key: K('3') })).status, 200);
  assert.equal((await device()('POST', '/api/login', { login, key: K('3') })).status, 403);
});
test('bad input and guessing', async () => {
  const a = device(), login = name('g');
  for (const l of ['ab', 'has space', '<b>', 'x'.repeat(21), null, {}]) assert.equal((await a('POST', '/api/signup', { login: l, key: K('1') })).status, 400);
  assert.equal((await a('POST', '/api/signup', { login, key: 'plain password' })).status, 400);
  await a('POST', '/api/signup', { login, key: K('1') });
  assert.equal((await a('PUT', '/api/players/abcd1', { player: kid('other') })).status, 400);
  assert.equal((await a('PUT', '/api/players/abcd1', { player: kid('abcd1', { log: 'x'.repeat(95000) }) })).status, 413);
  assert.equal((await a('PUT', '/api/players/abcd1', { player: kid('abcd1') }, { origin: 'https://evil.example' })).status, 403);
  const b = device(); let last; for (let i = 0; i < 9; i++) last = await b('POST', '/api/login', { login, key: K('0') }); assert.equal(last.status, 429);
  assert.equal((await b('POST', '/api/login', { login, key: K('1') })).status, 429);
});
test('admin page', async () => {
  const kidAcc = device(), login = name('ad'); await kidAcc('POST', '/api/signup', { login, key: K('1') }); await kidAcc('PUT', '/api/players/abcd1', { player: kid('abcd1') });
  const spy = device(), boss = device();
  for (const [m, u] of [['GET', ''], ['POST', '/settings'], ['POST', '/code'], ['DELETE', '/account']]) { assert.equal((await spy(m, '/api/admin' + u, { login })).status, 401); assert.equal((await kidAcc(m, '/api/admin' + u, { login })).status, 401, 'a normal login is not admin'); }
  assert.equal((await spy('POST', '/api/admin/login', { password: 'wrong' })).status, 403);
  const l = await boss('POST', '/api/admin/login', { password: ADMIN_KEY }); assert.equal(l.status, 200); assert.match(l.raw, /Path=\/api\/admin; HttpOnly; SameSite=Strict/);
  assert.equal((await boss('GET', '/api/me')).status, 401);
  const d = await boss('GET', '/api/admin?q=' + login); assert.equal(d.list.length, 1); assert.equal(d.list[0].players, 1); assert(d.list[0].seen); assert(!JSON.stringify(d).includes('Bo'));
  assert.equal((await boss('GET', '/api/admin?q=%25')).list.length > 0, true);
  await boss('POST', '/api/admin/settings', { notice: 'Hello <b>', signups: false }); assert.equal((await device()('POST', '/api/signup', { login: name('z'), key: K('1') })).status, 403);
  const info = await device()('GET', '/api/me'); assert.equal(info.notice, 'Hello <b>'); assert.equal(info.signups, false); await boss('POST', '/api/admin/settings', { notice: '', signups: true });
  const { code } = await boss('POST', '/api/admin/code', { login }); assert.equal((await device()('POST', '/api/reset', { login, code, key: K('2') })).status, 200);
  await boss('DELETE', '/api/admin/account', { login }); assert.equal((await device()('POST', '/api/login', { login, key: K('2') })).status, 403);
  await boss('POST', '/api/admin/logout'); assert.equal((await boss('GET', '/api/admin')).status, 401);
  let last; for (let i = 0; i < 6; i++) last = await spy('POST', '/api/admin/login', { password: 'no' + i }); assert.equal(last.status, 429);
});
if (!process.env.API) test('files outside the game are not served', async () => {
  for (const u of ['/../package.json', '/%2e%2e/data/mathgoat.db', '/..%5cpackage.json', '/server/api.js', '/_headers']) assert.equal((await fetch(BASE + u)).status, 404, u);
  const r = await fetch(BASE + '/'); assert.equal(r.status, 200); assert.match(r.headers.get('content-security-policy'), /script-src 'self'/);
});
