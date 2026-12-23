// Little synth tunes (no audio files) and the read-aloud voice.
{
  const MG = (globalThis.MG ??= {});
  let ctx;
  const note = (f, at, len, type, vol) => {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + len);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len);
  };
  // each note: [frequency, start, length]
  const TUNES = {
    tap: [[520, 0, .07]], right: [[659, 0, .14], [784, .09, .14], [1047, .18, .3]], wrong: [[330, 0, .18], [277, .14, .3]],
    buy: [[1319, 0, .1], [1760, .08, .3]], yeti: [[110, 0, .35], [104, .2, .4], [98, .42, .6]],
    hit: [[180, 0, .1], [120, .05, .16]], slain: [[784, 0, .1], [988, .08, .1], [1175, .16, .1], [1568, .24, .4]],
    chest: [[392, 0, .12], [523, .1, .12], [659, .2, .12], [784, .3, .12], [1047, .4, .5]],
    win: [[523, 0, .16], [659, .12, .16], [784, .24, .16], [1047, .36, .5], [1319, .5, .6]],
  };
  MG.play = (name, on) => {
    if (!on) return;
    try { ctx ??= new AudioContext(); ctx.resume(); for (const [f, t, l] of TUNES[name]) note(f, t, l, name === 'yeti' ? 'sawtooth' : 'triangle', name === 'yeti' ? .07 : .13); } catch { /* no audio here */ }
  };
  MG.canSpeak = 'speechSynthesis' in globalThis;
  MG.speak = text => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = .92; speechSynthesis.speak(u); } catch { /* no voice here */ } };
  MG.hush = () => { try { speechSynthesis.cancel(); } catch { /* fine */ } };
}
