// Every skill is a generator that makes a fresh question each time.
// A generator returns:
//   q      question text (markup from format.js)
//   a      the answer: a number means "type it in", a string means multiple choice
//   wrong  [[value, why someone might get it]] - choices, or typed answers we can explain
//   hint   a nudge that does not give the answer away
//   steps  the worked solution
//   vis    picture shown with the question; evis: picture shown with the explanation
//   unit   label beside a typed answer
{
  const MG = (globalThis.MG ??= {});
  const { V, n, fr, poly, gcd, round } = MG;

  MG.rng = Math.random; // tests replace this with a seeded one
  const ri = (a, b) => a + Math.floor(MG.rng() * (b - a + 1));
  const pick = l => l[ri(0, l.length - 1)];
  const nz = (a, b) => { let v; do v = ri(a, b); while (!v); return v; };
  const shuffle = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = ri(0, i); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const lcm = (a, b) => a * b / gcd(a, b);
  const par = v => v < 0 ? `(${n(v)})` : n(v);              // brackets round negatives
  const f_ = (a, b) => `[[${a}|${b}]]`;                      // fraction exactly as written
  const br = c => `(x ${c < 0 ? '−' : '+'} ${Math.abs(c)})`; // (x + c)
  const pi = c => c === 1 ? 'π' : n(c) + 'π';
  const lin = (m, b, v = 'x') => poly([[m, v], [b, '']]);
  const TRIPLES = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25]];

  const SKILLS = [], byId = {};
  const add = (level, id, name, make, tricky = false) => { const s = { level, id: level + '.' + id, name, make, tricky }; SKILLS.push(s); byId[s.id] = s; };

  /* ---------- Grade 3 ---------- */
  add(3, 'mult', 'Times tables', () => {
    const a = ri(3, 9), b = ri(3, 9);
    return { q: `${a} × ${b} = ?`, a: a * b, evis: V.grid(a, b), hint: `Picture ${a} rows with ${b} carrots in each row.`,
      steps: [`${a} × ${b} means ${a} groups of ${b}.`, `Skip count by ${b}, ${a} times: ${Array.from({ length: a }, (_, i) => (i + 1) * b).join(', ')}.`, `You land on ${a * b}.`],
      wrong: [[a + b, `That is ${a} + ${b}. The × sign means groups, not adding the two numbers.`], [a * b - b, `So close! You stopped one group of ${b} too early.`], [a * b + b, `So close! You counted one extra group of ${b}.`]] };
  });
  add(3, 'div', 'Sharing equally', () => {
    const a = ri(3, 9), b = ri(3, 9), t = a * b;
    return { q: `${t} carrots are shared equally by ${a} goats. How many carrots does each goat get?`, a: b, evis: V.grid(a, b), hint: `Think: ${a} × what number makes ${t}?`,
      steps: [`Sharing equally means dividing: ${t} ÷ ${a}.`, `Turn it into a times fact: ${a} × ? = ${t}.`, `${a} × ${b} = ${t}, so each goat gets ${b}.`],
      wrong: [[t - a, `That is ${t} − ${a}. Sharing into equal groups means dividing.`], [t * a, `That multiplies. Each goat should get fewer than ${t} carrots.`]] };
  });
  add(3, 'add', 'Adding big numbers', () => {
    const a = ri(145, 599), b = ri(145, 399), o = a % 10 + b % 10, te = (a / 10 | 0) % 10 + (b / 10 | 0) % 10 + (o > 9), h = (a / 100 | 0) + (b / 100 | 0) + (te > 9);
    if (o < 10) return null;
    return { q: `${a} + ${b} = ?`, a: a + b, hint: 'Start with the ones. If you get 10 or more, carry a ten.',
      steps: [`Ones: ${a % 10} + ${b % 10} = ${o}. Write ${o % 10}, carry 1.`, `Tens, with the carried 1: ${te}. Write ${te % 10}${te > 9 ? ', carry 1' : ''}.`, `Hundreds${te > 9 ? ', with the carried 1' : ''}: ${h}.`, `Put them together: ${a + b}.`],
      wrong: [[a + b - 10, 'The ten you carried from the ones got lost.'], [a + b - 100, 'The hundred you carried from the tens got lost.']] };
  });
  add(3, 'sub', 'Taking away big numbers', () => {
    const a = ri(312, 899), b = ri(115, 298), d = [a, b].map(v => [v / 100 | 0, (v / 10 | 0) % 10, v % 10]);
    if (d[0][2] >= d[1][2] || !d[0][1]) return null;
    const te = d[0][1] - 1;
    const flip = d[0].reduce((s, v, i) => s * 10 + Math.abs(v - d[1][i]), 0);
    return { q: `${a} − ${b} = ?`, a: a - b, hint: `You can't take ${d[1][2]} from ${d[0][2]} yet, so trade a ten for 10 ones.`,
      steps: [`Ones: ${d[0][2]} is less than ${d[1][2]}, so trade a ten. Now ${d[0][2] + 10} − ${d[1][2]} = ${d[0][2] + 10 - d[1][2]}.`, `Tens: one was traded away, so ${d[0][1]} is now ${te}. ${te >= d[1][1] ? `${te} − ${d[1][1]} = ${te - d[1][1]}.` : `That is less than ${d[1][1]}, so trade a hundred. ${te + 10} − ${d[1][1]} = ${te + 10 - d[1][1]}.`}`, `Hundreds: ${te >= d[1][1] ? `${d[0][0]}` : `${d[0][0]} is now ${d[0][0] - 1}. ${d[0][0] - 1}`} − ${d[1][0]} = ${(a - b) / 100 | 0}. You get ${a - b}.`, `Check by adding back: ${a - b} + ${b} = ${a}.`],
      wrong: [[flip, 'It looks like you took the smaller digit from the bigger one in each column. The top number always comes first, so trade a ten instead.'], [a - b + 10, 'Remember that the ten you traded away is gone from the tens column.'], [a + b, 'That adds the numbers. The − sign means take away.']] };
  });
  add(3, 'frac', 'Naming fractions', () => {
    const d = ri(3, 8), k = ri(1, d - 1);
    return { q: 'What fraction of the bar is orange?', a: f_(k, d), vis: V.bars([[k, d]]), hint: 'Bottom number: how many equal parts altogether?',
      steps: [`Count all the equal parts: ${d}. That goes on the bottom.`, `Count the orange parts: ${k}. That goes on the top.`, `So ${f_(k, d)} is orange.`],
      wrong: [[f_(k, d - k), 'That compares orange with white. The bottom number must count every part.'], [f_(d - k, d), 'That is the white part.'], [f_(d, k), 'That is upside down. The total goes on the bottom.'], [f_(k, d + 1), 'Count the parts again, there is one fewer.']] };
  });
  add(3, 'area', 'Area of rectangles', () => {
    const a = ri(4, 9), b = ri(2, 8); if (a === b) return null;
    return { q: 'A goat pen looks like this. What is its area?', a: a * b, unit: 'square m', vis: V.rect(a, b, 'm'), hint: 'How many 1 m squares would cover the floor?',
      steps: ['Area is how many unit squares cover the inside.', `There are ${b} rows with ${a} squares in each row.`, `${a} × ${b} = ${a * b} square meters.`],
      wrong: [[2 * (a + b), 'That is the perimeter, the walk around the edge. Area is the space inside.'], [a + b, 'That adds two sides. For area, multiply them.']] };
  });
  add(3, 'time', 'Telling the time', () => {
    const h = ri(1, 12), m = ri(1, 11) * 5, t = (H, M) => `${H}:${String(M).padStart(2, '0')}`;
    return { q: 'What time is it?', a: t(h, m), vis: V.clock(h, m), hint: 'The short hand shows the hour. The long orange hand shows the minutes.',
      steps: [`The short hand has passed ${h}, so the hour is ${h}.`, `The long hand points at ${m / 5}. Each number is 5 minutes, so ${m / 5} × 5 = ${m} minutes.`, `The time is ${t(h, m)}.`],
      wrong: [[t(m / 5, h * 5 % 60), 'The two hands are swapped. The short one is the hour.'], [t(h % 12 + 1, m), `The short hand has not reached ${h % 12 + 1} yet.`], [t(h, m / 5), `The long hand counts by fives, so ${m / 5} means ${m} minutes.`], [t((h + 10) % 12 + 1, m), `The short hand is already past ${h}.`]] };
  });
  add(3, 'round', 'Rounding', () => {
    const v = ri(112, 987), p = pick([10, 100]), r = Math.round(v / p) * p, lo = Math.floor(v / p) * p, name = p === 10 ? 'ten' : 'hundred';
    if (v % p === 0) return null;
    return { q: `Round ${v} to the nearest ${name}.`, a: r, hint: `Which two ${name}s is ${v} between? Which is closer?`,
      steps: [`${v} is between ${lo} and ${lo + p}.`, `The halfway point is ${lo + p / 2}. ${v} is ${v < lo + p / 2 ? 'below it, so round down' : v === lo + p / 2 ? 'exactly on it, and halfway rounds up' : 'above it, so round up'}.`, `The answer is ${r}.`],
      wrong: [[r === lo ? lo + p : lo, `That is the other ${name}. ${v} is ${v === lo + p / 2 ? 'halfway, and halfway rounds up' : 'closer to ' + r}.`], [Math.round(v / (110 - p)) * (110 - p), `That rounds to the nearest ${p === 10 ? 'hundred' : 'ten'} instead.`]] };
  });

  /* ---------- Grade 4 ---------- */
  add(4, 'mult2', 'Two-digit multiplying', () => {
    const a = ri(13, 48), b = ri(12, 39), t = b - b % 10, o = b % 10; if (!o || a % 10 === 0) return null;
    return { q: `${a} × ${b} = ?`, a: a * b, hint: `Split ${b} into ${t} + ${o} and multiply each part.`,
      steps: [`Split ${b} into ${t} + ${o}.`, `${a} × ${t} = ${n(a * t)}.`, `${a} × ${o} = ${a * o}.`, `Add the parts: ${n(a * t)} + ${a * o} = ${n(a * b)}.`],
      wrong: [[a * (t / 10) + a * o, `The ${t / 10} in ${b} is worth ${t}, not ${t / 10}.`], [(a - a % 10) * t + (a % 10) * o, 'You multiplied tens by tens and ones by ones. The cross parts are missing.'], [a + b, 'That adds the numbers.']] };
  });
  add(4, 'remainder', 'Dividing with leftovers', () => {
    const b = ri(3, 9), q = ri(6, 24), r = ri(1, b - 1), t = b * q + r, w = (x, y) => `${x} remainder ${y}`;
    return { q: `${t} ÷ ${b} = ?`, a: w(q, r), hint: `Find the biggest multiple of ${b} that fits inside ${t}.`,
      steps: [`${b} × ${q} = ${b * q}. That fits in ${t}.`, `${b} × ${q + 1} = ${b * (q + 1)}. That is too big.`, `Left over: ${t} − ${b * q} = ${r}.`, `So the answer is ${w(q, r)}.`],
      wrong: [[w(q - 1, r + b), `The leftover ${r + b} is big enough to make another group of ${b}.`], [w(q + 1, r), `${b} × ${q + 1} is already more than ${t}.`], [w(q, r === 1 ? 2 : r - 1), `Check the leftover: ${t} − ${b * q}.`]] };
  });
  add(4, 'equiv', 'Equal fractions', () => {
    const d = ri(3, 8), k = ri(1, d - 1), m = ri(2, 5); if (gcd(k, d) > 1) return null;
    return { q: `${f_(k, d)} = ${f_('?', d * m)}   What is the missing number?`, a: k * m, evis: d * m <= 24 ? V.bars([[k, d], [k * m, d * m]]) : '', hint: `What do you multiply ${d} by to get ${d * m}?`,
      steps: [`The bottom went from ${d} to ${d * m}. That is × ${m}.`, `Do the same to the top: ${k} × ${m} = ${k * m}.`, `${f_(k, d)} and ${f_(k * m, d * m)} cover the same amount.`],
      wrong: [[k + d * m - d, 'You added the same number to top and bottom. Equal fractions need multiplying.'], [k, 'If only the bottom changes, the fraction changes size.']] };
  });
  add(4, 'fadd', 'Adding fractions', () => {
    const d = pick([5, 6, 7, 8, 9, 10, 12]), a = ri(1, d - 2), b = ri(1, d - a - 1);
    return { q: `${f_(a, d)} + ${f_(b, d)} = ?`, a: f_(a + b, d), evis: V.bars([[a, d], [b, d], [a + b, d]]), hint: 'The pieces are the same size. Just count how many there are.',
      steps: [`Both fractions are made of pieces of size ${f_(1, d)}.`, `${a} pieces + ${b} pieces = ${a + b} pieces.`, `The size of a piece does not change, so the answer is ${f_(a + b, d)}${gcd(a + b, d) > 1 ? `, which also equals ${fr(a + b, d)}` : ''}.`],
      wrong: [[f_(a + b, 2 * d), 'The bottom numbers got added too. The piece size stays the same.'], [f_(a * b, d), 'That multiplies the tops. Add them.'], [f_(a + b + 1, d), 'One piece too many.'], [f_(Math.abs(a - b), d), 'That subtracts.']] };
  });
  add(4, 'angles', 'Angles on a line', () => {
    const x = ri(5, 31) * 5 + 0; if (x === 90) return null;
    return { q: 'The two angles make a straight line. How big is the missing angle?', a: 180 - x, unit: '°', vis: V.angle(x), hint: 'A straight line is half a full turn.',
      steps: ['A full turn is 360°, so a straight line is 180°.', `Take away the part you know: 180 − ${x} = ${180 - x}.`, `The missing angle is ${180 - x}°.`],
      wrong: [[360 - x, 'That uses a full turn. A straight line is only half a turn.'], [90 - x, 'That uses a right angle. A straight line is two right angles.'], [x, 'The two angles are only equal when both are 90°.']] };
  });
  add(4, 'prime', 'Prime numbers', () => {
    const P = [11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73], C = [9, 15, 21, 27, 33, 39, 49, 51, 57, 63, 69, 77, 87, 91], p = pick(P);
    return { q: 'Which number is prime?', a: '' + p, hint: 'A prime can only be divided by 1 and itself. Try dividing by 3 and 7.',
      steps: ['A prime has exactly two factors: 1 and itself.', `Nothing except 1 and ${p} divides ${p} with no leftovers.`, 'Each of the others can be split into smaller equal groups.'],
      wrong: shuffle(C).slice(0, 3).map(c => { const f = [3, 7].find(k => c % k === 0); return ['' + c, `${c} = ${f} × ${c / f}, so it is not prime.`]; }) };
  });
  add(4, 'dec', 'Fractions to decimals', () => {
    const h = pick([10, 100]), k = h === 10 ? ri(1, 9) : ri(1, 99); if (k % 10 === 0) return null;
    return { q: `Write ${f_(k, h)} as a decimal.`, a: k / h, hint: h === 10 ? 'The first place after the point is tenths.' : 'Hundredths fill two places after the point.',
      steps: [`${f_(k, h)} means ${k} ${h === 10 ? 'tenth' : 'hundredth'}${k > 1 ? 's' : ''}.`, h === 10 ? 'Tenths use one place after the point.' : `Hundredths use two places after the point${k < 10 ? ', so we need a 0 to hold the tenths place' : ''}.`, `So it is ${k / h}.`],
      wrong: [[h === 100 ? k / 10 : k / 100, `Check the place: that is ${k} ${h === 100 ? 'tenths' : 'hundredths'}.`], [k, 'That is a whole number. The fraction is less than 1.']] };
  });
  add(4, 'story', 'Two-step stories', () => {
    const b = ri(3, 8), p = ri(6, 12), e = ri(5, b * p - 8), it = pick(['apples', 'muffins', 'stickers', 'snowballs']);
    return { q: `Gruff packs ${b} boxes with ${p} ${it} in each. Then Gruff gives away ${e}. How many ${it} are left?`, a: b * p - e, hint: `First find how many ${it} there are altogether.`,
      steps: [`Step one, all the ${it}: ${b} × ${p} = ${b * p}.`, `Step two, give some away: ${b * p} − ${e} = ${b * p - e}.`, `${b * p - e} ${it} are left.`],
      wrong: [[b * p, `Good first step! Now take away the ${e}.`], [b * p + e, 'Giving away means the number gets smaller.'], [b + p - e, `${b} boxes of ${p} means multiply, not add.`]] };
  });

  /* ---------- Grade 5 ---------- */
  add(5, 'funlike', 'Fractions, new bottoms', () => {
    const b = pick([2, 3, 4, 5, 6]), d = pick([3, 4, 5, 6, 8]), a = ri(1, b - 1), c = ri(1, d - 1), L = lcm(b, d); if (b === d || gcd(a, b) > 1 || gcd(c, d) > 1) return null;
    const A = a * L / b, C = c * L / d;
    return { q: `${f_(a, b)} + ${f_(c, d)} = ?`, a: fr(A + C, L), hint: `Find a number that both ${b} and ${d} divide into.`,
      steps: [`${b} and ${d} both go into ${L}, so cut everything into ${L} equal parts.`, `${f_(a, b)} = ${f_(A, L)} and ${f_(c, d)} = ${f_(C, L)}.`, `${A} + ${C} = ${A + C}, so the total is ${f_(A + C, L)}${fr(A + C, L) !== f_(A + C, L) ? ` = ${fr(A + C, L)}` : ''}.`],
      wrong: [[fr(a + c, b + d), 'Tops and bottoms were added straight across. The pieces need to be the same size first.'], [fr(a + c, L), `The bottoms changed to ${L} but the tops did not.`], [fr(a * c, b * d), 'That multiplies the fractions.'], [fr(A + C + 1, L), 'Check the adding on top.']] };
  });
  add(5, 'fmul', 'Multiplying fractions', () => {
    const b = ri(2, 7), d = ri(3, 8), a = ri(1, b - 1), c = ri(1, d - 1); if (gcd(a, b) > 1 || gcd(c, d) > 1) return null;
    return { q: `${f_(a, b)} × ${f_(c, d)} = ?`, a: fr(a * c, b * d), hint: 'Multiply the tops. Multiply the bottoms. Then simplify.',
      steps: [`This means ${f_(a, b)} of ${f_(c, d)}, so the answer is smaller than ${f_(c, d)}.`, `Tops: ${a} × ${c} = ${a * c}. Bottoms: ${b} × ${d} = ${b * d}.`, `${f_(a * c, b * d)}${gcd(a * c, b * d) > 1 ? ` simplifies to ${fr(a * c, b * d)}` : ' is already as simple as it gets'}.`],
      wrong: [[fr(a * d, b * c), 'The second fraction got flipped. That is for dividing.'], [fr(a + c, b + d), 'That adds across. Multiply across instead.'], [fr(a * c, b + d), 'The bottoms need multiplying too.'], [fr(a * d + b * c, b * d), 'That adds the fractions.']] };
  });
  add(5, 'dmul', 'Multiplying decimals', () => {
    const a = ri(12, 95), b = ri(3, 9); if (a % 10 === 0) return null;
    return { q: `${a / 10} × ${b / 10} = ?`, a: round(a * b / 100), hint: `Work out ${a} × ${b} first, then place the point.`,
      steps: [`Forget the points for a moment: ${a} × ${b} = ${a * b}.`, 'There is one decimal place in each number, so two altogether.', `Put two decimal places in the answer: ${round(a * b / 100)}.`],
      wrong: [[round(a * b / 10), `Count the decimal places: one in ${a / 10} and one in ${b / 10} makes two.`], [a * b, 'The decimal point still needs to go back in.']] };
  });
  add(5, 'order', 'Order of operations', () => {
    const a = ri(3, 12), b = ri(3, 9), c = ri(3, 9), d = ri(2, 9);
    return pick([0, 1]) ? { q: `${a} + ${b} × ${c} − ${d} = ?`, a: a + b * c - d, hint: 'Multiplying is stronger than adding, so it goes first.',
      steps: [`Multiply first: ${b} × ${c} = ${b * c}.`, `Now go left to right: ${a} + ${b * c} = ${a + b * c}.`, `Then ${a + b * c} − ${d} = ${a + b * c - d}.`],
      wrong: [[(a + b) * c - d, 'You added before multiplying. Multiplying goes first.'], [a + b * (c - d), 'You took away before multiplying.']] }
      : { q: `${a} × (${b} + ${c}) − ${d} = ?`, a: a * (b + c) - d, hint: 'Brackets first, always.',
        steps: [`Brackets first: ${b} + ${c} = ${b + c}.`, `Multiply: ${a} × ${b + c} = ${a * (b + c)}.`, `Subtract: ${a * (b + c)} − ${d} = ${a * (b + c) - d}.`],
        wrong: [[a * b + c - d, `The ${a} multiplies everything inside the brackets, not just the ${b}.`], [a * (b + c - d), `The − ${d} is outside the brackets, so it comes last.`]] };
  });
  add(5, 'vol', 'Volume of boxes', () => {
    const l = ri(4, 10), w = ri(2, 7), h = ri(2, 6);
    return { q: `A treasure box is ${l} cm long, ${w} cm wide and ${h} cm high. What is its volume?`, a: l * w * h, unit: 'cubic cm', vis: V.box(l, w, h), hint: 'How many 1 cm cubes fit in the bottom layer?',
      steps: [`The bottom layer holds ${l} × ${w} = ${l * w} cubes.`, `There are ${h} layers stacked up.`, `${l * w} × ${h} = ${l * w * h} cubic cm.`],
      wrong: [[l + w + h, 'That adds the sides. Volume multiplies all three.'], [l * w, `That is just the bottom layer. There are ${h} layers.`], [2 * (l * w + l * h + w * h), 'That is the surface area, the wrapping paper.']] };
  });
  add(5, 'coord', 'Coordinates', () => {
    const x = ri(1, 8), y = ri(1, 8); if (x === y) return null; const p = (a, b) => `(${a}, ${b})`;
    return { q: 'Where is the goat bell on the map?', a: p(x, y), vis: V.plane({ r: 9, first: true, pts: [[x, y]] }), hint: 'Walk along first, then climb up.',
      steps: [`Start at (0, 0) and walk right ${x}. That is the first number.`, `Climb up ${y}. That is the second number.`, `The point is ${p(x, y)}.`],
      wrong: [[p(y, x), 'The numbers are swapped. Along comes first, then up.'], [p(x + 1, y), 'One step too far right.'], [p(x, y + 1), 'One step too high.'], [p(x, y - 1), 'One step too low.']] };
  });
  add(5, 'pow10', 'Powers of ten', () => {
    const v = ri(102, 987) / 100, k = ri(1, 3), up = pick([0, 1]); if (round(v * 10) % 1 === 0) return null; const z = 10 ** k, a = up ? round(v * z) : round(v / z);
    return { q: `${v} ${up ? '×' : '÷'} ${n(z)} = ?`, a, hint: `Every digit moves ${k} place${k > 1 ? 's' : ''}. Should the answer be bigger or smaller?`,
      steps: [`${n(z)} has ${k} zero${k > 1 ? 's' : ''}, so digits shift ${k} place${k > 1 ? 's' : ''}.`, up ? 'Multiplying makes it bigger, so the point moves right.' : 'Dividing makes it smaller, so the point moves left.', `The answer is ${n(a)}.`],
      wrong: [[up ? round(v / z) : round(v * z), 'The point moved the wrong way.'], [up ? round(v * z / 10) : round(v / z * 10), 'One more place to go.'], [up ? round(v * z * 10) : round(v / z / 10), 'One place too far.']] };
  });
  add(5, 'units', 'Converting units', () => {
    const [big, small, k] = pick([['km', 'm', 1000], ['m', 'cm', 100], ['kg', 'g', 1000], ['hours', 'minutes', 60], ['liters', 'ml', 1000]]), v = ri(3, 19) / 2;
    return { q: `How many ${small} are in ${v} ${big}?`, a: v * k, unit: small, hint: `One of the ${big} units is ${n(k)} ${small}.`,
      steps: [`Going from a big unit to a small one takes more of them, so multiply.`, `Multiply by ${n(k)}, because that many ${small} make up one of the bigger unit.`, `${v} × ${n(k)} = ${n(v * k)} ${small}.`],
      wrong: [[v / k, 'That divides. Small units need a bigger number.'], ...(k === 60 ? [[v * 100, 'An hour has 60 minutes, not 100.']] : [[v * k / 10, 'One zero is missing.']])] };
  });

  /* ---------- Grade 6 ---------- */
  add(6, 'ratio', 'Ratios', () => {
    const a = ri(2, 7), b = ri(2, 7), k = ri(3, 9); if (a === b || gcd(a, b) > 1) return null;
    return { q: `A trail mix uses ${a} cups of nuts for every ${b} cups of raisins. With ${a * k} cups of nuts, how many cups of raisins do you need?`, a: b * k, hint: `How many batches is ${a * k} cups of nuts?`,
      steps: [`${a * k} ÷ ${a} = ${k}, so this is ${k} batches.`, `Each batch needs ${b} cups of raisins.`, `${b} × ${k} = ${b * k} cups.`],
      wrong: [[b + a * k - a, 'You added the same amount to both. Ratios grow by multiplying.'], [a * k, 'That is the nuts, not the raisins.']] };
  });
  add(6, 'pct', 'Percent of a number', () => {
    const p = pick([5, 10, 15, 20, 25, 30, 40, 60, 75, 80]), v = ri(2, 15) * 20;
    return { q: `What is ${p}% of ${v}?`, a: p * v / 100, hint: `Find 10% first. That is ${v / 10}.`,
      steps: [`Percent means "out of 100", so ${p}% = ${f_(p, 100)}.`, `10% of ${v} is ${v / 10}.`, `${p}% is ${p / 10} lots of that: ${p / 10} × ${v / 10} = ${n(p * v / 100)}.`],
      wrong: [[v - p, `That is ${v} − ${p}. Percent of means multiply by the fraction.`], [v - p * v / 100, 'That is what is left after taking it away.'], [p * v / 10, 'Divide by 100, not 10.']] };
  });
  add(6, 'fdiv', 'Dividing fractions', () => {
    const b = ri(2, 7), d = ri(2, 7), a = ri(1, b), c = ri(1, d - 1); if (gcd(a, b) > 1 || gcd(c, d) > 1 || a === b) return null;
    return { q: `${f_(a, b)} ÷ ${f_(c, d)} = ?`, a: fr(a * d, b * c), hint: 'Keep the first, change ÷ to ×, flip the second.',
      steps: [`Dividing asks: how many ${f_(c, d)}s fit into ${f_(a, b)}?`, `Flip the second fraction and multiply: ${f_(a, b)} × ${f_(d, c)}.`, `${f_(a * d, b * c)}${fr(a * d, b * c) !== f_(a * d, b * c) ? ` = ${fr(a * d, b * c)}` : ''}.`],
      wrong: [[fr(a * c, b * d), 'That multiplies without flipping the second fraction.'], [fr(b * c, a * d), 'You flipped the first fraction. Flip the second.'], [fr(a * d, b + c), 'The bottoms multiply, they do not add.'], [fr(a * d + 1, b * c), 'Check the multiplying on top.']] };
  });
  add(6, 'neg', 'Adding negatives', () => {
    const a = -ri(2, 12), b = nz(-9, 14), s = a + b;
    return { q: `${n(a)} + ${par(b)} = ?`, a: s, evis: V.line(Math.min(a, s, 0) - 1, Math.max(a, s, 0) + 1, a, s), hint: 'Stand on the number line. Which way do you hop?',
      steps: [`Start at ${n(a)}.`, b > 0 ? `Adding ${b} means hop right ${b}.` : `Adding ${n(b)} means hop left ${-b}.`, `You land on ${n(s)}.`],
      wrong: [[-a + b, `The first number is ${n(a)}, on the left side of zero.`], [a - b, 'You hopped the wrong way.'], [-s, 'Right size, wrong side of zero.']] };
  });
  add(6, 'eq1', 'One-step equations', () => {
    const x = ri(3, 15), a = ri(3, 12);
    return pick([0, 1]) ? { q: `${a}x = ${a * x}   What is x?`, a: x, hint: `${a}x means ${a} times x.`,
      steps: [`${a}x means ${a} × x.`, `Undo the multiplying by dividing both sides by ${a}.`, `x = ${a * x} ÷ ${a} = ${x}. Check: ${a} × ${x} = ${a * x}.`],
      wrong: [[a * x - a, `${a}x means times, so undo it by dividing.`], [a * x * a, 'Do the opposite: divide.']] }
      : { q: `x + ${a} = ${x + a}   What is x?`, a: x, hint: 'What can you do to both sides to leave x alone?',
        steps: ['An equation is a balance. Do the same to both sides.', `Take away ${a} from both sides.`, `x = ${x + a} − ${a} = ${x}.`],
        wrong: [[x + 2 * a, `Undo + ${a} by taking away, not adding.`]] };
  });
  add(6, 'mean', 'Finding the mean', () => {
    const m = ri(6, 14), v = Array.from({ length: 4 }, () => ri(3, 18)), s = v.reduce((a, b) => a + b), z = 5 * m - s; if (z < 2 || z > 20) return null; v.push(z);
    const mid = [...v].sort((a, b) => a - b)[2];
    return { q: `Five climbers scored ${v.join(', ')}. What is the mean score?`, a: m, hint: 'Pile all the points together, then share them out evenly.',
      steps: [`Add them up: ${v.join(' + ')} = ${5 * m}.`, `Share between 5 climbers: ${5 * m} ÷ 5 = ${m}.`, `The mean is ${m}. It is the fair-share score.`],
      wrong: [[5 * m, 'That is the total. Now share it by 5.'], [mid, 'That is the median, the one in the middle.'], [Math.max(...v) - Math.min(...v), 'That is the range.']] };
  });
  add(6, 'tri', 'Area of triangles', () => {
    const b = ri(3, 12), h = ri(2, 9) * 2;
    return { q: `A sail is a right triangle with base ${b} m and height ${h} m. What is its area?`, a: b * h / 2, unit: 'square m', vis: V.right(h, b, ''), hint: 'Two of these triangles make a rectangle.',
      steps: [`A ${b} by ${h} rectangle has area ${b * h}.`, 'The triangle is exactly half of it.', `${b * h} ÷ 2 = ${b * h / 2} square meters.`],
      wrong: [[b * h, 'That is the whole rectangle. The triangle is half.'], [b + h, 'Area multiplies the sides, then halves.']] };
  });
  add(6, 'gcf', 'Common factors and multiples', () => {
    const g = ri(2, 9), a = ri(2, 6), b = ri(2, 6); if (gcd(a, b) > 1 || a === b) return null; const A = g * a, B = g * b, L = g * a * b;
    return pick([0, 1]) ? { q: `What is the greatest common factor of ${A} and ${B}?`, a: g, hint: 'What is the biggest number that divides both exactly?',
      steps: [`${A} = ${g} × ${a} and ${B} = ${g} × ${b}.`, `${a} and ${b} share nothing bigger than 1.`, `So the greatest common factor is ${g}.`],
      wrong: [[L, 'That is the least common multiple.'], [1, 'There is a bigger one!']] }
      : { q: `What is the least common multiple of ${A} and ${B}?`, a: L, hint: `Count up in ${Math.max(A, B)}s until ${Math.min(A, B)} fits too.`,
        steps: [`Count in ${Math.max(A, B)}s and look for the first number that ${Math.min(A, B)} divides.`, `${A} × ${b} = ${L} and ${B} × ${a} = ${L}.`, `They first meet at ${L}.`],
        wrong: [[A * B, 'That is a common multiple, but there is a smaller one.'], [g, 'That is the greatest common factor.']] };
  });

  /* ---------- Grade 7 ---------- */
  add(7, 'intmul', 'Multiplying negatives', () => {
    const a = nz(-12, 12), b = -ri(2, 12), mul = pick([0, 1]);
    if (Math.abs(a) === 1) return null;
    const same = a < 0, A = mul ? a * b : a;
    return { q: mul ? `${n(a)} × ${par(b)} = ?` : `${n(a * b)} ÷ ${par(b)} = ?`, a: A, hint: 'Do the numbers first, then decide the sign.',
      steps: [`Ignore the signs: the size is ${Math.abs(A)}.`, `Now the signs. ${(mul ? same : a * b < 0) ? 'Both are negative. Two negatives make a positive.' : 'Only one is negative, so the answer is negative.'}`, `The answer is ${n(A)}.`],
      wrong: [[-A, 'Right size, wrong sign. Same signs give positive, different signs give negative.'], [mul ? a + b : a * b - b, `That uses adding or subtracting instead of ${mul ? 'multiplying' : 'dividing'}.`]] };
  });
  add(7, 'eq2', 'Two-step equations', () => {
    const a = ri(2, 9), x = nz(-9, 12), b = nz(-15, 15), c = a * x + b;
    return { q: `${lin(a, b)} = ${n(c)}   What is x?`, a: x, hint: `Deal with the ${b < 0 ? '− ' + -b : '+ ' + b} first.`,
      steps: [`${b < 0 ? `Add ${-b} to` : `Take ${b} from`} both sides: ${a}x = ${n(c - b)}.`, `Divide both sides by ${a}: x = ${n(x)}.`, `Check: ${a} × ${par(x)} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${n(c)}.`],
      wrong: [[(c + b) / a, `Undo ${b < 0 ? 'subtracting by adding' : 'adding by subtracting'}.`], [c - b, `Nearly there. Still divide by ${a}.`], [-x, 'Check the sign.']] };
  });
  add(7, 'sale', 'Percent change', () => {
    const p = pick([10, 15, 20, 25, 30, 40]), v = ri(2, 12) * 20, up = pick([0, 1]), d = p * v / 100, a = up ? v + d : v - d;
    return { q: up ? `A climbing rope costs $${v}. The price goes up by ${p}%. What is the new price?` : `Boots cost $${v}. They are ${p}% off. What do you pay?`, a, unit: 'dollars', hint: `First find ${p}% of ${v}.`,
      steps: [`${p}% of $${v} is ${f_(p, 100)} × ${v} = $${d}.`, `${up ? 'Going up means add' : 'Off means take away'}: ${v} ${up ? '+' : '−'} ${d} = $${a}.`, `Shortcut: multiply by ${up ? 1 + p / 100 : round(1 - p / 100)} in one go.`],
      wrong: [[d, `That is the change. Now ${up ? 'add it to' : 'take it from'} $${v}.`], [up ? v + p : v - p, `${p}% is not $${p}. It depends on the price.`], [up ? v - d : v + d, 'Wrong direction.']] };
  });
  add(7, 'prop', 'Proportions', () => {
    const t = ri(2, 6), r = ri(3, 12), T = ri(7, 14);
    return { q: `A goat climbs ${t * r} m in ${t} minutes. At the same speed, how far does it climb in ${T} minutes?`, a: r * T, unit: 'm', hint: 'How far in just one minute?',
      steps: [`Find one minute: ${t * r} ÷ ${t} = ${r} m.`, `Scale up: ${r} × ${T} = ${r * T}.`, `It climbs ${r * T} m.`],
      wrong: [[t * r + T - t, 'You added the extra minutes. Each extra minute adds more than 1 m.'], [t * r * T, `${t * r} m is for ${t} minutes, not one minute.`]] };
  });
  add(7, 'circ', 'Circles', () => {
    const r = ri(3, 12), ar = pick([0, 1]);
    return { q: ar ? `A round pond has radius ${r} m. What is its area?` : `A round pond has radius ${r} m. What is its circumference?`, a: ar ? pi(r * r) : pi(2 * r), vis: V.circle(r + ' m'), hint: ar ? 'Area uses r squared.' : 'Circumference is the distance around.',
      steps: ar ? ['Area = π × r^2.', `r^2 = ${r} × ${r} = ${r * r}.`, `Area = ${pi(r * r)}, about ${Math.round(Math.PI * r * r)} square meters.`] : ['Circumference = 2 × π × r.', `2 × ${r} = ${2 * r}.`, `Circumference = ${pi(2 * r)}, about ${Math.round(2 * Math.PI * r)} meters.`],
      wrong: ar ? [[pi(2 * r), 'That is the circumference, or r × 2 instead of r × r.'], [pi(4 * r * r), 'That squares the diameter. Use the radius.'], [pi(r), 'The radius still needs squaring.']] : [[pi(r * r), 'That is the area.'], [pi(r), 'That is only half the way around.'], [pi(4 * r), `The diameter is ${2 * r}, already double the radius.`]] };
  });
  add(7, 'prob', 'Probability', () => {
    const r = ri(2, 6), b = ri(2, 6), g = ri(1, 5), t = r + b + g;
    return { q: 'You grab one marble without looking. What is the probability that it is red?', a: fr(r, t), vis: V.marbles([['red', r], ['blue', b], ['green', g]]), hint: 'Red marbles out of all marbles.',
      steps: [`Red marbles: ${r}.`, `All marbles: ${r} + ${b} + ${g} = ${t}.`, `Probability = ${f_(r, t)}${gcd(r, t) > 1 ? ` = ${fr(r, t)}` : ''}.`],
      wrong: [[fr(r, b + g), 'The bottom must count every marble, red ones too.'], [fr(t - r, t), 'That is the chance it is not red.'], [fr(1, 3), 'The three colors are not equally common.'], [fr(b, t), 'That is the chance of blue.'], [fr(r + 1, t), 'Count the reds again.']] };
  });
  add(7, 'dist', 'Expanding brackets', () => {
    const a = ri(2, 7), b = ri(2, 6), c = nz(-8, 8), d = ri(2, 9);
    return { q: `Simplify ${a}(${lin(b, c)}) + ${d}x`, a: lin(a * b + d, a * c), hint: `The ${a} multiplies both things in the brackets.`,
      steps: [`Multiply out: ${a} × ${b}x = ${a * b}x and ${a} × ${par(c)} = ${n(a * c)}.`, `Collect the x terms: ${a * b}x + ${d}x = ${a * b + d}x.`, `Answer: ${lin(a * b + d, a * c)}.`],
      wrong: [[lin(a * b + d, c), `The ${a} has to multiply the ${n(c)} as well.`], [lin(a * b + d, -a * c), 'Check the sign.'], [lin(a * b * d, a * c), 'Add the x terms, do not multiply them.'], [lin(a + b + d, a * c), `${a}(${b}x) is multiplying.`]] };
  });
  add(7, 'triang', 'Angles in a triangle', () => {
    const a = ri(25, 85), b = ri(25, 85);
    return { q: `Two angles of a triangle are ${a}° and ${b}°. What is the third?`, a: 180 - a - b, unit: '°', hint: 'Tear off the three corners of any triangle and they make a straight line.',
      steps: ['The angles in every triangle add to 180°.', `${a} + ${b} = ${a + b}.`, `180 − ${a + b} = ${180 - a - b}°.`],
      wrong: [[a + b, 'That is the sum of the two you know. Take it from 180.'], [360 - a - b, '360° is for four-sided shapes.']] };
  });

  /* ---------- Grade 8 ---------- */
  add(8, 'eqboth', 'x on both sides', () => {
    const a = ri(4, 9), c = ri(2, a - 1), x = nz(-8, 9), b = nz(-12, 12), d = (a - c) * x + b; if (!d) return null;
    return { q: `${lin(a, b)} = ${lin(c, d)}   What is x?`, a: x, hint: `Get rid of the ${c}x on the right first.`,
      steps: [`Subtract ${c}x from both sides: ${lin(a - c, b)} = ${n(d)}.`, `${b < 0 ? 'Add ' + -b : 'Subtract ' + b}: ${lin(a - c, 0)} = ${n(d - b)}.`, `${a - c > 1 ? `Divide by ${a - c}: ` : ''}x = ${n(x)}.`],
      wrong: [[(d - b) / (a + c), 'The x terms got added. Subtract to bring them to one side.'], [(d + b) / (a - c), 'Check the sign when you moved the number.'], [-x, 'Check the sign.']] };
  });
  add(8, 'slope', 'Slope', () => {
    const x = ri(-4, 1), y = ri(-4, 3), dx = ri(1, 4), dy = nz(-6, 6), X = x + dx, Y = y + dy;
    return { q: `What is the slope of the line through (${n(x)}, ${n(y)}) and (${n(X)}, ${n(Y)})?`, a: fr(dy, dx), evis: V.plane({ r: 9, pts: [[x, y], [X, Y]], f: t => y + dy / dx * (t - x) }), hint: 'Slope is rise over run.',
      steps: [`Rise: ${n(Y)} − ${par(y)} = ${n(dy)}.`, `Run: ${n(X)} − ${par(x)} = ${dx}.`, `Slope = rise ÷ run = ${fr(dy, dx)}.`],
      wrong: [[fr(dx, dy), 'That is run over rise, upside down.'], [fr(-dy, dx), 'Check the sign. Does the line go up or down?'], [fr(dy + 1, dx), 'Check the rise.'], [fr(dy, dx + 1), 'Check the run.'], [fr(Y + y, X + x || 7), 'Slope uses differences, not sums.']] };
  });
  add(8, 'exp', 'Exponent rules', () => {
    const a = ri(3, 9), b = ri(2, 6), k = ri(0, 2), e = v => v === 1 ? 'x' : `x^{${n(v)}}`; if (a === b) return null;
    const [q, r, why] = [[`x^{${a}} · x^{${b}}`, a + b, `Write it out: ${a} x's times ${b} more x's makes ${a + b} x's. Add the powers.`], [`(x^{${a}})^{${b}}`, a * b, `That is ${b} copies of x^{${a}} multiplied together. Multiply the powers.`], [`x^{${a}} ÷ x^{${b}}`, a - b, `Dividing cancels x's from the top and bottom. Subtract the powers.`]][k];
    return { q: `Simplify ${q}`, a: e(r), hint: 'Imagine writing out all the x\'s.', steps: ['A power counts how many x\'s are multiplied.', why, `${q} = ${e(r)}.`],
      wrong: [[e(a + b), 'Adding powers is for multiplying.'], [e(a * b), 'Multiplying powers is for a power of a power.'], [e(a - b), 'Subtracting powers is for dividing.'], [`2x^{${a + b}}`, 'The x\'s multiply, so no 2 appears.']].filter(w => w[0] !== e(0)) };
  });
  add(8, 'pyth', 'Pythagoras', () => {
    const [a, b, c] = pick(TRIPLES), hyp = pick([0, 1]);
    return hyp ? { q: 'How long is the side marked with a question mark?', a: c, vis: V.right(a, b, '?'), hint: 'a^2 + b^2 = c^2, and c is the longest side.',
      steps: [`a^2 + b^2 = c^2, so ${a}^2 + ${n(b)}^{2} = ${a * a} + ${b * b} = ${c * c}.`, `The side is √{${c * c}} = ${c}.`],
      wrong: [[a + b, 'Going straight across is shorter than walking both sides.'], [c * c, 'Take the square root to finish.']] }
      : { q: 'How long is the side marked with a question mark?', a: b, vis: V.right(a, '?', c), hint: 'You already have the longest side, so subtract.',
        steps: [`The longest side is ${c}, so ?^2 = ${c}^{2} − ${a}^{2}.`, `${c * c} − ${a * a} = ${b * b}.`, `√{${b * b}} = ${b}.`],
        wrong: [[c - a, 'Square the sides before subtracting.'], [b * b, 'Take the square root to finish.']] };
  });
  add(8, 'sys', 'Two equations at once', () => {
    const x = nz(-5, 8), y = nz(-6, 9), a = ri(2, 5), k = y - x; if (!k || !(a * x + y)) return null;
    return { q: `y = ${lin(1, k)}  and  ${a}x + y = ${n(a * x + y)}.   What is x?`, a: x, hint: `Swap the y in the second equation for ${lin(1, k)}.`,
      steps: [`Put ${lin(1, k)} in place of y: ${a}x + ${lin(1, k)} = ${n(a * x + y)}.`, `Collect: ${lin(a + 1, k)} = ${n(a * x + y)}, so ${a + 1}x = ${n((a + 1) * x)}.`, `x = ${n(x)}, and then y = ${n(y)}.`],
      wrong: [[y, 'That is y. The question asks for x.'], [-x, 'Check the sign.']] };
  });
  add(8, 'sci', 'Scientific notation', () => {
    const m = ri(11, 98) / 10, e = pick([-5, -4, -3, 4, 5, 6]); if (m % 1 === 0) return null; const v = m * 10 ** e, s = (M, E) => `${M} × 10^{${n(E)}}`;
    return { q: `Write ${n(v)} in scientific notation.`, a: s(m, e), hint: 'The first number must be between 1 and 10.',
      steps: [`Move the point until the number is between 1 and 10: ${m}.`, `It moved ${Math.abs(e)} places. ${e > 0 ? 'The number was big, so the power is positive.' : 'The number was tiny, so the power is negative.'}`, `${s(m, e)}.`],
      wrong: [[s(m, -e), 'The sign of the power is flipped.'], [s(m, e + 1), 'Count the places again.'], [s(round(m * 10), e - 1), 'The value is right, but the first number must be less than 10.'], [s(m, e - 1), 'Count the places again.']] };
  });
  add(8, 'func', 'Using functions', () => {
    const a = nz(-4, 5), b = nz(-9, 9), x = nz(-6, 7);
    return { q: `f(x) = ${poly([[a, 'x^2'], [b, '']])}.   What is f(${n(x)})?`, a: a * x * x + b, hint: `Swap every x for ${par(x)}. Powers come first.`,
      steps: [`Replace x: ${n(a)} × ${par(x)}^{2} ${b < 0 ? '−' : '+'} ${Math.abs(b)}.`, `Square first: ${par(x)}^{2} = ${x * x}.`, `${n(a)} × ${x * x} = ${n(a * x * x)}, then ${b < 0 ? 'subtract' : 'add'} ${Math.abs(b)} to get ${n(a * x * x + b)}.`],
      wrong: [[(a * x) ** 2 + b, 'You multiplied before squaring. The power belongs only to x.'], [-a * x * x + b, 'A negative number squared is positive.'], [2 * a * x + b, 'Squared means times itself, not times 2.']] };
  });
  add(8, 'cyl', 'Volume of cylinders', () => {
    const r = ri(2, 7), h = ri(3, 12);
    return { q: `A water tank is a cylinder with radius ${r} m and height ${h} m. What is its volume?`, a: pi(r * r * h), hint: 'Area of the round bottom, times the height.',
      steps: [`The bottom is a circle with area π × ${r}^2 = ${pi(r * r)}.`, `Stack it ${h} m high: ${pi(r * r)} × ${h}.`, `Volume = ${pi(r * r * h)} cubic meters.`],
      wrong: [[pi(2 * r * h), 'That is the curved side area. Square the radius instead of doubling it.'], [pi(r * h), 'The radius needs squaring.'], [pi(4 * r * r * h), 'Use the radius, not the diameter.'], [pi(r * r), 'Now multiply by the height.']] };
  });

  /* ---------- Grade 9, algebra ---------- */
  add(9, 'foil', 'Multiplying binomials', () => {
    const a = ri(1, 4), b = nz(-7, 7), c = ri(1, 3), d = nz(-7, 7), o = a * d + b * c; if (!o) return null; const p = (x, y, z) => poly([[x, 'x^2'], [y, 'x'], [z, '']]);
    return { q: `Expand (${lin(a, b)})(${lin(c, d)})`, a: p(a * c, o, b * d), hint: 'Each term in the first bracket multiplies each term in the second.',
      steps: [`First terms: ${p(a * c, 0, 0)}.`, `Outer and inner: ${lin(a * d, 0)} and ${lin(b * c, 0)}, which make ${lin(o, 0)}.`, `Last terms: ${par(b)} × ${par(d)} = ${n(b * d)}.`, `Together: ${p(a * c, o, b * d)}.`],
      wrong: [[p(a * c, 0, b * d), 'The middle terms are missing.'], [p(a * c, o, -b * d), 'Check the sign of the last term.'], [p(a * c, -o, b * d), 'Check the sign of the middle term.'], [p(a * c, b + d, b * d), 'The middle terms need the numbers in front of x too.']] };
  });
  add(9, 'factor', 'Factoring quadratics', () => {
    const p = nz(-9, 9), q = nz(-9, 9); if (p === q || p === -q) return null; const f = (a, b) => [a, b].sort((s, t) => t - s).map(br).join('');
    return { q: `Factor ${poly([[1, 'x^2'], [p + q, 'x'], [p * q, '']])}`, a: f(p, q), hint: `Find two numbers that multiply to ${n(p * q)} and add to ${n(p + q)}.`,
      steps: [`You need two numbers with product ${n(p * q)} and sum ${n(p + q)}.`, `${n(p)} and ${n(q)} work: ${par(p)} × ${par(q)} = ${n(p * q)} and ${par(p)} + ${par(q)} = ${n(p + q)}.`, `So it factors as ${f(p, q)}.`],
      wrong: [[f(-p, -q), 'The product works, but the sum has the wrong sign.'], [f(p, -q), 'The product has the wrong sign.'], [f(-p, q), 'The product has the wrong sign.'], [f(1, p * q), 'The product works, but the sum does not.']] };
  });
  add(9, 'quad', 'Solving quadratics', () => {
    const p = ri(1, 9), q = nz(-8, 8); if (p === q || p === -q) return null; const hi = Math.max(p, q), lo = Math.min(p, q);
    return { q: `${poly([[1, 'x^2'], [-(p + q), 'x'], [p * q, '']])} = 0.   What is the larger solution?`, a: hi, evis: hi - lo < 14 ? V.plane({ r: 10, pts: [[p, 0], [q, 0]], f: x => (x - p) * (x - q) }) : '', hint: 'Factor it. If two things multiply to 0, one of them is 0.',
      steps: [`Factor: ${br(-p)}${br(-q)} = 0.`, `One bracket must be 0, so x = ${n(p)} or x = ${n(q)}.`, `The larger one is ${n(hi)}. These are where the curve crosses the x-axis.`],
      wrong: [[lo, 'That is a solution, but the other one is larger.'], [-lo, 'Signs flip: if x − 3 = 0 then x is +3.'], [-hi, 'Signs flip: if x − 3 = 0 then x is +3.']] };
  });
  add(9, 'line', 'Reading line graphs', () => {
    const m = nz(-3, 3), b = nz(-4, 4); const e = (M, B) => `y = ${lin(M, B)}`; if (m === b) return null;
    return { q: 'Which equation matches this line?', a: e(m, b), vis: V.plane({ r: 6, f: x => m * x + b }), hint: 'Where does it cross the y-axis? How steep is it?',
      steps: [`It crosses the y-axis at ${n(b)}. That is the number on its own.`, `For each step right it goes ${m > 0 ? 'up' : 'down'} ${Math.abs(m)}. That is the slope, ${n(m)}.`, `So ${e(m, b)}.`],
      wrong: [[e(-m, b), `This line goes ${m > 0 ? 'uphill, so the slope is positive' : 'downhill, so the slope is negative'}.`], [e(b, m), 'The slope and the crossing point are swapped.'], [e(m, -b), 'Check where it crosses the y-axis.'], [e(m > 0 ? m + 1 : m - 1, b), 'Too steep.']] };
  });
  add(9, 'ineq', 'Inequalities', () => {
    const a = ri(2, 8), x = nz(-8, 8), b = nz(-12, 12), c = -a * x + b, gt = pick([0, 1]);
    return { q: `Solve ${lin(-a, b)} ${gt ? '>' : '<'} ${n(c)}`, a: `x ${gt ? '<' : '>'} ${n(x)}`, hint: 'Something special happens when you divide by a negative.',
      steps: [`${b < 0 ? 'Add ' + -b : 'Subtract ' + b}: ${n(-a)}x ${gt ? '>' : '<'} ${n(-a * x)}.`, `Divide by ${n(-a)}. Dividing by a negative flips the sign.`, `x ${gt ? '<' : '>'} ${n(x)}.`],
      wrong: [[`x ${gt ? '>' : '<'} ${n(x)}`, 'Flip the sign when dividing by a negative.'], [`x ${gt ? '<' : '>'} ${n(-x)}`, 'Negative divided by negative is positive.'], [`x ${gt ? '>' : '<'} ${n(-x)}`, 'Check both the sign of the number and the direction.']] };
  });
  add(9, 'surd', 'Simplifying roots', () => {
    const k = ri(2, 7), m = pick([2, 3, 5, 6, 7]), s = (a, b) => `${a}√{${b}}`; if (k === m) return null;
    return { q: `Simplify √{${k * k * m}}`, a: s(k, m), hint: 'Look for a square number hiding inside.',
      steps: [`${k * k * m} = ${k * k} × ${m}, and ${k * k} is a perfect square.`, `√{${k * k}} = ${k}, so the ${k} comes outside.`, `√{${k * k * m}} = ${s(k, m)}.`],
      wrong: [[s(m, k), 'The outside and inside are swapped.'], [s(k * k, m), `Take the square root of ${k * k} before it comes out.`], [s(k, k * m), `Once ${k * k} comes out, only ${m} is left inside.`]] };
  });
  add(9, 'seq', 'Arithmetic sequences', () => {
    const a = ri(-6, 12), d = nz(-7, 9), k = ri(10, 30); if (Math.abs(d) < 2) return null;
    return { q: `${[0, 1, 2, 3].map(i => n(a + i * d)).join(', ')}, …   What is term number ${k}?`, a: a + (k - 1) * d, hint: `To reach term ${k} from term 1, how many jumps do you make?`,
      steps: [`Each jump is ${n(d)}.`, `From term 1 to term ${k} is ${k - 1} jumps.`, `${n(a)} + ${k - 1} × ${par(d)} = ${n(a + (k - 1) * d)}.`],
      wrong: [[a + k * d, `One jump too many. Term 1 needs 0 jumps, so term ${k} needs ${k - 1}.`], [k * d, `Do not forget the starting number, ${n(a)}.`]] };
  });

  /* ---------- Grade 10, geometry ---------- */
  add(10, 'trig', 'Sine, cosine, tangent', () => {
    const [a, b, c] = pick(TRIPLES.filter(t => gcd(t[0], t[1]) === 1)), f = pick(['sin', 'cos', 'tan']), v = { sin: [a, c], cos: [b, c], tan: [a, b] }, why = { sin: 'opposite ÷ hypotenuse', cos: 'adjacent ÷ hypotenuse', tan: 'opposite ÷ adjacent' };
    return { q: `What is ${f} θ?`, a: fr(...v[f]), vis: V.right(a, b, c, 'θ'), hint: 'SOH CAH TOA. Stand at θ and look across.',
      steps: [`From θ: opposite is ${a}, adjacent is ${b}, hypotenuse is ${c}.`, `${f} means ${why[f]}.`, `${f} θ = ${fr(...v[f])}.`],
      wrong: [...Object.keys(v).filter(k => k !== f).map(k => [fr(...v[k]), `That is ${k} θ: ${why[k]}.`]), [fr(v[f][1], v[f][0]), 'That is upside down.']] };
  });
  add(10, 'similar', 'Similar triangles', () => {
    const a = ri(3, 8), b = ri(4, 11), k = pick([1.5, 2, 2.5, 3, 4]); if (a === b || a * k % 1 || b * k % 1) return null;
    return { q: `Two triangles are similar. The small one has sides ${a} and ${b}. In the big one, the side matching ${a} is ${a * k}. How long is the side matching ${b}?`, a: b * k, hint: 'Similar means same shape, scaled up. What is the scale?',
      steps: [`Scale factor: ${a * k} ÷ ${a} = ${k}.`, 'Every side grows by the same factor.', `${b} × ${k} = ${b * k}.`],
      wrong: [[b + a * k - a, 'Similar shapes grow by multiplying, not adding.'], [round(b / k), 'That shrinks it. The big triangle is bigger.']] };
  });
  add(10, 'inscribed', 'Angles in circles', () => {
    const t = ri(20, 80), c = pick([0, 1]);
    return { q: c ? `An angle at the center of a circle is ${2 * t}°. What is the angle at the edge standing on the same arc?` : `An angle at the edge of a circle is ${t}°. What is the angle at the center standing on the same arc?`, a: c ? t : 2 * t, unit: '°', hint: 'The center is closer to the arc, so it sees a wider angle.',
      steps: ['The angle at the center is always double the angle at the edge on the same arc.', c ? `${2 * t} ÷ 2 = ${t}°.` : `${t} × 2 = ${2 * t}°.`],
      wrong: [[c ? 4 * t : t / 2, 'You went the wrong way. The center angle is the bigger one.'], [c ? 2 * t : t, 'They are not equal. One is double the other.'], [180 - (c ? 2 * t : t), 'These two angles do not add to 180°.']] };
  });
  add(10, 'dist', 'Distance and midpoint', () => {
    const [a, b, c] = pick(TRIPLES.slice(0, 3)), x = ri(-5, 4), y = ri(-5, 4), s = pick([-1, 1]), P = `(${n(x)}, ${n(y)})`, X = x + a, Y = y + s * b;
    if (pick([0, 1])) return { q: `How far is it from ${P} to (${n(X)}, ${n(Y)})?`, a: c, hint: 'Draw a right triangle between the points.',
      steps: [`Across: ${a}. ${s > 0 ? 'Up' : 'Down'}: ${b}.`, `Pythagoras: ${a * a} + ${b * b} = ${c * c}.`, `√{${c * c}} = ${c}.`],
      wrong: [[a + b, 'That walks around the corner. Use Pythagoras for the straight line.'], [c * c, 'Take the square root to finish.']] };
    const A = ri(-4, 5), B = ri(-4, 5), dx = nz(-4, 4), dy = nz(-4, 4), p = (u, v) => `(${n(u)}, ${n(v)})`;
    return { q: `What is the midpoint of ${p(A - dx, B - dy)} and ${p(A + dx, B + dy)}?`, a: p(A, B), hint: 'Average the x values. Average the y values.',
      steps: [`x: (${n(A - dx)} + ${par(A + dx)}) ÷ 2 = ${n(A)}.`, `y: (${n(B - dy)} + ${par(B + dy)}) ÷ 2 = ${n(B)}.`, `The midpoint is ${p(A, B)}.`],
      wrong: [[p(2 * A, 2 * B), 'You added but did not halve.'], [p(dx, dy), 'That is half the difference. Add before halving.'], [p(B, A), 'x and y are swapped.'], [p(A + 1, B), 'Check the x average.'], [p(A, B - 1), 'Check the y average.']] };
  });
  add(10, 'poly', 'Angles in polygons', () => {
    const [k, name] = pick([[5, 'pentagon'], [6, 'hexagon'], [8, 'octagon'], [9, 'nonagon'], [10, 'decagon']]), s = (k - 2) * 180, each = pick([0, 1]);
    return { q: each ? `How big is each inside angle of a regular ${name}? (${k} sides)` : `What do the inside angles of a ${name} add up to? (${k} sides)`, a: each ? s / k : s, unit: '°', hint: `Cut it into triangles from one corner. You get ${k - 2}.`,
      steps: [`From one corner you can cut a ${k}-sided shape into ${k - 2} triangles.`, `Each triangle has 180°, so the total is ${k - 2} × 180 = ${n(s)}°.`, ...(each ? [`Regular means all ${k} angles match: ${n(s)} ÷ ${k} = ${s / k}°.`] : [])],
      wrong: [[each ? 360 / k : k * 180, each ? 'That is the outside angle.' : `It makes ${k - 2} triangles, not ${k}.`], [each ? s : 360, each ? `That is the total. Share it by ${k}.` : 'The outside angles add to 360°, not the inside ones.']] };
  });
  add(10, 'arc', 'Arcs and sectors', () => {
    const [d, k] = pick([[60, 6], [90, 4], [120, 3], [45, 8], [180, 2]]), r = ri(2, 9) * (k > 4 ? k / 2 : k), sec = pick([0, 1]), A = sec ? r * r / k : 2 * r / k; if (A % 1) return null;
    return { q: `A pizza slice has radius ${r} cm and angle ${d}°. What is ${sec ? 'its area' : 'the length of its crust'}?`, a: pi(A), hint: `What fraction of the whole circle is ${d}°?`,
      steps: [`${d}° out of 360° is ${fr(d, 360)} of the circle.`, sec ? `Whole area: π × ${r}^{2} = ${pi(r * r)}.` : `Whole edge: 2 × π × ${r} = ${pi(2 * r)}.`, `${fr(d, 360)} of that is ${pi(A)}${sec ? ' square cm' : ' cm'}.`],
      wrong: [[pi(sec ? 2 * r / k : r * r / k).replace(/^(\d*)\.(\d+)π/, '$1.$2π'), sec ? 'That is the crust length.' : 'That is the area of the slice.'], [pi(sec ? r * r : 2 * r), 'That is the whole circle.'], [pi(2 * A), `${d}° is ${fr(d, 360)} of a full turn, not ${fr(2 * d, 360)}.`], [pi(3 * A), 'Check the fraction of the circle.']] };
  });
  add(10, 'cone', 'Cones and spheres', () => {
    const r = ri(1, 4) * 3, h = ri(4, 11), sph = pick([0, 1]);
    return sph ? { q: `What is the volume of a snowball with radius ${r} cm?`, a: pi(4 * r ** 3 / 3), hint: 'V = [[4|3]] π r^3', steps: [`${r}^3 = ${r ** 3}.`, `[[4|3]] × ${n(r ** 3)} = ${n(4 * r ** 3 / 3)}.`, `Volume = ${pi(4 * r ** 3 / 3)} cubic cm.`],
      wrong: [[pi(4 * r * r), 'That is the surface area.'], [pi(r ** 3), 'Multiply by four thirds.'], [pi(4 * r ** 3), 'Still divide by 3.'], [pi(r ** 3 / 3), 'Still multiply by 4.']] }
      : { q: `A party hat is a cone with radius ${r} cm and height ${h} cm. What is its volume?`, a: pi(r * r * h / 3), hint: 'A cone fills one third of the cylinder around it.', steps: [`The cylinder around it: π × ${r}^{2} × ${h} = ${pi(r * r * h)}.`, `A cone is one third of that: ${pi(r * r * h / 3)} cubic cm.`],
        wrong: [[pi(r * r * h), 'That is the whole cylinder. A cone is one third.'], [pi(r * r * h / 2), 'It is one third, not one half.'], [pi(r * h / 3), 'Square the radius.'], [pi(2 * r * r * h / 3), 'That is the empty part around the cone.']] };
  });
  add(10, 'special', 'Special triangles', () => {
    const s = ri(3, 12), k = pick([0, 1]);
    return k ? { q: `A square has side ${s}. How long is its diagonal?`, a: `${s}√{2}`, hint: 'The diagonal cuts it into two 45-45-90 triangles.', steps: [`Pythagoras: ${s}^{2} + ${s}^{2} = 2 × ${s * s}.`, `√{2 × ${s * s}} = ${s}√{2}.`, 'In any 45-45-90 triangle the long side is √{2} times a short side.'],
      wrong: [[`${2 * s}`, 'That walks along two sides.'], [`${s}√{3}`, '√{3} belongs to the 30-60-90 triangle.'], [`${2 * s}√{2}`, 'Only one side length is needed.']] }
      : { q: `In a 30-60-90 triangle the shortest side is ${s}. How long is the side opposite the 60° angle?`, a: `${s}√{3}`, hint: 'The sides are in the ratio 1 : √{3} : 2.', steps: ['It is half of an equilateral triangle.', `The longest side is twice the shortest: ${2 * s}.`, `Pythagoras: √{${4 * s * s} − ${s * s}} = √{${3 * s * s}} = ${s}√{3}.`],
        wrong: [[`${2 * s}`, 'That is the hypotenuse, opposite the 90° angle.'], [`${s}√{2}`, '√{2} belongs to the 45-45-90 triangle.'], [`${3 * s}`, 'The ratio is √{3}, not 3.']] };
  });

  /* ---------- Grade 11, algebra 2 ---------- */
  add(11, 'log', 'Logarithms', () => {
    const [b, k] = pick([[2, 3], [2, 4], [2, 5], [2, 6], [3, 2], [3, 3], [3, 4], [4, 3], [5, 2], [5, 3], [10, 3], [10, 4]]), inv = pick([0, 1]);
    return { q: `log_{${b}} ${inv ? f_(1, n(b ** k)) : n(b ** k)} = ?`, a: inv ? -k : k, hint: `Ask: ${b} to what power gives that number?`,
      steps: [`A log asks for a power: ${b}^{?} = ${inv ? f_(1, n(b ** k)) : n(b ** k)}.`, `${b}^{${k}} = ${n(b ** k)}.`, inv ? `A fraction 1 over that needs a negative power, so the answer is ${n(-k)}.` : `So the answer is ${k}.`],
      wrong: [[inv ? k : -k, inv ? 'One over a number means a negative power.' : 'The number is bigger than 1, so the power is positive.'], [b ** k / b, `That divides by ${b}. A log asks for the power.`]] };
  });
  add(11, 'expeq', 'Exponential equations', () => {
    const b = pick([2, 3, 5]), k = ri(2, b === 2 ? 6 : 3), a = ri(2, 3), x = ri(1, 6), c = k - a * x; if (!c) return null;
    return { q: `${b}^{${lin(a, c)}} = ${b ** k}.   What is x?`, a: x, hint: `Write ${b ** k} as a power of ${b}.`,
      steps: [`${b ** k} = ${b}^{${k}}.`, `Same base, so the powers match: ${lin(a, c)} = ${k}.`, `${a}x = ${k - c}, so x = ${x}.`],
      wrong: [[k, `That is the power of ${b}. Now solve for x.`], [-x, 'Check the sign.'], [(k + c) / a, 'Check the sign when moving the number across.']] };
  });
  add(11, 'complex', 'Complex numbers', () => {
    const a = ri(1, 5), b = nz(-5, 5), c = ri(1, 5), d = nz(-5, 5), z = (r, i) => poly([[r, ''], [i, 'i']]), R = a * c - b * d, I = a * d + b * c;
    return { q: `(${z(a, b)})(${z(c, d)}) = ?`, a: z(R, I), hint: 'Multiply out like brackets, then use i^2 = −1.',
      steps: [`Multiply out: ${a * c} + ${par(a * d)}i + ${par(b * c)}i + ${par(b * d)}i^2.`, `i^2 = −1, so ${par(b * d)}i^2 becomes ${n(-b * d)}.`, `Real part ${n(R)}, imaginary part ${n(I)}: ${z(R, I)}.`],
      wrong: [[z(a * c + b * d, I), 'i^2 is −1, not +1.'], [z(a * c, b * d), 'The outer and inner parts are missing.'], [z(R, a * d - b * c), 'Check the signs of the i terms.'], [z(R, -I), 'Check the sign of the imaginary part.']] };
  });
  add(11, 'remthm', 'Remainder theorem', () => {
    const a = nz(-4, 4), b = nz(-6, 6), c = nz(-9, 9), r = nz(-3, 3), f = x => x ** 3 + a * x * x + b * x + c;
    return { q: `What is the remainder when ${poly([[1, 'x^3'], [a, 'x^2'], [b, 'x'], [c, '']])} is divided by ${br(-r)}?`, a: f(r), hint: 'You do not need long division. Plug in a number.',
      steps: [`Remainder theorem: dividing by ${br(-r)} leaves f(${n(r)}).`, `f(${n(r)}) = ${n(r ** 3)} + ${par(a * r * r)} + ${par(b * r)} + ${par(c)}.`, `The remainder is ${n(f(r))}.`],
      wrong: [[f(-r), `Use the number that makes ${br(-r)} zero, which is ${n(r)}.`], [c, 'That is f(0).']] };
  });
  add(11, 'ratexp', 'Fraction powers', () => {
    const [b, m] = pick([[2, 3], [3, 3], [4, 2], [5, 2], [3, 2], [2, 4], [2, 5], [10, 3], [6, 2], [4, 3]]), p = pick([2, 3]); if (gcd(p, m) > 1) return null; const base = b ** m;
    return { q: `${n(base)}^{${p}/${m}} = ?`, a: b ** p, hint: 'The bottom of the power is a root. The top is a power.',
      steps: [`The bottom ${m} means take the ${m === 2 ? 'square' : m === 3 ? 'cube' : m + 'th'} root: that is ${b}, because ${b}^{${m}} = ${n(base)}.`, `The top ${p} means raise it to the power ${p}: ${b}^{${p}} = ${n(b ** p)}.`],
      wrong: [[b, `That is the root. Now raise it to the power ${p}.`], [round(base * p / m), 'A power is not multiplication.'], [base ** p, 'You did the power but not the root.']] };
  });
  add(11, 'geo', 'Geometric sequences', () => {
    const a = ri(1, 6), r = pick([2, 3, -2, -3]), k = ri(5, 7);
    return { q: `${[0, 1, 2, 3].map(i => n(a * r ** i)).join(', ')}, …   What is term number ${k}?`, a: a * r ** (k - 1), hint: 'What do you multiply by each time?',
      steps: [`Each term is the one before times ${n(r)}.`, `From term 1 to term ${k} is ${k - 1} multiplications.`, `${a} × ${par(r)}^{${k - 1}} = ${n(a * r ** (k - 1))}.`],
      wrong: [[a * r ** k, `One step too many. Use the power ${k - 1}.`], [-a * r ** (k - 1), 'Check the sign.'], [a * r ** (k - 2), 'One step too few.']] };
  });
  add(11, 'comp', 'Functions in functions', () => {
    const a = ri(2, 5), b = nz(-6, 6), c = nz(-5, 5), x = nz(-4, 4), g = x * x + c, r = a * g + b, s = (a * x + b) ** 2 + c;
    return { q: `f(x) = ${lin(a, b)} and g(x) = ${poly([[1, 'x^2'], [c, '']])}.   What is f(g(${n(x)}))?`, a: r, hint: 'Work from the inside out.',
      steps: [`Inside first: g(${n(x)}) = ${x * x} ${c < 0 ? '−' : '+'} ${Math.abs(c)} = ${n(g)}.`, `Feed that to f: ${a} × ${par(g)} ${b < 0 ? '−' : '+'} ${Math.abs(b)}.`, `The answer is ${n(r)}.`],
      wrong: [[s, 'That is g(f(x)). The inside function goes first.'], [g, 'That is g. Now put it into f.'], [(a * x + b) * g, 'That multiplies f and g. f(g(x)) puts one inside the other.']] };
  });
  add(11, 'vertex', 'Vertex of a parabola', () => {
    const h = nz(-5, 5), k = nz(-7, 7), p = (a, b) => `(${n(a)}, ${n(b)})`; if (h * h + k === 0) return null;
    return { q: `What is the vertex of y = ${poly([[1, 'x^2'], [-2 * h, 'x'], [h * h + k, '']])}?`, a: p(h, k), evis: V.plane({ r: 9, pts: [[h, k]], f: x => (x - h) ** 2 + k }), hint: 'Complete the square, or use x = −b ÷ 2a.',
      steps: [`x = −b ÷ (2a) = ${n(2 * h)} ÷ 2 = ${n(h)}.`, `Put x = ${n(h)} back in: y = ${n(h * h)} − ${par(2 * h * h)} + ${par(h * h + k)} = ${n(k)}.`, `The vertex is ${p(h, k)}, the lowest point.`],
      wrong: [[p(-h, k), 'The formula is −b over 2a. Watch the minus.'], [p(h, h * h + k), 'That y value is where the curve crosses the y-axis.'], [p(2 * h, k), 'Divide by 2a, which is 2.'], [p(h, -k), 'Check the sign of y.']] };
  });
  add(11, 'inverse', 'Inverse functions', () => {
    const a = ri(2, 7), b = nz(-9, 9), f = (t, d) => `[[${t}|${d}]]`, s = b < 0 ? `x + ${-b}` : `x − ${b}`, w = b < 0 ? `x − ${-b}` : `x + ${b}`;
    return { q: `f(x) = ${lin(a, b)}.   What is the inverse function?`, a: f(s, a), hint: 'Undo each step, in reverse order.',
      steps: [`f does: times ${a}, then ${b < 0 ? 'subtract ' + -b : 'add ' + b}.`, `Undo the last step first: ${s}.`, `Then divide by ${a}: ${f(s, a)}.`],
      wrong: [[f(w, a), 'Undo adding by subtracting, and the other way round.'], [`[[x|${a}]] ${b < 0 ? '+' : '−'} ${Math.abs(b)}`, 'Undo in reverse order, so the whole top is divided.'], [f('1', lin(a, b)), 'That is one over f. Inverse means undo.']] };
  });

  /* ---------- Grade 12, precalculus and statistics ---------- */
  add(12, 'unit', 'Unit circle', () => {
    const S = ['0', '[[1|2]]', '[[√{2}|2]]', '[[√{3}|2]]', '1'], ref = { 0: 0, 30: 1, 45: 2, 60: 3, 90: 4 }, d = pick([30, 45, 60, 120, 135, 150, 210, 225, 240, 300, 315, 330]), f = pick(['sin', 'cos']);
    const r = d < 90 ? d : d < 180 ? 180 - d : d < 270 ? d - 180 : 360 - d, neg = f === 'sin' ? d > 180 : d > 90 && d < 270, v = S[ref[f === 'sin' ? r : 90 - r]], sg = (t, m) => (m ? '−' : '') + t, o = S[ref[f === 'sin' ? 90 - r : r]];
    return { q: `What is the exact value of ${f} ${d}°?`, a: sg(v, neg), hint: `Reference angle ${r}°. ${f === 'sin' ? 'Sine is the height.' : 'Cosine is the sideways distance.'}`,
      steps: [`${d}° has reference angle ${r}°, and ${f} ${r}° = ${v}.`, `On the unit circle ${f === 'sin' ? 'sine is the y value' : 'cosine is the x value'}, which is ${neg ? 'negative' : 'positive'} here.`, `So ${f} ${d}° = ${sg(v, neg)}.`],
      wrong: [[sg(v, !neg), 'Right size, wrong sign. Check which quarter of the circle you are in.'], [sg(o, neg), `Sine and cosine of ${r}° got mixed up.`], [sg(S[r === 45 ? 1 : 2], neg), 'That belongs to a different angle.'], [sg(o, !neg), 'Check both the size and the sign.']] };
  });
  add(12, 'limit', 'Limits', () => {
    const a = nz(-7, 9), b = nz(-6, 6); if (a === b || a + b === 0) return null;
    return { q: `As x → ${n(a)}, what does [[${poly([[1, 'x^2'], [-(a + b), 'x'], [a * b, '']])}|${lin(1, -a)}]] approach?`, a: a - b, hint: 'Plugging in gives 0 over 0, so factor the top first.',
      steps: ['Plugging in gives 0 ÷ 0, so something cancels.', `Factor the top: ${br(-a)}${br(-b)}.`, `Cancel ${br(-a)}, leaving ${lin(1, -b)}. At x = ${n(a)} that is ${n(a - b)}.`],
      wrong: [[0, 'Zero over zero is not zero. It means keep working.'], [a + b, 'Check the sign in the factor that is left.']] };
  });
  add(12, 'deriv', 'First derivatives', () => {
    const a = nz(-4, 5), b = nz(-6, 7), c = nz(-9, 9), x = nz(-3, 4), k = pick([2, 3]);
    return { q: `f(x) = ${poly([[a, 'x^' + k], [b, 'x'], [c, '']])}.   What is f′(${n(x)})?`, a: k * a * x ** (k - 1) + b, hint: 'Bring the power down in front, then lower the power by 1.',
      steps: [`Power rule: f′(x) = ${poly([[k * a, k === 2 ? 'x' : 'x^2'], [b, '']])}. The constant vanishes.`, `Put in x = ${n(x)}: ${n(k * a)} × ${n(x ** (k - 1))} ${b < 0 ? '−' : '+'} ${Math.abs(b)}.`, `The slope there is ${n(k * a * x ** (k - 1) + b)}.`],
      wrong: [[a * x ** k + b * x + c, 'That is f, the height. f′ is the slope.'], [k * a * x ** (k - 1) + b + c, 'Constants have zero slope, so they disappear.'], [k * a * x ** (k - 1), `The derivative of ${lin(b, 0)} is ${n(b)}. Do not lose it.`]] };
  });
  add(12, 'comb', 'Counting choices', () => {
    const m = ri(5, 10), k = ri(2, 3), ord = pick([0, 1]), P = k === 2 ? m * (m - 1) : m * (m - 1) * (m - 2), C = P / (k === 2 ? 2 : 6), prod = Array.from({ length: k }, (_, i) => m - i).join(' × ');
    return { q: ord ? `${m} goats race. In how many ways can the top ${k} places be filled, in order?` : `How many different teams of ${k} can you pick from ${m} goats?`, a: ord ? P : C, hint: ord ? 'First place and second place are different, so order matters.' : 'Ann and Bo is the same team as Bo and Ann.',
      steps: [`Pick one at a time: ${prod} = ${P}.`, ord ? 'Order matters in a race, so every one of these counts.' : `Order does not matter in a team, and each team was counted ${k === 2 ? 2 : 6} times.`, ord ? `${P} ways.` : `${P} ÷ ${k === 2 ? 2 : 6} = ${C} teams.`],
      wrong: [[ord ? C : P, ord ? 'That ignores the order. First and second are different.' : 'That counts the same team more than once.'], [m ** k, 'The same goat cannot be picked twice.'], [m * k, 'Multiply the number of choices at each step.']] };
  });
  add(12, 'rad', 'Radians', () => {
    const d = pick([30, 45, 60, 120, 135, 150, 210, 225, 240, 270, 300, 315, 330]), g = gcd(d, 180), t = d / g, u = 180 / g, R = (a, b) => `[[${a === 1 ? '' : a}π|${b}]]`;
    return { q: `Write ${d}° in radians.`, a: R(t, u), hint: '180° is the same as π radians.', steps: ['180° = π radians, so multiply by [[π|180]].', `[[${d}|180]] simplifies to ${f_(t, u)}.`, `${d}° = ${R(t, u)}.`],
      wrong: [[R(u, t === 1 ? 7 : t), 'That is upside down.'], [R(t, u * 2), 'That uses 360 instead of 180.'], [R(t + 1, u), 'Check the simplifying.'], [R(t, u + 1), 'Check the simplifying.']] };
  });
  add(12, 'dot', 'Vectors', () => {
    const v = [nz(-6, 6), nz(-6, 6)], w = [nz(-6, 6), nz(-6, 6)], s = u => `⟨${u.map(n).join(', ')}⟩`;
    return { q: `What is the dot product of ${s(v)} and ${s(w)}?`, a: v[0] * w[0] + v[1] * w[1], hint: 'Multiply matching parts, then add.',
      steps: [`First parts: ${par(v[0])} × ${par(w[0])} = ${n(v[0] * w[0])}.`, `Second parts: ${par(v[1])} × ${par(w[1])} = ${n(v[1] * w[1])}.`, `Add: ${n(v[0] * w[0] + v[1] * w[1])}. ${v[0] * w[0] + v[1] * w[1] === 0 ? 'Zero means they are perpendicular!' : ''}`],
      wrong: [[v[0] * w[1] + v[1] * w[0], 'Match first with first, and second with second.'], [v[0] * w[0] - v[1] * w[1], 'Add the products, do not subtract.'], [v[0] * w[1] - v[1] * w[0], 'That is the 2D cross product.']] };
  });
  add(12, 'ev', 'Expected value', () => {
    const w = ri(2, 6) * 5, k = pick([2, 4, 5, 10]), l = ri(1, 4), a = round(w / k - l * (k - 1) / k);
    return { q: `In a game you win $${w} with probability ${f_(1, k)}, and otherwise lose $${l}. What is the expected value of one play?`, a, unit: 'dollars', hint: 'Multiply each result by its probability, then add.',
      steps: [`Winning part: ${w} × ${f_(1, k)} = ${w / k}.`, `Losing part: ${n(-l)} × ${f_(k - 1, k)} = ${n(-l * (k - 1) / k)}.`, `Add: ${n(a)} dollars on average per play.`],
      wrong: [[w / k, `The losing part still needs to come off.`], [round(w / k - l), `You only lose $${l} with probability ${f_(k - 1, k)}.`], [w - l, 'The two results are not equally likely.']] };
  });
  add(12, 'cond', 'Picking without replacing', () => {
    const r = ri(3, 7), b = ri(2, 6), t = r + b;
    return { q: 'You take two marbles, one after the other, and keep them. What is the probability that both are red?', vis: V.marbles([['red', r], ['blue', b]]), a: fr(r * (r - 1), t * (t - 1)), hint: 'After the first red, one marble is missing.',
      steps: [`First red: ${f_(r, t)}.`, `Now ${r - 1} red are left out of ${t - 1}: ${f_(r - 1, t - 1)}.`, `Multiply: ${f_(r * (r - 1), t * (t - 1))} = ${fr(r * (r - 1), t * (t - 1))}.`],
      wrong: [[fr(r * r, t * t), 'That puts the first marble back.'], [fr(r, t), 'That is only the first marble.'], [fr(r * (r - 1), t * t), 'The total also drops by one.'], [fr(r - 1, t - 1), 'That is only the second marble.']] };
  });

  /* ---------- College ---------- */
  add(13, 'chain', 'Chain rule', () => {
    const a = ri(2, 5), b = nz(-7, 7), k = ri(3, 6), i = lin(a, b), t = (c, e) => `${c}(${i})^{${e}}`;
    return { q: `Differentiate (${i})^{${k}}`, a: t(k * a, k - 1), hint: 'Derivative of the outside, times derivative of the inside.',
      steps: [`Outside: bring down the ${k}, giving ${t(k, k - 1)}.`, `Inside: the derivative of ${i} is ${a}.`, `Multiply: ${t(k * a, k - 1)}.`],
      wrong: [[t(k, k - 1), `The derivative of the inside, ${a}, is missing.`], [t(k * a, k), 'The power drops by one.'], [t(a, k - 1), `The power ${k} must come down in front.`]] };
  });
  add(13, 'product', 'Product rule', () => {
    const k = ri(2, 5), a = pick([1, 2, 3]), e = a === 1 ? 'e^x' : `e^{${a}x}`, p = v => v === 1 ? 'x' : `x^{${v}}`;
    return { q: `Differentiate ${p(k)}${e}`, a: `${e}(${poly([[a, p(k)], [k, p(k - 1)]])})`, hint: '(uv)′ = u′v + uv′',
      steps: [`u = ${p(k)}, so u′ = ${k}${p(k - 1)}. v = ${e}, so v′ = ${a === 1 ? '' : a}${e}.`, `u′v + uv′ = ${k}${p(k - 1)}${e} + ${a === 1 ? '' : a}${p(k)}${e}.`, `Factor out ${e}: ${e}(${poly([[a, p(k)], [k, p(k - 1)]])}).`],
      wrong: [[`${k * a}${p(k - 1)}${e}`, 'The derivative of a product is not the product of the derivatives.'], [`${e}(${poly([[a, p(k)], [-k, p(k - 1)]])})`, 'The product rule adds. The minus belongs to the quotient rule.'], [`${e}(${poly([[a, p(k)], [k, p(k)]])})`, `The derivative of ${p(k)} lowers the power.`]] };
  });
  add(13, 'integral', 'Definite integrals', () => {
    const a = ri(1, 3) * 3, b = nz(-3, 4) * 2, h = ri(1, 4), F = a * h ** 3 / 3 + b * h * h / 2;
    return { q: `Evaluate the integral of ${poly([[a, 'x^2'], [b, 'x']])} from x = 0 to x = ${h}.`, a: F, hint: 'Raise each power by one and divide by the new power.',
      steps: [`Antiderivative: F(x) = ${poly([[a / 3, 'x^3'], [b / 2, 'x^2']])}.`, `F(${h}) = ${n(a / 3 * h ** 3)} + ${par(b / 2 * h * h)} = ${n(F)}, and F(0) = 0.`, `F(${h}) − F(0) = ${n(F)}.`],
      wrong: [[a * h * h + b * h, 'That plugs into the function itself. Integrate first.'], [2 * a * h + b, 'That differentiates.'], [a * h ** 3 + b * h * h, 'Divide by the new power as well.']] };
  });
  add(13, 'usub', 'Substitution', () => {
    const k = ri(2, 4), a = ri(1, 9), i = `x^2 + ${a}`;
    return { q: `∫ 2x(${i})^{${k}} dx = ?`, a: `[[(${i})^{${k + 1}}|${k + 1}]] + C`, hint: `Let u = ${i}. What is du?`,
      steps: [`Let u = ${i}, so du = 2x dx. The 2x is already there!`, `It becomes ∫ u^{${k}} du = [[u^{${k + 1}}|${k + 1}]] + C.`, `Put u back: [[(${i})^{${k + 1}}|${k + 1}]] + C.`],
      wrong: [[`(${i})^{${k + 1}} + C`, `Divide by the new power, ${k + 1}.`], [`${k}(${i})^{${k - 1}} + C`, 'That differentiates instead.'], [`[[x^2(${i})^{${k + 1}}|${k + 1}]] + C`, 'The 2x is used up by du.']] };
  });
  add(13, 'eigen', 'Eigenvalues', () => {
    const p = nz(-4, 6), q = nz(-4, 6), a = ri(-3, 5), d = p + q - a, bc = a * d - p * q; if (p === q || !bc) return null; const b = pick([1, -1, 2].filter(v => bc % v === 0)), c = bc / b; if (Math.abs(c) > 12) return null;
    return { q: `What is the larger eigenvalue of the matrix with rows (${n(a)}, ${n(b)}) and (${n(c)}, ${n(d)})?`, a: Math.max(p, q), hint: 'Use the trace and the determinant.',
      steps: [`Trace = ${n(a)} + ${par(d)} = ${n(p + q)}. Determinant = ${par(a)} × ${par(d)} − ${par(b)} × ${par(c)} = ${n(p * q)}.`, `Solve λ^2 − (${n(p + q)})λ + (${n(p * q)}) = 0.`, `λ = ${n(p)} or ${n(q)}, so the larger is ${n(Math.max(p, q))}.`],
      wrong: [[Math.min(p, q), 'That is an eigenvalue, but the smaller one.'], [p + q, 'That is the trace, the sum of both eigenvalues.'], [p * q, 'That is the determinant, the product of both.'], [Math.max(a, d), 'The diagonal only gives eigenvalues for triangular matrices.']] };
  });
  add(13, 'det', 'Determinants', () => {
    const [a, b, c, d, e, f, g, h, i] = Array.from({ length: 9 }, () => ri(-3, 4)), A = e * i - f * h, B = d * i - f * g, C = d * h - e * g, D = a * A - b * B + c * C, r = v => `(${v.map(n).join(', ')})`; if (!a || !b || !c) return null;
    return { q: `Find the determinant of the matrix with rows ${r([a, b, c])}, ${r([d, e, f])}, ${r([g, h, i])}.`, a: D, hint: 'Expand along the top row with signs +, −, +.',
      steps: [`Small determinants: ${n(A)}, ${n(B)} and ${n(C)}.`, `Signs go +, −, +: ${par(a)} × ${par(A)} − ${par(b)} × ${par(B)} + ${par(c)} × ${par(C)}.`, `The determinant is ${n(D)}.`],
      wrong: [[a * A + b * B + c * C, 'The middle term needs a minus sign.'], [-D, 'Check the overall sign.'], [a * e * i, 'That only works for triangular matrices.']] };
  });
  add(13, 'partial', 'Partial derivatives', () => {
    const a = ri(2, 6), b = ri(2, 6), m = ri(2, 3), k = ri(2, 3), x = pick([1, 2, -1]), y = pick([1, 2, -1]), r = a * m * x ** (m - 1) * y ** k + b;
    return { q: `f(x, y) = ${a}x^${m}y^${k} + ${b}x.   What is ∂f/∂x at (${n(x)}, ${n(y)})?`, a: r, hint: 'Treat y as if it were an ordinary number.',
      steps: [`Hold y still and differentiate in x: ${a * m}${m === 2 ? 'x' : 'x^2'}y^${k} + ${b}.`, `Plug in x = ${n(x)}, y = ${n(y)}: ${a * m} × ${par(x ** (m - 1))} × ${par(y ** k)} + ${b}.`, `The answer is ${n(r)}.`],
      wrong: [[a * k * x ** m * y ** (k - 1), 'That is ∂f/∂y.'], [a * x ** m * y ** k + b * x, 'That is f itself.'], [r - b, `The derivative of ${b}x is ${b}. Keep it.`]] };
  });
  add(13, 'series', 'Infinite series', () => {
    const [p, q] = pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [-1, 2], [-1, 3]]), a = ri(1, 4) * Math.abs(q ** 2), S = a * q / (q - p), N = i => n(a * (p / q) ** i); if (S % 1) return null;
    return { q: `${N(0)} ${p < 0 ? '−' : '+'} ${n(Math.abs(a * p / q))} + ${N(2)} ${p < 0 ? '−' : '+'} … goes on forever. What is the sum?`, a: S, hint: 'It is geometric. Use a ÷ (1 − r).',
      steps: [`Each term is ${fr(p, q)} times the one before, so r = ${fr(p, q)}.`, 'Since r is between −1 and 1, the sum settles down to a ÷ (1 − r).', `${a} ÷ ${fr(q - p, q)} = ${n(S)}.`],
      wrong: [[round(a / (1 + p / q)), 'The formula has 1 − r, not 1 + r.'], [round(a * (1 + p / q + (p / q) ** 2)), 'That only adds the first three terms.']] };
  });
  add(13, 'lhop', 'Limits with sine', () => {
    const a = ri(2, 9), b = ri(2, 9); if (a === b) return null;
    return { q: `As x → 0, what does [[sin(${a}x)|${b}x]] approach?`, a: fr(a, b), hint: 'It is 0 over 0, so try differentiating the top and the bottom.',
      steps: ['At x = 0 this is 0 ÷ 0, so L\'Hôpital\'s rule applies.', `Differentiate top and bottom: [[${a}cos(${a}x)|${b}]].`, `cos 0 = 1, so the limit is ${fr(a, b)}.`],
      wrong: [['0', 'Zero over zero can be anything. Keep working.'], [fr(1, b), `The chain rule brings out the ${a}.`], [fr(b, a), 'That is upside down.'], ['1', `That is the answer for sin(x) ÷ x. Here the ${a} and ${b} matter.`]] };
  });
  add(13, 'mod', 'Modular arithmetic', () => {
    const m = pick([5, 7, 11, 13]), b = ri(2, m - 2), e = ri(8, 40); let r = 1, k = 0, v = 1; for (let i = 0; i < e; i++) r = r * b % m; do { v = v * b % m; k++; } while (v !== 1);
    return { q: `What is the remainder when ${b}^{${e}} is divided by ${m}?`, a: r, hint: `Find a small power of ${b} that leaves remainder 1.`,
      steps: [`Powers of ${b} repeat mod ${m}: ${b}^{${k}} leaves remainder 1.`, `${e} = ${k} × ${Math.floor(e / k)} + ${e % k}, so only ${b}^{${e % k}} matters.`, `${b}^{${e % k}} = ${n(b ** (e % k))}, which leaves remainder ${r}.`],
      wrong: [[b * e % m, 'That is b × e. A power is repeated multiplying.'], [e % k, 'That is the leftover power. Now raise the base to it.']] };
  });
  add(13, 'bayes', 'Bayes\' theorem', () => {
    const p = pick([10, 20, 40, 50]), s = pick([80, 90]), f = pick([10, 20, 30]), N = 1000, sick = N * p / 100, tp = sick * s / 100, fp = (N - sick) * f / 100;
    return { q: `${p}% of goats have hay fever. A test catches ${s}% of those, but also flags ${f}% of healthy goats. A goat tests positive. What is the probability that it has hay fever?`, a: fr(tp, tp + fp), hint: 'Imagine 1,000 goats and count the positive tests.',
      steps: [`Of 1,000 goats, ${sick} have hay fever and ${s}% of them test positive: ${tp}.`, `${N - sick} are healthy and ${f}% of them test positive: ${fp}.`, `Truly sick among all positives: [[${tp}|${tp + fp}]] = ${fr(tp, tp + fp)}, about ${Math.round(100 * tp / (tp + fp))}%.`],
      wrong: [[fr(s, 100), 'That is the chance a sick goat tests positive, the other way round.'], [fr(p, 100), 'That ignores the test result.'], [fr(tp, 1000), 'Divide only by the goats that tested positive.'], [fr(fp, tp + fp), 'That is the chance it is healthy.']] };
  });
  add(13, 'ode', 'Differential equations', () => {
    const k = nz(-4, 5), y = ri(2, 9), e = (c, r) => `y = ${c === 1 ? '' : c}e^{${r === 1 ? '' : r === -1 ? '−' : n(r)}x}`;
    return { q: `Solve y′ = ${lin(k, 0, 'y')} with y(0) = ${y}`, a: e(y, k), hint: 'Which function is a multiple of its own derivative?',
      steps: [`Separate: [[dy|y]] = ${n(k)} dx.`, `Integrate: ln y = ${lin(k, 0)} + C, so y = Ae^{${lin(k, 0)}}.`, `y(0) = ${y} gives A = ${y}. So ${e(y, k)}.`],
      wrong: [[e(y, -k), 'Check the sign of the growth rate.'], [e(1, k), `At x = 0 this gives 1, not ${y}.`], [`y = ${lin(k, y)}`, 'A straight line has a constant slope. This slope depends on y.'], [e(Math.abs(k), y), 'The rate and the starting value are swapped.']] };
  });

  // Build a question for a skill, retrying when a roll is degenerate
  const make = skill => {
    for (let i = 0; i < 400; i++) {
      const q = skill.make(); if (!q) continue;
      const seen = new Set([typeof q.a === 'number' ? round(q.a) : q.a]), wrong = [];
      if (typeof q.a === 'number') {
        for (const [v, why] of q.wrong) { const k = round(v); if (Number.isFinite(k) && !seen.has(k)) { seen.add(k); wrong.push([k, why]); } }
        return { ...q, a: round(q.a), wrong, skill, type: 'num' };
      }
      for (const w of q.wrong) if (!seen.has(w[0]) && wrong.length < 3) { seen.add(w[0]); wrong.push(w); }
      if (wrong.length < 3) continue;
      return { ...q, wrong, skill, type: 'choice', choices: shuffle([q.a, ...wrong.map(w => w[0])]) };
    }
    throw new Error('No valid question for ' + skill.id);
  };

  Object.assign(MG, { SKILLS, byId, addSkill: add, make, ri, pick, nz, shuffle, par, lin });
}
