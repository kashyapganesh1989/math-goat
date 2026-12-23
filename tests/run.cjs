// node tests/run.cjs            check every skill and play simulated games
// node tests/run.cjs skills     only the skills      (these two can run side by side)
// node tests/run.cjs players    only the simulated games
// node tests/run.cjs show       print one sample of each skill to read through
const path = require('path'), assert = require('assert');
for (const f of ['format', 'visuals', 'questions', 'puzzles', 'little', 'extras', 'monsters', 'engine', 'rewards']) require(path.join(__dirname, '../public/js', f + '.js'));
const MG = globalThis.MG;
let seed = 7; MG.rng = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };

// Numeric value of a choice, when it has one: catches two choices that are secretly equal
const value = s => {
  let t = s.replace(/−/g, '-').replace(/,/g, '').replace(/×/g, '*').replace(/π/g, (m, i) => /\d/.test(s[i - 1] || '') ? '*3.14159265' : '3.14159265');
  t = t.replace(/(\d)?√\{(\d+)\}/g, (_, d, r) => (d ? d + '*' : '') + `Math.sqrt(${r})`).replace(/\^\{(-?\d+)\}/g, '**($1)').replace(/\[\[([^|\]]*)\|([^\]]*)\]\]/g, '(($1)/($2))');
  if (/[a-zA-Z]/.test(t.replace(/Math\.sqrt/g, '')) || /remainder|\(\S+ \S+\)|:/.test(t)) return NaN;
  try { return Function('return ' + t)(); } catch { return NaN; }
};

const only = process.argv[2], ROUNDS = 1500, bad = /NaN|undefined|null|Infinity|\[object|--|\+ −|− −/;
// Puzzles solved a second way, by trying everything, from the numbers in the question text
const count = (a, b, ok) => { let c = 0; for (let i = a; i <= b; i++) if (ok(i)) c++; return c; };
const first = ok => { for (let i = 1; i < 1e5; i++) if (ok(i)) return i; };
const BRUTE = {
  '2.legs': (g, c) => 4 * g + 2 * c, '2.both': (f, b) => first(t => t - b + 1 === f), '2.cards': (...v) => Math.max(...v.flatMap((x, i) => v.flatMap((y, j) => i === j ? [] : [10 * x + y]))),
  '2.secret': (a, b, t) => first(v => v > a && v < b && Math.floor(v / 10) + v % 10 === t), '1.balance': (a, b, c) => first(x => x + c === a + b), '0.hide': (t, v) => first(x => x + v === t),
  '3.flags': (len, gap) => count(0, len, i => i % gap === 0), '3.twins': (c, t) => first(x => x + x + c === t),
  '4.legs': (h, l) => first(g => 4 * g + 2 * (h - g) === l), '4.snail': (h, up, down) => { let at = 0, d = 0; for (;;) { d++; at += up; if (at >= h) return d; at -= down; } },
  '4.secret': (s, k) => first(v => v > 9 && Math.floor(v / 10) + v % 10 === s && Math.floor(v / 10) - v % 10 === k),
  '6.batball': (t, d) => first(x => x + x + d === t), '6.leftover': (min, a, b, c, r) => first(v => v > min && [a, b, c].every(g => v % g === r)),
  '7.before': (p, s) => first(o => o * (100 - p) === s * 100), '7.shake': k => { let c = 0; for (let i = 0; i < k; i++) for (let j = 0; j < i; j++) c++; return c; },
  '7.speed': (a, b) => Math.round(2 / (1 / a + 1 / b) * 1e6) / 1e6,
  '8.last': (b, e) => { let r = 1; for (let i = 0; i < e; i++) r = r * b % 10; return r; },
  '9.roots': (a, b) => count(1, 99, i => i * i > a && i * i < b), '9.odds': (...v) => { let t = 0; for (let i = 1; i <= v[3]; i += 2) t += i; return t; },
  '10.third': (a, b) => count(1, 99, c => c < a + b && c > Math.abs(a - b)),
  '10.diag': k => { let c = 0; for (let i = 0; i < k; i++) for (let j = i + 2; j < k; j++) if (!(i === 0 && j === k - 1)) c++; return c; },
  '11.zeros': (_, k) => { let f = 1n, z = 0; for (let i = 2n; i <= BigInt(k); i++) f *= i; while (f % 10n === 0n) { f /= 10n; z++; } return z; },
  '12.paths': (a, b) => { const go = (x, y) => x && y ? go(x - 1, y) + go(x, y - 1) : 1; return go(a, b); },
};
let made = 0, fails = 0;
if (!only || only === 'skills') for (const s of MG.SKILLS) try {
  for (let i = 0; i < ROUNDS; i++) {
    const q = MG.make(s), all = [q.q, q.hint, ...q.steps, ...q.wrong.flat(), q.vis || '', q.evis || '', q.a].map(String);
    made++;
    for (const t of all) assert(!bad.test(t), `${s.id}: "${t}" in "${q.q}"`);
    for (const t of all.filter(t => !t.startsWith('<svg'))) assert(!/[{}\[\]|]/.test(MG.fmt(t).replace(/<[^>]*>/g, '')), `${s.id}: markup left in "${t}"`);
    assert(q.steps.length >= 2 && q.hint, s.id + ' needs steps and a hint');
    if (q.type === 'num') {
      assert(Number.isFinite(q.a), s.id);
      assert(MG.grade(q, MG.n(q.a)).correct, `${s.id}: typing ${MG.n(q.a)} is not accepted`);
      for (const [w] of q.wrong) assert(!MG.grade(q, w).correct, `${s.id}: ${w} accepted for ${q.a}`);
      assert(q.steps.join(' ').replace(/,/g, '').includes(MG.n(q.a).replace(/,/g, '')), `${s.id}: steps never reach ${MG.n(q.a)}: ${q.q} / ${q.steps.join(' ')}`);
    } else {
      assert.equal(new Set(q.choices).size, 4, s.id);
      assert(q.choices.includes(q.a), s.id);
      const right = value(q.a);
      if (s.id !== '8.sci') for (const [w] of q.wrong) assert(!(Math.abs(value(w) - right) < 1e-7), `${s.id}: ${w} equals the answer ${q.a} for ${q.q}`);
    }
    const brute = BRUTE[s.id];
    if (brute) { const nums = q.q.replace(/−/g, '-').match(/-?\d+/g).map(Number); assert.equal(q.a, brute(...nums), `${s.id}: ${q.q}`); }
    // recompute plain arithmetic independently from the question text
    const m = /^([\d\s+−×÷().,]+) = \?$/.exec(q.q);
    if (m && q.type === 'num') assert(Math.abs(Function('return ' + m[1].replace(/,/g, '').replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/'))() - q.a) < 1e-6, `${s.id}: ${q.q} is not ${q.a}`);
  }
} catch (e) { fails++; console.log('FAIL', e.message); }
if (fails) process.exit(1);
if (made) console.log(`ok  ${MG.SKILLS.length} skills, ${made} questions checked`);

// The rules for mistakes, rewards and friend challenges
if (!only || only === 'players') {
  for (const id of MG.FAMILIES.flat()) assert(MG.byId[id], 'unknown skill in FAMILIES: ' + id);
  let lower = 0, eased = 0;
  for (const skill of MG.SKILLS) {
    const p = MG.upgrade(MG.newPlayer('T', 'white', skill.level)), s = MG.newSession('climb');
    s.recent.push(skill.id); MG.record(p, s, MG.make(skill), 'wrong'); assert.equal(p.points, 0);
    const e = MG.next(p, s); eased++; lower += e.skill.level < skill.level;
    assert(s.kind === 'easier' && e.skill.level <= skill.level && e.skill.id !== skill.id && (skill.level === 0 || e.skill.level < skill.level), `${skill.id}: after a miss came ${e.skill.id}`);
    MG.record(p, s, e, 'right'); const b = MG.next(p, s); assert(s.kind === 'back' && b.skill === skill, skill.id + ' must come back after one easier success');
    const got = MG.record(p, s, b, 'right'); assert(got.comeback && got.points > 10);
  }
  // bosses keep their promises, and mini-game facts are right
  for (let to = 1; to <= 14; to++) for (let i = 0; i < 40; i++) {
    const p = MG.newPlayer('T', 'white', to - 1), s = MG.newSession('boss', { bossFor: to }), who = MG.bossOf(to), q = MG.next(p, s);
    assert(who === 'dragon' ? q.type === 'num' : who === 'robot' ? !q.skill.tricky : q.skill.tricky, `${who} to ${to} asked ${q.skill.id}`); assert(MG.TALES[to].length === 2);
  }
  for (let l = 0; l <= 13; l++) for (let i = 0; i < 300; i++) {
    const f = MG.fact(l), o = MG.options(f.a, 5); assert(Number.isInteger(f.a) && !bad.test(f.q.replace(/^−/, '')), f.q); assert(o.includes(f.a) && new Set(o).size === o.length && o.length >= 4, f.q + o);
    const v = value(f.q.replace(/÷/g, '/').replace(/(\d+)% of /, '$1/100*').replace(/\^(\d+)/g, '**$1').replace(/√\{([^}]*)\}/g, 'Math.sqrt($1)')); if (!Number.isNaN(v)) assert(Math.abs(v - f.a) < 1e-6, `${f.q} is not ${f.a}`);
    if (i < 20) assert.equal(MG.pairs(l, l < 2 ? 4 : 6).length, l < 2 ? 4 : 6, 'pairs at ' + l);
  }
  { const p = MG.upgrade(MG.newPlayer('T', 'white', 5)); p.chests = 1; const { friend } = MG.openChest(p), seen = []; for (let i = 0; i < 40; i++) { const ev = {}; MG.growFriend(p, ev); if (ev.grew) seen.push([i + 1, ev.grew.now]); } assert.deepEqual(seen, [[5, 'baby'], [30, 'grown']]); assert.equal(MG.age(p, friend), 'grown'); }
  { const p = MG.upgrade(MG.newPlayer('T', 'white', 0)); p.level = 6; let k = 0, ev; do { ev = { kind: '' }; MG.strike(p, ev); k++; } while (ev.slain == null); assert.equal(k, MG.health(6)); assert.equal(p.book[6], 1); assert.equal(p.points, 15); p.level = 0; assert.equal(MG.foe(p).hp, 3); assert.equal(MG.MONSTERS.length, 14); }
  const old = MG.newPlayer('T', 'white', 5); old.friends = ['cat']; assert.equal(MG.age(MG.upgrade(old), 'cat'), 'grown');
  const p = MG.upgrade(MG.newPlayer('T', 'white', 5)); p.chests = 48; for (let i = 0; i < 48; i++) assert(MG.openChest(p)); assert.equal(MG.openChest(p), null); assert.equal(new Set(p.friends).size, 24);
  for (const level of [0, 3, 8, 13]) { const play = () => { const s = MG.newSession('duel', { seed: 123456, level }), out = []; for (let i = 0; i < 5; i++) { out.push(MG.next(p, s).q); s.asked++; } return out; }; const a = play(); MG.rng(); assert.deepEqual(play(), a); assert.equal(new Set(a).size, 5); }
  console.log(`ok  after a miss, ${lower} of ${eased} skills step down a level, the rest get a different question at the lowest level`);
}

// Simulated players: strong at or below their real level, weak above it
const answer = (q, real) => MG.rng() < (q.skill.level <= real ? .93 : q.skill.level === real + 1 ? .4 : .12);
if (!only || only === 'players') for (const real of [0, 1, 3, 5, 7, 9, 11, 13]) {
  const ends = [], placed = [];
  for (let g = 0; g < 60; g++) {
    const p = MG.newPlayer('T', 'white', 0);
    let s = MG.newSession('place');
    while (!p.placed) { const q = MG.next(p, s); MG.record(p, s, q, answer(q, real) ? 'right' : 'wrong'); }
    placed.push(p.level); s = MG.newSession('climb');
    for (let i = 0; i < 150; i++) {
      const q = MG.next(p, s), before = p.points, ok = answer(q, real), e = MG.record(p, s, q, ok ? "right" : "wrong"); MG.reward(p, s, q, e, { ok });
      assert(ok ? p.points > before : p.points === before, 'points only for right answers');
      assert(p.level >= 0 && p.level <= 13 && p.meter >= 0 && p.meter <= 100);
      if (e.bossReady) s = MG.newSession('boss', { bossFor: p.level + 1 }); else if (e.bossWon || e.bossLost) s = MG.newSession('climb');
    }
    ends.push(p.level);
  }
  const avg = l => l.reduce((a, b) => a + b) / l.length;
  console.log(`ok  player at level ${real}: placed at ${avg(placed).toFixed(1)}, after 150 questions at ${avg(ends).toFixed(1)}`);
  assert(Math.abs(avg(ends) - real) < 1.6, 'adaptive level drifts too far');
}

if (only === 'show') for (const s of MG.SKILLS) { const q = MG.make(s); console.log(`\n[${s.id}] ${q.q}\n  = ${q.a}${q.unit ? ' ' + q.unit : ''}\n  ${q.steps.join(' | ')}\n  x ${q.wrong.map(w => w[0] + ' (' + w[1] + ')').join('  ')}`); }
