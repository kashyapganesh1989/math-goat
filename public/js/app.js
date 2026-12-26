// Screens and game flow. Rules live in engine.js, drawings in art.js.
{
  const { esc, fmt, say, n, WORLDS, COATS, ITEMS, PALS, BOSSES, bossOf, boss, age, goat, pal, chest, cup, cloud, DUEL, world, icon, MIN, MAX, PLACE, BOSS_HITS, BOSS_MISSES } = MG;
  const $ = s => document.querySelector(s), app = $('#app'), LONG = 25 * 60e3;
  const { STAGES, stage, MONSTERS, monster, trek } = MG;
  const climbers = (act, on, p) => Object.entries(COATS).map(([c, [f]]) => `<button type="button" class="coat" data-act="${act}" data-v="${c}" aria-label="${c} goat" aria-pressed="${c === on}" style="background:${f}"></button>`).join('') + MG.heroes(p).map(c => `<button type="button" class="coat beast" data-act="${act}" data-v="${c}" aria-label="${c}" aria-pressed="${c === on}">${pal(c)}</button>`).join('');
  const levels = Array.from({ length: MAX - MIN + 1 }, (_, i) => i + MIN);

  /* ---------- Saved data ---------- */
  const save = () => cloud.save(me());
  const me = () => cloud.db.players.find(p => p.id === cloud.db.cur);
  const tune = t => MG.play(t, cloud.db.sound);

  let s, q, given, hinted, after, started = Date.now(), draft = { coat: 'white', name: '', stage: '' }, sinceRest = null, duel = null, gateMode = 'login';

  /* ---------- Shared pieces ---------- */
  const paint = level => {
    level = WORLDS[me()?.theme] ? me().theme : level; // a chosen theme replaces the level's scenery
    const w = WORLDS[level], root = document.documentElement;
    if (root.dataset.world === '' + level) return;
    root.dataset.world = level; root.classList.toggle('night', !!(w.dark || w.lightText));
    for (const [k, v] of Object.entries({ top: w.top, face: w.face, sky: w.sky[0] })) root.style.setProperty('--' + k, v);
    if (trek.on) { if (!trek.canvas.isConnected) $('#world').replaceChildren(trek.canvas); $('#world').style.backgroundImage = `url(img/w-${level}.jpg)`; trek.world(level); } else $('#world').innerHTML = world(level);
  };
  const bar = (mid = '') => `<header><button class="round" data-act="home" aria-label="Home">${icon.home}</button><div class="where">${mid}</div>
    <div class="pts" aria-label="Points">${icon.bell}<b id="points">${n(me().points)}</b></div><button class="round" data-act="sound" aria-label="Sound" aria-pressed="${cloud.db.sound}">${cloud.db.sound ? icon.sound : icon.mute}</button></header>`;
  const view = (name, html) => { MG.hush(); document.body.dataset.view = name; app.innerHTML = html; scrollTo(0, 0); if (trek.on) trek.view(name, name === 'play' || !!$('.ledge')); };
  const pop = (html, buttons) => { const d = $('#pop'); d.innerHTML = html + `<div class="row">${buttons.map(([t, a, v = ''], i) => `<button class="btn ${i ? 'plain' : ''}" data-act="${a}" data-v="${v}">${t}</button>`).join('')}</div>`; if (!d.open) d.showModal(); d.querySelector('.btn').focus(); };
  const starRow = k => `<span class="stars" role="img" aria-label="${k} of 3 stars">${[1, 2, 3].map(i => icon.star(i <= k)).join('')}</span>`;
  const confetti = (k = 36) => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = document.createElement('div'); box.className = 'confetti';
    box.innerHTML = Array.from({ length: k }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${['#ffc933', '#ff5c8a', '#3ec9c0', '#2f7de1', '#8ed64f'][i % 5]};animation-delay:${Math.random() * .5}s;--x:${Math.random() * 200 - 100}px"></i>`).join('');
    document.body.append(box); setTimeout(() => box.remove(), 3200);
  };

  const busy = async (form, job) => { // run a form's request; show what went wrong inside the form
    const b = form.querySelector('.btn'), out = form.querySelector('.oops'); if (b.disabled) return;
    b.disabled = true; out.textContent = '';
    try { await job(); } catch (e) { if (form.isConnected) { out.textContent = e.message; b.disabled = false; } }
  };
  const field = (id, label, type, auto, extra = '') => `<label for="${id}">${label}</label><input class="field" id="${id}" type="${type}" autocomplete="${auto}" autocapitalize="none" spellcheck="false" maxlength="64" required ${extra}>`;
  const crew = (p, extra = '') => `<div class="crew">${goat(p.coat, p.wear)}${p.friend ? `<div class="pal">${pal(p.friend, age(p, p.friend))}</div>` : ''}${extra}</div>`;
  const live = p => { if (trek.on) trek.dress(p); }; // the climber on the 3D mountain
  const news = () => cloud.notice ? `<p class="news"><b>News:</b> ${esc(cloud.notice)}</p>` : '';
  const invite = () => duel ? `<p class="lead dare">A friend got ${duel.score} of ${DUEL}. Same questions: can you beat that?</p>` : '';

  /* ---------- Log in, sign up, choose a player ---------- */
  const gate = (note = '') => {
    paint(3); const m = gateMode, guests = cloud.guests();
    view('home', `<main class="poster"><div class="intro"><h1>Math GOAT</h1>${invite() || '<p class="lead">Answer questions, climb the mountain, win back the stars.</p>'}${news()}
      <form id="gate" class="sheet"><div class="tabs" role="group" aria-label="Log in or sign up"><button type="button" data-act="gate" data-v="login" aria-pressed="${m === 'login'}">Log in</button><button type="button" data-act="gate" data-v="signup" aria-pressed="${m === 'signup'}">New here</button></div>
      ${m === 'reset' ? '<p>Type the secret code you got when you signed up, then choose a new password.</p>' : ''}
      ${field('login', 'Login name', 'text', 'username', 'minlength="3"')}${m === 'signup' ? '<p class="note">Make one up, like rocketfox7. Do not use your full real name.</p>' : ''}
      ${m === 'reset' ? field('code', 'Secret code', 'text', 'off', 'placeholder="ABCD-EFGH-JKLM"') : ''}
      ${field('password', m === 'login' ? 'Password' : 'New password', 'password', m === 'login' ? 'current-password' : 'new-password')}<label class="tick"><input type="checkbox" id="peek"> Show password</label>
      ${m !== 'reset' && guests.length ? `<label class="tick"><input type="checkbox" id="bring" ${m === 'signup' ? 'checked' : ''}> Bring in the players on this computer (${guests.map(p => esc(p.name)).join(', ')})</label>` : ''}
      ${m === 'signup' ? '<label class="tick"><input type="checkbox" required> I am 13 or older, or a grown-up said yes</label><p class="note">We never ask for an email. <a href="/privacy" target="_blank" rel="noopener">What we save</a></p>' : ''}
      <p class="oops" role="alert">${esc(note)}</p><button class="btn big">${{ login: 'Log in', signup: 'Sign up', reset: 'Set new password' }[m]}</button>
      ${m === 'login' ? '<button type="button" class="link" data-act="gate" data-v="reset">Forgot the password?</button>' : m === 'signup' ? `${cloud.signups ? '' : '<p class="note">Sign-ups are closed right now. You can still play without a login.</p>'}` : ''}</form>
      <button class="btn plain guest" data-act="guest">Play without a login</button></div>
      <div class="ledge">${goat('white', { neck: 'scarf' })}</div></main>`); live({ coat: 'white', wear: { neck: 'scarf' } });
  };
  const checkPassword = (login, v) => { if (v.length < 6) throw Error('Use at least 6 letters or numbers in the password.'); if (v.toLowerCase().includes(login.trim().toLowerCase()) || /^(password.*|123456.*|qwerty.*|abcdef.*|(.)\2+)$/i.test(v)) throw Error('That password is too easy to guess. Try two silly words together.'); };
  const showCode = (code, act) => pop(`<h2>Write down your secret code</h2><p class="code">${esc(code)}</p><p>If you forget the password, this code is the only way back in. Keep it somewhere safe with a grown-up.</p>`, [['I wrote it down', act]]);
  const who = () => {
    const list = cloud.db.players; if (!list.length) return welcome(); cloud.db.cur = null; paint(3);
    view('home', `<main class="picker"><h1>Who is climbing?</h1>${news()}${invite()}<div class="faces">${list.map(p => `<button class="face" data-act="switch" data-v="${esc(p.id)}">${goat(p.coat, p.wear)}<b>${esc(p.name)}</b><span>${p.placed ? WORLDS[p.level].name : 'New climber'}</span><span>${n(p.points)} points</span></button>`).join('')}<button class="face add" data-act="new"><i>+</i><b>New player</b></button></div>
      <div class="row foot">${cloud.login ? `<button class="chip" data-act="account">Account: ${esc(cloud.login)}</button><button class="chip" data-act="logout">Log out</button>` : cloud.hosted ? '<button class="chip" data-act="gate" data-v="signup">Save online: sign up or log in</button>' : ''}</div></main>`);
  };
  const account = () => {
    paint(3);
    view('page', `<header><button class="round" data-act="who" aria-label="Back to players">${icon.home}</button><div class="where">Account</div></header><main class="report"><div class="sheet"><h2>${esc(cloud.login)}</h2>
      <p>This login holds ${cloud.db.players.length} ${cloud.db.players.length === 1 ? 'player' : 'players'}. We store the login name, a scrambled password, and each player's nickname, points and answers. <a href="/privacy" target="_blank" rel="noopener">Read more</a></p>
      <h3>Change the password</h3><form id="repass">${field('old', 'Password now', 'password', 'current-password')}${field('fresh', 'New password', 'password', 'new-password')}<p class="note">You also get a new secret code, and other devices are logged out.</p><p class="oops" role="alert"></p><button class="btn">Change password</button></form>
      <h3>Delete everything</h3><form id="close">${field('bye', 'Password', 'password', 'current-password')}<p class="note">This removes the login and all its players for good.</p><p class="oops" role="alert"></p><button class="btn plain">Delete this account</button></form></div></main>`);
  };

  /* ---------- Home and new player ---------- */
  const stages = (act, on) => `<div class="stages">${STAGES.map(x => `<button type="button" data-act="${act}" data-v="${x.id}" ${on == null ? '' : `aria-pressed="${x.id === on}"`}><b>${x.name}</b><span>${x.who}</span></button>`).join('')}</div>`;
  const status = () => !cloud.login ? (cloud.hosted ? '<button class="link light" data-act="gate" data-v="signup">Saved on this computer only. Sign up to play anywhere.</button>' : '') : `<span>${cloud.trouble ? 'No connection. Your progress is kept here and will be sent later.' : 'Progress is saved to your login.'}</span>`;
  const home = () => {
    const p = me(); if (!p) return cloud.db.players.length ? who() : welcome();
    paint(p.level); const qs = MG.quests(p);
    view('home', `<main class="poster"><div class="intro"><h1>Math GOAT</h1>${invite() || `<p class="lead">${p.goat ? `${esc(p.name)} is the greatest of all time.` : p.placed ? `${esc(p.name)} is at ${WORLDS[p.level].name}.` : `Ready to find your mountain, ${esc(p.name)}?`}</p>`}
      <div class="row main">${duel ? '<button class="btn big" data-act="duel">Take the challenge</button><button class="btn plain" data-act="noduel">Not now</button>' : `<button class="btn big" data-act="climb">${p.placed ? 'Keep climbing' : 'Start climbing'}</button>`}${p.chests ? `<button class="chestbtn" data-act="chest" data-v="home" aria-label="Open a treasure chest, ${p.chests} waiting">${chest()}<b>${p.chests}</b></button>` : ''}</div>
      <nav><button class="btn plain" data-act="play">Mini-games${p.tickets ? ` <b class="count">${p.tickets}</b>` : ''}</button><button class="btn plain" data-act="camp">Camp</button><button class="btn plain" data-act="map">Map</button><button class="btn plain" data-act="shop">Wardrobe</button><button class="btn plain" data-act="trophies">Trophies</button><button class="btn plain" data-act="report">Progress</button></nav>
      <section class="sheet quests"><h2>Today's quests</h2><ul>${qs.map(x => `<li class="${x.done ? 'done' : ''}"><span>${x.name}</span><b>${x.done ? 'Done!' : `${x.n} of ${x.goal}`}</b><i style="--w:${100 * (x.done ? 1 : x.n / x.goal)}%"></i></li>`).join('')}</ul><p class="note">${MG.QUEST_POINTS} points each. Finish all three for a treasure chest.</p></section>
      <div class="who"><button class="chip" data-act="who">Switch player</button>${cloud.hosted && p.placed ? '<button class="chip" data-act="dare">Challenge a friend</button>' : ''}</div><div class="status">${status()}</div></div>
      <div class="ledge"><div class="purse">${icon.bell}<b>${n(p.points)}</b> points</div>${crew(p)}</div></main>`); live(p);
  };
  const welcome = () => {
    paint(3);
    view('home', `<main class="poster"><form id="join" class="intro"><h1>Math GOAT</h1>${invite() || '<p class="lead">Answer questions, climb the mountain, win back the stars.</p>'}
      <div class="sheet"><label for="name">What should we call you?</label><input class="field" id="name" maxlength="14" autocomplete="off" placeholder="Nickname" value="${esc(draft.name)}">
      <fieldset><legend>Pick your climber</legend>${climbers('coat', draft.coat)}</fieldset>
      ${duel ? '' : `<fieldset><legend>Where should we start?</legend>${stages('stage', draft.stage)}</fieldset><p class="how">Next come 6 quick questions. After that, your answers make the game harder or easier.</p>`}
      <button class="btn big">Let's climb</button>${cloud.db.players.length ? '<button type="button" class="link" data-act="who">Cancel</button>' : cloud.login ? '<button type="button" class="link" data-act="logout">Log out</button>' : cloud.hosted ? '<button type="button" class="link" data-act="gate" data-v="login">Log in instead</button>' : ''}</div></form>
      <div class="ledge">${goat(draft.coat)}</div></main>`); live({ coat: draft.coat, wear: {} });
  };

  /* ---------- Climbing ---------- */
  const SAY = {
    right: ['Goat it!', 'Maaa-gnificent!', 'Hoof-tastic!', 'You climbed that one!', 'Horns up!', 'Sure-footed!', 'That was smooth!'],
    wrong: ['Every climber slips.', 'Good try! Look at this.', 'Mistakes grow brains.', 'We can crack this one.', 'Let me show you a trick.'],
    start: ['You can do this!', 'One hoof at a time.', 'What do you think?', 'Take your time.', 'Ooh, a good one.'],
  };
  const bubble = (t, who = 'goat') => { const b = $('#bubble'); b.textContent = t; b.className = 'bubble ' + who; };

  const begin = session => {
    const p = me(); s = session; after = null; sinceRest ??= { right: 0, asked: 0, earned: 0 };
    paint(s.mode === 'boss' ? Math.min(s.bossFor - 1, MAX) : s.mode === 'practice' ? MG.byId[s.focus].level : s.mode === 'place' ? stage(p.stage).at : s.mode === 'duel' ? s.level : p.level);
    const title = { climb: `${WORLDS[p.level].name}`, boss: `${BOSSES[bossOf(s.bossFor)]?.name}<small>${s.bossFor > MAX ? 'For the crown' : 'To reach ' + WORLDS[s.bossFor]?.name}</small>`, duel: `Friend challenge<small>${s.score == null ? 'Set a score to beat' : `Beat ${s.score} of ${DUEL}`}</small>`, place: 'Finding your path<small>Just try, guesses are fine</small>', practice: `Practice<small>${s.mode === 'practice' ? MG.byId[s.focus].name : ''}</small>` }[s.mode];
    view('play', bar(title) + `<main class="play"><div class="stage" aria-hidden="true"><svg class="steps" viewBox="0 0 96 100" preserveAspectRatio="none"><path fill="var(--face)" d="M0 100V88${[0, 1, 2, 3, 4, 5].map(i => `V${88 - i * 9}H${(i + 1) * 16}`).join('')}V100Z"/><path fill="var(--top)" d="${[0, 1, 2, 3, 4, 5].map(i => `M${i * 16} ${88 - i * 9}h16v3h-16Z`).join('')}"/><path fill="#0a1c38" opacity=".14" d="${[1, 2, 3, 4, 5].map(i => `M${i * 16} ${91 - i * 9}h2.500V100h-2.500Z`).join('')}"/></svg><div class="plateau"></div>
      <div class="flag"></div><div class="yeti ${s.mode === 'climb' ? 'foe' : ''}" ${s.mode === 'boss' || s.mode === 'climb' ? '' : 'hidden'}>${s.mode === 'boss' ? boss(bossOf(s.bossFor)) : ''}</div><div class="hero">${trek.on ? '' : crew(p)}</div><div class="hp3"></div><div id="bubble" class="bubble"></div></div>
      <div class="side"><div id="meter"></div><section class="card" id="card" aria-live="polite"></section></div></main>`);
    live(p); if (trek.on) s.mode === 'boss' ? trek.foe('boss', bossOf(s.bossFor)) : s.mode === 'climb' || trek.foe(null);
    if (s.mode === 'boss') tune('yeti');
    place(); ask();
  };
  // put the goat on the right step and refresh the meter
  const place = () => {
    const p = me(), step = s.mode === 'boss' ? 1 + s.hits : s.mode === 'place' ? Math.min(5, s.step) : s.mode === 'duel' ? s.right : s.mode === 'practice' ? Math.min(5, s.right % 6) : Math.min(3, Math.floor(p.meter / 24)); // climbing stops short of the monster
    $('.hero').style.cssText = `left:${(step * 16 + 8) / .96}%;bottom:${12 + step * 9}%${step ? '' : p.friend ? ';translate:-26% 4%' : ';translate:-36% 4%'}`; $('#bubble').style.cssText = `--b:${12 + step * 9}%;--l:${step * 16}%`;
    $('#points').textContent = n(p.points);
    $('#meter').innerHTML = s.mode === 'boss' ? `<div class="duel"><span>${BOSSES[bossOf(s.bossFor)].name.split(' ')[0]} ${Array.from({ length: BOSS_HITS }, (_, i) => icon.heart(i < BOSS_HITS - s.hits)).join('')}</span><span>You ${Array.from({ length: BOSS_MISSES }, (_, i) => icon.heart(i < BOSS_MISSES - s.fails)).join('')}</span></div>`
      : s.mode === 'climb' ? `<div class="meter"><span>To the boss</span><div role="progressbar" aria-valuenow="${p.meter}" aria-valuemin="0" aria-valuemax="100" aria-label="Climb"><i style="width:${p.meter}%"></i></div><span>${s.streak > 1 ? s.streak + ' in a row!' : p.meter + '%'}</span><span class="tochest" role="img" aria-label="${MG.CHEST_EVERY - p.toChest} more right answers to a treasure chest" title="Right answers until the next chest">${chest()}${MG.CHEST_EVERY - p.toChest}</span></div>`
        : s.mode === 'duel' ? `<div class="meter"><span>Question ${Math.min(s.asked + 1, DUEL)} of ${DUEL}</span><span>${s.right} right</span></div>`
        : s.mode === 'place' ? `<div class="meter"><span>Question ${Math.min(s.step + 1, PLACE.length)} of ${PLACE.length}</span></div>` : `<div class="meter"><span>${starRow(MG.stars(p, s.focus))}</span><span>${s.right} right so far</span></div>`;
  };

  // the world's monster, with its health
  const foeUp = () => { const p = me(), f = MG.foe(p), box = $('.foe'), was = box.dataset.at; box.innerHTML = `<div class="hp" role="img" aria-label="${MONSTERS[f.level].name}, ${f.hp} hits to go">${Array.from({ length: MG.health(f.level) }, (_, i) => icon.heart(i < f.hp)).join('')}</div>${monster(f.level)}`; if (was !== 'here') { box.classList.remove('arrive'); void box.offsetWidth; box.classList.add('arrive'); } box.dataset.at = 'here'; if (trek.on) { trek.foe('monster', f.level); $('.hp3').innerHTML = box.querySelector('.hp').innerHTML; $('.hp3').style.opacity = 1; } };
  // the climber throws a star at the monster or boss
  const attack = ev => {
    const foe = $('.yeti'), hero = $('.hero'); if (foe.hidden) { if (trek.on) { trek.cheer(); trek.go(); } return; }
    const land = () => { if (!foe.isConnected) return; const over = ev.slain != null || ev.bossWon; foe.classList.add(over ? 'slain' : 'hit'); tune(over ? 'slain' : 'hit'); if (s.mode === 'climb') { document.querySelectorAll('.hp .ico, .hp3 .ico').forEach((h, i) => { h.style.opacity = i < (over ? 0 : me().foe?.hp ?? 0) ? 1 : .25; }); if (over) { foe.dataset.at = 'gone'; $('.hp3').style.opacity = 0; } } if (trek.on) { trek.hit(over); setTimeout(() => { trek.cheer(); trek.go(); }, trek.still ? 0 : 420); } };
    if (trek.on) return trek.throwAt(land);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return land();
    const a = hero.getBoundingClientRect(), b = foe.getBoundingClientRect(), star = document.createElement('div'); star.className = 'shot'; star.innerHTML = icon.star(true); document.body.append(star);
    const x = a.left + a.width * .7, y = a.top + a.height * .3, X = b.left + b.width / 2, Y = b.top + b.height / 2, put = (u, v, r, z) => ({ transform: `translate(${u}px, ${v}px) translate(-50%, -50%) rotate(${r}deg) scale(${z})` });
    star.animate([put(x, y, 0, .6), put((x + X) / 2, Math.min(y, Y) - 60, 360, 1.3), put(X, Y, 720, 1)], { duration: 480, easing: 'ease-in' }).onfinish = () => { star.remove(); land(); };
  };

  const ask = () => {
    if (s.mode === 'climb') foeUp();
    q = MG.next(me(), s); given = ''; hinted = false; MG.hush();
    $('.hero').classList.remove('hop', 'shake'); $('.yeti').classList.remove('hit', 'slain', 'lunge');
    s.mode === 'boss' ? bubble(MG.pick(BOSSES[bossOf(s.bossFor)].says), 'yeti') : bubble({ easier: 'Let us get our grip back first.', back: 'Remember this one? You know the trick now!', gold: 'Ooh, shiny! This one is worth double.' }[s.kind] || MG.pick(SAY.start));
    const long = say(q.q).length > 44, num = q.type === 'num', wide = !num && q.choices.some(c => c.length > 20 && !/^[^a-z]*$/.test(c) || c.length > 26);
    $('#card').innerHTML = `<div class="tag"><b>${q.skill.name}</b>${q.skill.tricky ? '<em>Brain teaser</em>' : ''}${{ easier: '<em class="easy">Easier step</em>', back: '<em class="back">Comeback, +10 points</em>', gold: '<em class="gold">Golden question, double points</em>' }[s.kind] || ''}${MG.canSpeak ? `<button class="round small" data-act="talk" aria-label="Read the question aloud">${icon.talk}</button>` : ''}</div>
      <h2 class="${long ? 'long' : ''}">${fmt(q.q).replace(/ {3}/g, '<br>')}</h2>${q.vis || ''}
      ${num ? `<form id="answer" class="num"><div class="entry"><input id="typed" inputmode="none" autocomplete="off" aria-label="Your answer" maxlength="14" placeholder="?">${q.unit ? `<span>${fmt(q.unit)}</span>` : ''}</div>
        <div class="pad">${[7, 8, 9, 4, 5, 6, 1, 2, 3, '−', 0, '.'].map(k => `<button type="button" data-act="key" data-v="${k}">${k}</button>`).join('')}<button type="button" data-act="key" data-v="/" aria-label="fraction slash">/</button><button type="button" data-act="key" data-v="del" aria-label="Delete">${icon.back}</button><button class="go">Go</button></div></form>`
        : `<div class="choices ${wide ? 'wide' : ''}">${q.choices.map((c, i) => `<button data-act="choose" data-v="${i}"><kbd>${i + 1}</kbd><span>${fmt(c)}</span></button>`).join('')}</div>`}
      <div class="help"><button class="chip" data-act="hint">Hint</button><button class="chip" data-act="teach">${s.mode === 'place' ? 'I have not learned this' : 'Teach me'}</button></div><div id="more"></div>`;
    $('#card').classList.toggle('golden', s.kind === 'gold');
    if (s.kind === 'easier' && s.ease > 1) { $('[data-act=hint]').remove(); $('#more').innerHTML = `<p class="hint"><b>Free hint:</b> ${fmt(q.hint)}</p>`; }
    if (q.skill.level < 2 && cloud.db.sound) MG.speak(say(q.q) + (num ? '' : ' ' + q.choices.map(say).join(', or ')));
    if (num && matchMedia('(hover: hover)').matches) $('#typed').focus({ preventScroll: true });
  };

  const answer = (value, taught) => {
    if (after) return;
    const r = taught ? { correct: false } : MG.grade(q, value), ev = MG.record(me(), s, q, r.correct ? 'right' : taught ? 'taught' : 'wrong', hinted);
    MG.reward(me(), s, q, ev, { ok: r.correct, hinted, taught, given: value ?? '' });
    after = ev; sinceRest.asked++; sinceRest.right += r.correct; sinceRest.earned += ev.points + (ev.quests?.length || 0) * MG.QUEST_POINTS + (ev.slain != null ? MG.SLAY_POINTS : 0); save();
    const card = $('#card'); card.querySelector('.help').remove(); MG.hush();
    if (q.type === 'choice') card.querySelectorAll('.choices button').forEach((b, i) => { b.disabled = true; b.classList.add(q.choices[i] === q.a ? 'yes' : q.choices[i] === value ? 'no' : 'dim'); });
    else { card.querySelector('.pad').remove(); $('#typed').disabled = true; $('#typed').classList.add(r.correct ? 'yes' : taught ? 'show' : 'no'); if (taught) $('#typed').value = n(q.a); }
    const tease = ev.bossWon || ev.bossLost ? 'See what happens' : ev.placed != null ? 'See your path' : ev.duelDone ? 'See the score' : ev.bossReady ? 'Meet the boss' : s.ease && s.mode === 'climb' ? (ev.down != null ? 'Next' : 'Try an easier one') : me().chests && s.mode === 'climb' ? 'Open your chest' : 'Next question';
    $('#more').innerHTML = `<div class="verdict ${r.correct ? 'good' : taught ? 'show' : 'bad'}"><h3><span>${r.correct ? 'Correct!' : taught ? 'Here is how it works' : `Not quite. The answer is ${fmt(q.type === 'num' ? n(q.a) : q.a)}`}</span>${ev.points ? `<em>+${ev.points} points</em>` : ''}</h3>
      ${[...(ev.slain != null ? [`You beat ${MONSTERS[ev.slain].name}! +${MG.SLAY_POINTS} points`] : []), ...(ev.comeback ? ['Comeback! You learned that one.'] : []), ...(ev.quests || []).map(x => `Quest done: ${x}. +${MG.QUEST_POINTS} points`), ...(ev.allQuests ? ['All quests done: you won a chest!'] : []), ...(ev.dayChest ? [`${me().stats.days} climbing days: you won a chest!`] : []), ...ev.trophies.map(x => `New trophy: ${x.name}`)].map(x => `<p class="won">${x}</p>`).join('')}
      ${!r.correct && r.why ? `<p class="why">${fmt(r.why)}</p>` : ''}${q.evis || ''}<ol>${q.steps.map((t, i) => `<li style="animation-delay:${.15 + i * .35}s">${fmt(t)}</li>`).join('')}</ol>
      <div class="row"><button class="btn" id="next" data-act="next">${tease}</button>${MG.canSpeak ? '<button class="chip" data-act="talksteps">Read it to me</button>' : ''}</div></div>`;
    const hero = $('.hero'); hero.classList.add(r.correct ? 'hop' : 'shake');
    // phones: show the fight first, then the explanation
    const fight = r.correct && !$('.yeti').hidden && matchMedia('(max-width: 820px)').matches; if (fight) scrollTo(0, 0);
    if (r.correct) attack(ev); else if (!taught) { $('.yeti').classList.add('lunge'); if (trek.on) $('.yeti').hidden ? trek.slip() : trek.lunge(); }
    bubble(MG.pick(r.correct ? SAY.right : SAY.wrong)); tune(ev.bossWon || ev.trophies.length || ev.quests?.length ? 'win' : r.correct ? 'right' : 'wrong');
    if (r.correct) confetti(s.streak % 5 === 0 ? 50 : 14);
    if (q.skill.level < 2 && cloud.db.sound) MG.speak([r.correct ? 'Correct!' : taught ? '' : 'Not quite.', !r.correct && r.why || '', ...q.steps].map(say).join(' '));
    place(); $('#next').focus({ preventScroll: true }); setTimeout(() => { if (after === ev) $('#more')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, fight ? 1300 : 0);
  };

  const next = () => {
    const ev = after, p = me(); after = null;
    if (ev.grew) { const { id, now } = ev.grew; ev.grew = null; after = ev; tune('chest'); confetti(50); return pop(`<div class="pic">${pal(id, now)}</div><h2>${now === 'baby' ? `Crack! It is ${PALS[id].name}!` : `${PALS[id].name} is all grown up!`}</h2><p>${now === 'baby' ? 'Your egg hatched. Keep climbing together and your friend will grow.' : 'Pick a new egg or friend in the Wardrobe to raise next.'}</p>`, [['Keep climbing', 'next']]); }
    if (ev.placed != null) return pop(`<div class="pic">${goat(p.coat, p.wear)}</div><h2>Your mountain starts at ${WORLDS[ev.placed].name}</h2><p>Your answers chose it. If it feels too easy or too hard, the path changes by itself as you play.</p>`, [['Start climbing', 'climb']]);
    if (ev.champion) { confetti(90); return pop(`<div class="pic">${goat(p.coat, { ...p.wear, hat: 'crown' })}</div><h2>You are the Math GOAT!</h2><p>All 14 stars are back in the sky. Greatest of all time.</p>`, [['See the ending', 'scene', 14], ['Home', 'home']]); }
    if (ev.bossWon) { confetti(70); return pop(`<div class="pic">${goat(p.coat, p.wear)}</div><h2>You won a star back! Welcome to ${WORLDS[p.level].name}</h2><p>And 50 bonus points.</p>`, [['What happens next?', 'scene', p.level], ['Keep climbing', 'climb']]); }
    if (ev.bossLost) return pop(`<div class="pic">${boss(bossOf(s.bossFor))}</div><h2>${BOSSES[bossOf(s.bossFor)].name} held on this time</h2><p>You landed ${s.hits} of ${BOSS_HITS} hits. Climb a little more and come back stronger. You keep every point.</p>`, [['Back to climbing', 'climb']]);
    if (ev.bossReady) return pop(`<div class="pic">${boss(bossOf(p.level + 1))}</div><h2>${BOSSES[bossOf(p.level + 1)].name} blocks the path!</h2><p><b>${BOSSES[bossOf(p.level + 1)].rule}</b></p><p>Get ${BOSS_HITS} questions right to beat it. You can miss one. Win and you reach ${p.level < MAX ? WORLDS[p.level + 1].name : 'the very top'}.</p>`, [['Start the battle', 'boss', p.level + 1], ['Not yet', 'home']]);
    if (ev.down != null) { return pop(`<div class="pic">${goat(p.coat, p.wear)}</div><h2>Let's warm up on an easier ledge</h2><p>Good climbers step down to get a better grip. We will be back at ${WORLDS[ev.down + 1].name} soon.</p>`, [['OK, let\'s go', 'climb']]); }
    if (ev.duelDone) return duelEnd();
    if (s.mode === 'climb' && !s.ease && p.chests) { restNext = ev.rest; return openChest('resume'); }
    if (ev.rest) return rest();
    ask();
  };
  let restNext = false;
  const resume = () => { if (restNext) { restNext = false; rest(); } else ask(); };
  const openChest = back => pop(`<div class="pic wobble">${chest()}</div><h2>You found a treasure chest!</h2>`, [['Open it', 'openit', back]]);
  const openIt = back => {
    const got = MG.openChest(me()), more = me().chests > 0 && back === 'home'; if (!got) return ACT[back](); save(); tune('chest'); confetti(50);
    pop(`<div class="pic">${got.friend ? pal(got.friend, 'egg') : chest(true)}</div><h2>${got.friend ? 'You found a mystery egg!' : `${got.points} bonus points!`}</h2><p>${got.friend ? (me().friend === got.friend ? `It climbs with you now. Get ${MG.HATCH} answers right to hatch it!` : 'Your little friend is still growing. Pick this egg in the Wardrobe when you are ready.') : 'Spend them in the Wardrobe.'}</p>${got.trophies.map(x => `<p class="won">New trophy: ${x.name}</p>`).join('')}`, more ? [['Open the next one', 'openit', back], ['Done', back]] : [[back === 'home' ? 'Done' : 'Keep climbing', back]]);
  };

  /* ---------- Friend challenge: a link that holds the same 5 questions, and no names ---------- */
  const readDuel = () => { const m = /^#duel=([0-9a-z]{1,6})-([0-9a-z])-([0-5])$/.exec(location.hash), level = m && parseInt(m[2], 36); duel = m && level >= MIN && level <= MAX ? { seed: parseInt(m[1], 36), level, score: +m[3] } : null; };
  const noDuel = () => { duel = null; history.replaceState(null, '', location.pathname); };
  const duelEnd = () => {
    const was = s.score, r = s.right; s.link = `${location.origin}${location.pathname}#duel=${s.seed.toString(36)}-${s.level.toString(36)}-${r}`; if (r >= (was ?? 0)) confetti(60); tune('win');
    pop(`<div class="pic">${goat(me().coat, me().wear)}</div><h2>${was == null ? `You set the bar at ${r} of ${DUEL}` : r > was ? 'You win!' : r === was ? 'A tie!' : 'Your friend stays ahead, for now'}</h2>${was == null ? '<p>Send the link. Your friend gets the same 5 questions.</p>' : `<p class="score"><span><b>${r}</b> you</span><span><b>${was}</b> your friend</span></p>`}${/^(localhost|127\.)/.test(location.hostname) ? '<p class="note">For now the link only works on this computer. It works for everyone once the game is online.</p>' : ''}<p id="sent" role="status"></p>`, [[was == null ? 'Send the link' : 'Send it back', 'share'], ['Home', 'home']]);
  };
  const share = async () => {
    const data = { title: 'Math GOAT', text: `I got ${s.right} of ${DUEL} on Math GOAT. Can you beat me on the same questions?`, url: s.link };
    if (navigator.share && matchMedia('(pointer: coarse)').matches) try { return await navigator.share(data); } catch (e) { if (e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(`${data.text} ${data.url}`); $('#sent').textContent = 'Link copied. Paste it in a message to your friend.'; } catch { $('#sent').textContent = s.link; }
  };
  const rest = () => {
    const p = me(); p.tickets = Math.min(MG.TICKETS, p.tickets + 1); save();
    const r = sinceRest, long = Date.now() - started > LONG; sinceRest = null; tune('win');
    pop(`<div class="pic">${goat(me().coat, me().wear)}</div><h2>Snack break!</h2><p class="score"><span><b>${r.right}</b> of ${r.asked} right</span><span><b>${n(r.earned)}</b> points earned</span></p><p>${long ? 'You have been climbing for a while. Stretch your legs, drink some water and come back later. Your spot is saved.' : r.right / r.asked >= .8 ? 'You are flying up this mountain.' : 'Every question makes the next one easier.'}</p>`, long ? [['Rest now', 'home'], ['A few more', 'climb']] : [['Play a bonus game', 'play'], ['Keep climbing', 'climb'], ['Stop here', 'home']]);
  };

  /* ---------- Map, wardrobe, progress ---------- */
  const map = () => {
    const p = me(); paint(p.level);
    view('page', bar('Map') + `<main class="map">${[...levels].reverse().map(l => {
      const w = WORLDS[l], sk = MG.levelSkills(l), got = sk.reduce((t, k) => t + MG.stars(p, k.id), 0), open = l <= p.top;
      return `<section class="${w.dark ? 'dark' : ''} ${l === p.level ? 'here' : ''}" style="${trek.on ? `--pic:url(../img/w-${l}.jpg);` : ''}--a:${w.sky[0]};--b:${w.sky[1]};--t:${w.top};--f:${w.face};--in:${(l - MIN) * 2.2}%"><div class="stone">${l === p.level ? goat(p.coat, p.wear) : open ? '' : icon.lock}</div><div><h2>${w.name}</h2><p>${open ? `${got} of ${sk.length * 3} stars` : 'Beat the bosses on the way to get here'}</p></div>${l < p.top || p.goat ? `<span class="lit" role="img" aria-label="Star won back">${icon.star(true)}</span>` : ''}
        ${l === p.level ? '<button class="btn" data-act="climb">Climb</button>' : ''}</section>`;
    }).join('')}<div class="again"><button class="btn plain" data-act="intro">Watch the story</button></div></main>`);
    $('.here')?.scrollIntoView({ block: 'center' });
  };
  const shop = () => {
    const p = me(); paint(p.level);
    view('page', bar('Wardrobe') + `<main class="shop"><div class="mirror">${crew(p)}<div class="coats"><b>Pick your climber</b>${climbers('recoat', p.coat, p)}</div></div>
      <div class="items">${ITEMS.map(i => { const own = p.owned.includes(i.id), on = p.wear[i.slot] === i.id, left = i.price - p.points;
        return `<button class="item ${on ? 'on' : ''}" data-act="item" data-v="${i.id}" ${!own && left > 0 ? 'aria-disabled="true"' : ''}><svg viewBox="-60 -72 124 130" aria-hidden="true">${i.art}</svg><b>${i.name}</b><span>${on ? 'Wearing' : own ? 'Put on' : left > 0 ? `${n(left)} more to go` : `Buy for ${n(i.price)}`}</span></button>`; }).join('')}
      <h2>Themes</h2>${[{ id: '', price: 0 }, ...MG.THEMES].map(t => { const own = !t.id || p.owned.includes(t.id), on = (p.theme || '') === t.id, left = t.price - p.points; return `<button class="item ${on ? 'on' : ''}" data-act="theme" data-v="${t.id}" ${!own && left > 0 ? 'aria-disabled="true"' : ''}><div class="scene">${world(t.id || p.level)}</div><b>${t.id ? WORLDS[t.id].name : 'Mountain worlds'}</b><span>${on ? 'Using' : own ? 'Use' : left > 0 ? `${n(left)} more to go` : `Buy for ${n(t.price)}`}</span></button>`; }).join('')}
      <h2>Mountain friends</h2>${MG.FRIENDS.map(f => { const own = p.friends.includes(f), on = p.friend === f, how = age(p, f), left = (how === 'egg' ? MG.HATCH : MG.GROWN) - (p.grow[f] ?? 0); return `<button class="item ${on ? 'on' : ''} ${own ? '' : 'mystery'}" ${own ? `data-act="friend" data-v="${f}"` : 'disabled'}>${pal(f, own ? how : 'grown')}<b>${!own ? '???' : how === 'egg' ? 'Mystery egg' : PALS[f].name}</b><span>${on ? 'Climbing with you' : own ? 'Bring along' : 'Hides in a chest'}</span>${own && how !== 'grown' ? `<span>${left} more right to ${how === 'egg' ? 'hatch' : 'grow up'}</span>` : ''}</button>`; }).join('')}</div></main>`);
    document.querySelectorAll('[data-act=item] svg').forEach(v => { const b = v.getBBox(); v.setAttribute('viewBox', [b.x - 6, b.y - 6, b.width + 12, b.height + 12].join(' ')); });
  };
  let logShown = 10;
  const week = p => { // the last 7 days
    const days = [6, 5, 4, 3, 2, 1, 0].map(i => { const d = new Date(); d.setHours(12); d.setDate(d.getDate() - i); const k = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(v => String(v).padStart(2, '0')).join('-'); return { name: i ? d.toLocaleDateString('en-US', { weekday: 'short' }) : 'Today', ...(p.days[k] || { n: 0, r: 0 }) }; });
    const top = Math.max(10, ...days.map(d => d.n));
    return `<h3>This week</h3><ul class="week">${days.map(d => `<li aria-label="${d.name}: ${d.r} of ${d.n} right"><b>${d.n ? `${d.r}/${d.n}` : ''}</b><div><i style="height:${100 * d.n / top}%"><u style="height:${d.n ? 100 * d.r / d.n : 0}%"></u></i></div><span>${d.name}</span></li>`).join('')}</ul><p class="note"><i class="key r"></i> right <i class="key"></i> still learning</p>`;
  };
  const trophies = () => {
    const p = me(); paint(p.level);
    view('page', bar('Trophies') + `<main class="report"><div class="sheet"><h2>${p.trophies.length} of ${MG.TROPHIES.length} trophies</h2><ul class="cups">${MG.TROPHIES.map(x => { const on = p.trophies.includes(x.id); return `<li class="${on ? 'on' : ''}">${cup(on)}<b>${x.name}</b><span>${x.how}</span></li>`; }).join('')}</ul>
      <h2 class="gap">Monster book</h2><p>Every world has its own monster. Beat it to add it to your book.</p><ul class="cups">${MONSTERS.map((m, i) => { const k = p.book[i]; return `<li class="${k ? 'on' : 'unseen'}">${monster(i)}<b>${k ? m.name : '???'}</b><span>${k ? `Beaten ${k} ${k === 1 ? 'time' : 'times'}` : `Lives in ${WORLDS[i].name}`}</span></li>`; }).join('')}</ul></div></main>`);
  };
  const report = () => {
    const p = me(), seen = MG.SKILLS.filter(k => p.skills[k.id]), weak = seen.filter(k => MG.stars(p, k.id) < 2).sort((a, b) => MG.mastery(p, a.id) - MG.mastery(p, b.id)).slice(0, 3); paint(p.level);
    const row = k => { const x = p.skills[k.id]; return `<li><span>${k.name}</span>${starRow(MG.stars(p, k.id))}<small>${x ? `${x.r} of ${x.n} right` : 'Not tried yet'}</small><button class="chip" data-act="practice" data-v="${k.id}" aria-label="Practice ${k.name}">Practice</button></li>`; };
    view('page', bar('Progress') + `<main class="report"><div class="sheet"><h2>${esc(p.name)}'s climb</h2><dl><div><dd>${n(p.answered)}</dd><dt>questions</dt></div><div><dd>${p.answered ? Math.round(100 * p.right / p.answered) : 0}%</dd><dt>right</dt></div><div><dd>${p.best}</dd><dt>most in a row</dt></div><div><dd>${n(p.total)}</dd><dt>points earned</dt></div></dl>
      ${week(p)}
      ${weak.length ? `<h3>Good to practice next</h3><ul class="skills">${weak.map(row).join('')}</ul>` : ''}
      ${p.log.length ? `<h3>Answer history</h3><ol class="log">${p.log.slice(0, logShown).map(x => `<li class="${x.ok ? 'ok' : ''}"><small>${new Date(x.t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}, ${esc(MG.byId[x.k]?.name ?? '')}</small><p>${fmt(x.q).replace(/ {3}/g, '<br>')}</p><p><b>${x.ok ? 'Right:' : x.g ? 'Said:' : 'Asked to be taught.'}</b> ${x.g ? fmt(x.g) : ''}${x.ok ? '' : ` <b>Answer:</b> ${fmt(x.a)}`}</p></li>`).join('')}</ol>${p.log.length > logShown ? '<button class="chip" data-act="morelog">Show all</button>' : ''}` : ''}
      ${levels.filter(l => l === p.level || seen.some(k => k.level === l)).reverse().map(l => `<h3>${WORLDS[l].name}</h3><ul class="skills">${MG.levelSkills(l).map(row).join('')}</ul>`).join('')}
      <p class="note">Stars show how steady a skill is lately, so a few misses can take one away. ${cloud.login ? 'Progress is saved to your login.' : 'Progress is saved in this browser only.'}</p><button class="chip" data-act="repath">Too easy or too hard? Pick a new start</button><br><button class="link" data-act="askdelete">Remove ${esc(p.name)}</button></div></main>`);
  };

  /* ---------- Actions ---------- */
  const ACT = {
    home: () => { if (s?.mode === 'duel') noDuel(); s = null; home(); }, map, shop, trophies, next, who, account, resume, share,
    report: () => { logShown = 10; report(); }, morelog: () => { logShown = 100; const y = scrollY; report(); scrollTo(0, y); },
    chest: v => openChest(v), openit: openIt,
    gate: v => { gateMode = v; gate(); }, guest: () => { cloud.db.cur = null; ACT.home(); },
    logout: async () => { try { await cloud.logout(); gateMode = 'login'; gate(); } catch (e) { pop(`<h2>Not logged out yet</h2><p>${esc(e.message)}</p>`, [['OK', 'who']]); } },
    duel: () => begin(MG.newSession('duel', { ...duel })), noduel: () => { noDuel(); home(); },
    dare: () => { duel = null; begin(MG.newSession('duel', { seed: MG.ri(1, 2e9 % 36 ** 6), level: me().level, score: null })); },
    theme: v => {
      const p = me(), y = scrollY, t = MG.THEMES.find(x => x.id === v); let won = [];
      if (t && !p.owned.includes(v)) { if (p.points < t.price) return; p.points -= t.price; p.owned.push(v); tune('buy'); confetti(24); won = MG.trophies(p); }
      p.theme = v; save(); shop(); scrollTo(0, y); $(`[data-act=theme][data-v="${v}"]`).focus({ preventScroll: true });
      if (won.length) pop(`<div class="pic">${cup(true)}</div><h2>New trophy: ${won[0].name}</h2>`, [['Nice', 'shop']]);
    },
    friend: v => { const p = me(), y = scrollY; p.friend = p.friend === v ? null : v; save(); shop(); scrollTo(0, y); $(`[data-act=friend][data-v=${v}]`).focus({ preventScroll: true }); },
    climb: () => { const p = me(); if (p.placed && !p.story) return ACT.intro(); begin(p.placed ? MG.newSession('climb') : MG.newSession('place', { est: stage(p.stage).at, gentle: !!p.stage })); },
    stage: v => { draft.stage = v; document.querySelectorAll('.stages button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); },
    repath: () => pop(`<h2>Where should we start?</h2><p>You get 6 quick questions. You keep all points, friends and trophies.</p>${stages('restage')}`, [['Never mind', 'report']]),
    restage: v => { const p = me(); p.stage = v; p.placed = false; save(); ACT.climb(); },
    boss: v => begin(MG.newSession('boss', { bossFor: +v })),
    practice: v => begin(MG.newSession('practice', { focus: v })),
    sound: (v, b) => { cloud.db.sound = !cloud.db.sound; cloud.save(); b.innerHTML = cloud.db.sound ? icon.sound : icon.mute; b.setAttribute('aria-pressed', cloud.db.sound); if (!cloud.db.sound) MG.hush(); },
    switch: v => { cloud.db.cur = v; sinceRest = null; cloud.save(); home(); },
    new: () => { draft = { coat: 'white', name: '', stage: '' }; welcome(); $('#name').focus(); },
    coat: v => { live({ coat: v, wear: {} }); draft.name = $('#name').value; draft.coat = v; document.querySelectorAll('.coat').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); $('.ledge').innerHTML = goat(v); },
    key: v => { const i = $('#typed'); i.value = v === 'del' ? i.value.slice(0, -1) : (i.value + v).slice(0, 14); },
    choose: v => answer(q.choices[+v]),
    hint: (v, b) => { hinted = true; b.remove(); $('#more').innerHTML = `<p class="hint">${fmt(q.hint)} <small>Points are halved with a hint.</small></p>`; },
    teach: () => answer(null, true),
    talk: () => MG.speak(say(q.q)), talksteps: () => MG.speak(q.steps.map(say).join(' ')),
    recoat: v => { me().coat = v; save(); shop(); },
    item: v => {
      const p = me(), i = ITEMS.find(x => x.id === v), own = p.owned.includes(v), y = scrollY;
      if (!own) { if (p.points < i.price) return; p.points -= i.price; p.owned.push(v); tune('buy'); confetti(24); }
      if (own && p.wear[i.slot] === v) delete p.wear[i.slot]; else p.wear[i.slot] = v;
      save(); shop(); scrollTo(0, y); $(`[data-act=item][data-v=${v}]`).focus({ preventScroll: true });
    },
    askdelete: () => pop(`<h2>Remove ${esc(me().name)}?</h2><p>This deletes the points, outfits and progress for this player.</p>`, [['Keep', 'report'], ['Remove', 'delete']]),
    delete: async () => { try { await cloud.remove(me().id); home(); } catch (e) { pop(`<h2>Not removed</h2><p>${esc(e.message)}</p>`, [['OK', 'report']]); } },
  };

  trek.lost = () => { document.documentElement.dataset.world = ''; home(); }; // the graphics card gave up: go on with flat scenery
  MG.app = { $, ACT, me, save, tune, paint, view, pop, bar, confetti }; // games.js adds its screens to ACT

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
    if ($('#pop').open && b.dataset.act !== 'share') $('#pop').close();
    if (!['choose', 'item', 'theme', 'build', 'balloon', 'ledge', 'flip'].includes(b.dataset.act)) tune('tap');
    ACT[b.dataset.act](b.dataset.v, b);
  });
  document.addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target, val = id => $('#' + id).value;
    if (f.id === 'gate') return busy(f, async () => {
      if (gateMode !== 'login') checkPassword(val('login'), val('password'));
      const r = await cloud.enter(gateMode, { login: val('login'), password: val('password'), code: $('#code')?.value, bring: $('#bring')?.checked });
      who(); if (r.code) showCode(r.code, 'who');
    });
    if (f.id === 'repass') return busy(f, async () => { checkPassword(cloud.login, val('fresh')); const r = await cloud.password(val('old'), val('fresh')); showCode(r.code, 'account'); });
    if (f.id === 'close') return busy(f, async () => { await cloud.close(val('bye')); gateMode = 'login'; gate(); });
    if (f.id === 'join') {
      const p = MG.newPlayer($('#name').value.trim() || 'Climber', draft.coat); p.stage = draft.stage;
      MG.upgrade(p); cloud.db.players.push(p); cloud.db.cur = p.id; sinceRest = null; save(); duel ? ACT.duel() : ACT.climb();
    } else if (!after) { const v = $('#typed').value; if (Number.isNaN(MG.parse(v))) { bubble(v ? 'Type a number, like 12 or 3/4.' : 'Type your answer first!'); $('#typed').focus(); } else answer(v); }
  });
  document.addEventListener('keydown', e => {
    if (document.body.dataset.view !== 'play' || $('#pop').open || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.repeat && e.key === 'Enter') return e.preventDefault();
    if (after || !q) return;
    if (q.type === 'choice' && /^[1-4]$/.test(e.key)) { e.preventDefault(); answer(q.choices[e.key - 1]); }
    else if (q.type === 'num' && document.activeElement !== $('#typed') && /^[-\d./]$/.test(e.key)) { $('#typed').focus(); }
    else if (q.type === 'num' && e.key === 'Enter' && document.activeElement === $('#typed')) { e.preventDefault(); $('#answer').requestSubmit(); }
  });
  $('#pop').addEventListener('cancel', e => e.preventDefault());

  document.addEventListener('change', e => { if (e.target.id === 'peek') $('#password').type = e.target.checked ? 'text' : 'password'; });

  /* ---------- Start ---------- */
  const idle = () => document.body.dataset.view === 'home' && !$('form') && !$('#pop').open;
  cloud.onLost = note => { gateMode = 'login'; if ($('#pop').open) $('#pop').close(); gate(note); };
  cloud.onChange = () => { if ($('.status')) $('.status').innerHTML = status(); };
  document.addEventListener('visibilitychange', async () => { if (!document.hidden && cloud.login && idle()) { const cur = cloud.db.cur; await cloud.refresh(); if (idle() && cur === cloud.db.cur) me() ? home() : who(); } });
  addEventListener('hashchange', () => { readDuel(); if (duel && !$('#gate')) { if ($('#pop').open) $('#pop').close(); home(); } });
  readDuel(); paint(3);
  cloud.start().then(on => on === false ? gate() : on ? who() : home(), e => gate(e.message));
}
