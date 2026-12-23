// The youngest climbers: level 0 (kindergarten), 1 and 2. Same shape as the skills in questions.js.
// Few words, big pictures, and app.js reads levels 0 and 1 aloud.
{
  const MG = globalThis.MG;
  const { V, ri, pick, shuffle } = MG;
  const add = (level, id, name, make) => MG.addSkill(level, id, name, make), tricky = (level, id, name, make) => MG.addSkill(level, id, name, make, true);
  const upto = (k, by = 1) => Array.from({ length: k }, (_, i) => (i + 1) * by).join(', ');
  const s = (k, one) => `${k} ${one}${k === 1 ? '' : 's'}`;
  const near = a => [[a + 1, 'So close! That is one too many. Count again slowly.'], [a - 1, 'So close! That is one too few. Count again slowly.']];
  const KINDS = ['apple', 'duck', 'star', 'fish', 'flower'], many = k => k === 'fish' ? 'fish' : k + 's';

  /* ---------- Pictures ---------- */
  const DRAW = {
    apple: '<circle r="13" cy="2" fill="#e5484d"/><path d="M0-10Q1-16 5-18" stroke="#6b3f22" stroke-width="3" fill="none"/><path d="M3-12Q12-20 15-12Q9-7 3-12Z" fill="#4aa05b"/>',
    duck: '<ellipse cy="5" cx="-2" rx="14" ry="9" fill="#ffd54a"/><circle cx="8" cy="-6" r="7.500" fill="#ffd54a"/><path d="M14-7L22-4L14-1Z" fill="#ff8a3c"/><circle cx="10" cy="-8" r="1.800" fill="#1f2a44"/>',
    star: '<path d="M0-15L4.500-5L15-4L7 3L9.500 14L0 8L-9.500 14L-7 3L-15-4L-4.500-5Z" fill="#ffc933" stroke="#b87a00" stroke-width="1.500"/>',
    fish: '<path d="M-6 0L-17-9V9Z" fill="#2f7de1"/><ellipse cx="3" rx="13" ry="9" fill="#57a5f5"/><circle cx="9" cy="-2" r="2" fill="#1f2a44"/>',
    flower: '<g fill="#ff8fb0"><circle cy="-8" r="6"/><circle cy="8" r="6"/><circle cx="-8" r="6"/><circle cx="8" r="6"/></g><circle r="5" fill="#ffc933"/>',
    bunny: '<path d="M-7-6C-13-24-4-24-3-8ZM7-6C13-24 4-24 3-8Z" fill="#cdbfae" stroke="#8d7c68" stroke-width="1"/><circle cy="3" r="11" fill="#e6dccf" stroke="#8d7c68" stroke-width="1"/><circle cx="-4" cy="1" r="1.800" fill="#1f2a44"/><circle cx="4" cy="1" r="1.800" fill="#1f2a44"/><circle cy="6" r="2" fill="#e77b8f"/>',
    circle: '<circle r="14" fill="#2f7de1"/>', square: '<path d="M-13-13H13V13H-13Z" fill="#2f9e5b"/>', triangle: '<path d="M0-14L15 12H-15Z" fill="#e5484d"/>', rectangle: '<path d="M-17-9H17V9H-17Z" fill="#8a5cd6"/>',
    dot: '<circle r="5" fill="#1f2a44"/>',
  };
  const at = (kind, x, y, k = 1, o = 1) => `<g transform="translate(${x} ${y}) scale(${k})" opacity="${o}">${DRAW[kind]}</g>`;
  const svg = (w, h, body, label) => `<svg class="vis" viewBox="0 0 ${w} ${h}" style="max-width:${w * 1.3}px" role="img" aria-label="${label}">${body}</svg>`;
  // count things, five in a row; the last `gone` are faded and crossed out
  const things = (kind, k, gone = 0) => svg(230, Math.ceil(k / 5) * 44 + 6, Array.from({ length: k }, (_, i) => { const x = 27 + i % 5 * 44, y = 25 + (i / 5 | 0) * 44; return at(kind, x, y, 1.25, i >= k - gone ? .35 : 1) + (i >= k - gone ? `<path d="M${x - 15} ${y - 15}L${x + 15} ${y + 15}" stroke="#c22f3d" stroke-width="4" stroke-linecap="round"/>` : ''); }).join(''), many(kind));
  const groups = (kind, a, b) => svg((a + b) * 36 + 50, 48, Array.from({ length: a + b }, (_, i) => at(kind, 22 + i * 36 + (i >= a ? 24 : 0), 25)).join('') + `<text x="${a * 36 + 16}" y="32" text-anchor="middle" font-size="24" font-weight="800" fill="#1f2a44">+</text>`, `${a} and ${b}`);
  const rows = (kind, list, gap = list.map(() => 32)) => svg(330, list.length * 40 + 6, list.map((k, r) => `<text x="14" y="${r * 40 + 32}" text-anchor="middle" font-size="22" font-weight="800" fill="#1f2a44">${'ABCD'[r]}</text>` + Array.from({ length: k }, (_, i) => at(kind, 46 + i * gap[r], r * 40 + 24)).join('')).join(''), 'four rows, A to D');
  const COINS = { 10: ['#b9c2cf', 13], 5: ['#d3dae3', 16], 1: ['#d08a52', 14] };
  const coins = list => svg(list.length * 40 + 8, 44, list.map((v, i) => `<circle cx="${22 + i * 40}" cy="22" r="${COINS[v][1] + 3}" fill="${COINS[v][0]}" stroke="#5a5870" stroke-width="2"/><text x="${22 + i * 40}" y="28" text-anchor="middle" font-size="15" font-weight="800" fill="#1f2a44">${v}¢</text>`).join(''), list.map(v => v + ' cents').join(', '));
  const line = (k, me) => svg(k * 34 + 10, 60, Array.from({ length: k }, (_, i) => `<circle cx="${22 + i * 34}" cy="18" r="10" fill="${i === me ? '#ff8a3d' : '#9fc3ee'}"/><path d="M${11 + i * 34} 54Q${22 + i * 34} 20 ${33 + i * 34} 54Z" fill="${i === me ? '#ff8a3d' : '#9fc3ee'}"/>`).join(''), `${k} children in a line`);

  /* ---------- Level 0: kindergarten ---------- */
  add(0, 'count', 'Counting', () => {
    const a = ri(3, 10), k = pick(KINDS);
    return { q: `How many ${many(k)} can you see?`, a, vis: things(k, a), hint: 'Point to each one and count out loud.', steps: [`Count them one by one: ${upto(a)}.`, `The last number you say is how many there are: ${a}.`], wrong: near(a) };
  });
  add(0, 'most', 'Which has the most?', () => {
    const list = shuffle([1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 4), k = pick(KINDS), i = list.indexOf(Math.max(...list));
    return { q: `Which row has the most ${many(k)}?`, a: 'ABCD'[i], vis: rows(k, list), hint: 'Most means the biggest number.', steps: [`Count each row: ${list.map((v, r) => `${'ABCD'[r]} has ${v}`).join(', ')}.`, `${list[i]} is the biggest number, so row ${'ABCD'[i]} has the most.`],
      wrong: [0, 1, 2, 3].filter(r => r !== i).map(r => ['ABCD'[r], list[r] === Math.min(...list) ? 'That row has the fewest. Most means the biggest number.' : 'Another row has even more. Count them all.']) };
  });
  add(0, 'next', 'One more', () => {
    const a = ri(1, 9);
    return { q: `What number comes right after ${a}?`, a: a + 1, hint: 'Count up from 1 and listen for the next number.', steps: [`Count: ${upto(a)}, and then ${a + 1}.`, `${a + 1} comes right after ${a}.`], wrong: [[a - 1, 'That comes before. After means the next one up.'], [a, `That is the same number. Take one step up from ${a}.`]] };
  });
  add(0, 'add', 'Putting together', () => {
    const a = ri(1, 4), b = ri(1, 4), k = pick(KINDS);
    return { q: `${s(a, 'one').replace('one', k).replace('fishs', 'fish')} and ${b} more. How many altogether?`, a: a + b, vis: groups(k, a, b), hint: 'Put them together and count them all.', steps: [`Count the first group: ${upto(a)}.`, `Keep counting the rest: ${Array.from({ length: b }, (_, i) => a + i + 1).join(', ')}.`, `${a} and ${b} make ${a + b}.`], wrong: near(a + b) };
  });
  add(0, 'take', 'Taking away', () => {
    const a = ri(3, 8), b = ri(1, a - 1);
    return { q: `There are ${a} ducks. ${b} swim${b === 1 ? 's' : ''} away. How many are left?`, a: a - b, vis: things('duck', a), evis: things('duck', a, b), hint: `Cover ${b} with your finger. Count the rest.`, steps: [`Start with ${a}. Take away ${b}.`, `Count the ones that are left: ${upto(a - b)}.`, `${a - b} ${a - b === 1 ? 'is' : 'are'} left.`], wrong: [[a + b, 'Swimming away means fewer ducks, not more.'], ...near(a - b)] };
  });
  add(0, 'shape', 'Shapes', () => {
    const [a, ...rest] = shuffle(['circle', 'square', 'triangle', 'rectangle', 'star']), why = { circle: 'It is round, with no corners.', square: 'It has 4 sides, all the same length.', triangle: 'It has 3 sides and 3 corners.', rectangle: 'It has 4 corners, 2 long sides and 2 short sides.', star: 'It has pointy arms all around.' };
    return { q: 'What shape is this?', a, vis: svg(110, 110, at(a, 55, 55, 3), 'a shape'), hint: 'How many corners does it have? Is it round?', steps: [why[a], `So it is a ${a}.`], wrong: rest.slice(0, 3).map(w => [w, `Not a ${w}. ${why[a]}`]) };
  });
  tricky(0, 'pattern', 'What comes next?', () => {
    const [x, y, z, w] = shuffle(['circle', 'square', 'triangle', 'star', 'rectangle']), unit = pick([[x, y], [x, x, y], [x, y, y], [x, y, z]]), long = [...unit, ...unit, ...unit], cut = ri(unit.length * 2, long.length - 1), a = long[cut];
    return { q: 'Look at the pattern. What comes next?', a, vis: svg(cut * 40 + 50, 48, long.slice(0, cut).map((t, i) => at(t, 24 + i * 40, 24)).join('') + `<text x="${cut * 40 + 24}" y="34" text-anchor="middle" font-size="28" font-weight="800" fill="#1f2a44">?</text>`, 'a pattern of shapes'), hint: 'Say the shapes out loud, like a song. Which part repeats?',
      steps: [`This part repeats: ${unit.join(', ')}.`, `Next comes a ${a}.`], wrong: [x, y, z, w].filter(t => t !== a).map(t => [t, `Say it from the start: ${long.slice(0, cut).join(', ')}. Then listen for what fits.`]) };
  });
  tricky(0, 'hide', 'Hide and seek', () => {
    const t = ri(4, 9), v = ri(1, t - 1);
    return { q: `${t} bunnies play hide and seek. You can see ${v}. How many are hiding?`, a: t - v, vis: things('bunny', v), hint: `Start at ${v} and count up to ${t} on your fingers.`, steps: [`You see ${v}. There are ${t} altogether.`, `Count up from ${v}: ${Array.from({ length: t - v }, (_, i) => v + i + 1).join(', ')}. That is ${s(t - v, 'more').replace('mores', 'more')}.`, `${t - v} ${t - v === 1 ? 'is' : 'are'} hiding.`], wrong: [[v, 'Those are the ones you can see. How many can you not see?'], [t, 'That is all of them. Some are not hiding.']] };
  });
  tricky(0, 'missing', 'The missing number', () => {
    const a = ri(1, 6), i = ri(1, 3), l = [0, 1, 2, 3, 4].map(k => a + k);
    return { q: `Which number is missing?   ${l.map((v, k) => k === i ? '□' : v).join(', ')}`, a: a + i, hint: 'Count along slowly. Which number did you say that is not there?', steps: [`Count along: ${l.join(', ')}.`, `The hidden number is ${a + i}.`], wrong: [[a + 5, 'That comes at the end. Look at the box in the middle.'], ...near(a + i)] };
  });
  tricky(0, 'ears', 'Bunny ears', () => {
    const k = ri(2, 5);
    return { q: `Each bunny has 2 ears. How many ears do ${k} bunnies have?`, a: 2 * k, vis: things('bunny', k), hint: 'Count the ears, not the bunnies.', steps: [`Every bunny has 2 ears, so count by twos: ${upto(k, 2)}.`, `${k} bunnies have ${2 * k} ears.`], wrong: [[k, 'That is how many bunnies. Count their ears!'], [k + 2, 'Every bunny brings 2 ears, not just one of them.']] };
  });
  tricky(0, 'spread', 'The sneaky long row', () => {
    const most = ri(6, 8), list = shuffle([most, most - 1, most - 2, most - 3]), i = list.indexOf(most), k = pick(KINDS);
    return { q: `One row looks long, but do not be fooled! Which row has the most ${many(k)}?`, a: 'ABCD'[i], vis: rows(k, list, list.map(v => v === most ? 30 : Math.min(56, 260 / (v - 1)))), hint: 'Spread out is not the same as more. Count!', steps: [`Count each row: ${list.map((v, r) => `${'ABCD'[r]} has ${v}`).join(', ')}.`, `Row ${'ABCD'[i]} is squeezed together, but it has ${most}. That is the most.`], wrong: [0, 1, 2, 3].filter(r => r !== i).map(r => ['ABCD'[r], 'That row is only spread out. Count how many it has.']) };
  });

  /* ---------- Level 1 ---------- */
  add(1, 'add', 'Adding to 20', () => {
    const a = ri(5, 9), b = ri(3, 9), t = 10 - a; if (a + b <= 10) return null;
    return { q: `${a} + ${b} = ?`, a: a + b, hint: `Fill up to 10 first. ${a} needs ${t} more.`, steps: [`${a} needs ${t} to make 10.`, `Take ${t} from the ${b}. That leaves ${b - t}.`, `10 + ${b - t} = ${a + b}.`], wrong: near(a + b) };
  });
  add(1, 'sub', 'Taking away to 20', () => {
    const a = ri(8, 18), b = ri(2, 9); if (a - b < 2) return null;
    return { q: `${a} − ${b} = ?`, a: a - b, hint: `Start at ${a} and hop back ${b}.`, evis: V.line(0, 20, a, a - b), steps: [`Start at ${a} on the number line.`, `Hop back ${b}. You land on ${a - b}.`], wrong: [[a + b, 'That is adding. The − sign means take away.'], ...near(a - b)] };
  });
  add(1, 'tens', 'Tens and ones', () => {
    const t = ri(1, 9), o = ri(1, 9); if (t === o) return null;
    return { q: `What number is ${s(t, 'ten')} and ${s(o, 'one')}?`, a: 10 * t + o, hint: `Count by tens first: ${upto(t, 10)}.`, steps: [`${s(t, 'ten')} ${t === 1 ? 'is' : 'are'} ${10 * t}.`, `Add the ${s(o, 'one')}: ${10 * t} + ${o} = ${10 * t + o}.`], wrong: [[10 * o + t, 'The digits are swapped. Tens come first.'], [t + o, `Each ten is worth 10, not 1.`]] };
  });
  add(1, 'big', 'Biggest number', () => {
    const t = ri(1, 7), l = shuffle([(t + 2) * 10 + ri(0, 2), t * 10 + 9, (t + 1) * 10 + ri(6, 8), (t + 1) * 10 + ri(1, 4)]), m = Math.max(...l);
    return { q: 'Which number is the biggest?', a: String(m), hint: 'Look at the tens first.', steps: [`Compare the tens. ${m} has ${Math.floor(m / 10)} tens, more than the others.`, `So ${m} is the biggest, even if its last digit is small.`], wrong: l.filter(v => v !== m).map(v => [String(v), `${v} has only ${s(Math.floor(v / 10), 'ten')}. Tens count more than ones.`]) };
  });
  add(1, 'skip', 'Skip counting', () => {
    const b = pick([2, 5, 10]), k = ri(1, 5), l = [0, 1, 2].map(i => (k + i) * b), a = (k + 3) * b;
    return { q: `${l.join(', ')}, □   What comes next?`, a, hint: `How big is each jump?`, steps: [`From ${l[0]} to ${l[1]} is a jump of ${b}.`, `Jump ${b} again: ${l[2]} + ${b} = ${a}.`], wrong: [[l[2] + 1, `That is only 1 more. Each jump here is ${b}.`]] };
  });
  add(1, 'clock', "O'clock", () => {
    const h = ri(1, 12), t = k => `${(k + 11) % 12 + 1} o'clock`, alt = h === 12 ? [1, 2, 11] : [12, h + 1 === 12 ? 1 : h + 1, h + 6];
    return { q: 'What time is it?', a: t(h), vis: V.clock(h, 0), hint: 'The short hand tells the hour.', steps: [`The long hand points straight up, so it is exactly on the hour.`, `The short hand points to ${h}. It is ${t(h)}.`], wrong: [...alt, h + 3, h + 4].map(t).filter((v, i, l) => v !== t(h) && l.indexOf(v) === i).map(v => [v, v === "12 o'clock" ? 'That is the long hand. The short hand tells the hour.' : 'Look at where the short hand points.']) };
  });
  tricky(1, 'ten', 'Best friends of 10', () => {
    const a = ri(1, 9), left = MG.rng() < .5;
    return { q: `${left ? `□ + ${a}` : `${a} + □`} = 10   What number is hiding?`, a: 10 - a, hint: 'Hold up 10 fingers. Fold some down.', steps: [`Start at ${a} and count up to 10.`, `That takes ${10 - a} ${a === 9 ? 'step' : 'steps'}, so ${10 - a} is hiding.`], wrong: [[10 + a, 'The hidden number is part of the 10, so it must be smaller.'], [10, `10 is the total. How much more does ${a} need?`]] };
  });
  tricky(1, 'balance', 'Both sides the same', () => {
    const a = ri(3, 9), b = ri(2, 6), c = ri(1, 6); if (a + b - c < 1 || c === b || c === a) return null;
    return { q: `${a} + ${b} = □ + ${c}   What number is hiding?`, a: a + b - c, hint: 'The = sign means both sides are worth the same.', steps: [`The left side is ${a} + ${b} = ${a + b}.`, `The right side must also be ${a + b}.`, `${a + b - c} + ${c} = ${a + b}, so ${a + b - c} is hiding.`], wrong: [[a + b, `That is all of the left side. The right side already has ${c}.`], [a + b + c, 'Both sides must be the same, not all added together.']] };
  });
  tricky(1, 'more', 'How many more?', () => {
    const a = ri(6, 12), b = ri(2, a - 2);
    return { q: `Mia has ${a} stickers. Bo has ${b}. How many more does Bo need to have the same as Mia?`, a: a - b, hint: `Count up from ${b} to ${a}.`, steps: [`Bo has ${b} and wants ${a}.`, `${a} − ${b} = ${a - b}. Bo needs ${a - b} more.`], wrong: [[a + b, 'That puts all the stickers together. We only want the gap between them.'], [a, `Bo already has ${b}, so fewer are needed.`]] };
  });
  tricky(1, 'line', 'Waiting in line', () => {
    const p = ri(3, 8), th = p === 3 ? '3rd' : p + 'th';
    return { q: `You are ${th} in line for ice cream. How many children are in front of you?`, a: p - 1, evis: line(p, p - 1), hint: 'Draw the line. You are not in front of yourself!', steps: [`Being ${th} means you are number ${p}.`, `Everyone before you is in front: ${p} − 1 = ${p - 1}.`], wrong: [[p, 'That counts you too. You are not in front of yourself!'], [p + 1, 'There are fewer children in front of you than your place in line.']] };
  });
  tricky(1, 'extra', 'Watch out for extras', () => {
    const d = ri(5, 12), f = ri(2, 6), g = ri(1, 4);
    return { q: `A pond has ${d} ducks and ${f} frogs. Then ${g} duck${g === 1 ? ' flies' : 's fly'} away. How many ducks are left?`, a: d - g, hint: 'Which number do you not need?', steps: [`The question is only about ducks. The ${f} frogs do not matter.`, `${d} − ${g} = ${d - g} ducks are left.`], wrong: [[d + f - g, 'That counts the frogs too. We only want ducks.'], [d - f, 'The frogs did not take any ducks away!'], [d + f, 'Some ducks left, and frogs are not ducks.']] };
  });
  tricky(1, 'twins', 'Twin numbers', () => {
    const x = ri(2, 10);
    return { q: `□ + □ = ${2 * x}   Both boxes hide the same number. What is it?`, a: x, hint: `Share ${2 * x} fairly between two friends.`, steps: [`Split ${2 * x} into two equal parts.`, `${x} + ${x} = ${2 * x}, so each box hides ${x}.`], wrong: [[2 * x, 'That is both boxes together.'], ...near(x).map(w => [w[0], `Check it: ${w[0]} + ${w[0]} = ${2 * w[0]}, not ${2 * x}.`])] };
  });

  /* ---------- Level 2 ---------- */
  add(2, 'add', 'Adding two-digit numbers', () => {
    const a = ri(15, 58), b = ri(14, 39), o = a % 10 + b % 10; if (o < 10) return null; const t = Math.floor(a / 10) + Math.floor(b / 10);
    return { q: `${a} + ${b} = ?`, a: a + b, hint: 'Add the ones. If you get 10 or more, make a new ten.', steps: [`Ones: ${a % 10} + ${b % 10} = ${o}. That is 1 ten and ${s(o - 10, 'one')}.`, `Tens: ${Math.floor(a / 10)} + ${Math.floor(b / 10)} = ${t}, and the new ten makes ${t + 1}.`, `${t + 1} tens and ${s(o - 10, 'one')} make ${a + b}.`], wrong: [[a + b - 10, 'The new ten you made from the ones got lost.']] };
  });
  add(2, 'sub', 'Taking away two-digit numbers', () => {
    const a = ri(41, 95), b = ri(13, 38), x = a % 10, y = b % 10; if (x >= y) return null; const T = b - y;
    return { q: `${a} − ${b} = ?`, a: a - b, hint: `Take away ${T} first, then ${y} more.`, steps: [`Take away the tens: ${a} − ${T} = ${a - T}.`, `Take away the ones: ${a - T} − ${y} = ${a - b}.`], wrong: [[a - T - x + y, `It looks like you did ${y} − ${x} in the ones. The top number comes first, so open up a ten.`], [a - b + 10, 'Remember that you opened up one of the tens.'], [a + b, 'That is adding. The − sign means take away.']] };
  });
  add(2, 'value', 'What is the digit worth?', () => {
    const [h, t, o] = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]), k = h * 100 + t * 10 + o;
    return { q: `In the number ${k}, how much is the digit ${t} worth?`, a: 10 * t, hint: 'Is it in the hundreds, the tens or the ones place?', steps: [`${k} is ${h} hundreds, ${s(t, 'ten')} and ${s(o, 'one')}.`, `The ${t} is in the tens place, so it is worth ${10 * t}.`], wrong: [[t, 'Its place matters. It is not in the ones place.'], [100 * t, 'The hundreds place is the first one here.']] };
  });
  add(2, 'coins', 'Counting coins', () => {
    const l = [...Array(ri(1, 4)).fill(10), ...Array(ri(1, 3)).fill(5), ...Array(ri(1, 4)).fill(1)], a = l.reduce((x, y) => x + y); let r = 0;
    return { q: 'How many cents is this?', a, unit: '¢', vis: coins(l), hint: 'Start with the coins worth the most.', steps: [`Count on, biggest coins first: ${l.map(v => r += v).join(', ')}.`, `That makes ${a} cents.`], wrong: [[l.length, 'That is how many coins there are. Each coin shows how much it is worth.']] };
  });
  add(2, 'rows', 'Rows and rows', () => {
    const r = ri(2, 5), c = ri(2, 5);
    return { q: `There are ${r} rows with ${c} dots in each row. How many dots?`, a: r * c, vis: V.grid(r, c), hint: `Count by ${c}, once for each row.`, steps: [`Add ${c} for each row: ${Array(r).fill(c).join(' + ')}.`, `That makes ${r * c}.`], wrong: [[r + c, `There are ${c} dots in every row, not just one row.`]] };
  });
  add(2, 'clock', 'Half past', () => {
    const h = ri(1, 12), nx = h % 12 + 1, pv = (h + 10) % 12 + 1;
    return { q: 'What time is it?', a: `${h}:30`, vis: V.clock(h, 30), hint: 'The long hand on the 6 means half past.', steps: ['The long hand points to 6. That is half past, or 30 minutes.', `The short hand is halfway between ${h} and ${nx}, so the hour is still ${h}. It is ${h}:30.`], wrong: [[`${nx}:30`, `The short hand has not reached ${nx} yet.`], [`6:${h < 10 ? '0' + h : h}`, 'The hands are swapped. The short hand tells the hour.'], [`${h}:06`, 'The 6 means 30 minutes, not 6.'], [`${pv}:30`, 'Look at the number the short hand has just passed.']] };
  });
  tricky(2, 'secret', 'Secret number', () => {
    const t = ri(2, 8), o = ri(0, 9);
    return { q: `I am between ${10 * t - 1} and ${10 * t + 10}. My two digits add up to ${t + o}. Who am I?`, a: 10 * t + o, hint: `My first digit must be ${t}.`, steps: [`Numbers from ${10 * t} to ${10 * t + 9} all start with ${t}.`, `${t} + ${o} = ${t + o}, so the other digit is ${o}.`, `The secret number is ${10 * t + o}.`], wrong: [[10 * o + t, 'The digits are swapped. Check that it is between the two numbers.'], [t + o, 'That is what the digits add up to, not the number.']] };
  });
  tricky(2, 'both', 'Front and back', () => {
    const f = ri(4, 9), b = ri(4, 9), a = f + b - 1;
    return { q: `Gruff is ${f}th from the front of a line and ${b}th from the back. How many goats are in the line?`, a, evis: line(a, f - 1), hint: 'Draw it. Did you count Gruff twice?', steps: [`From the front to Gruff there are ${f} goats. From the back to Gruff there are ${b}.`, `Gruff is in both counts, so take one away: ${f} + ${b} − 1 = ${a}.`], wrong: [[f + b, 'That counts Gruff twice, once from each end.'], [f + b - 2, 'Now Gruff is missing. He should be counted once.'], [f + b + 1, 'Gruff was already counted from both ends.']] };
  });
  tricky(2, 'start', 'How many at the start?', () => {
    const g = ri(4, 9), l = ri(5, 14);
    return { q: `Mia gives away ${g} shells. Now there are ${l} left. How many were there at the start?`, a: g + l, hint: 'Run the story backwards. Put the shells back.', steps: [`Go backwards: give the ${g} shells back.`, `${l} + ${g} = ${g + l} shells at the start.`], wrong: [[Math.abs(l - g), 'There were more shells at the start, not fewer.'], [l, 'That is how many are left now.']] };
  });
  tricky(2, 'legs', 'Counting legs', () => {
    const g = ri(1, 4), c = ri(1, 5);
    return { q: `A farm has ${s(g, 'goat')} and ${s(c, 'chicken')}. How many legs are there?`, a: 4 * g + 2 * c, hint: 'A goat has 4 legs. How many does a chicken have?', steps: [`Goats have 4 legs: ${4 * g} legs.`, `Chickens have 2 legs: ${2 * c} legs.`, `${4 * g} + ${2 * c} = ${4 * g + 2 * c} legs.`], wrong: [[4 * (g + c), 'Chickens have only 2 legs.'], [g + c, 'That is how many animals. Count their legs!'], [2 * (g + c), 'Goats have 4 legs.']] };
  });
  tricky(2, 'cards', 'Biggest from cards', () => {
    const l = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3), [x, y, z] = [...l].sort((p, q) => q - p);
    return { q: `You have the cards ${l.join(', ')}. Use two of them to make the biggest number you can. What is it?`, a: 10 * x + y, hint: 'Which card should go in the tens place?', steps: [`The tens matter most, so put the biggest card first: ${x}.`, `Then use the next biggest, ${y}. That makes ${10 * x + y}.`], wrong: [[x + y, 'Put the cards side by side. Do not add them.'], [10 * y + x, 'Good cards! Swap them so the bigger one is worth tens.'], [10 * x + z, `Good start! ${y} is bigger than ${z} for the ones.`], [100 * x + 10 * y + z, 'That uses all three cards. Use only two.']] };
  });
  tricky(2, 'near', 'Use what you know', () => {
    const x = ri(15, 45), d = pick([-1, 1]);
    return { q: `${x} + ${x} = ${2 * x}. So what is ${x} + ${x + d}?`, a: 2 * x + d, hint: 'You do not need to start again. What changed?', steps: [`Only one number changed: ${x} became ${x + d}. That is 1 ${d > 0 ? 'more' : 'less'}.`, `So the answer is 1 ${d > 0 ? 'more' : 'less'} than ${2 * x}: ${2 * x + d}.`], wrong: [[2 * x - d, `It changed the other way. ${x + d} is 1 ${d > 0 ? 'more' : 'less'} than ${x}.`], [2 * x, 'One of the numbers changed, so the answer changes too.']] };
  });
}
