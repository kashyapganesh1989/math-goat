// Tricky questions: riddles, traps and shortcuts that need understanding, not a memorised method.
// Same shape as the skills in questions.js. The engine asks these most of the time.
{
  const MG = globalThis.MG;
  const { V, n, fr, gcd, round, ri, pick, nz, shuffle, par, lin } = MG;
  const add = (level, id, name, make) => MG.addSkill(level, id, name, make, true);
  const lcm = (a, b) => a * b / gcd(a, b);
  const th = k => k + (k % 100 > 10 && k % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][k % 10] || 'th');

  /* ---------- Level 3 ---------- */
  add(3, 'twins', 'Twin boxes', () => {
    const x = ri(3, 12), c = ri(3, 15), t = 2 * x + c;
    return { q: `□ + □ + ${c} = ${t}   Both boxes hide the same number. What is it?`, a: x, hint: `If you take the ${c} away, what do the two boxes make together?`,
      steps: [`Take away the part you can see: ${t} − ${c} = ${2 * x}.`, `The two twin boxes make ${2 * x} together.`, `Split it in half: each box is ${x}. Check: ${x} + ${x} + ${c} = ${t}.`],
      wrong: [[2 * x, 'That is both boxes together. Now split it between the twins.'], [t + c, 'The boxes are part of the total, so they must be smaller than it.']] };
  });
  add(3, 'flags', 'Flags on a path', () => {
    const g = pick([2, 3, 5, 10]), k = ri(3, 9);
    return { q: `A straight path is ${g * k} m long. Gruff puts a flag at the very start, then one every ${g} m until the end. How many flags?`, a: k + 1, hint: 'Draw a tiny path with 2 gaps. How many flags does it need?',
      steps: [`Count the gaps: ${g * k} ÷ ${g} = ${k} gaps.`, 'Every gap has a flag at its end, but there is also one at the very start.', `${k} + 1 = ${k + 1} flags.`],
      wrong: [[k, 'That is the number of gaps. Do not forget the flag at the start!'], [k - 1, 'There are flags at both ends, so there are more flags than gaps.']] };
  });
  add(3, 'swap', 'Fruit scales', () => {
    const a = ri(2, 5), b = ri(2, 5), c = ri(2, 3);
    return { q: `1 melon weighs the same as ${a} apples. 1 apple weighs the same as ${b} plums. How many plums balance ${c} melons?`, a: a * b * c, hint: 'Swap the melons for apples first.',
      steps: [`Swap melons for apples: ${c} melons = ${c} × ${a} = ${c * a} apples.`, `Swap each apple for ${b} plums: ${c * a} × ${b} = ${a * b * c}.`, `${a * b * c} plums balance ${c} melons.`],
      wrong: [[a * b, `That balances just 1 melon. There are ${c}.`], [a + b + c, 'Each swap multiplies, it does not add.'], [a * c, 'That is how many apples. Now swap them for plums.']] };
  });
  add(3, 'slice', 'The biggest slice', () => {
    const d = shuffle([2, 3, 4, 5, 6, 7, 8, 9, 10, 12]).slice(0, 4).sort((x, y) => x - y), f = k => `[[1|${k}]]`;
    return { q: 'Four pizzas are the same size. You are very hungry! Which slice do you want?', a: f(d[0]), evis: V.bars([[1, d[0]], [1, d[3]]]), hint: 'If more people share a pizza, what happens to each slice?',
      steps: ['The bottom number tells how many people share the pizza.', 'Fewer people sharing means bigger slices.', `${d[0]} is the smallest bottom number, so ${f(d[0])} is the biggest slice.`],
      wrong: d.slice(1).map(k => [f(k), `A big ${k} on the bottom means ${k} people share, so the slice is smaller.`]) };
  });
  add(3, 'friendly', 'Friendly numbers', () => {
    const a = ri(2, 8) * 10 - ri(1, 3), b = ri(14, 39), r = Math.ceil(a / 10) * 10, k = r - a;
    return { q: `${a} + ${b} = ${r} + ?   Can you do it without adding everything?`, a: b - k, hint: `${a} grew into ${r}. Where did the extra come from?`,
      steps: [`${a} needs ${k} more to become ${r}.`, `Borrow that ${k} from the ${b}, so the total stays the same.`, `${b} − ${k} = ${b - k}. Now ${r} + ${b - k} is easy to add in your head!`],
      wrong: [[b + k, `If one side grows by ${k}, the other number has to shrink by ${k}.`], [a + b, 'That is the whole total. The = sign means both sides balance.'], [b, 'The first number changed, so the second must change too.']] };
  });

  /* ---------- Level 4 ---------- */
  add(4, 'legs', 'Heads and legs', () => {
    const g = ri(3, 12), c = ri(3, 12), h = g + c, l = 4 * g + 2 * c;
    return { q: `A farm has goats and chickens. There are ${h} heads and ${l} legs. How many goats?`, a: g, hint: 'Pretend they are all chickens. How many legs are missing?',
      steps: [`Pretend all ${h} are chickens: ${h} × 2 = ${2 * h} legs.`, `But there are ${l} legs, so ${l} − ${2 * h} = ${2 * g} extra.`, `Each goat brings 2 extra legs: ${2 * g} ÷ 2 = ${g} goats.`],
      wrong: [[c, 'That is the chickens! The question asks for goats.'], [2 * g, 'Those are the extra legs. Each goat has 2 extra.'], [l / 4, 'That would only work if every animal were a goat.']] };
  });
  add(4, 'snail', 'The slippery snail', () => {
    const d = ri(1, 3), u = d + ri(1, 3), k = ri(3, 7), h = u + k * (u - d);
    return { q: `A snail is at the bottom of a ${h} m well. Each day it climbs ${u} m. Each night it slips back ${d} m. On which day does it get out?`, a: k + 1, hint: 'Once it reaches the top, does it slip back again?',
      steps: [`Each full day and night it gains ${u} − ${d} = ${u - d} m.`, `The last day is special: it climbs ${u} m and is out, with no slipping. So first it must reach ${h} − ${u} = ${h - u} m.`, `That takes ${h - u} ÷ ${u - d} = ${k} days. It gets out on day ${k + 1}.`],
      wrong: [[h / (u - d), 'It does not slip back after it gets out. Think about the last day.'], [k, `After ${k} days it still has one more climb to do.`], [Math.ceil(h / u), 'Remember that it slips back every night.']] };
  });
  add(4, 'cuts', 'Cutting logs', () => {
    const p = ri(4, 9), m = ri(2, 6);
    return { q: `One cut through a log takes ${m} minutes. How many minutes does it take to cut the log into ${p} pieces?`, a: (p - 1) * m, unit: 'minutes', hint: 'How many cuts do you need to make just 2 pieces?',
      steps: ['1 cut makes 2 pieces, 2 cuts make 3 pieces.', `So ${p} pieces need ${p - 1} cuts.`, `${p - 1} × ${m} = ${(p - 1) * m} minutes.`],
      wrong: [[p * m, `${p} pieces do not need ${p} cuts. The last cut makes two pieces at once.`], [p - 1, 'That is the number of cuts. How long do they take?']] };
  });
  add(4, 'known', 'Use what you know', () => {
    const a = ri(13, 39), b = ri(12, 29), up = pick([1, -1]); if (a === b) return null;
    return { q: `${a} × ${b} = ${a * b}.   Use it to find ${a} × ${b + up} without starting again.`, a: a * (b + up), hint: `${b + up} groups is one ${up > 0 ? 'more' : 'fewer'} than ${b} groups. How big is a group?`,
      steps: [`${a} × ${b} means ${b} groups of ${a}.`, `${b + up} groups is one group ${up > 0 ? 'more' : 'fewer'}, and one group is ${a}.`, `${a * b} ${up > 0 ? '+' : '−'} ${a} = ${a * (b + up)}.`],
      wrong: [[a * b + up, `The change is one whole group of ${a}, not just 1.`], [a * b + up * b, `Each group is ${a}, not ${b}.`], [a * (b - up), 'Right size of change, wrong direction.']] };
  });
  add(4, 'secret', 'Secret number', () => {
    const o = ri(0, 6), k = ri(1, 9 - o), t = o + k; if (t === o) return null;
    return { q: `I have two digits. They add up to ${t + o}. My tens digit is ${k} more than my ones digit. What number am I?`, a: 10 * t + o, hint: `Try pairs of digits that add to ${t + o}.`,
      steps: [`Take the extra ${k} away: ${t + o} − ${k} = ${2 * o}. Now both digits would match.`, `Half of ${2 * o} is ${o}. That is the ones digit.`, `The tens digit is ${o} + ${k} = ${t}. The number is ${10 * t + o}.`],
      wrong: [[10 * o + t, 'The digits are right, but swapped. The tens digit is the bigger one.'], [t + o, 'That is the sum of the digits, not the number.']] };
  });

  /* ---------- Level 5 ---------- */
  add(5, 'bigger', 'No calculating!', () => {
    const v = ri(12, 95), d = pick([0.9, 0.8, 0.75, 0.6]), e = pick([0.99, 0.95, 0.85]);
    return { q: `Do not work anything out! Which one is bigger than ${v}?`, a: `${v} ÷ ${d}`, hint: `How many 0.5s fit into 1? Is that more or less than 1?`,
      steps: ['Multiplying by a number less than 1 takes only part of it, so it shrinks.', 'Dividing asks how many fit. Pieces smaller than 1 fit more times, so it grows.', `So only ${v} ÷ ${d} is bigger than ${v}.`],
      wrong: [[`${v} × ${e}`, 'Times a number less than 1 gives less than you started with.'], [`${v} × [[3|4]]`, 'That takes only three quarters of it.'], [`${v} ÷ 1.5`, 'Dividing by more than 1 makes it smaller.']] };
  });
  add(5, 'lily', 'Doubling lilies', () => {
    const d = ri(10, 40), k = pick([1, 2, 3]), w = ['', 'half', 'a quarter', 'one eighth'][k];
    return { q: `Lilies on a pond double every day. On day ${d} they cover the whole pond. On which day did they cover ${w} of it?`, a: d - k, hint: `Walk backwards from day ${d}. What was the pond like the day before?`,
      steps: ['Doubling each day means that one day earlier there was only half as much.', `Going back from the full pond, ${w} takes ${k} halving${k > 1 ? 's' : ''}.`, `${d} − ${k} = day ${d - k}.`],
      wrong: [[d / 2 ** k, `Doubling is not steady growth. Go back ${k} day${k > 1 ? 's' : ''}, not ${w} of the days.`], [d - 2 ** k, 'Each day back halves the lilies.'], ...(k > 1 ? [[d - 1, 'One day back gives half the pond.']] : [])] };
  });
  add(5, 'socks', 'Socks in the dark', () => {
    const c = ri(3, 6), e = ri(6, 12);
    return { q: `A dark drawer has ${e} socks in each of ${c} colors. You cannot see. How many socks must you take to be sure of a matching pair?`, a: c + 1, hint: 'Imagine the worst luck possible. What happens?',
      steps: [`Worst luck: the first ${c} socks are all different colors.`, 'The very next sock has to match one of them.', `${c} + 1 = ${c + 1} socks. It does not matter how many are in the drawer!`],
      wrong: [[c, `With bad luck, ${c} socks could all be different.`], [2, 'That needs luck. You have to be sure.'], [e + 1, 'You do not need a certain color, just any matching pair.'], [2 * c, 'You will have a pair before that.']] };
  });
  add(5, 'back', 'Working backwards', () => {
    const a = pick([2, 3, 4, 5]), b = pick([2, 3, 4]), m = ri(1, 4), S = a * b * m, r = S * (a - 1) * (b - 1) / (a * b); if (S < 8) return null;
    return { q: `Gruff eats [[1|${a}]] of the carrots. Then he eats [[1|${b}]] of what is left. Now there are ${r}. How many were there at first?`, a: S, hint: `Start at the end. ${r} is what part of the pile before the second snack?`,
      steps: [`After eating [[1|${b}]], [[${b - 1}|${b}]] is left, and that is ${r}. So before that snack there were ${r * b / (b - 1)}.`, `That is [[${a - 1}|${a}]] of the first pile.`, `${r * b / (b - 1)} ÷ ${a - 1} × ${a} = ${S} carrots.`],
      wrong: [[r * b / (b - 1), 'Good, that is one step back. Now undo the first snack too.'], [r * a * b, `${r} is what is left over, not the part that was eaten.`]] };
  });
  add(5, 'near1', 'Closest to 1', () => {
    const k = shuffle([3, 4, 5, 6, 7, 8, 9, 11, 12]).slice(0, 4).sort((x, y) => y - x), f = v => `[[${v - 1}|${v}]]`;
    return { q: 'Which fraction is closest to 1? Try it without decimals.', a: f(k[0]), evis: V.bars([[k[0] - 1, k[0]], [k[3] - 1, k[3]]]), hint: 'How big is the missing piece in each one?',
      steps: ['Each fraction is just one piece short of a whole.', `${f(k[0])} is missing [[1|${k[0]}]], and that is the smallest missing piece.`, `So ${f(k[0])} is closest to 1.`],
      wrong: k.slice(1).map(v => [f(v), `It is missing [[1|${v}]], which is a bigger piece than [[1|${k[0]}]].`]) };
  });

  /* ---------- Level 6 ---------- */
  add(6, 'updown', 'Up, then down', () => {
    const p = pick([10, 20, 30, 40, 50]), f = pick([0, 1]);
    return { q: `A toy's price goes ${f ? 'up' : 'down'} ${p}%. Then it goes ${f ? 'down' : 'up'} ${p}%. Now the price is…`, a: `${p * p / 100}% lower than at first`, hint: 'Try it with a toy that costs $100.',
      steps: [`Start at $100. After going ${f ? 'up' : 'down'} it costs $${f ? 100 + p : 100 - p}.`, `Now ${p}% is taken of the new price: ${p}% of ${f ? 100 + p : 100 - p} is ${(f ? 100 + p : 100 - p) * p / 100}.`, `You end at $${100 - p * p / 100}, which is ${p * p / 100}% lower.`],
      wrong: [['the same as at first', `The two ${p}% are parts of different prices, so they do not cancel.`], [`${p * p / 100}% higher than at first`, 'Try it with $100 and see where you land.'], ['impossible to know', 'It works the same for every starting price.']] };
  });
  add(6, 'batball', 'The bat and the ball', () => {
    const x = ri(1, 9) * 5, d = ri(2, 12) * 10, t = 2 * x + d;
    return { q: `A bell and a rope cost ${t} coins together. The bell costs ${d} coins more than the rope. How much is the rope?`, a: x, unit: 'coins', hint: 'Check your first idea. Do both facts fit?',
      steps: [`Take off the extra ${d}: ${t} − ${d} = ${2 * x}. Now both would cost the same.`, `Half of ${2 * x} is ${x}, so the rope costs ${x}.`, `Check: the bell costs ${x + d}, and ${x} + ${x + d} = ${t}.`],
      wrong: [[t - d, `If the rope cost ${t - d}, the bell would cost ${t} by itself!`], [x + d, 'That is the bell.']] };
  });
  add(6, 'eaters', 'Hungry goats', () => {
    const k = ri(3, 9), N = pick([20, 50, 100]);
    return { q: `${k} goats eat ${k} bales of hay in ${k} hours. How many hours do ${N} goats need to eat ${N} bales?`, a: k, unit: 'hours', hint: 'How long does one goat take to eat one bale?',
      steps: [`${k} goats finish ${k} bales, so each goat eats 1 bale.`, `Each goat takes ${k} hours for its bale.`, `${N} goats eat ${N} bales side by side, so it still takes ${k} hours.`],
      wrong: [[N, 'The pattern in the words is a trap! More goats also means more mouths.'], [1, `One goat needs ${k} hours to finish a bale.`], [N / k, 'Think about one goat and one bale.']] };
  });
  add(6, 'fifth', 'The missing score', () => {
    const m = ri(6, 14), d = nz(-2, 4), M = m + d, x = 5 * M - 4 * m; if (x < 1) return null;
    return { q: `Four games have a mean score of ${m}. After the fifth game the mean is ${M}. What was the fifth score?`, a: x, hint: 'A mean tells you the total. What was the total each time?',
      steps: [`Four games: total 4 × ${m} = ${4 * m}.`, `Five games: total 5 × ${M} = ${5 * M}.`, `The fifth game made the difference: ${5 * M} − ${4 * m} = ${x}.`],
      wrong: [[M, `A score of ${M} would not move the mean that far.`], [2 * M - m, 'The new score has to pull four other games along, not just one.'], [M - m, 'That is how much the mean changed.']] };
  });
  add(6, 'leftover', 'Always one left over', () => {
    const [a, b, c] = pick([[2, 3, 4], [3, 4, 5], [2, 3, 5], [4, 5, 6], [3, 4, 6], [2, 5, 6], [3, 5, 6], [4, 6, 8]]), r = ri(1, a - 1), L = lcm(lcm(a, b), c);
    return { q: `A pile of stones is bigger than 10. Sorted in groups of ${a}, ${b} or ${c}, there ${r > 1 ? 'are' : 'is'} always ${r} left over. What is the smallest pile?`, a: L + r, hint: `Put the ${r} extra aside. What is special about the rest?`,
      steps: [`Put the ${r} leftover aside. The rest splits evenly by ${a}, ${b} and ${c}.`, `The smallest number that works is ${L}.`, `Put the leftover back: ${L} + ${r} = ${L + r}.`],
      wrong: [[L, `That leaves nothing over. Add the ${r} back.`], [a * b * c + r, 'That works, but there is a smaller pile.'], [L - r, `Try dividing it by ${a}. What is left?`]] };
  });
  add(6, 'signs', 'Mystery signs', () => {
    const s = pick([0, 1]), x = 'a', y = 'b';
    return s ? { q: 'a is a negative number and b is a positive number. Which is always positive?', a: `${y} − ${x}`, hint: 'Try a = −5 and b = 2. Then try a = −2 and b = 5.',
      steps: [`Subtracting a negative is the same as adding a positive.`, `So ${y} − ${x} is a positive plus a positive. It is always positive.`, 'On a number line, b is to the right of a, so the jump is always to the right.'],
      wrong: [['a + b', 'If a = −5 and b = 2, this gives −3.'], ['a × b', 'Negative times positive is negative.'], ['a − b', 'Negative take away positive goes even lower.']] }
      : { q: 'a is a negative number and b is a positive number. Which one could be positive or negative?', a: 'a + b', hint: 'Test a few numbers, like −5 and 2, then −2 and 5.',
        steps: ['a = −5 and b = 2 gives −3.', 'a = −2 and b = 5 gives 3.', 'So a + b depends on which number is further from zero.'],
        wrong: [['a × b', 'Different signs always multiply to a negative.'], ['b − a', 'That is always positive.'], ['a − b', 'That is always negative.']] };
  });

  /* ---------- Level 7 ---------- */
  add(7, 'before', 'Before the sale', () => {
    const p = pick([10, 20, 25, 40, 50]), o = ri(2, 15) * 20, s = o * (100 - p) / 100;
    return { q: `After ${p}% off, a tent costs $${s}. What did it cost before the sale?`, a: o, unit: 'dollars', hint: `$${s} is not the full price. What percent of it is it?`,
      steps: [`With ${p}% off, you pay ${100 - p}% of the old price.`, `So ${100 - p}% is $${s}, and 1% is ${n(s / (100 - p))}.`, `100% is $${o}.`],
      wrong: [[s * (100 + p) / 100, `The ${p}% was taken from the old price, not from $${s}.`], [s + p, `${p}% is not $${p}.`], [s * (100 - p) / 100, 'The old price must be higher.']] };
  });
  add(7, 'speed', 'There and back', () => {
    const [a, b] = pick([[3, 6], [6, 12], [4, 12], [10, 15], [20, 30], [2, 6], [12, 24], [5, 20], [6, 30], [30, 60]]), h = 2 * a * b / (a + b), D = lcm(a, b);
    return { q: `You hike up a trail at ${a} km/h and come back down the same trail at ${b} km/h. What is your average speed?`, a: h, unit: 'km/h', hint: 'Do you spend the same time at each speed? Pick a trail length and try.',
      steps: [`Say the trail is ${D} km. Up takes ${D / a} h and down takes ${D / b} h.`, `In total you go ${2 * D} km in ${D / a + D / b} h.`, `${2 * D} ÷ ${D / a + D / b} = ${h} km/h. The slow part lasts longer, so it counts more.`],
      wrong: [[(a + b) / 2, 'You spend more time going slowly, so it is not halfway between.'], [a + b, 'An average must lie between the two speeds.']] };
  });
  add(7, 'shake', 'High fives', () => {
    const k = ri(5, 14);
    return { q: `${k} friends meet. Everyone high-fives everyone else once. How many high fives?`, a: k * (k - 1) / 2, hint: 'Try 3 friends first and count carefully.',
      steps: [`Each friend high-fives ${k - 1} others: ${k} × ${k - 1} = ${k * (k - 1)}.`, 'But every high five has two people, so each was counted twice.', `${k * (k - 1)} ÷ 2 = ${k * (k - 1) / 2}.`],
      wrong: [[k * (k - 1), 'Every high five got counted twice, once for each person.'], [k * k, 'You cannot high-five yourself.'], [k * (k + 1) / 2, 'Nobody high-fives themselves.']] };
  });
  add(7, 'mistake', 'Spot the mistake', () => {
    const a = ri(2, 6), b = ri(2, 7), x = ri(2, 9), c = a * (x + b), e = ri(0, 3), k1 = e === 1 ? b : a * b, r = e === 2 ? c + k1 : c - k1, last = e === 3 ? n(r - a) : fr(r, a), nm = i => i ? 'Step ' + i : 'No mistake';
    if (e === 3 && r - a === r / a) return null;
    const right = [`Each step is fair. x = ${x}, and ${a}(${x} + ${b}) = ${c}.`, `The ${a} must multiply the ${b} too, giving ${a}x + ${a * b}.`, `To move + ${k1} across you subtract it, so it should be ${c} − ${k1}.`, `${a}x means ${a} times x, so divide by ${a} instead of subtracting.`];
    return { q: `Gruff solves ${a}(x + ${b}) = ${c}.   Step 1: ${a}x + ${k1} = ${c}   Step 2: ${a}x = ${n(r)}   Step 3: x = ${last}   Where is the first mistake?`, a: nm(e), hint: `Solve it yourself, or test x in ${a}(x + ${b}).`,
      steps: ['Check each step against the one just before it.', right[e], `The answer is ${nm(e)}${e ? `, and the true solution is x = ${x}` : ''}.`],
      wrong: shuffle([0, 1, 2, 3].filter(i => i !== e)).map(i => [nm(i), i ? `Step ${i} follows correctly from the line before it.` : `Put x = ${last} back into the first line. It does not work.`]) };
  });
  add(7, 'even', 'Always even?', () => {
    const E = ['n(n + 1)', '2n + 6', '4n − 2', 'n + n'], O = ['2n + 1', '2n − 5', '4n + 3', 'n(n + 1) + 1'], M = ['n + 2', '3n', 'n × n', 'n + 1', '5n − 1', 'n × n + 2'], odd = pick([0, 1]), a = pick(odd ? O : E);
    return { q: `n can be any whole number. Which one is always ${odd ? 'odd' : 'even'}?`, a, hint: 'Test n = 3 and n = 4.',
      steps: ['Test one odd and one even number. If the answer flips, it is not always true.', a.startsWith('n(n + 1)') ? `n and n + 1 are neighbors, so one of them is even. Their product is even${odd ? ', and adding 1 makes it odd' : ''}.` : a === 'n + n' ? 'n + n is 2 times n, and 2 times anything is even.' : `The n part is always even, and the number at the end is ${odd ? 'odd, so together they are odd' : 'even too'}.`, `So ${a} is always ${odd ? 'odd' : 'even'}.`],
      wrong: shuffle(M).slice(0, 3).map(m => [m, 'It changes. Try n = 3, then n = 4.']) };
  });
  add(7, 'pairs', 'Pairs on a scale', () => {
    const [a, b, c] = [ri(2, 15), ri(2, 15), ri(2, 15)], s = a + b + c;
    return { q: `A cat and a dog weigh ${a + b} kg. The dog and a goat weigh ${b + c} kg. The cat and the goat weigh ${a + c} kg. How much do all three weigh together?`, a: s, unit: 'kg', hint: 'Add up all three weighings. How often is each animal in there?',
      steps: [`Add all three: ${a + b} + ${b + c} + ${a + c} = ${2 * s}.`, 'Each animal was weighed twice.', `Half of ${2 * s} is ${s} kg. You never need to know each weight!`],
      wrong: [[2 * s, 'Every animal is counted twice in there.']] };
  });

  /* ---------- Level 8 ---------- */
  add(8, 'half', 'Half of a power', () => {
    const b = pick([2, 2, 3]), k = ri(5, 25) * 2, w = b === 2 ? 'half' : 'one third', p = e => `${b}^{${e}}`;
    return { q: `What is ${w} of ${p(k)}?`, a: p(k - 1), hint: `Try it with ${p(3)} = ${b ** 3}.`,
      steps: [`${p(k)} is ${k} copies of ${b} multiplied together.`, `Dividing by ${b} takes away just one copy.`, `So the answer is ${p(k - 1)}.`],
      wrong: [[p(k / 2), `Halving the power is far too much. Try ${p(4)} = ${b ** 4}.`], [`1^{${k}}`, 'That is just 1.'], [p(k - 2), 'That takes away one copy too many.']] };
  });
  add(8, 'last', 'The last digit', () => {
    const b = pick([2, 3, 4, 7, 8, 9]), e = ri(11, 60), c = [b]; while (c[c.length - 1] * b % 10 !== b) c.push(c[c.length - 1] * b % 10); const i = (e - 1) % c.length;
    return { q: `What is the last digit of ${b}^{${e}}? No calculator can show it all!`, a: c[i], hint: 'Write the last digits of the first few powers and look for a pattern.',
      steps: [`Last digits of ${b}, ${b}^2, ${b}^3, … go ${c.join(', ')}, then repeat.`, `The pattern has length ${c.length}. ${e} ÷ ${c.length} leaves ${e % c.length}, so it is number ${i + 1} in the pattern.`, `The last digit is ${c[i]}.`],
      wrong: [[b * e % 10, `That is the last digit of ${b} × ${e}. A power is repeated multiplying.`], [b, 'The last digit changes as the power grows.']] };
  });
  add(8, 'howmany', 'How many solutions?', () => {
    const a = ri(2, 6), b = ri(2, 8), k = pick([0, 1, 2]), c = nz(-5, 5), C = ['no solution', 'every number works', 'exactly one solution'], R = [lin(a, a * b + c), lin(a, a * b), lin(a + 1, a * b + c)][k];
    return { q: `Look closely. How many solutions does ${a}(x + ${b}) = ${R} have?`, a: C[k], hint: 'Multiply out the left side and compare.',
      steps: [`Multiply out the left: ${lin(a, a * b)}.`, [`Both sides have ${a}x, but the numbers ${a * b} and ${n(a * b + c)} differ, so they can never be equal.`, 'Now both sides are exactly the same, so any x works.', `The x parts are different (${a}x and ${a + 1}x), so the two lines cross once, at x = ${n(-c)}.`][k], `Answer: ${C[k]}.`],
      wrong: [...C.filter((_, i) => i !== k).map(t => [t, 'Multiply out the left side and compare the x parts and the numbers.']), ['exactly two solutions', 'Two straight lines can never cross exactly twice.']] };
  });
  add(8, 'mental', 'Lightning multiplying', () => {
    const m = ri(3, 9) * 10, d = ri(1, 4);
    return { q: `${m + d} × ${m - d} = ?   There is a fast way in your head!`, a: m * m - d * d, hint: `Both numbers are ${d} away from ${m}.`,
      steps: [`They are ${m} + ${d} and ${m} − ${d}.`, `(a + b)(a − b) = a^2 − b^2, because the middle parts cancel.`, `${n(m * m)} − ${d * d} = ${n(m * m - d * d)}.`],
      wrong: [[m * m, `Close, but take off ${d} × ${d}.`], [m * m + d * d, `The ${d * d} is taken away, not added.`], [m * m - d, `Square the ${d} before taking it away.`]] };
  });
  add(8, 'zigzag', 'The shortcut', () => {
    const [a, b, c] = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10]]), k = ri(2, 4);
    return { q: `A goat goes ${a} km north, then ${b} km east. It does this ${k} times in a row. How far is it from home in a straight line?`, a: k * c, unit: 'km', hint: 'Does the order of the walks change where it ends up?',
      steps: [`In total it goes ${k * a} km north and ${k * b} km east.`, `That makes one big right triangle, ${k} times the ${a}, ${b}, ${c} triangle.`, `${k} × ${c} = ${k * c} km.`],
      wrong: [[k * (a + b), 'That is how far it walked. The straight line is shorter.'], [c, `That is for one trip. It made ${k}.`]] };
  });

  /* ---------- Level 9 ---------- */
  add(9, 'sumprod', 'Hidden squares', () => {
    const x = nz(-6, 9), y = nz(-6, 9), s = x + y, p = x * y; if (x === y || !s) return null;
    return { q: `a + b = ${n(s)} and ab = ${n(p)}.   What is a^2 + b^2? You do not need to find a and b.`, a: s * s - 2 * p, hint: 'What do you get when you expand (a + b)^2?',
      steps: ['(a + b)^2 = a^2 + 2ab + b^2.', `So a^2 + b^2 = (a + b)^2 − 2ab.`, `${s * s} − ${par(2 * p)} = ${n(s * s - 2 * p)}.`],
      wrong: [[s * s, 'Squaring a sum also makes a middle part, 2ab.'], [s * s - p, 'The middle part is 2ab, not ab.'], [s * s + 2 * p, 'Take the middle part away.']] };
  });
  add(9, 'odds', 'Adding odd numbers', () => {
    const k = ri(8, 30);
    return { q: `1 + 3 + 5 + … + ${2 * k - 1} = ?   Look for a pattern instead of adding.`, a: k * k, hint: 'Work out 1, then 1 + 3, then 1 + 3 + 5. What do you notice?',
      steps: ['1 = 1, 1 + 3 = 4, 1 + 3 + 5 = 9. The totals are square numbers!', `${2 * k - 1} is odd number ${k}, because (${2 * k - 1} + 1) ÷ 2 = ${k}.`, `So the sum is ${k} × ${k} = ${k * k}.`],
      wrong: [[(2 * k - 1) ** 2, `Square how many numbers there are, which is ${k}, not the last one.`], [(2 * k - 1) * k, 'That adds the even numbers in as well.'], [(k - 1) ** 2, 'One odd number is missing.']] };
  });
  add(9, 'look', 'Look before you solve', () => {
    const h = nz(-9, 9), k = pick([-1, 0, 1]), v = k * pick([2, 3, 5, 9, 16]), A = ['no real solutions', 'exactly one', 'exactly two'][k + 1];
    return { q: `Do not expand! How many real solutions does (${lin(1, h)})^2 = ${n(v)} have?`, a: A, hint: 'What kinds of numbers can a square be?',
      steps: ['A square of a real number is never negative.', [`The right side is ${n(v)}, which is negative, so it is impossible.`, `Only 0 squares to 0, so ${lin(1, h)} = 0 and x = ${n(-h)}.`, `${lin(1, h)} can be √{${v}} or −√{${v}}.`][k + 1], `Answer: ${A}.`],
      wrong: [...['no real solutions', 'exactly one', 'exactly two'].filter(t => t !== A).map(t => [t, 'Ask which numbers, squared, give the right side.']), ['infinitely many', 'Only special values of x make this true.']] };
  });
  add(9, 'roots', 'Whole numbers in between', () => {
    const a = ri(5, 60), b = ri(80, 240), f = v => Math.floor(Math.sqrt(v)); if (f(a) ** 2 === a || f(b) ** 2 === b) return null; const k = f(b) - f(a);
    return { q: `How many whole numbers are between √{${a}} and √{${b}}?`, a: k, hint: 'Find the square numbers near each one.',
      steps: [`${f(a)}^{2} = ${f(a) ** 2} and ${f(a) + 1}^{2} = ${(f(a) + 1) ** 2}, so the first one inside is ${f(a) + 1}.`, `${f(b)}^{2} = ${f(b) ** 2} and ${f(b) + 1}^{2} = ${(f(b) + 1) ** 2}, so the last one inside is ${f(b)}.`, `From ${f(a) + 1} to ${f(b)} there are ${k} whole numbers.`],
      wrong: [[k - 1, 'Count both the first and the last one.'], [k + 1, `${f(a)} is just below √{${a}}, so it does not count.`], [b - a - 1, 'That counts between the numbers under the roots.']] };
  });
  add(9, 'rootsum', 'A tempting shortcut', () => {
    const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25]]), m = pick([0, 1]), [P, Q, R] = m ? [c, b, a] : [a, b, c], o = m ? '−' : '+';
    return { q: `√{${P * P} ${o} ${Q * Q}} = ?   Be careful!`, a: R, hint: 'Can you take the root of each part by itself? Test it.',
      steps: [`A root cannot be split over ${m ? 'minus' : 'plus'}. Work out the inside first.`, `${P * P} ${o} ${Q * Q} = ${R * R}.`, `√{${R * R}} = ${R}.`],
      wrong: [[m ? P - Q : P + Q, `That takes each root separately. Roots split over × but not over ${o}.`], [R * R, 'Now take the square root.']] };
  });

  /* ---------- Level 10 ---------- */
  add(10, 'rope', 'Rope around a planet', () => {
    const h = ri(1, 9), p = pick(['Earth', 'the Moon', 'Mars', 'a basketball', 'Jupiter']);
    return { q: `A rope fits tightly around the middle of ${p}. You make it ${2 * h}π meters longer and lift it evenly all around. How high does it float?`, a: h, unit: 'm', hint: 'Write the length of the rope with r, then with r + h.',
      steps: ['The tight rope is 2πr long. Lifted by h, it is 2π(r + h) = 2πr + 2πh.', `So the extra length is 2πh = ${2 * h}π.`, `h = ${h} m. The size of the planet does not matter at all!`],
      wrong: [[2 * h, 'That would be the change in the diameter.'], [0, 'It feels tiny, but the planet size cancels out. Write it down and see.']] };
  });
  add(10, 'cup', 'The cone cup', () => {
    const k = pick([2, 3, 4, 5]), f = v => `[[1|${v}]]`, w = { 2: 'half', 3: 'one third', 4: 'one quarter', 5: 'one fifth' }[k];
    return { q: `A cone-shaped cup, point down, is filled to ${w} of its height. What fraction of the cup is full?`, a: f(k ** 3), hint: 'When the height shrinks, what happens to the radius?',
      steps: [`The water is a small cone with the same shape, ${k} times smaller in every direction.`, `Its height and radius both shrink, and volume uses radius twice: ${k} × ${k} × ${k} = ${k ** 3}.`, `So only ${f(k ** 3)} of the cup is full.`],
      wrong: [[f(k), 'The cup is much narrower near the bottom.'], [f(k * k), 'Volume shrinks in three directions, not two.'], [f(3 * k + 1), 'Think of the water as a small copy of the whole cone.']] };
  });
  add(10, 'third', 'The third side', () => {
    const a = ri(3, 9), b = a + ri(1, 8);
    return { q: `A triangle has sides ${a} and ${b}. The third side is a whole number. How many different lengths can it have?`, a: 2 * a - 1, hint: 'If the third side is very long, or very short, does the triangle close?',
      steps: [`It must be shorter than ${a} + ${b} = ${a + b}, or the sides fall flat.`, `It must be longer than ${b} − ${a} = ${b - a}, or they cannot meet.`, `From ${b - a + 1} to ${a + b - 1} there are ${2 * a - 1} lengths.`],
      wrong: [[2 * a + 1, 'The two end values give a flat line, not a triangle.'], [a + b - 1, 'Very short sides do not work either.'], [2 * a, 'Count again, including the first and the last.']] };
  });
  add(10, 'clock', 'Clock angles', () => {
    const h = ri(1, 12), m = pick([20, 30, 40]), d = Math.abs(30 * (h % 12) + m / 2 - 6 * m), a = Math.min(d, 360 - d), naive = Math.abs(30 * (h % 12) - 6 * m);
    return { q: `It is ${h}:${m}. What is the smaller angle between the two hands?`, a, unit: '°', evis: V.clock(h, m), hint: 'Is the hour hand pointing exactly at a number?',
      steps: [`The minute hand is at ${m} × 6 = ${6 * m}°.`, `The hour hand has moved past ${h}: ${30 * (h % 12)} + ${m / 2} = ${30 * (h % 12) + m / 2}°.`, `The difference is ${d}°${d > 180 ? `, so the smaller angle is 360 − ${d} = ${a}°` : ''}. The answer is ${a}°.`],
      wrong: [[Math.min(naive, 360 - naive), 'The hour hand moves too! It is not exactly at the number.'], [360 - a, 'That is the bigger angle, the other way round.']] };
  });
  add(10, 'diag', 'Counting diagonals', () => {
    const k = ri(5, 14);
    return { q: `How many diagonals does a shape with ${k} sides have?`, a: k * (k - 3) / 2, hint: 'Stand at one corner. How many corners can you NOT draw a diagonal to?',
      steps: [`From one corner you cannot go to itself or its 2 neighbors, so there are ${k - 3} diagonals.`, `${k} corners give ${k} × ${k - 3} = ${k * (k - 3)}, but each diagonal has two ends.`, `${k * (k - 3)} ÷ 2 = ${k * (k - 3) / 2}.`],
      wrong: [[k * (k - 3), 'Each diagonal got counted from both ends.'], [k * (k - 1) / 2, 'That counts the sides as well.'], [k - 3, 'That is from just one corner.']] };
  });

  /* ---------- Level 11 ---------- */
  add(11, 'recip', 'x and its twin', () => {
    const s = ri(3, 12);
    return { q: `x + [[1|x]] = ${s}.   What is x^2 + [[1|x^2]]? You do not need x.`, a: s * s - 2, hint: 'Square both sides. What happens in the middle?',
      steps: [`Square both sides: x^2 + 2 · x · [[1|x]] + [[1|x^2]] = ${s * s}.`, 'x times one over x is 1, so the middle part is just 2.', `${s * s} − 2 = ${s * s - 2}.`],
      wrong: [[s * s, 'Squaring a sum also makes a middle part.'], [s * s + 2, 'Move the 2 across by taking it away.']] };
  });
  add(11, 'logs', 'A chain of logs', () => {
    const b = pick([2, 3]), k = b === 2 ? ri(3, 4) : ri(2, 3), l = b ** k, L = (u, v) => `log_{${u}} ${v}`;
    return { q: `${L(b, b + 1)} · ${L(b + 1, b + 2)} · … · ${L(l - 1, l)} = ?   Each log starts where the last one ended.`, a: k, hint: 'Write each log as a fraction of two logs.',
      steps: [`Each log is a fraction: ${L(b, b + 1)} = [[log ${b + 1}|log ${b}]].`, `In the long product everything cancels except the first bottom and the last top: [[log ${l}|log ${b}]] = ${L(b, l)}.`, `${b}^{${k}} = ${l}, so the answer is ${k}.`],
      wrong: [[l, 'Almost everything cancels. What is left?'], [1, 'The first bottom and the last top do not cancel.'], [l / b, 'A log gives a power, not a division.']] };
  });
  add(11, 'giants', 'Battle of the giants', () => {
    const k = ri(6, 40), p = (b, e) => `${b}^{${e}}`;
    return { q: 'Which number is the biggest? No calculator!', a: p(3, 2 * k), hint: `Can you write each one as something to the power ${k}?`,
      steps: [`Write them all with the same power ${k}.`, `${p(2, 3 * k)} = ${p(8, k)} and ${p(3, 2 * k)} = ${p(9, k)}.`, `9 beats 8, 7 and 5, so ${p(3, 2 * k)} wins.`],
      wrong: shuffle([[p(2, 3 * k), `It has the biggest power, but it equals ${p(8, k)}, and ${p(3, 2 * k)} = ${p(9, k)}.`], [p(7, k), `${p(3, 2 * k)} is the same as ${p(9, k)}.`], [p(5, k), `${p(3, 2 * k)} is the same as ${p(9, k)}.`]]) };
  });
  add(11, 'ipow', 'Powers of i', () => {
    const e = ri(14, 199), R = ['1', 'i', '−1', '−i'];
    return { q: `What is i^{${e}}?`, a: R[e % 4], hint: 'Work out i, i^2, i^3 and i^4. Then what?',
      steps: ['The powers go i, −1, −i, 1 and then repeat every 4.', `${e} = 4 × ${Math.floor(e / 4)} + ${e % 4}, so the remainder is ${e % 4}.`, `i^{${e}} = i^{${e % 4}} = ${R[e % 4]}.`],
      wrong: R.filter((_, i) => i !== e % 4).map(t => [t, `Divide ${e} by 4 and look at the remainder.`]) };
  });
  add(11, 'vieta', 'Roots you never find', () => {
    const p = nz(-7, 9), q = nz(-7, 9), s = p + q; if (p === q || !s || Math.abs(s) === Math.abs(p * q)) return null;
    return { q: `x^2 ${s > 0 ? '−' : '+'} ${Math.abs(s) === 1 ? '' : Math.abs(s)}x ${p * q < 0 ? '−' : '+'} ${Math.abs(p * q)} = 0 has solutions r and s. What is [[1|r]] + [[1|s]]?`, a: fr(s, p * q), hint: 'Add the two fractions. What do you see on top and on the bottom?',
      steps: ['[[1|r]] + [[1|s]] = [[r + s|rs]].', `The equation shows both: the sum is ${n(s)} and the product is ${n(p * q)}.`, `So the answer is ${fr(s, p * q)}.`],
      wrong: [[fr(p * q, s), 'That is upside down.'], [fr(-s, p * q), 'The sum of the solutions is minus the x coefficient.'], [fr(1, s), 'You cannot add the bottoms.'], [fr(2, s), 'You cannot add tops and bottoms.'], [fr(1, p * q), 'The top is the sum of the solutions.']] };
  });
  add(11, 'zeros', 'Zeros at the end', () => {
    const k = ri(11, 74), a = Math.floor(k / 5), b = Math.floor(k / 25);
    return { q: `Multiply every whole number from 1 to ${k}. How many zeros are at the end of the answer?`, a: a + b, hint: 'Zeros come from 10 = 2 × 5. Which is rarer, 2s or 5s?',
      steps: ['Each zero needs a 2 and a 5. There are plenty of 2s, so count the 5s.', `Multiples of 5 up to ${k}: ${a}.`, `${b ? `Multiples of 25 hide an extra 5: ${b} more. ${a} + ${b} = ${a + b}` : `There are no multiples of 25, so the answer is ${a}`}.`],
      wrong: [[Math.floor(k / 10), 'A 5 times a 2 also makes a zero, not only the tens.'], [a, 'Numbers like 25 = 5 × 5 hide a second 5.']] };
  });

  /* ---------- Level 12 ---------- */
  add(12, 'atleast', 'At least one', () => {
    const k = ri(3, 6), t = 2 ** k;
    return { q: `You flip ${k} fair coins. What is the probability of at least one head?`, a: fr(t - 1, t), hint: 'What is the only way to fail?',
      steps: ['The only way to fail is to get all tails.', `All ${k} tails has probability ${fr(1, t)}.`, `1 − ${fr(1, t)} = ${fr(t - 1, t)}.`],
      wrong: [['[[1|2]]', 'That is for one coin. More coins give more chances.'], [fr(1, t), 'That is the chance of no heads at all.'], [fr(k, t), 'That is the chance of exactly one head.'], ['1', 'All tails can still happen.']] };
  });
  add(12, 'doors', 'Switch or stay?', () => {
    const k = ri(3, 10);
    return { q: `A prize is behind one of ${k} doors. You pick one. The host knows where it is and opens ${k - 2 === 1 ? '1 other, empty door' : `${k - 2} other, empty doors`}. If you switch to the last closed door, what is your chance of winning?`, a: fr(k - 1, k), hint: 'How likely was your first pick to be wrong?',
      steps: [`Your first pick is right with chance ${fr(1, k)}.`, `So with chance ${fr(k - 1, k)} the prize is somewhere else, and the host has shown you exactly where.`, `Switching wins with chance ${fr(k - 1, k)}.`],
      wrong: [['[[1|2]]', 'Two doors, but not equally likely! The host knew where the prize was.'], [fr(1, k), 'That is the chance if you stay.'], [fr(1, k - 1), 'The host never opens the prize door, and that is a clue.'], [fr(k - 2, k), 'Count again how often the first pick is wrong.']] };
  });
  add(12, 'tele', 'The vanishing sum', () => {
    const k = ri(9, 99);
    return { q: `[[1|1 × 2]] + [[1|2 × 3]] + [[1|3 × 4]] + … + [[1|${k} × ${k + 1}]] = ?`, a: fr(k, k + 1), hint: '[[1|2 × 3]] is the same as [[1|2]] − [[1|3]].',
      steps: ['Split each piece: [[1|1 × 2]] = 1 − [[1|2]], then [[1|2 × 3]] = [[1|2]] − [[1|3]], and so on.', 'Everything in the middle cancels.', `What is left is 1 − [[1|${k + 1}]] = ${fr(k, k + 1)}.`],
      wrong: [[fr(1, k + 1), 'That is the part taken away from 1.'], ['1', 'It gets close to 1 but never reaches it.'], [fr(k - 1, k), 'One piece is missing.']] };
  });
  add(12, 'flat', 'What must be true?', () => {
    const c = nz(-6, 9);
    return { q: `You only know that f′(${n(c)}) = 0. What must be true at x = ${n(c)}?`, a: 'The graph is flat there', hint: 'Think about y = x^3 at x = 0.',
      steps: ['f′ is the slope, so a slope of 0 means a flat tangent line. That is all you know.', 'y = x^3 is flat at 0 but has no peak and no valley there.', 'The graph is flat there. Nothing else is certain.'],
      wrong: [['It is a peak or a valley', 'y = x^3 is flat at 0 but keeps rising.'], [`f(${n(c)}) = 0`, 'That is the height. f′ is about the slope.'], ['The graph stops there', 'It can carry on after a flat spot.']] };
  });
  add(12, 'paths', 'City paths', () => {
    const a = ri(2, 5), b = ri(2, 4); let t = 1; for (let i = 1; i <= b; i++) t = t * (a + i) / i;
    const F = v => v < 2 ? 1 : v * F(v - 1);
    return { q: `A city is a grid. You walk ${a} blocks east and ${b} blocks north, never going back. How many different routes are there?`, a: t, hint: `Every route is a word with ${a} E's and ${b} N's.`,
      steps: [`Every route has ${a + b} moves. You only choose which ${b} of them go north.`, `That is "${a + b} choose ${b}" = [[${a + b}!|${b}! × ${a}!]].`, `[[${n(F(a + b))}|${F(b)} × ${F(a)}]] = ${t} routes.`],
      wrong: [[a * b, 'Try a 1 by 1 city. It has 2 routes, not 1.'], [a + b, 'That is the length of each route.'], [2 ** (a + b), `Not every mix works. You need exactly ${b} moves north.`]] };
  });
  add(12, 'sincos', 'Angle partners', () => {
    const d = ri(3, 42), k = ri(2, 12);
    return { q: `${k} sin^2(${d}°) + ${k} sin^2(${90 - d}°) = ?   No calculator needed.`, a: k, hint: `What do ${d} and ${90 - d} add up to?`,
      steps: [`${d}° + ${90 - d}° = 90°, so sin(${90 - d}°) = cos(${d}°).`, 'sin^2 + cos^2 = 1 for every angle.', `${k} × 1 = ${k}.`],
      wrong: [[2 * k, 'Neither sine is 1. Together their squares make 1.'], [1, `Do not forget the ${k} in front.`], [0, 'Squares cannot cancel each other.']] };
  });

  /* ---------- Level 13 ---------- */
  add(13, 'symm', 'The lazy integral', () => {
    const a = ri(1, 6), c = ri(2, 9), o = pick(['x^3 cos x', 'x^5', 'sin x', 'x^3', 'x cos x', 'x^2 sin x']), k = ri(2, 7);
    return { q: `Integrate ${k}${o} + ${c} from x = ${n(-a)} to x = ${a}. You can do it in your head.`, a: 2 * a * c, hint: `What does ${o} do when you swap x for −x?`,
      steps: [`${o} is odd: its area left of 0 cancels the area on the right.`, `Only the constant ${c} is left, over a width of ${2 * a}.`, `${c} × ${2 * a} = ${2 * a * c}.`],
      wrong: [[0, `The odd part cancels, but the ${c} does not.`], [a * c, `The width goes from ${n(-a)} to ${a}, which is ${2 * a}.`]] };
  });
  add(13, 'detk', 'Scaling a matrix', () => {
    const m = pick([2, 3, 4]), k = pick([2, 3, -1, -2]), d = nz(-5, 7);
    return { q: `A is a ${m} × ${m} matrix with determinant ${n(d)}. What is the determinant of ${k === -1 ? '−A' : n(k) + 'A'}?`, a: k ** m * d, hint: 'How many rows get multiplied?',
      steps: [`Multiplying one row by ${n(k)} multiplies the determinant by ${n(k)}.`, `Here all ${m} rows are multiplied, so the factor is ${par(k)}^{${m}} = ${n(k ** m)}.`, `${n(k ** m)} × ${par(d)} = ${n(k ** m * d)}.`],
      wrong: [[k * d, `All ${m} rows are scaled, not just one.`], [d, 'Scaling a matrix changes its volume factor.'], [k * m * d, `The factor repeats ${m} times by multiplying, so it is a power.`]] };
  });
  add(13, 'elim', 'Racing to infinity', () => {
    const a = ri(2, 6), b = ri(2, 6), e = v => `e^{${v}}`; if (a * b === a + b) return null;
    return { q: `As n grows forever, what does (1 + [[${a}|n]])^{${b}n} approach?`, a: e(a * b), hint: 'You know what (1 + [[1|n]])^n approaches.',
      steps: [`(1 + [[${a}|n]])^{n} approaches ${e(a)}.`, `The power ${b}n means that is raised to the power ${b}: (${e(a)})^{${b}}.`, `The limit is ${e(a * b)}.`],
      wrong: [['1', 'The inside goes to 1, but the power races to infinity. Neither one wins.'], ['infinity', 'The inside shrinks to 1 just fast enough to stop that.'], [e(a + b), 'A power of a power multiplies.'], [e(a), `Do not forget the ${b} in the power.`]] };
  });
  add(13, 'conv', 'Which sum stops growing?', () => {
    const p = pick([2, 3, 4]), g = pick([2, 3, 5]), good = pick([[`[[1|n^${p}]]`, `The power ${p} is more than 1, so the terms shrink fast enough.`], [`[[1|${g}^n]]`, `It is geometric with ratio [[1|${g}]], which is less than 1.`]]);
    return { q: 'Add up the terms for n = 1, 2, 3 and so on forever. Which sum is finite?', a: good[0], hint: 'Terms going to 0 is not enough. They must shrink fast.',
      steps: [good[1], '[[1|n]] looks harmless, but its sum grows forever, just very slowly.', `Only ${good[0]} has a finite sum.`],
      wrong: [['[[1|n]]', 'Its terms go to 0, but too slowly. This is the famous harmonic series.'], ['[[1|√{n}]]', 'These terms are even bigger than [[1|n]].'], ['[[n|n + 1]]', 'These terms go to 1, not to 0.']] };
  });
  add(13, 'trace', 'Eigenvalue shortcut', () => {
    const p = nz(-5, 6), q = nz(-5, 6); if (p === q) return null;
    return { q: `A 2 × 2 matrix A has trace ${n(p + q)} and determinant ${n(p * q)}. What is the trace of A^2?`, a: p * p + q * q, hint: 'What are the eigenvalues of A^2?',
      steps: ['The trace is λ + μ and the determinant is λμ. A^2 has eigenvalues λ^2 and μ^2.', 'λ^2 + μ^2 = (λ + μ)^2 − 2λμ.', `${(p + q) ** 2} − ${par(2 * p * q)} = ${p * p + q * q}.`],
      wrong: [[(p + q) ** 2, 'The trace of a square is not the square of the trace.'], [(p * q) ** 2, 'That is the determinant of A^2.']] };
  });
  add(13, 'ftc', 'A moving edge', () => {
    const c = nz(-5, 8), x = ri(1, 4);
    return { q: `F(x) is the integral of (${lin(1, c, 't')}) from t = 0 to t = x^2. What is F′(${x})?`, a: 2 * x * (x * x + c), hint: 'The upper edge is x^2, and it moves faster than x.',
      steps: [`Fundamental theorem: put the edge into the function, giving x^2 ${c < 0 ? '−' : '+'} ${Math.abs(c)}.`, 'Chain rule: multiply by the speed of the edge, 2x.', `F′(${x}) = 2 × ${x} × ${par(x * x + c)} = ${n(2 * x * (x * x + c))}.`],
      wrong: [[x * x + c, 'The edge moves at speed 2x, so the chain rule is needed.'], [2 * x * (x + c), 'Put x^2 into the function, not x.'], [x ** 4 / 2 + c * x * x, 'That is F itself, not its slope.']] };
  });
}
