// Logins and saving online. Everything is also kept in this browser, so a lost connection never stops a game.
{
  const MG = (globalThis.MG ??= {});
  const KEY = 'mathgoat.v1', off = location.protocol === 'file:' || document.querySelector('meta[name=accounts][content=off]');
  const blank = () => ({ players: [], cur: null, sound: true });
  const read = k => { let d = {}; try { d = JSON.parse(localStorage.getItem(k)) || {}; } catch { /* start fresh */ } d = { ...blank(), ...d }; d.players.forEach(MG.upgrade); return d; };
  const write = (k, d) => { try { localStorage.setItem(k, JSON.stringify(d)); } catch { /* play on without saving */ } };

  const cloud = { hosted: !off, login: null, db: read(KEY), trouble: false, notice: '', signups: true, onLost: () => {}, onChange: () => {} };
  const slot = () => cloud.login ? `${KEY}:${cloud.login}` : KEY;

  const call = async (method, url, body, keepalive) => {
    let r, j;
    try { r = await fetch(url, { method, keepalive, headers: method === 'GET' ? {} : { 'content-type': 'application/json' }, body: method === 'GET' ? undefined : JSON.stringify(body ?? {}) }); j = await r.json(); }
    catch { throw Object.assign(Error('No connection right now. Check the internet and try again.'), { status: 0 }); }
    if (!r.ok) throw Object.assign(Error(j.error || 'Something went wrong. Please try again.'), { status: r.status, player: j.player, info: j });
    return j;
  };
  // The password never leaves this browser: only a slow one-way scramble of it does
  const scramble = async (login, password) => {
    const bytes = t => new TextEncoder().encode(t), k = await crypto.subtle.importKey('raw', bytes(password), 'PBKDF2', false, ['deriveBits']);
    const b = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes('mathgoat:' + login.trim().toLowerCase()), iterations: 300000 }, k, 256);
    return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  };

  // Server copy plus anything this browser has not managed to send yet
  const take = ({ login, players, notice = cloud.notice }, bring = []) => {
    cloud.login = login; cloud.notice = notice; const local = read(slot()), out = players.map(MG.upgrade);
    for (const p of local.players.filter(p => p.dirty)) {
      const i = out.findIndex(x => x.id === p.id);
      if (i < 0) { if (!p.rev) out.push(p); } else if (p.rev === out[i].rev || p.answered > out[i].answered) out[i] = { ...p, rev: out[i].rev };
    }
    for (const p of bring) if (!out.some(x => x.id === p.id)) { out.push({ ...p, rev: 0, dirty: 1 }); }
    out.sort((a, b) => a.id < b.id ? -1 : 1); // ids start with the time they were made
    cloud.db = { ...local, players: out, cur: out.some(p => p.id === local.cur) ? local.cur : null };
    write(slot(), cloud.db); if (out.some(p => p.dirty)) soon(100);
  };

  let timer, sending = false;
  const soon = ms => { clearTimeout(timer); timer = setTimeout(push, ms); };
  const push = async keepalive => {
    if (!cloud.login || (sending && keepalive !== true)) return;
    sending = true; let wait = 0;
    for (const p of cloud.db.players.filter(p => p.dirty)) {
      const mark = p.dirty, { dirty, ...data } = p;
      try { p.rev = (await call('PUT', '/api/players/' + p.id, { player: data }, keepalive === true)).rev; if (p.dirty === mark) delete p.dirty; else wait = 1500; cloud.trouble = false; }
      catch (e) {
        if (e.status === 401) { sending = false; cloud.login = null; cloud.db = read(KEY); return cloud.onLost('You were logged out. Please log in again.'); }
        if (e.status === 409 && e.player) { // another device saved first: keep whichever has played more
          if (p.answered > e.player.answered) p.rev = e.player.rev; else cloud.db.players[cloud.db.players.indexOf(p)] = MG.upgrade(e.player);
          wait = 300;
        } else if (e.status === 410) { p.rev = 0; wait = 300; }
        else { cloud.trouble = true; wait = 15000; }
      }
    }
    sending = false; write(slot(), cloud.db); cloud.onChange(); if (wait) soon(wait);
  };

  let marks = Date.now();
  Object.assign(cloud, {
    // call after any change; p is the player that changed
    save: p => { if (p && cloud.login) { p.dirty = ++marks; soon(1500); } write(slot(), cloud.db); },
    // true: logged in, false: show the login page, null: no accounts here (opened as a plain file)
    start: async () => { if (off) return null; try { take(await call('GET', '/api/me')); return true; } catch (e) { if (e.status !== 401) throw e; cloud.notice = e.info.notice || ''; cloud.signups = e.info.signups !== false; return false; } },
    enter: async (how, { login, password, code, bring }) => {
      const key = await scramble(login, password), guests = bring ? read(KEY) : blank(), r = await call('POST', '/api/' + how, { login, key, code });
      take(r, guests.players); if (guests.players.length) { write(KEY, { ...blank(), sound: guests.sound }); } return r;
    },
    guests: () => read(KEY).players,
    refresh: async () => { if (!cloud.login || sending || cloud.db.players.some(p => p.dirty)) return; try { const r = await call('GET', '/api/me'); if (!cloud.db.players.some(p => p.dirty)) { const cur = cloud.db.cur; take(r); if (cloud.db.players.some(p => p.id === cur)) cloud.db.cur = cur; } } catch { /* next time */ } },
    remove: async id => { if (cloud.login) await call('DELETE', '/api/players/' + id); cloud.db.players = cloud.db.players.filter(p => p.id !== id); cloud.db.cur = null; write(slot(), cloud.db); },
    logout: async () => { await push(); if (cloud.db.players.some(p => p.dirty)) throw Error('The latest progress is not saved online yet. Check the internet and try again.'); await call('POST', '/api/logout'); cloud.forget(); },
    forget: () => { try { localStorage.removeItem(slot()); } catch { /* fine */ } clearTimeout(timer); cloud.login = null; cloud.db = read(KEY); },
    password: async (old, fresh) => call('POST', '/api/password', { key: await scramble(cloud.login, old), newKey: await scramble(cloud.login, fresh) }),
    close: async password => { await call('DELETE', '/api/account', { key: await scramble(cloud.login, password) }); cloud.forget(); },
  });
  addEventListener('pagehide', () => { if (cloud.login && cloud.db.players.some(p => p.dirty)) push(true); });
  MG.cloud = cloud;
}
