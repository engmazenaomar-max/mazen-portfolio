// ---------- gentle generative ambient: pads + bell notes + reverb ----------
export function ambient(ac: AudioContext) {
  const master = ac.createGain(); master.gain.value = 0; const comp = ac.createDynamicsCompressor(); master.connect(comp); comp.connect(ac.destination);
  const len = ac.sampleRate * 3, ir = ac.createBuffer(2, len, ac.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
  const verb = ac.createConvolver(); verb.buffer = ir; const wet = ac.createGain(); wet.gain.value = 0.55; verb.connect(wet); wet.connect(master);
  const dry = ac.createGain(); dry.gain.value = 0.7; dry.connect(master);
  const padLp = ac.createBiquadFilter(); padLp.type = 'lowpass'; padLp.frequency.value = 900; padLp.connect(dry); padLp.connect(verb);
  const CH = [[110, 164.81, 220, 261.63, 329.63], [87.31, 130.81, 174.61, 220, 261.63], [130.81, 196, 261.63, 329.63, 392], [98, 146.83, 196, 246.94, 293.66]], PENT = [440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5];
  const bell = (f: number, v = 0.09) => { const t = ac.currentTime; [[f, 1], [f * 2.01, 0.18]].forEach(([fr, a]) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = fr; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0005, t + 3); o.connect(g); g.connect(dry); g.connect(verb); o.start(t); o.stop(t + 3.1); }); };
  const pad = (fs: number[]) => { const t = ac.currentTime; fs.forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = f; o.detune.value = (i - 2) * 5; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.045, t + 3); g.gain.linearRampToValueAtTime(0.0001, t + 9.5); o.connect(g); g.connect(padLp); o.start(t); o.stop(t + 9.6); }); };
  const whoosh = () => { const t = ac.currentTime, len = Math.floor(ac.sampleRate * 0.8), b = ac.createBuffer(1, len, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / len); const sr = ac.createBufferSource(); sr.buffer = b; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.8; f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(2400, t + 0.7); const g = ac.createGain(); g.gain.value = 0.16; sr.connect(f); f.connect(g); g.connect(dry); g.connect(verb); sr.start(t); };
  const tick = () => { const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(1400, t); o.frequency.exponentialRampToValueAtTime(900, t + 0.08); g.gain.setValueAtTime(0.08, t); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.12); o.connect(g); g.connect(dry); o.start(t); o.stop(t + 0.13); };
  let ci = 0, last = -1; pad(CH[0]);
  const t1 = window.setInterval(() => { ci = (ci + 1) % 4; pad(CH[ci]); }, 8000);
  const t2 = window.setInterval(() => { if (Math.random() < 0.6) { let k = Math.floor(Math.random() * PENT.length); if (k === last) k = (k + 2) % PENT.length; last = k; bell(PENT[k]); } }, 1100);
  return { master, whoosh, tick, stop: () => { clearInterval(t1); clearInterval(t2); }, arp: () => [0, 2, 4].forEach((k, i) => window.setTimeout(() => bell(PENT[(k + ci) % PENT.length], 0.1), i * 180)) };
}
