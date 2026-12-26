// Runs the game with logins on this computer only: node server/local.js, then open http://localhost:8080
import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { readFile, mkdir } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { api } from './api.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), PUBLIC = path.join(ROOT, 'public');
const PORT = +(process.env.PORT || 8080), FILE = process.env.GOAT_DB || path.join(ROOT, 'data', 'mathgoat.db');
await mkdir(path.dirname(FILE), { recursive: true });

// SQLite dressed up as Cloudflare's D1, which api.js is written for
const sql = new DatabaseSync(FILE); sql.exec('PRAGMA journal_mode = WAL');
const db = { prepare: text => { const st = sql.prepare(text), make = v => ({ bind: (...w) => make(w), first: async () => st.get(...v) ?? null, all: async () => ({ results: st.all(...v) }), run: async () => st.run(...v) }); return make([]); } };

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.jpg': 'image/jpeg' };
const EXTRA = Object.fromEntries(readFileSync(path.join(PUBLIC, '_headers'), 'utf8').split('\n').filter(l => /^\s+\S+:/.test(l)).map(l => { const i = l.indexOf(':'); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; }));

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);
    if (url.pathname.startsWith('/api/')) {
      const parts = []; let size = 0;
      for await (const c of req) { size += c.length; if (size > 200_000) { res.writeHead(413).end(); return req.destroy(); } parts.push(c); }
      const r = await api(new Request(url, { method: req.method, headers: req.headers, body: parts.length ? Buffer.concat(parts) : undefined }), db, req.socket.remoteAddress, process.env.ADMIN_KEY);
      res.writeHead(r.status, Object.fromEntries(r.headers)); return res.end(await r.text());
    }
    const file = path.join(PUBLIC, decodeURIComponent({ '/': '/index.html', '/admin': '/admin.html', '/privacy': '/privacy.html' }[url.pathname] ?? url.pathname)), type = TYPES[path.extname(file)];
    if (!file.startsWith(PUBLIC + path.sep) || !type) { res.writeHead(404); return res.end('Not found'); }
    const data = await readFile(file); res.writeHead(200, { 'content-type': type, 'cache-control': 'no-cache', ...EXTRA }); res.end(data);
  } catch (e) { if (!res.headersSent) res.writeHead(e.code === 'ENOENT' ? 404 : 400); res.end('Not found'); }
});
server.on('error', e => { console.log(e.code === 'EADDRINUSE' ? `Port ${PORT} is busy. Math GOAT may already be running: open http://localhost:${PORT}` : e.message); process.exit(1); });
server.listen(PORT, '127.0.0.1', () => console.log(`Math GOAT is running. Open http://localhost:${PORT}\nKeep this window open while playing. Close it to stop.`));
