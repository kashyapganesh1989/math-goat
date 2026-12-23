// Bosses, quick facts for the mini-games, growing friends, the camp shop and the story. Rules and words only; screens are in games.js.
{
  const MG = (globalThis.MG ??= {});
  const { ri, pick, shuffle } = MG;

  /* ---------- Bosses: each has its own kind of question (see engine.js) ---------- */
  const BOSSES = {
    yeti: { name: 'Frost the yeti', rule: 'Frost loves riddles. Expect brain teasers!', says: ['GRRR! Answer me this!', 'Nobody passes!', 'Too tricky for you?'] },
    dragon: { name: 'Blaze the dragon', rule: 'Blaze burns up the answer choices. You type every answer yourself!', says: ['No choices! I burned them!', 'Feel the heat!', 'Roast or answer!'] },
    robot: { name: 'Gizmo the robot', rule: 'Gizmo wants careful work, one step at a time.', says: ['BEEP. COMPUTE THIS.', 'ERROR NOT ALLOWED.', 'SHOW ME YOUR LOGIC.'] },
    sea: { name: 'Inky the sea monster', rule: 'Inky pulls up brain teasers from here and from worlds you have passed!', says: ['Remember this one?', 'From the deep, a puzzle!', 'Blub! Try this!'] },
  };
  MG.bossOf = to => to > MG.MAX ? 'yeti' : ['yeti', 'dragon', 'robot', 'sea'][to % 4];

  /* ---------- Quick facts: small enough to do in your head ---------- */
  const m = MG.n;
  const FACTS = {
    0: [() => { const a = ri(1, 4), b = ri(1, 4); return [`${a} + ${b}`, a + b]; }, () => { const a = ri(3, 6), b = ri(1, 2); return [`${a} − ${b}`, a - b]; }],
    1: [() => { const a = ri(3, 9), b = ri(3, 9); return [`${a} + ${b}`, a + b]; }, () => { const a = ri(8, 15), b = ri(2, 7); return [`${a} − ${b}`, a - b]; }],
    2: [() => { const a = ri(12, 48), b = ri(3, 9); return [`${a} + ${b}`, a + b]; }, () => { const a = ri(21, 60), b = ri(3, 9); return [`${a} − ${b}`, a - b]; }, () => { const a = ri(3, 12); return [`double ${a}`, 2 * a]; }],
    3: [() => { const a = ri(2, 9), b = ri(3, 9); return [`${a} × ${b}`, a * b]; }],
    4: [() => { const a = ri(3, 9), b = ri(4, 9); return [`${a} × ${b}`, a * b]; }, () => { const a = ri(3, 9), b = ri(3, 9); return [`${a * b} ÷ ${a}`, b]; }],
    5: [() => { const a = ri(11, 15), b = ri(3, 6); return [`${a} × ${b}`, a * b]; }, () => { const a = ri(2, 9), b = ri(2, 5), c = ri(2, 5); return [`${a} + ${b} × ${c}`, a + b * c]; }],
    6: [() => { const [p, k] = pick([[50, 2], [25, 4], [10, 10], [20, 5]]), v = ri(2, 12); return [`${p}% of ${v * k}`, v]; }],
    7: [() => { const a = ri(2, 9), b = ri(2, 9); return [`−${a} × ${b}`, -a * b]; }, () => { const a = ri(2, 8), b = ri(a + 1, 14); return [`${a} − ${b}`, a - b]; }],
    8: [() => { const a = ri(6, 15); return [`${a}^2`, a * a]; }, () => { const a = ri(4, 13); return [`√{${a * a}}`, a]; }, () => { const a = ri(3, 8); return [`2^${a}`, 2 ** a]; }],
    9: [() => { const a = ri(2, 6), x = ri(2, 9), b = ri(1, 9); return [`${a}x + ${b} = ${a * x + b}`, x]; }],
    10: [() => { const a = ri(7, 27) * 5; return [`180 − ${a}`, 180 - a]; }, () => { const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]]); return [`√{${a}^2 + ${b}^2}`, c]; }],
    11: [() => { const [b, e] = pick([[2, 3], [2, 4], [2, 5], [2, 6], [3, 2], [3, 3], [3, 4], [5, 2], [5, 3], [10, 3], [10, 4]]); return [`log_{${b}} ${m(b ** e)}`, e]; }, () => { const a = ri(2, 6); return [`${a * a}^{1/2}`, a]; }],
    12: [() => { const a = ri(4, 9); return [`C(${a}, 2)`, a * (a - 1) / 2]; }, () => { const a = ri(3, 5); return [`${a}!`, [6, 24, 120][a - 3]]; }],
    13: [() => { const a = ri(2, 9), b = ri(2, 6); return [`slope of ${b}x^2 at x = ${a}`, 2 * a * b]; }, () => { const a = ri(20, 60), b = ri(5, 9); return [`${a} mod ${b}`, a % b]; }],
  };
  const fact = level => { const l = level < 5 ? level : pick([level, level, level - 1, level - 2]), [q, a] = pick(FACTS[l])(); return { q, a }; };
  const options = (a, k) => { // the answer and k-1 near misses
    const out = [a], near = shuffle([a + 1, a - 1, a + 2, a - 2, a + 10, a - 10, a + 3, a + 5]).filter(v => a < 0 || v >= 0);
    for (const v of near) if (out.length < k && !out.includes(v)) out.push(v);
    return shuffle(out);
  };
  const pairs = (level, k) => { const out = []; for (let i = 0; i < 500 && out.length < k; i++) { const f = fact(level); if (!out.some(x => x.a === f.a) && f.q !== String(f.a)) out.push(f); } return out; };
  const GAMES = { pop: { name: 'Balloon Pop', how: 'Pop the right answer.' }, jump: { name: 'Goat Jump', how: 'Jump to the right answer.' }, match: { name: 'Memory Match', how: 'Find the matching pairs.' } };
  const GAME_POINTS = 3, GAME_MAX = 60, TICKETS = 5;
  const gameEnd = (p, id, score) => { const pts = Math.min(GAME_MAX, score * GAME_POINTS), best = score > (p.games[id] ?? 0); p.points += pts; p.total += pts; p.games[id] = Math.max(score, p.games[id] ?? 0); return { pts, best, trophies: MG.trophies(p) }; };

  /* ---------- Friends hatch and grow while they climb with you ---------- */
  const HATCH = 5, GROWN = 30;
  const age = (p, id) => { const k = p.grow?.[id] ?? GROWN; return k < HATCH ? 'egg' : k < GROWN ? 'baby' : 'grown'; };
  const growFriend = (p, ev) => {
    const id = p.friend; if (!id || age(p, id) === 'grown') return;
    const was = age(p, id); p.grow[id] = (p.grow[id] ?? 0) + 1; const now = age(p, id);
    if (was !== now) ev.grew = { id, now };
  };

  /* ---------- Camp ---------- */
  const CAMP = [['flag', 'Camp flag', 40], ['fire', 'Campfire', 60], ['tent', 'Cozy tent', 100], ['lights', 'Fairy lights', 120], ['garden', 'Flower garden', 150], ['swing', 'Tire swing', 200], ['slide', 'Big slide', 280], ['scope', 'Telescope', 350], ['tree', 'Treehouse', 500], ['balloon', 'Hot-air balloon', 800]].map(([id, name, price]) => ({ id: 'camp_' + id, name, price }));

  /* ---------- Story: who is in the picture, the world behind them, and the words ---------- */
  const INTRO = [
    { world: 11, who: 'stars', text: 'Every night, 14 bright stars lit up the great mountain, one star for each world.' },
    { world: 11, who: 'all', text: 'Then the stars went out. Frost, Blaze, Gizmo and Inky had taken them!' },
    { world: 3, who: 'goat', text: 'Only a clever climber can win them back, one puzzle at a time. That climber is you!' },
  ];
  // one line from the beaten boss, one about what comes next; index = the world just reached
  const TALES = {
    1: ['Fine, take the barn star! It was getting hot in my claws anyway.', 'The barn glows again. The ducks at the pond are waving at you!'],
    2: ['BEEP. YOU WIN. I ONLY WANTED TO COUNT IT.', 'The pond star is back. Can you smell the sea?'],
    3: ['Blub. I used your star as a night light. It is dark down there.', 'The beach star shines over the waves. A meadow path leads up.'],
    4: ['Grrr... good riddle work. Between us, the star was too cold to hug.', 'The meadow star is home. Apples are ripe on the hill ahead!'],
    5: ['How did you type that so fast? Here, take the star. It would not even toast a marshmallow.', 'The orchard star twinkles. It is quiet in the pine woods. Too quiet.'],
    6: ['LOGIC APPROVED. STAR RETURNED. PLEASE RATE THIS BATTLE.', 'The forest star lights the trail. Listen, a waterfall!'],
    7: ['You remembered everything! I forget where I leave my own tentacles.', 'The falls star sparkles in the mist. The canyon rocks glow red ahead.'],
    8: ['You again! My riddles are not scary any more, are they?', 'The canyon star is back. Something glitters inside the cave.'],
    9: ['I will tell you a secret. We took the stars because we could not solve the puzzles on them.', 'So that is why! The cave star floats up, and snow begins to fall.'],
    10: ['QUESTION: COULD YOU TEACH ME THE SHORTCUT YOU USED? ASKING FOR A ROBOT.', 'You show Gizmo the trick. The snow star rises above the clouds.'],
    11: ['Nobody ever explained it so nicely. Blub. Thank you.', 'Inky waves all eight arms. Green light dances over the ridge.'],
    12: ['I practiced a riddle for you all week. And you solved it! I am almost proud.', 'The aurora star is home. The air is thin, and space is close.'],
    13: ['Go on, little climber. We will be cheering for you from here.', 'Only one star is left, and it is on the Moon.'],
    14: ['You did it. All 14 stars! Will you help us learn, so that we never need to take one again?', 'And so the bosses became friends, the sky was full of light, and the climber became a teacher.'],
  };

  Object.assign(MG, { BOSSES, fact, options, pairs, FACTS, GAMES, TICKETS, gameEnd, HATCH, GROWN, age, growFriend, CAMP, INTRO, TALES });
}
