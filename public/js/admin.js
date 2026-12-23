// The owner's page. Every rule is checked again on the server; this only draws it.
{
  const $ = id => document.getElementById(id);
  const call = async (method, path = '', body) => {
    const r = await fetch('/api/admin' + path, { method, headers: method === 'GET' ? {} : { 'content-type': 'application/json' }, body: method === 'GET' ? undefined : JSON.stringify(body ?? {}) }), j = await r.json();
    if (!r.ok) { if (r.status === 401) show(false); throw Error(j.error); } return j;
  };
  const show = inside => { $('inside').hidden = !inside; $('enter').hidden = inside; };
  const attempt = job => async e => { e?.preventDefault(); $('oops').textContent = ''; try { await job(e); } catch (x) { $('oops').textContent = x.message; scrollTo(0, 0); } };
  const day = t => t ? new Date(t).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : 'Not yet';
  const button = (text, job) => { const b = document.createElement('button'); b.className = 'chip'; b.textContent = text; b.onclick = attempt(job); return b; };

  const load = async settings => {
    const d = await call('GET', '?q=' + encodeURIComponent($('q').value)); show(true);
    for (const k of ['logins', 'players', 'week']) $(k).textContent = d.stats[k];
    $('size').textContent = (d.stats.bytes / 1e6).toFixed(1);
    if (settings) { $('notice').value = d.notice; $('signups').checked = d.signups; }
    $('list').replaceChildren(...d.list.map(a => {
      const tr = document.createElement('tr');
      for (const v of [a.login, a.players, day(a.made), day(a.seen)]) { const td = document.createElement('td'); td.textContent = v; tr.append(td); }
      const td = document.createElement('td');
      td.append(button('New secret code', async () => { if (!confirm(`Make a new secret code for ${a.login}? Only do this if you are sure who is asking. The old code stops working.`)) return; const { code } = await call('POST', '/code', { login: a.login }); prompt(`Give this code to ${a.login}. They choose "Forgot the password?" on the login page.`, code); }),
        button('Delete', async () => { if (prompt(`This deletes ${a.login} and all its players for good. Type the login name to confirm.`) !== a.login) return; await call('DELETE', '/account', { login: a.login }); await load(); }));
      tr.append(td); return tr;
    }));
  };
  $('enter').onsubmit = attempt(async () => { await call('POST', '/login', { password: $('password').value }); $('password').value = ''; await load(true); });
  $('settings').onsubmit = attempt(async () => { await call('POST', '/settings', { notice: $('notice').value, signups: $('signups').checked }); $('saved').textContent = 'Saved.'; setTimeout(() => $('saved').textContent = '', 3000); });
  $('search').onsubmit = attempt(() => load());
  let t; $('q').oninput = () => { clearTimeout(t); t = setTimeout(attempt(() => load()), 300); };
  $('leave').onclick = attempt(async () => { await call('POST', '/logout'); $('list').replaceChildren(); show(false); });
  load(true).catch(e => { show(false); if (!/log in/.test(e.message)) $('oops').textContent = e.message; });
}
