// Screens for the mini-games, the camp and the story. Rules and words are in extras.js.
{
  const { app, GAMES, WORLDS, BOSSES, CAMP, INTRO, TALES, fmt, say, n, esc, goat, boss, camp, campArt, cup, world, icon } = MG;
  const { $, ACT, me, save, tune, paint, view, pop, bar, confetti } = app;
  const talk = t => { if (me().level < 2 && MG.cloud.db.sound) MG.speak(say(t)); };
  let run = 0; // goes up when a game starts or ends, so old timers know to stop

  /* ---------- Mini-games ---------- */
  const TIME = 60;
  const play = () => {
    const p = me(); paint(p.level); run++;
    view('page', bar('Mini-games') + `<main class="report"><div class="sheet"><h2>Pick a game</h2><p>${p.tickets ? `You have ${p.tickets} game ${p.tickets === 1 ? 'ticket' : 'tickets'}. Every 10 questions wins another.` : 'No tickets left. Answer 10 questions to win one.'}</p>
      <div class="games">${Object.entries(GAMES).map(([id, g]) => `<button class="item" data-act="game" data-v="${id}" ${p.tickets ? '' : 'disabled'}><span class="gamepic ${id}">${{ pop: '<i></i><i></i><i></i>', jump: goat(p.coat, p.wear), match: '<u>6 × 4</u><u>24</u>' }[id]}</span><b>${g.name}</b><span>${g.how}</span>${p.games[id] ? `<span>Your best: ${p.games[id]}</span>` : ''}</button>`).join('')}</div>
      <div class="row"><button class="btn" data-act="climb">Keep climbing</button></div></div></main>`);
  };
  let g;
  const game = id => {
    const p = me(); if (!p.tickets) return play();
    p.tickets--; save(); paint(p.level); const mine = ++run;
    g = { id, score: 0, miss: 0, left: TIME, busy: false };
    view('game', bar(`${GAMES[id].name}<small>${GAMES[id].how}</small>`) + `<main class="arena"><div class="meter"><span id="clock"></span><span id="score"></span></div><div id="field" class="${id}"></div></main>`);
    if (id === 'match') deal(); else { round(); tick(mine); }
    show();
  };
  const show = () => { $('#clock').textContent = g.id === 'match' ? `${g.tries} ${g.tries === 1 ? 'try' : 'tries'}` : `${g.left} seconds`; $('#score').textContent = g.id === 'jump' ? `Height ${g.score}` : g.id === 'match' ? `${g.score} of ${g.pairs} pairs` : `${g.score} popped`; };
  const tick = mine => setTimeout(() => { if (mine !== run || document.body.dataset.view !== 'game') return; g.left--; show(); g.left > 0 ? tick(mine) : end(); }, 1000);
  const round = () => {
    const p = me(), f = MG.fact(p.level); let guard = 0; while (f.q === g.q && guard++ < 20) Object.assign(f, MG.fact(p.level));
    g.q = f.q; g.a = f.a; g.busy = false; g.opts = MG.options(f.a, g.id === 'pop' ? 5 : 3);
    const ask = `<h2 class="ask">${fmt(f.q)}</h2>`;
    $('#field').innerHTML = g.id === 'pop' ? ask + `<div class="sky">${g.opts.map((v, i) => `<button class="loon" data-act="balloon" data-v="${i}" style="--c:${['#ff5c6c', '#2f9fe8', '#ffc933', '#4bbf73', '#b06be0'][i]};--d:${-i * .7}s;--y:${[18, 0, 30, 6, 22][i]}px"><span>${n(v)}</span></button>`).join('')}</div>`
      : ask + `<div class="cliff"><div class="ledges">${g.opts.map((v, i) => `<button class="step" data-act="ledge" data-v="${i}">${n(v)}</button>`).join('')}</div><div class="jumper">${goat(p.coat, p.wear)}</div></div>`;
    talk(f.q);
  };
  const guess = (v, b) => {
    if (g.busy) return; g.busy = true; const mine = run, ok = g.opts[v] === g.a;
    const right = $('#field').querySelectorAll('.loon, .step')[g.opts.indexOf(g.a)];
    if (ok) { g.score++; tune('right'); b.classList.add('hit'); if (g.id === 'jump') { $('.jumper').style.left = `${(+v * 2 + 1) * 100 / 6}%`; $('.jumper').classList.add('up'); } } else { g.miss++; tune('wrong'); b.classList.add('oh'); right.classList.add('was'); }
    show(); setTimeout(() => { if (mine === run && document.body.dataset.view === 'game') round(); }, ok ? 450 : 1500);
  };
  const deal = () => {
    const level = me().level, list = MG.pairs(level, level < 2 ? 4 : 6); g.pairs = list.length; g.tries = 0; g.open = [];
    g.cards = MG.shuffle(list.flatMap((f, i) => [{ i, t: fmt(f.q), s: f.q }, { i, t: n(f.a), s: String(f.a) }]));
    $('#field').innerHTML = `<div class="cards">${g.cards.map((c, i) => `<button class="flip" data-act="flip" data-v="${i}" aria-label="Card ${i + 1}"></button>`).join('')}</div>`;
  };
  const flip = (v, b) => {
    if (g.busy || b.classList.contains('up') || document.body.dataset.view !== 'game') return;
    const c = g.cards[v]; b.classList.add('up'); b.innerHTML = c.t; b.removeAttribute('aria-label'); g.open.push(b); talk(c.s); tune('tap');
    if (g.open.length < 2) return;
    const [x, y] = g.open, mine = run; g.open = []; g.tries++;
    if (g.cards[x.dataset.v].i === c.i) { g.score++; x.classList.add('done'); y.classList.add('done'); tune('right'); if (g.score === g.pairs) { g.busy = true; setTimeout(() => mine === run && document.body.dataset.view === 'game' && end(), 900); } }
    else { g.busy = true; setTimeout(() => { if (mine !== run) return; for (const k of [x, y]) { k.classList.remove('up'); k.innerHTML = ''; k.setAttribute('aria-label', `Card ${+k.dataset.v + 1}`); } g.busy = false; }, 1300); }
    show();
  };
  const end = () => {
    run++; const p = me(), score = g.id === 'match' ? Math.max(g.pairs, g.pairs * 3 - g.tries) : g.score, r = MG.gameEnd(p, g.id, score); save(); tune('win'); confetti(50);
    pop(`<div class="pic">${goat(p.coat, p.wear)}</div><h2>${g.id === 'pop' ? `You popped ${g.score}!` : g.id === 'jump' ? `You climbed ${g.score} ledges!` : `All pairs found in ${g.tries} tries!`}</h2><p>${r.pts ? `+${r.pts} points.` : 'Warmed up and ready!'} ${r.best && score ? 'That is your new best.' : ''}</p>${r.trophies.map(x => `<p class="won">New trophy: ${x.name}</p>`).join('')}`, [['Keep climbing', 'climb'], ...(p.tickets ? [['Play another', 'play']] : []), ['Home', 'home']]);
  };

  /* ---------- Camp ---------- */
  const campPage = () => {
    const p = me(); paint(p.level); const lit = p.goat ? 14 : p.top;
    const sky = Array.from({ length: 14 }, (_, i) => `<g transform="translate(${70 + i * 81} ${50 + (i * 37) % 70}) scale(${i < lit ? 1.5 : 1.1})"><path d="M0-12l3.600 7.600 8.400 1-6.200 5.800 1.600 8.400L0 6.700l-7.400 4.100 1.600-8.400L-12-3.400l8.400-1Z" fill="${i < lit ? '#ffd34d' : '#0a1c38'}" opacity="${i < lit ? 1 : .2}"/></g>`).join('');
    view('page', bar('Camp') + `<main class="camp">${camp(p, sky)}<div class="report"><div class="sheet"><h2>Build your camp</h2><p>${lit} of 14 stars are back in the sky. Win boss battles to bring back the rest.</p>
      <div class="items">${CAMP.map(c => { const own = p.owned.includes(c.id), left = c.price - p.points; return `<button class="item ${own ? 'on' : ''}" data-act="build" data-v="${c.id}" ${own ? 'disabled' : left > 0 ? 'aria-disabled="true"' : ''}>${campArt(c.id.slice(5))}<b>${c.name}</b><span>${own ? 'In your camp' : left > 0 ? `${n(left)} more to go` : `Buy for ${n(c.price)}`}</span></button>`; }).join('')}</div></div></div></main>`);
    document.querySelectorAll('.camp .item svg').forEach(v => { const b = v.getBBox(); v.setAttribute('viewBox', [b.x - 8, b.y - 8, b.width + 16, b.height + 16].join(' ')); });
  };
  const build = id => {
    const p = me(), c = CAMP.find(x => x.id === id); if (p.owned.includes(id) || p.points < c.price) return;
    p.points -= c.price; p.owned.push(id); const won = MG.trophies(p); save(); tune('buy'); campPage(); confetti(40);
    if (won.length) pop(`<div class="pic">${cup(true)}</div><h2>New trophy: ${won[0].name}</h2>`, [['Nice', 'camp']]);
  };

  /* ---------- Story ---------- */
  let reel = [], at = 0;
  const STAR = '<svg viewBox="-14 -14 28 28" class="bigstar" aria-hidden="true"><path d="M0-12l3.600 7.600 8.400 1-6.200 5.800 1.600 8.400L0 6.700l-7.400 4.100 1.600-8.400L-12-3.400l8.400-1Z" fill="#ffd34d" stroke="#fff3c4" stroke-width="1"/></svg>';
  const frame = () => {
    const p = me(), f = reel[at], last = at === reel.length - 1; paint(f.world);
    const cast = { stars: STAR.repeat(5), all: Object.keys(BOSSES).map(boss).join(''), goat: goat(p.coat, p.wear), won: STAR + goat(p.coat, p.wear) }[f.who] ?? boss(f.who) + STAR;
    view('story', `<main class="comic"><section class="panel"><div class="scenery">${world(f.world)}</div><div class="cast ${f.who}">${cast}</div>${BOSSES[f.who] ? `<p class="quote"><b>${BOSSES[f.who].name}:</b> ${esc(f.text)}</p>` : `<p class="caption">${esc(f.text)}</p>`}</section>
      <div class="row"><button class="btn big" data-act="${last ? 'storyend' : 'panel'}">${last ? 'Keep climbing' : 'Next'}</button>${last ? '' : '<button class="btn plain" data-act="storyend">Skip</button>'}</div></main>`);
    $('.comic .btn').focus({ preventScroll: true }); talk(f.text);
  };
  const tell = panels => { reel = panels; at = 0; frame(); };

  Object.assign(ACT, {
    play, game, camp: campPage, build, balloon: guess, ledge: guess, flip,
    intro: () => tell(INTRO), panel: () => { at++; frame(); }, storyend: () => { const p = me(); p.story = 1; save(); ACT.climb(); },
    scene: v => { const to = +v, who = MG.bossOf(to); tell([{ world: Math.min(to, MG.MAX + 1) - 1, who, text: TALES[to][0] }, { world: Math.min(to, MG.MAX), who: to > MG.MAX ? 'all' : 'won', text: TALES[to][1] }]); },
  });
}
