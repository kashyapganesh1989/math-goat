// Accounts and saved players. The same code runs on this computer (local.js) and online (worker.js).
// Stored: a login name, a scrambled password, and the players' progress. No email, no real names, no birthdays.
const SCHEMA = [
  'CREATE TABLE IF NOT EXISTS accounts (id INTEGER PRIMARY KEY, login TEXT NOT NULL UNIQUE, salt TEXT NOT NULL, pass TEXT NOT NULL, code TEXT NOT NULL, made INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, account INTEGER NOT NULL, until INTEGER NOT NULL)',
  'CREATE INDEX IF NOT EXISTS sessions_account ON sessions (account)',
  'CREATE TABLE IF NOT EXISTS players (account INTEGER NOT NULL, id TEXT NOT NULL, data TEXT NOT NULL, rev INTEGER NOT NULL, PRIMARY KEY (account, id))',
  'CREATE TABLE IF NOT EXISTS tries (k TEXT PRIMARY KEY, n INTEGER NOT NULL, until INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS seen (account INTEGER PRIMARY KEY, at INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS settings (k TEXT PRIMARY KEY, v TEXT NOT NULL)',
];
const DAY = 864e5, SESSION = 90 * DAY, MAX_PLAYERS = 30, MAX_BYTES = 90_000;
const COOKIE = 'goat', ADMIN = 'goatadmin', ADMIN_TIME = 2 * 36e5, ADMIN_MIN = 16;
// one home or attacker often owns a whole block of IPv6 addresses, so count the block, not the address
const block = ip => ip.includes(':') && !ip.includes('.') ? ip.split(':').slice(0, 4).join(':') : ip;

const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const sha = async t => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)));
const random = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const same = (a, b) => { let d = a.length ^ b.length; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
const ALPHA = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // no 0/O or 1/I: 32 letters, so % 32 is even
const newCode = () => [...crypto.getRandomValues(new Uint8Array(12))].map((v, i) => (i && i % 4 === 0 ? '-' : '') + ALPHA[v % 32]).join('');
const cleanCode = c => String(c ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');

class Problem extends Error { constructor(status, message, extra) { super(message); this.status = status; this.extra = extra; } }
const stop = (status, message, extra) => { throw new Problem(status, message, extra); };

let ready;
const prepare = db => ready ??= (async () => { for (const s of SCHEMA) await db.prepare(s).run(); })().catch(e => { ready = null; throw e; });

export async function api(request, db, ip, adminKey = '') {
  const url = new URL(request.url), headers = { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' };
  const reply = (body, status = 200) => new Response(JSON.stringify(body), { status, headers });
  try {
    await prepare(db);
    return reply(await route(request, url, db, block(ip), headers, adminKey) ?? { ok: true });
  } catch (e) {
    if (e instanceof Problem) return reply({ error: e.message, ...e.extra }, e.status);
    console.error(e); return reply({ error: 'Something went wrong. Please try again.' }, 500);
  }
}

async function route(request, url, db, ip, headers, adminKey) {
  const now = Date.now(), what = `${request.method} ${url.pathname}`;
  const one = (sql, ...v) => db.prepare(sql).bind(...v).first(), run = (sql, ...v) => db.prepare(sql).bind(...v).run();

  let body = {};
  if (request.method !== 'GET') {
    // only this site's own pages may change anything
    const origin = request.headers.get('origin');
    if (origin && origin !== url.origin) stop(403, 'That request came from another site.');
    if (!request.headers.get('content-type')?.startsWith('application/json')) stop(415, 'Send JSON.');
    const text = await request.text();
    if (text.length > MAX_BYTES + 2000) stop(413, 'Too big to save.');
    try { body = JSON.parse(text || '{}'); } catch { stop(400, 'That was not JSON.'); }
    if (!body || typeof body !== 'object') stop(400, 'That was not JSON.');
  }

  /* ----- slowing down password guessers ----- */
  const guard = async (key, most, minutes) => {
    const k = await sha(key), t = await one(`INSERT INTO tries (k, n, until) VALUES (?1, 1, ?2)
      ON CONFLICT (k) DO UPDATE SET n = CASE WHEN until < ?3 THEN 1 ELSE n + 1 END, until = CASE WHEN until < ?3 THEN ?2 ELSE until END RETURNING n, until`, k, now + minutes * 6e4, now);
    if (t.n > most) stop(429, `Too many tries. Wait ${Math.max(1, Math.ceil((t.until - now) / 6e4))} minutes and try again.`);
    return k;
  };
  const guess = async login => {
    await guard('ip:' + ip, 60, 15);
    const k = await guard(`one:${ip}:${login}`, 8, 5);
    await guard('login:' + login, 100, 60);
    return () => run('DELETE FROM tries WHERE k = ?', k);
  };

  /* ----- small helpers ----- */
  const readLogin = () => { const l = String(body.login ?? '').trim().toLowerCase(); if (!/^[a-z0-9_-]{3,20}$/.test(l)) stop(400, 'A login name has 3 to 20 letters or numbers, with no spaces.'); return l; };
  const readKey = k => /^[0-9a-f]{64}$/.test(k ?? '') ? k : stop(400, 'Please type the password again.'); // the browser already scrambled it
  const cookie = (value, age) => { headers['set-cookie'] = `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${url.protocol === 'https:' ? '; Secure' : ''}`; };
  const enter = async account => {
    const token = random(32);
    await run('DELETE FROM sessions WHERE until < ?', now); await run('DELETE FROM tries WHERE until < ?', now);
    await run('INSERT INTO sessions (token, account, until) VALUES (?, ?, ?)', await sha(token), account, now + SESSION);
    cookie(token, SESSION / 1000);
  };
  const read = name => new RegExp(`(?:^|; )${name}=([0-9a-f]{64})(?:;|$)`).exec(request.headers.get('cookie') ?? '')?.[1];
  const token = read(COOKIE);
  const who = async () => {
    const a = token && await one('SELECT a.* FROM sessions s JOIN accounts a ON a.id = s.account WHERE s.token = ? AND s.until > ?', await sha(token), now);
    return a || stop(401, 'Please log in.', url.pathname === '/api/me' ? await settings() : {});
  };
  const settings = async () => { const s = Object.fromEntries((await db.prepare('SELECT k, v FROM settings').all()).results.map(r => [r.k, r.v])); return { notice: s.notice ?? '', signups: s.signups !== 'off' }; };
  const visit = a => run('INSERT INTO seen (account, at) VALUES (?1, ?2) ON CONFLICT (account) DO UPDATE SET at = ?2', a.id, now);
  const wipe = async a => { for (const t of ['players', 'sessions', 'seen']) await run(`DELETE FROM ${t} WHERE account = ?`, a.id); await run('DELETE FROM accounts WHERE id = ?', a.id); };
  const all = async a => (await visit(a), { login: a.login, notice: (await settings()).notice, players: (await db.prepare('SELECT data, rev FROM players WHERE account = ?').bind(a.id).all()).results.map(r => ({ ...JSON.parse(r.data), rev: r.rev })) });
  const secret = async (key, code, salt) => [salt, await sha(salt + key), await sha(salt + cleanCode(code))];

  if (url.pathname.startsWith('/api/admin')) return admin();

  switch (what) {
    case 'GET /api/me': return all(await who());

    case 'POST /api/signup': {
      const login = readLogin(), key = readKey(body.key); if (!(await settings()).signups) stop(403, 'Sign-ups are closed right now. Please try again later.');
      await guard('new:' + ip, 40, 60); await guard('newday:' + ip, 100, 1440); await guard('newall', 1000, 1440);
      const code = newCode(), [salt, pass, hash] = await secret(key, code, random(16));
      const a = await one('INSERT INTO accounts (login, salt, pass, code, made) VALUES (?, ?, ?, ?, ?) ON CONFLICT (login) DO NOTHING RETURNING *', login, salt, pass, hash, now);
      if (!a) stop(409, 'That login name is taken. Try another one.');
      await enter(a.id); return { ...await all(a), code };
    }
    case 'POST /api/login': {
      const login = readLogin(), key = readKey(body.key), passed = await guess(login), a = await one('SELECT * FROM accounts WHERE login = ?', login);
      if (!same(await sha((a?.salt ?? 'none') + key), a?.pass ?? '')) stop(403, 'That login name and password do not match.');
      await passed(); await enter(a.id); return all(a);
    }
    case 'POST /api/reset': { // forgot the password: the secret code from sign-up sets a new one
      const login = readLogin(), key = readKey(body.key), passed = await guess(login), a = await one('SELECT * FROM accounts WHERE login = ?', login);
      if (!same(await sha((a?.salt ?? 'none') + cleanCode(body.code)), a?.code ?? '')) stop(403, 'That login name and secret code do not match.');
      return { ...await change(a, key, passed), ...await all(a) };
    }
    case 'POST /api/password': {
      const a = await who(), key = readKey(body.newKey); return change(a, key, await check(a));
    }
    case 'POST /api/logout': if (token) await run('DELETE FROM sessions WHERE token = ?', await sha(token)); cookie('', 0); return;

    case 'DELETE /api/account': {
      const a = await who(); await check(a);
      await wipe(a); cookie('', 0); return;
    }
  }
  /* ----- the owner's page: /admin ----- */
  async function admin() {
    if (adminKey.length < ADMIN_MIN) stop(404, 'The admin page is not set up yet.');
    const set = (v, age) => { headers['set-cookie'] = `${ADMIN}=${v}; Path=/api/admin; HttpOnly; SameSite=Strict; Max-Age=${age}${url.protocol === 'https:' ? '; Secure' : ''}`; };
    const mark = t => sha(`admin:${t}:${adminKey}`); // a new admin password ends every admin session
    if (what === 'POST /api/admin/login') {
      const k = await guard('admin:' + ip, 5, 15);
      if (!same(await sha(String(body.password ?? '')), await sha(adminKey))) stop(403, 'That is not the admin password.');
      const t = random(32); await run('DELETE FROM tries WHERE k = ?', k);
      await run('INSERT INTO sessions (token, account, until) VALUES (?, 0, ?)', await mark(t), now + ADMIN_TIME); set(t, ADMIN_TIME / 1000); return;
    }
    const t = read(ADMIN);
    if (!t || !await one('SELECT token FROM sessions WHERE token = ? AND account = 0 AND until > ?', await mark(t), now)) stop(401, 'Please log in as admin.');
    const find = async () => await one('SELECT * FROM accounts WHERE login = ?', readLogin()) || stop(404, 'No login with that name.');
    switch (what) {
      case 'GET /api/admin': { // logins and counts only; children's answers are not shown
        const like = (url.searchParams.get('q') ?? '').toLowerCase().replace(/[^a-z0-9_-]/g, '').replace(/_/g, '\\_') + '%';
        const list = await db.prepare(`SELECT a.login, a.made, s.at AS seen, (SELECT COUNT(*) FROM players p WHERE p.account = a.id) AS players
          FROM accounts a LEFT JOIN seen s ON s.account = a.id WHERE a.login LIKE ? ESCAPE '\\' ORDER BY a.id DESC LIMIT 100`).bind(like).all();
        return { ...await settings(), list: list.results, stats: await one('SELECT (SELECT COUNT(*) FROM accounts) AS logins, (SELECT COUNT(*) FROM players) AS players, (SELECT COUNT(*) FROM seen WHERE at > ?) AS week, (SELECT COALESCE(SUM(LENGTH(data)), 0) FROM players) AS bytes', now - 7 * DAY) };
      }
      case 'POST /api/admin/settings':
        for (const [k, v] of [['notice', String(body.notice ?? '').slice(0, 200)], ['signups', body.signups === false ? 'off' : 'on']]) await run('INSERT INTO settings (k, v) VALUES (?1, ?2) ON CONFLICT (k) DO UPDATE SET v = ?2', k, v);
        return;
      case 'POST /api/admin/code': { const a = await find(), code = newCode(); await run('UPDATE accounts SET code = ? WHERE id = ?', await sha(a.salt + cleanCode(code)), a.id); return { code }; }
      case 'DELETE /api/admin/account': await wipe(await find()); return;
      case 'POST /api/admin/logout': await run('DELETE FROM sessions WHERE token = ?', await mark(t)); set('', 0); return;
    }
    stop(404, 'Nothing here.');
  }
  async function check(a) { const passed = await guess(a.login); if (!same(await sha(a.salt + readKey(body.key)), a.pass)) stop(403, 'That is not the right password.'); return passed; }
  async function change(a, key, passed) { // new password, new secret code, and every other device is logged out
    const code = newCode(), [salt, pass, hash] = await secret(key, code, random(16));
    await run('UPDATE accounts SET salt = ?, pass = ?, code = ? WHERE id = ?', salt, pass, hash, a.id);
    await run('DELETE FROM sessions WHERE account = ?', a.id); await passed(); await enter(a.id); return { code };
  }

  const id = /^\/api\/players\/([a-z0-9]{4,24})$/.exec(url.pathname)?.[1];
  if (id && request.method === 'PUT') {
    const a = await who(), { rev = 0, ...p } = body.player ?? {}, data = JSON.stringify(p);
    if (p.id !== id || typeof p.name !== 'string' || p.name.length > 14 || !Number.isInteger(rev)) stop(400, 'That player could not be saved.');
    if (data.length > MAX_BYTES) stop(413, 'Too big to save.');
    // rev stops an old tab or another tablet from quietly overwriting newer progress
    const saved = rev ? await one('UPDATE players SET data = ?, rev = rev + 1 WHERE account = ? AND id = ? AND rev = ? RETURNING rev', data, a.id, id, rev)
      : await one('INSERT INTO players (account, id, data, rev) SELECT ?1, ?2, ?3, 1 WHERE (SELECT COUNT(*) FROM players WHERE account = ?1) < ?4 ON CONFLICT DO NOTHING RETURNING rev', a.id, id, data, MAX_PLAYERS);
    if (saved) return { rev: saved.rev };
    const now_ = await one('SELECT data, rev FROM players WHERE account = ? AND id = ?', a.id, id);
    if (now_) stop(409, 'Newer progress was saved on another device.', { player: { ...JSON.parse(now_.data), rev: now_.rev } });
    stop(rev ? 410 : 400, rev ? 'This player was removed on another device.' : `One login can hold ${MAX_PLAYERS} players.`);
  }
  if (id && request.method === 'DELETE') { const a = await who(); await run('DELETE FROM players WHERE account = ? AND id = ?', a.id, id); return; }
  stop(404, 'Nothing here.');
}
