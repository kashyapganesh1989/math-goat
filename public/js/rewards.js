// Everything that makes climbing rewarding: treasure chests, mountain friends, daily quests, trophies, history.
// Only right answers move any of it forward. No drawing here.
{
  const MG = (globalThis.MG ??= {});
  const CHEST_EVERY = 10, QUEST_POINTS = 30, LOG_MAX = 100, DAYS_MAX = 400;
  const FRIENDS = ['chick', 'bunny', 'dog', 'frog', 'cat', 'pig', 'owl', 'mouse', 'fox', 'koala', 'penguin', 'bear', 'panda', 'bee', 'monkey', 'lion', 'tiger', 'elephant', 'turtle', 'robot', 'reindeer', 'trex', 'unicorn', 'dragon'];

  MG.today = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(v => String(v).padStart(2, '0')).join('-'); };

  // Players saved by an older version get the new fields; also makes loaded data safe to use
  const upgrade = p => {
    p.stats = { teasers: 0, comebacks: 0, yetis: 0, quests: 0, days: 0, gold: 0, nohint: 0, duels: 0, ...p.stats };
    p.friends ??= []; p.friend ??= null; p.chests ??= 0; p.opened ??= 0; p.toChest ??= 0; p.trophies ??= []; p.log ??= []; p.days ??= {};
    p.grow ??= Object.fromEntries(p.friends.map(f => [f, 31])); p.games ??= {}; p.book ??= {}; p.tickets ??= 0; if (!p.gift) { p.gift = 1; p.tickets = Math.max(1, p.tickets); } // everyone gets one mini-game to try p.story ??= 0; // friends found before eggs existed are already grown
    return p;
  };

  const QUESTS = [
    { id: 'right', name: k => `Get ${k} answers right`, goal: 8, of: () => 1 },
    { id: 'teaser', name: k => `Solve ${k} brain teasers`, goal: 5, of: x => x.q.skill.tricky },
    { id: 'nohint', name: k => `Get ${k} right without a hint`, goal: 6, of: x => !x.hinted },
    { id: 'kinds', name: k => `Get ${k} different kinds of question right`, goal: 5, kinds: true, of: () => 1 },
    { id: 'points', name: k => `Earn ${k} points`, goal: 120, of: x => x.ev.points },
    { id: 'streak', name: k => `Get ${k} right in a row`, goal: 3, max: true, of: x => x.s.streak },
  ];
  // three quests a day, the same all day for one player
  const quests = p => {
    const day = MG.today();
    if (p.quests?.day !== day) {
      let h = 7; for (const c of day + p.id) h = (h * 31 + c.charCodeAt(0)) % 1000003;
      const ids = QUESTS.map(k => k.id), list = [];
      while (list.length < 3) { list.push(ids.splice(h % ids.length, 1)[0]); h = Math.floor(h / 7) + 11; }
      p.quests = { day, list: list.map(id => ({ id, n: 0, done: false })), kinds: [] };
    }
    return p.quests.list.map(x => { const k = QUESTS.find(y => y.id === x.id); return { ...x, n: Math.min(x.n, k.goal), goal: k.goal, name: k.name(k.goal) }; });
  };

  const TROPHIES = [
    ['first', 'First hoofprint', 'Get your first answer right', p => p.right >= 1],
    ['back', 'Bounce back', 'Miss a question, then get one like it right', p => p.stats.comebacks >= 1],
    ['row5', 'Sure-footed', '5 right in a row', p => p.best >= 5],
    ['teaser25', 'Riddle cracker', 'Solve 25 brain teasers', p => p.stats.teasers >= 25],
    ['yeti1', 'Boss tamer', 'Win a boss battle', p => p.stats.yetis >= 1],
    ['quests', 'Quest hero', 'Finish 10 daily quests', p => p.stats.quests >= 10],
    ['gold10', 'Gold digger', 'Get 10 golden questions right', p => p.stats.gold >= 10],
    ['friends6', 'Good company', 'Find 6 mountain friends', p => p.friends.length >= 6],
    ['back10', 'Never give up', '10 comebacks', p => p.stats.comebacks >= 10],
    ['days7', 'Regular climber', 'Climb on 7 different days', p => p.stats.days >= 7],
    ['row10', 'Unstoppable', '10 right in a row', p => p.best >= 10],
    ['nohint', 'All by myself', '50 right without a hint', p => p.stats.nohint >= 50],
    ['duel', 'Friendly rival', 'Finish a friend challenge', p => p.stats.duels >= 1],
    ['right250', 'Mountain mind', '250 right answers', p => p.right >= 250],
    ['yeti5', 'Boss legend', 'Win 5 boss battles', p => p.stats.yetis >= 5],
    ['friends12', 'Popular climber', 'Find 12 mountain friends', p => p.friends.length >= 12],
    ['slay10', 'Monster hunter', 'Beat 10 monsters', p => Object.values(p.book).reduce((a, b) => a + b, 0) >= 10],
    ['slay7', 'Monster expert', 'Beat monsters from 7 worlds', p => Object.keys(p.book).length >= 7],
    ['games', 'Game on', 'Play all 3 mini-games', p => Object.keys(p.games).length >= 3],
    ['raise3', 'Great parent', 'Raise 3 friends from egg to grown-up', p => p.opened > 0 && Object.values(p.grow).filter(k => k === 30).length >= 3],
    ['camp', 'Home sweet camp', 'Put 5 things in your camp', p => MG.CAMP.filter(c => p.owned.includes(c.id)).length >= 5],
    ['theme', 'Scene changer', 'Get a new theme', p => MG.THEMES.some(t => p.owned.includes(t.id))],
    ['friends24', 'Everyone is here', 'Find all 24 friends', p => p.friends.length >= FRIENDS.length],
  ].map(([id, name, how, has]) => ({ id, name, how, has }));
  MG.THEMES = [['ocean', 150], ['candy', 200], ['dino', 300], ['jungle', 400], ['city', 500], ['winter', 600]].map(([id, price]) => ({ id, price }));
  const trophies = p => { const won = TROPHIES.filter(t => !p.trophies.includes(t.id) && t.has(p)); p.trophies.push(...won.map(t => t.id)); return won; };

  // Call after MG.record. Adds to ev: chest, quests (just finished), trophies (just won)
  const reward = (p, s, q, ev, { ok, hinted = false, taught = false, given = '' }) => {
    upgrade(p); quests(p);
    const day = MG.today(), d = (p.days[day] ??= { n: 0, r: 0, p: 0 }), st = p.stats, x = { q, s, ev, hinted };
    if (!d.n) { st.days++; if (st.days % 5 === 0) { p.chests++; ev.dayChest = true; } }
    d.n++;
    if (ok) {
      d.r++; st.teasers += +q.skill.tricky; st.comebacks += +!!ev.comeback; st.gold += +(ev.kind === 'gold'); st.nohint += +!hinted;
      if (++p.toChest >= CHEST_EVERY) { p.toChest = 0; p.chests++; ev.chest = true; }
      MG.growFriend(p, ev);
      if (s.mode === 'climb' && ev.down == null) MG.strike(p, ev);
      if (!p.quests.kinds.includes(q.skill.id)) p.quests.kinds.push(q.skill.id);
      ev.quests = [];
      for (const one of p.quests.list) {
        const k = QUESTS.find(y => y.id === one.id); if (one.done) continue;
        one.n = k.kinds ? p.quests.kinds.length : k.max ? Math.max(one.n, k.of(x)) : one.n + Number(k.of(x));
        if (one.n >= k.goal) { one.done = true; st.quests++; p.points += QUEST_POINTS; p.total += QUEST_POINTS; ev.quests.push(k.name(k.goal)); if (p.quests.list.every(y => y.done)) { p.chests++; ev.allQuests = true; } }
      }
    }
    if (ev.slain != null) d.p += MG.SLAY_POINTS;
    d.p += ev.points + (ev.quests?.length || 0) * QUEST_POINTS;
    if (ev.bossWon) st.yetis++;
    if (ev.duelDone) st.duels++;
    p.log.unshift({ t: Date.now(), k: q.skill.id, q: String(q.q).slice(0, 220), a: String(typeof q.a === 'number' ? MG.n(q.a) : q.a).slice(0, 90), g: taught ? '' : String(given).slice(0, 90), ok: ok ? 1 : 0 });
    p.log.length = Math.min(p.log.length, LOG_MAX);
    const keys = Object.keys(p.days).sort(); while (keys.length > DAYS_MAX) delete p.days[keys.shift()];
    ev.trophies = trophies(p);
    return ev;
  };

  // A chest always holds something. Two in every three hold a new friend, until all are found.
  const openChest = p => {
    upgrade(p); if (p.chests < 1) return null;
    p.chests--; p.opened++;
    const left = FRIENDS.filter(f => !p.friends.includes(f));
    if (left.length && p.opened % 3) { const f = left[MG.ri(0, Math.min(3, left.length) - 1)]; p.friends.push(f); p.grow[f] = 0; if (!p.friend || MG.age(p, p.friend) === 'grown') p.friend = f; return { friend: f, trophies: trophies(p) }; }
    const points = 10 * MG.ri(3, 8); p.points += points; p.total += points;
    return { points, trophies: [] };
  };

  // animals anyone may play as, plus every friend they have raised
  const HEROES = ['lion', 'tiger', 'dog', 'cat', 'bunny', 'panda', 'fox', 'trex', 'unicorn', 'dragon'];
  const heroes = p => [...HEROES, ...(p ? p.friends.filter(f => !HEROES.includes(f) && MG.age(p, f) === 'grown') : [])];

  Object.assign(MG, { heroes, upgrade, quests, reward, openChest, trophies, TROPHIES, FRIENDS, CHEST_EVERY, QUEST_POINTS });
}
