// Small SVG pictures used inside questions and explanations.
{
  const MG = (globalThis.MG ??= {});
  const INK = '#1f2a44', FILL = '#ff8a3d', SOFT = '#ffe3cc', LINE = '#9aa5b8', BLUE = '#2f7de1';
  const svg = (w, h, body, label) => `<svg class="vis" viewBox="0 0 ${w} ${h}" style="max-width:${w}px" role="img" aria-label="${label}">${body}</svg>`;
  const text = (x, y, t, o = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-size="15" font-weight="700" fill="${INK}" ${o}>${t}</text>`;
  const range = k => [...Array(k).keys()];

  const V = {
    // rows of dots for multiplication and division
    grid: (r, c) => svg(c * 24 + 16, r * 24 + 16, range(r).map(i => range(c).map(j =>
      `<circle cx="${j * 24 + 20}" cy="${i * 24 + 20}" r="8.5" fill="${i % 2 ? '#ffb27a' : FILL}"/>`).join('')).join(''), `${r} rows of ${c} dots`),

    // one bar per [shaded, parts]
    bars: list => svg(300, list.length * 46 + 4, list.map(([a, d], i) => range(d).map(j =>
      `<rect x="${2 + j * 296 / d}" y="${2 + i * 46}" width="${296 / d}" height="36" fill="${j < a ? FILL : '#fff'}" stroke="${INK}" stroke-width="2"/>`).join('')).join(''),
      list.map(([, d]) => `bar cut into ${d} equal parts`).join(', ')),

    rect: (w, h, u = 'cm') => { const k = Math.min(190 / w, 110 / h), W = w * k, H = h * k; return svg(260, H + 40, `<rect x="${(230 - W) / 2}" y="6" width="${W}" height="${H}" rx="3" fill="${SOFT}" stroke="${INK}" stroke-width="2.5"/>` + text(115, H + 28, `${w} ${u}`) + text((230 + W) / 2 + 6, H / 2 + 10, `${h} ${u}`, 'style="text-anchor:start"'), `rectangle ${w} by ${h} ${u}`); },

    clock: (h, m) => {
      const hand = (deg, len, w, c) => `<line x1="80" y1="80" x2="${80 + len * Math.sin(deg * Math.PI / 180)}" y2="${80 - len * Math.cos(deg * Math.PI / 180)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
      return svg(160, 160, `<circle cx="80" cy="80" r="74" fill="#fff" stroke="${INK}" stroke-width="5"/>` + range(12).map(i => { const a = (i + 1) * Math.PI / 6; return text(80 + 59 * Math.sin(a), 85 - 59 * Math.cos(a), i + 1); }).join('') +
        hand(h * 30 + m / 2, 32, 7, INK) + hand(m * 6, 49, 4, FILL) + `<circle cx="80" cy="80" r="5" fill="${INK}"/>`, 'clock face');
    },

    // straight line split into a known and an unknown angle
    angle: deg => { const a = deg * Math.PI / 180, x = 130 + 95 * Math.cos(a), y = 110 - 95 * Math.sin(a), p = (r, t) => [130 + r * Math.cos(t), 110 - r * Math.sin(t)];
      const [ax, ay] = p(34, a), [tx, ty] = p(58, a / 2), [ux, uy] = p(54, (a + Math.PI) / 2);
      return svg(260, 124, `<path d="M164 110A34 34 0 0 0 ${ax} ${ay}" fill="none" stroke="${FILL}" stroke-width="6"/><path d="M10 110H250M130 110L${x} ${y}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>` + text(tx + 4, ty + 6, deg + '°') + text(ux, uy + 6, '?'), `a straight line split into ${deg} degrees and an unknown angle`); },

    // right triangle with labels on legs and hypotenuse
    right: (a, b, c, t = '') => svg(260, 170, `<path d="M40 135H205L40 20Z" fill="${SOFT}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M40 121H54V135" fill="none" stroke="${INK}" stroke-width="2"/>` + text(22, 84, a) + text(120, 157, b) + text(142, 66, c) + text(172, 130, t), 'right triangle'),

    box: (l, w, h) => svg(250, 160, `<path d="M40 60H160V135H40Z" fill="${SOFT}"/><path d="M40 60L80 25H200L160 60Z" fill="#fff1e4"/><path d="M160 60L200 25V100L160 135Z" fill="#ffc79c"/><path d="M40 60H160V135H40ZM40 60L80 25H200L160 60M200 25V100L160 135" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>` + text(100, 154, l) + text(196, 132, w) + text(24, 102, h), `box ${l} by ${w} by ${h}`),

    circle: (label, d) => svg(150, 150, `<circle cx="75" cy="75" r="66" fill="${SOFT}" stroke="${INK}" stroke-width="3"/><path d="M${d ? 9 : 75} 75H141" stroke="${FILL}" stroke-width="4"/><circle cx="75" cy="75" r="4" fill="${INK}"/>` + text(d ? 75 : 108, 66, label), `circle, ${label}`),

    // coordinate grid; o = {r: half width, first: first quadrant only, pts: [[x,y,label]], f: function}
    plane: ({ r = 6, first, pts = [], f }) => {
      const lo = first ? 0 : -r, k = 200 / (r - lo), X = x => 14 + (x - lo) * k, Y = y => 214 - (y - lo) * k;
      let b = range(r - lo + 1).map(i => `<path d="M${X(lo + i)} 14V214M14 ${Y(lo + i)}H214" stroke="${lo + i ? '#dbe1ea' : INK}" stroke-width="${lo + i ? 1 : 2.5}"/>`).join('');
      b += range(r - lo + 1).filter(i => (lo + i) % 2 === 0 && lo + i).map(i => `<text x="${X(lo + i)}" y="${Y(0) + 12}" text-anchor="middle" font-size="10" fill="#5b6780">${lo + i}</text><text x="${X(0) - 4}" y="${Y(lo + i) + 3}" text-anchor="end" font-size="10" fill="#5b6780">${lo + i}</text>`).join('');
      if (f) b += `<clipPath id="pl"><path d="M14 14H214V214H14Z"/></clipPath><polyline clip-path="url(#pl)" fill="none" stroke="${BLUE}" stroke-width="3.5" points="${range(81).map(i => { const x = lo + i * (r - lo) / 80; return X(x).toFixed(1) + ',' + Y(f(x)).toFixed(1); }).join(' ')}"/>`;
      b += pts.map(([x, y, t = '']) => `<circle cx="${X(x)}" cy="${Y(y)}" r="6.5" fill="${FILL}" stroke="${INK}" stroke-width="2"/>` + text(X(x) + 12, Y(y) - 9, t)).join('');
      return svg(228, 230, b, 'coordinate grid');
    },

    // number line from lo to hi with a jump from a to b
    line: (lo, hi, a, b) => {
      const k = 280 / (hi - lo), X = v => 20 + (v - lo) * k, step = hi - lo > 24 ? 5 : hi - lo > 12 ? 2 : 1;
      return svg(320, 92, `<path d="M10 62H310" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>` +
        range(hi - lo + 1).map(i => lo + i).filter(v => v % step === 0).map(v => `<path d="M${X(v)} 56V68" stroke="${INK}" stroke-width="2"/><text x="${X(v)}" y="84" text-anchor="middle" font-size="12" font-weight="${v ? 500 : 800}" fill="${INK}">${v}</text>`).join('') +
        `<path d="M${X(a)} 56Q${(X(a) + X(b)) / 2} 0 ${X(b)} 54" fill="none" stroke="${FILL}" stroke-width="4"/><circle cx="${X(a)}" cy="62" r="6" fill="#fff" stroke="${FILL}" stroke-width="4"/><circle cx="${X(b)}" cy="62" r="7" fill="${FILL}"/>`, `number line jump from ${a} to ${b}`);
    },

    marbles: groups => { const all = groups.flatMap(([c, k]) => Array(k).fill(c)); return svg(Math.min(all.length, 10) * 28 + 12, Math.ceil(all.length / 10) * 28 + 12, all.map((c, i) => `<circle cx="${20 + i % 10 * 28}" cy="${20 + (i / 10 | 0) * 28}" r="11" fill="${{ red: '#e5484d', blue: BLUE, green: '#2f9e5b' }[c]}"/>`).join(''), groups.map(([c, k]) => `${k} ${c}`).join(', ') + ' marbles'); },
  };
  MG.V = V;
}
