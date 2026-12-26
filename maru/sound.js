// 音。みんなその場で合成する。世界ごとに、短くて終わらないくり返し
"use strict";
const Snd = (() => {
  let c, out, wet, mus, cur, timer, step = 0, next = 0, noise, drone = [], master;
  const f = (n) => 440 * 2 ** ((n - 69) / 12);
  function start() {
    if (c) { if (c.state !== "running") c.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    c = new AC(); master = c.createGain(); master.gain.value = 0.8;
    const comp = c.createDynamicsCompressor(); master.connect(comp).connect(c.destination);
    out = c.createGain(); out.connect(master); wet = c.createGain(); wet.gain.value = 0.35;
    const conv = c.createConvolver(), n = c.sampleRate * 3 | 0, ir = c.createBuffer(2, n, c.sampleRate);
    for (let h = 0; h < 2; h++) { const d = ir.getChannelData(h); let l = 0; for (let i = 0; i < n; i++) { l += ((Math.random() * 2 - 1) - l) * (0.6 - 0.5 * i / n); d[i] = l * (1 - i / n) ** 3; } }
    conv.buffer = ir; out.connect(conv).connect(wet).connect(master);
    mus = c.createGain(); mus.gain.value = 0; mus.connect(out);
    noise = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    timer = setInterval(tick, 60); if (cur) { const q = cur; cur = null; music(q[0], q[1]); }
  }
  function tone(t, freq, type, a, len, g, dest = out, slide) {
    const o = c.createOscillator(), e = c.createGain(); o.type = type; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + len);
    e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + a); e.gain.exponentialRampToValueAtTime(0.0004, t + len); o.connect(e).connect(dest); o.start(t); o.stop(t + len + 0.05);
  }
  function nz(t, freq, q, len, g, type = "bandpass", dest = out) {
    const s = c.createBufferSource(), b = c.createBiquadFilter(), e = c.createGain(); s.buffer = noise; b.type = type; b.frequency.value = freq; b.Q.value = q; e.gain.setValueAtTime(g, t); e.gain.exponentialRampToValueAtTime(0.0004, t + len); s.connect(b).connect(e).connect(dest); s.start(t, Math.random() * 0.5); s.stop(t + len);
  }
  function tick() {
    if (!cur || c.state !== "running") return; const m = cur[0], dt = 60 / m.bpm / 2;
    if (next < c.currentTime) next = c.currentTime + 0.05;
    while (next < c.currentTime + 0.2) {
      const n = m.n[step % m.n.length], bar = Math.floor(step / m.n.length) % 4;
      if (n !== null && !(bar === 3 && step % 3 === 0)) {
        const q = m.root + n + (bar === 2 ? 5 : 0), F = f(q) * (1 + (Math.random() - 0.5) * 0.004);
        if (m.k === "box") { tone(next, F * 2, "sine", 0.004, 1.6, 0.11, mus); tone(next, F * 6.02, "sine", 0.002, 0.5, 0.025, mus); }
        else if (m.k === "organ") { tone(next, F, "triangle", 0.06, dt * 3, 0.12, mus); tone(next, F * 2.005, "sine", 0.08, dt * 3, 0.05, mus); }
        else if (m.k === "pad") { tone(next, F, "sine", 0.7, dt * 7, 0.13, mus); tone(next, F * 1.503, "sine", 1, dt * 6, 0.05, mus); }
        else if (m.k === "pluck") { tone(next, F, "triangle", 0.003, 0.35, 0.16, mus); tone(next, F * 2, "square", 0.002, 0.09, 0.02, mus); }
        else if (m.k === "chip") tone(next, F, "square", 0.002, dt * 0.9, 0.05, mus);
        else if (m.k === "wood") clack(next, 0.16, mus);
      }
      step++; next += dt;
    }
  }
  function clack(t, g, d = out) { tone(t, 1250, "triangle", 0.001, 0.07, g * 1.4, d, 900); nz(t, 2600, 3, 0.05, g, "bandpass", d); }
  function music(m, rev) {
    if (!c) { cur = [m, rev]; return; }
    const t = c.currentTime; mus.gain.setTargetAtTime(0, t, 0.15); drone.forEach((d) => { d.g.gain.setTargetAtTime(0, t, 0.3); d.o.stop(t + 2); }); drone = [];
    cur = null; setTimeout(() => {
      cur = [m, rev]; step = 0; const q = c.currentTime; next = q + 0.3; mus.gain.setTargetAtTime(0.75, q, 0.8); wet.gain.setTargetAtTime(rev, q, 0.4);
      if (m.d) for (const k of [0, 7.02, 12.05]) { const o = c.createOscillator(), g = c.createGain(), l = c.createBiquadFilter(); o.type = "sawtooth"; o.frequency.value = f(m.root - 12 + k); l.type = "lowpass"; l.frequency.value = 230; g.gain.value = 0; g.gain.setTargetAtTime(m.d * 0.07, q, 2); o.connect(l).connect(g).connect(out); o.start(); drone.push({ o, g }); }
    }, 500);
  }
  const fx = {
    step: (k) => { const t = c.currentTime; if (k === "snow") nz(t, 2400, 0.8, 0.11, 0.10, "highpass"); else if (k === "water") { nz(t, 800, 2, 0.16, 0.12); tone(t, 300 + Math.random() * 200, "sine", 0.01, 0.12, 0.04, out, 700); } else if (k === "wood") tone(t, 130 + Math.random() * 25, "sine", 0.002, 0.09, 0.16); else if (k === "hard") nz(t, 1100, 1.4, 0.06, 0.10); else nz(t, 420, 1, 0.1, 0.14); },
    get: () => { const t = c.currentTime;[0, 4, 7, 11, 14, 19].forEach((n, i) => { tone(t + i * 0.13, f(74 + n), "sine", 0.004, 1.8, 0.12); tone(t + i * 0.13, f(86 + n), "sine", 0.004, 0.7, 0.03); }); },
    voice: (n) => { const t = c.currentTime; for (let i = 0; i < 2 + (Math.random() * 2 | 0); i++) tone(t + i * 0.09, f(n + (Math.random() * 7 | 0)), "triangle", 0.005, 0.12, 0.13, out, f(n + (Math.random() * 9 | 0))); },
    go: () => { const t = c.currentTime; tone(t, 90, "sine", 0.3, 1.6, 0.3, out, 620); nz(t, 700, 0.6, 1.4, 0.12); },
    wake: () => { const t = c.currentTime; tone(t, 700, "sine", 0.02, 0.5, 0.16, out, 180); },
    pi: () => { const t = c.currentTime;[84, 81, 84, 78, 72].forEach((n, i) => tone(t + i * 0.07, f(n), "square", 0.003, 0.09, 0.05)); },
    clack: () => { const t = c.currentTime; clack(t, 0.5); clack(t + 0.22, 0.6); },
    boom: () => { const t = c.currentTime; tone(t, 130, "sine", 0.005, 1.8, 0.8, out, 26); nz(t, 500, 0.4, 1.4, 0.5, "lowpass"); },
    jump: () => tone(c.currentTime, 260, "sine", 0.01, 0.3, 0.16, out, 640),
    change: () => { const t = c.currentTime; tone(t, 420, "triangle", 0.005, 0.18, 0.13, out, 840); },
    whistle: () => { const t = c.currentTime; tone(t, 1500, "sine", 0.02, 0.35, 0.1, out, 2100); tone(t + 0.4, 1500, "sine", 0.02, 0.5, 0.1, out, 1900); },
    ring: () => { const t = c.currentTime;[91, 98, 103].forEach((n, i) => tone(t + i * 0.02, f(n), "sine", 0.002, 2.4, 0.07)); },
    zip: () => { const t = c.currentTime; nz(t, 1600, 0.7, 0.6, 0.2); tone(t, 180, "sawtooth", 0.02, 0.6, 0.05, out, 420); },
    page: () => { nz(c.currentTime, 3200, 0.7, 0.12, 0.09, "highpass"); },
    pop: () => tone(c.currentTime, 330, "sine", 0.004, 0.12, 0.2, out, 760),
    knock: () => { const t = c.currentTime; tone(t, 150, "sine", 0.002, 0.18, 0.4, out, 70); nz(t, 600, 1, 0.08, 0.2); },
    clang: () => { const t = c.currentTime; for (const k of [1, 2.76, 5.4]) tone(t, 420 * k, "square", 0.001, 0.7 / k, 0.05); nz(t, 3000, 2, 0.07, 0.2); },
    whir: () => { const t = c.currentTime; tone(t, 90, "sawtooth", 0.2, 1.1, 0.05, out, 190); nz(t, 900, 3, 0.9, 0.05); },
    steam: () => nz(c.currentTime, 4200, 0.6, 0.9, 0.16, "highpass"),
    splash: () => { const t = c.currentTime; nz(t, 900, 0.6, 0.8, 0.3); nz(t + 0.08, 2600, 0.7, 0.7, 0.14); },
    rev: () => { const t = c.currentTime; for (let i = 0; i < 9; i++) tone(t + i * 0.055, 60 + i * 11, "sawtooth", 0.004, 0.1, 0.16, out, 44); nz(t, 240, 0.7, 0.7, 0.3, "lowpass"); },
    horn: () => { const t = c.currentTime; for (const n of [57, 61, 64]) tone(t, f(n), "sawtooth", 0.02, 0.5, 0.06); },
    chime: () => { const t = c.currentTime;[76, 80, 83, 88].forEach((n, i) => tone(t + i * 0.09, f(n), "sine", 0.004, 1, 0.1)); },
    cheer: () => { const t = c.currentTime; for (let i = 0; i < 70; i++) { const a = t + Math.random() ** 0.7 * 2.4, h = 240 + Math.random() * 420; tone(a, h, "sawtooth", 0.12, 0.7 + Math.random() * 1.1, 0.011, wet, h * (1.05 + Math.random() * 0.2)); } nz(t, 1050, 0.7, 4.4, 0.16); nz(t + 0.3, 620, 0.8, 4, 0.14); for (let i = 0; i < 60; i++) nz(t + 0.4 + Math.random() * 2.8, 1500 + Math.random() * 1200, 1.6, 0.05, 0.03); },
    chiri: () => { const t = c.currentTime; [[1190, 0], [1262, 0.03], [1180, 0.34], [1130, 0.4]].forEach(([h, d]) => { tone(t + d, h, "sine", 0.002, 0.9, 0.06, out, h * 0.94); tone(t + d, h * 2.71, "triangle", 0.001, 0.12, 0.03); }); },
    clap: () => { for (let i = 0; i < 46; i++) nz(c.currentTime + Math.random() * 1.6, 1500 + Math.random() * 1200, 1.6, 0.05, 0.05); },
    pinpon: () => { const t = c.currentTime; tone(t, f(88), "triangle", 0.004, 0.4, 0.14); tone(t + 0.22, f(84), "triangle", 0.004, 0.7, 0.14); },
    bu: () => tone(c.currentTime, 110, "square", 0.01, 0.6, 0.08),
    shutter: () => { const t = c.currentTime; nz(t, 3000, 1, 0.03, 0.2); nz(t + 0.09, 2000, 1, 0.04, 0.2); },
    fw: () => { const t = c.currentTime; tone(t, 105, "sine", 0.004, 1.1, 0.5, out, 34); nz(t, 700, 0.4, 0.9, 0.22, "lowpass"); for (let i = 0; i < 16; i++) nz(t + 0.3 + Math.random() * 1.2, 5200, 2, 0.04, 0.035); },
    salvo: () => { const t = c.currentTime; tone(t, 95, "sine", 0.002, 2.8, 1, out, 18); nz(t, 380, 0.3, 2.4, 0.8, "lowpass"); nz(t, 2400, 0.4, 0.3, 0.3); },
    far: () => { const t = c.currentTime; tone(t, 52, "sine", 0.05, 2.4, 0.5, out, 22); nz(t, 140, 0.5, 2.2, 0.4, "lowpass"); },
    engine: () => { const t = c.currentTime; tone(t, 62, "sawtooth", 0.8, 6, 0.09, out, 118); tone(t, 93, "triangle", 0.8, 6, 0.09, out, 180); nz(t, 300, 0.5, 5.5, 0.16, "lowpass"); },
    bell: () => { const t = c.currentTime; for (let i = 0; i < 3; i++) for (const k of [1, 2.4]) tone(t + i * 0.42, 880 * k, "sine", 0.002, 0.7, 0.1 / k); },
    light: () => { const t = c.currentTime;[50, 57, 62, 66, 69, 74, 78, 81].forEach((n, i) => { tone(t + i * 0.28, f(n), "sine", 0.7, 4.5, 0.07); }); },
    pyu: () => tone(c.currentTime, 500, "sine", 0.05, 0.9, 0.07, out, 1500),
  };
  const play = (k, a) => { if (c && c.state === "running") try { fx[k](a); } catch (e) { /* 鳴らせなくても続ける */ } };
  return { raw: () => c && { c, out, tone, nz, f, clack }, start, music, play, hush: (v) => c && master.gain.setTargetAtTime(v, c.currentTime, 0.2) };
})();
