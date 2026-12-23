// Tiny math markup, so the game needs no library and works offline.
//   [[a|b]]  fraction      x^2, x^{n+1}  power      a_{1}  subscript      √{x}  root
{
  const MG = (globalThis.MG ??= {});
  const loop = (s, re, to) => { for (let p; p !== s;) { p = s; s = s.replace(re, to); } return s; };

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Markup to HTML
  const fmt = s => {
    s = esc(s).replace(/(?<![A-Za-z&#])([xy])(?![A-Za-z;])/g, '\u0001$1\u0002');
    s = s.replace(/\^(-?[0-9A-Za-z])/g, '^{$1}').replace(/\^\u0001(.)\u0002/g, '^{\u0001$1\u0002}');
    for (let p; p !== s;) {
      p = s;
      s = loop(s, /\^\{([^{}]*)\}/g, '<sup>$1</sup>');
      s = loop(s, /_\{([^{}]*)\}/g, '<sub>$1</sub>');
      s = loop(s, /√\{([^{}]*)\}/g, '<span class="root">√<span>$1</span></span>');
      s = loop(s, /\[\[([^\[\]|]*)\|([^\[\]|]*)\]\]/g, '<span class="frac"><span>$1</span><span>$2</span></span>');
    }
    return s.replace(/\u0001/g, '<i>').replace(/\u0002/g, '</i>').replace(/□/g, '<span class="box"></span>');
  };

  // Markup to words, for the read-aloud button
  const say = s => {
    s = String(s).replace(/\^\{?2\}?(?![0-9])/g, ' squared').replace(/\^\{?3\}?(?![0-9])/g, ' cubed').replace(/\^(-?\w)/g, '^{$1}');
    for (let p; p !== s;) {
      p = s;
      s = s.replace(/\^\{([^{}]*)\}/g, ' to the power $1 ').replace(/_\{([^{}]*)\}/g, ' $1 ')
        .replace(/√\{([^{}]*)\}/g, ' the square root of $1 ').replace(/\[\[([^\[\]|]*)\|([^\[\]|]*)\]\]/g, ' $1 over $2 ');
    }
    return s.replace(/□/g, ' box ').replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/−/g, ' minus ').replace(/·/g, ' times ')
      .replace(/=\s*\?/g, ' equals what?').replace(/=/g, ' equals ').replace(/\+/g, ' plus ').replace(/∫/g, ' the integral of ')
      .replace(/π/g, ' pi ').replace(/°/g, ' degrees').replace(/≤/g, ' is at most ').replace(/≥/g, ' is at least ')
      .replace(/</g, ' is less than ').replace(/>/g, ' is greater than ').replace(/→/g, ' approaches ').replace(/\s+/g, ' ');
  };

  // Number helpers
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const round = v => Math.round(v * 1e8) / 1e8;
  const nf = new Intl.NumberFormat('en-US', { maximumFractionDigits: 8 }); // built once, it is slow to create
  const n = v => { v = round(v); const t = nf.format(Math.abs(v)); return v < 0 ? '−' + t : t; };
  // Fraction in lowest terms
  const fr = (a, b) => {
    if (b < 0) { a = -a; b = -b; }
    const g = gcd(a, b) || 1; a /= g; b /= g;
    return b === 1 ? n(a) : (a < 0 ? '−' : '') + `[[${n(Math.abs(a))}|${n(b)}]]`;
  };
  // poly([[3,'x^2'],[-5,'x'],[2,'']]) gives "3x^2 − 5x + 2"
  const poly = terms => {
    let out = '';
    for (const [c, v] of terms) {
      if (!c) continue;
      const m = Math.abs(c), body = (m === 1 && v ? '' : n(m)) + v;
      out += out ? (c < 0 ? ' − ' : ' + ') + body : (c < 0 ? '−' : '') + body;
    }
    return out || '0';
  };
  // Reads what a player types: 12, -3.5, 1,200, 3/4
  const parse = t => {
    t = String(t).replace(/[−–]/g, '-').replace(/[,\s]/g, '');
    const m = /^(-?\d*\.?\d+|-?\d+\.)(?:\/(-?\d*\.?\d+))?$/.exec(t);
    if (!m) return NaN;
    return m[2] === undefined ? +m[1] : +m[2] ? +m[1] / +m[2] : NaN;
  };

  Object.assign(MG, { esc, fmt, say, gcd, round, n, fr, poly, parse });
}
