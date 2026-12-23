// The adaptive tutor: picks the next question, scores it and moves the player up or down.
// No drawing here, so tests can play thousands of games.
{
  const MG = (globalThis.MG ??= {});
  const MIN = 0, MAX = 13, PLACE = [2, 2, 1, 1, 1, 1], BOSS_HITS = 3, BOSS_MISSES = 2, REST = 10, DUEL = 5;
  const TRICKY = .75; // share of thinking puzzles; yeti battles use only those
  // Where a new player may choose to begin. It is only a first guess: answers move everyone up or down from there.
  const STAGES = [
    { id: 'k', name: 'Beginner', who: 'Kindergarten', at: 0 }, { id: 'e', name: 'Explorer', who: 'Elementary school', at: 2 }, { id: 'm', name: 'Challenger', who: 'Middle school', at: 6 },
    { id: 'h', name: 'Advanced', who: 'High school', at: 9 }, { id: 'c', name: 'Expert', who: 'College', at: 12 }, { id: '', name: 'Not sure', who: 'Find it for me', at: 5 },
  ];
  const stage = id => STAGES.find(x => x.id === (id || '')) || STAGES[5];
  const GOLD = .12;    // chance of a golden question, worth double
  const EASE_MAX = 2;  // how many easier questions in a row (after misses) before the hard idea comes back
  // Ideas that build on each other: a miss is followed by an easier question from the same family
  const FAMILIES = `
    0.ears 1.skip 2.rows 3.mult 3.friendly 4.mult2 4.known 5.pow10 5.dmul 5.bigger 7.intmul 8.mental 8.zigzag 9.odds
    3.mult 3.div 4.remainder 4.prime 6.gcf 6.leftover 7.even 11.zeros 13.mod
    0.count 0.next 0.missing 0.add 0.take 0.hide 1.add 1.sub 1.more 1.extra 2.add 2.sub 2.start 2.near 2.coins 3.add 3.sub 3.round 4.story 5.back 6.neg 6.signs 7.intmul
    0.count 0.most 0.spread 1.tens 1.big 2.value 2.cards 3.round
    0.ears 2.legs 4.legs
    3.frac 3.slice 4.equiv 4.fadd 4.dec 5.funlike 5.fmul 5.near1 6.fdiv 9.seq 11.recip
    3.frac 4.dec 5.units 6.ratio 6.pct 6.updown 7.sale 7.prop 7.before
    0.next 1.line 2.both 3.flags 4.cuts 4.snail 5.units 6.eaters 7.speed
    0.hide 1.ten 1.balance 1.twins 2.secret 3.twins 3.swap 4.secret 4.legs 5.order 6.eq1 6.batball 7.eq2 7.dist 7.pairs 7.mistake 8.eqboth 8.sys 8.howmany 9.ineq 9.foil 9.factor 9.sumprod 9.quad 9.look 11.vieta 11.remthm 11.complex
    0.shape 2.rows 3.area 4.angles 5.vol 6.tri 7.circ 7.triang 8.pyth 8.cyl 10.similar 10.inscribed 10.dist 10.poly 10.arc 10.cone 10.rope 10.cup 10.third 10.diag
    1.clock 2.clock 3.time 4.angles 7.triang 8.pyth 10.trig 10.special 10.clock 12.rad 12.unit 12.sincos
    3.mult 5.pow10 5.lily 8.exp 8.half 8.last 8.sci 9.surd 9.roots 9.rootsum 11.ratexp 11.log 11.expeq 11.logs 11.giants 11.ipow
    4.story 5.socks 6.mean 6.fifth 7.prob 7.shake 10.diag 12.comb 12.paths 12.cond 12.ev 12.atleast 12.doors 13.bayes
    5.coord 6.eq1 8.slope 8.func 9.line 9.seq 11.comp 11.inverse 11.vertex 11.geo 12.limit 12.deriv 12.flat 12.tele 13.chain 13.product 13.partial 13.integral 13.usub 13.symm 13.ftc 13.series 13.conv 13.lhop 13.elim 13.ode
    6.neg 7.intmul 8.sys 12.dot 13.det 13.detk 13.trace 13.eigen`.trim().split('\n').map(l => l.trim().split(' '));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  const newPlayer = (name, coat, level) => ({
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name, coat, level: level || MIN, top: level || MIN,
    placed: !!level, meter: 0, points: 0, total: 0, best: 0, owned: [], wear: {}, skills: {}, answered: 0, right: 0, goat: false,
  });

  // mode: climb (main game), boss (yeti, unlocks bossFor), place (find my level), practice (one skill)
  const newSession = (mode, extra = {}) => ({ mode, streak: 0, misses: 0, recent: [], later: [], ease: 0, asked: 0, right: 0, earned: 0, hits: 0, fails: 0, step: 0, est: 5, ...extra });

  const mastery = (p, id) => p.skills[id]?.m ?? 0;
  const stars = (p, id) => { const m = mastery(p, id); return m > .8 ? 3 : m > .55 ? 2 : m > .25 ? 1 : 0; };
  // Run fn with repeatable random numbers
  const seeded = (seed, fn) => {
    const old = MG.rng; let x = seed % 4294967296;
    MG.rng = () => { x = (x * 1664525 + 1013904223) % 4294967296; return x / 4294967296; };
    try { MG.rng(); MG.rng(); return fn(); } finally { MG.rng = old; }
  };
  const levelSkills = l => MG.SKILLS.filter(s => s.level === l);

  // Unseen and shaky skills come up more often than mastered ones
  const choose = (p, s, level, want) => {
    const tricky = want ?? MG.rng() < (level < 3 ? .5 : TRICKY); // little ones also need plenty of plain counting
    const pool = levelSkills(level).filter(k => k.tricky === tricky && !s.recent.slice(-3).includes(k.id));
    const w = pool.map(k => p.skills[k.id] ? .6 + 3 * (1 - mastery(p, k.id)) : 3);
    let r = MG.rng() * w.reduce((a, b) => a + b, 0);
    return pool.find((_, i) => (r -= w[i]) <= 0) || pool[pool.length - 1];
  };

  // After a miss: something easier from the same family of ideas, or else a plain question from a lower level
  const easier = (p, s) => {
    const from = MG.byId[s.recent[s.recent.length - 1]], fresh = k => !s.recent.slice(-3).includes(k.id);
    const kin = MG.SKILLS.filter(k => FAMILIES.some(f => f.includes(from.id) && f.includes(k.id)));
    const below = kin.filter(k => k.level < from.level && k.level >= from.level - 3 && fresh(k)).sort((a, b) => a.tricky - b.tricky || b.level - a.level);
    if (below.length) return below[0];
    const plain = levelSkills(Math.max(MIN, Math.min(from.level, p.level) - 1)).filter(k => !k.tricky && fresh(k));
    return plain.sort((a, b) => mastery(p, b.id) - mastery(p, a.id))[MG.ri(0, 2)];
  };

  const next = (p, s) => {
    let skill;
    s.kind = '';
    if (s.mode === 'duel') { // the same seed always gives the same questions, on any computer
      skill = seeded(s.seed, () => MG.shuffle(levelSkills(s.level)))[s.asked]; s.recent.push(skill.id);
      return seeded(s.seed * 31 + s.asked * 7919, () => MG.make(skill));
    }
    if (s.mode === 'practice') skill = MG.byId[s.focus];
    else if (s.mode === 'place') skill = choose(p, s, s.est);
    else if (s.mode === 'boss') { // every boss has its own style
      const who = MG.bossOf(s.bossFor), at = clamp(s.bossFor - 1, MIN, MAX);
      if (who === 'dragon') { // only questions with a typed answer
        let q; for (let i = 0; i < 60; i++) { q = MG.make(choose(p, s, at)); if (q.type === 'num') break; }
        s.recent.push(q.skill.id); return q;
      }
      skill = who === 'sea' && MG.rng() < .5 ? choose(p, { ...s }, Math.max(MIN, at - MG.ri(1, 2)), true) : choose(p, s, at, who !== 'robot');
    }
    else if (s.ease) { s.kind = 'easier'; skill = easier(p, s); }
    else {
      const due = s.later.findIndex(x => x.at <= s.asked);
      if (due >= 0) { s.kind = 'back'; skill = MG.byId[s.later.splice(due, 1)[0].id]; }
      else {
        // now and then, look back at the shakiest skill from the level below
        const weak = levelSkills(p.level - 1).filter(k => p.skills[k.id] && mastery(p, k.id) < .55);
        skill = weak.length && MG.rng() < .15 ? MG.pick(weak) : choose(p, s, p.level);
        if (MG.rng() < GOLD) s.kind = 'gold';
      }
    }
    s.recent.push(skill.id);
    return MG.make(skill);
  };

  // Returns {correct, why}; why explains a recognised mistake
  const grade = (q, given) => {
    if (q.type === 'choice') return { correct: given === q.a, why: q.wrong.find(w => w[0] === given)?.[1] };
    const v = typeof given === 'number' ? given : MG.parse(given);
    const same = (a, b) => Math.abs(a - b) < 1e-6 * Math.max(1e-3, Math.min(1, Math.abs(b) || 1));
    return { correct: same(v, q.a), why: q.wrong.find(w => same(v, w[0]))?.[1] };
  };

  // outcome: 'right', 'wrong' or 'taught' (asked to be shown). Changes p and s; returns what happened.
  const record = (p, s, q, outcome, hinted) => {
    const ok = outcome === 'right', ev = { points: 0, kind: s.kind }, k = (p.skills[q.skill.id] ??= { n: 0, r: 0, m: 0 });
    s.asked++; p.answered++; k.n++;
    k.m += .34 * ((ok ? (hinted ? .7 : 1) : 0) - k.m);
    if (ok) {
      k.r++; p.right++; s.right++; s.streak++; if (s.kind !== 'easier') s.misses = Math.max(0, s.misses - .5); p.best = Math.max(p.best, s.streak);
      ev.points = 10 + Math.max(0, q.skill.level - 3) * 2 + Math.min(s.streak - 1, 5) * 2;
      if (hinted) ev.points = Math.ceil(ev.points / 2);
      if (s.kind === 'gold') ev.points *= 2;
      if (s.kind === 'back') { ev.points += 10; ev.comeback = true; } // got it after missing it: that is learning
    } else { s.streak = 0; if (outcome === 'wrong') s.misses++; } // misses: a struggle score; 3 means this level is too hard now

    if (s.mode === 'place') {
      const d = s.gentle ? 1 : PLACE[s.step]; s.step++;
      s.est = clamp(s.est + (ok ? d : -d), MIN, MAX);
      if (s.step >= PLACE.length) { p.level = s.est; p.top = Math.max(p.top, s.est); p.placed = true; p.meter = 0; ev.placed = s.est; }
    } else if (s.mode === 'boss') {
      ok ? s.hits++ : s.fails++;
      if (s.hits >= BOSS_HITS) {
        ev.bossWon = true; ev.points += 50; p.meter = 0;
        if (s.bossFor > MAX) { ev.champion = true; p.goat = true; } else { p.level = s.bossFor; p.top = Math.max(p.top, p.level); }
      } else if (s.fails >= BOSS_MISSES) { ev.bossLost = true; p.meter = Math.min(p.meter, 60); }
    } else if (s.mode === 'climb') {
      if (ok) {
        p.meter = clamp(p.meter + (s.kind === 'easier' ? 5 : hinted ? 12 : 20 + Math.min(s.streak, 4) * 4), 0, 100);
        if (s.ease) s.ease--;
      } else {
        if (outcome === 'wrong') p.meter = clamp(p.meter - (s.kind === 'easier' ? 4 : 10), 0, 100);
        // step down to easier questions, then bring the missed idea back once they feel steady
        s.ease = Math.min(EASE_MAX, s.ease + 1);
        if (s.kind !== 'easier') s.later.push({ id: q.skill.id, at: s.asked + 1 });
      }
      if (s.misses >= 3 && p.level > MIN) { p.level--; p.meter = 40; s.misses = 0; s.ease = 0; s.later = []; ev.down = p.level; }
      else if (p.meter >= 100) ev.bossReady = true;
      else if (s.asked % REST === 0 && !s.ease) ev.rest = true;
    }
    if (s.mode === 'duel' && s.asked >= DUEL) ev.duelDone = true;
    p.points += ev.points; p.total += ev.points; s.earned += ev.points;
    return ev;
  };

  Object.assign(MG, { MIN, MAX, STAGES, stage, PLACE, BOSS_HITS, BOSS_MISSES, DUEL, FAMILIES, newPlayer, newSession, next, grade, record, stars, mastery, levelSkills });
}
