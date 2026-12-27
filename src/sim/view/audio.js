/** Everything is synthesised: no sound files. */
export class SimAudio {
  constructor (vol) {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC || vol <= 0) return
    const c = this.c = new AC(); const out = this.out = c.createGain(); out.gain.value = vol; const comp = c.createDynamicsCompressor(); out.connect(comp).connect(c.destination)
    const len = c.sampleRate * 2; const buf = this.noise = c.createBuffer(1, len, c.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1
    const N = (type, f, q) => { const s = c.createBufferSource(); s.buffer = buf; s.loop = true; const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = c.createGain(); g.gain.value = 0; s.connect(fl).connect(g).connect(out); s.start(); return { fl, g } }
    this.roar = N('lowpass', 300, 0.4); this.ab = N('lowpass', 140, 0.8); this.wind = N('bandpass', 900, 0.5); this.shake = N('lowpass', 60, 3)
    const O = (type) => { const o = c.createOscillator(); o.type = type; const g = c.createGain(); g.gain.value = 0; o.connect(g).connect(out); o.start(); return { o, g } }
    this.whine = O('triangle'); this.whine2 = O('sine'); this.lock = O('square'); this.tGun = 0; this.tBeep = 0
  }

  set (n, v, k = 0.08) { n.setTargetAtTime(v, this.c.currentTime, k) }
  update (sim, inside, paused) {
    if (!this.c) return
    const p = sim.player; const on = paused || p.crashed ? 0 : 1; const m = inside ? 0.65 : 1; const v = Math.min(1.4, p.ias / 900)
    this.set(this.roar.g.gain, on * m * (0.06 + p.rpm * 0.26) * (1 - p.engineOut * 0.4)); this.set(this.roar.fl.frequency, inside ? 180 + p.rpm * 260 : 260 + p.rpm * 700)
    this.set(this.ab.g.gain, on * m * p.abLit * 0.75); this.set(this.wind.g.gain, on * v * v * (0.05 + Math.abs(p.alpha) * 0.006 + p.gearPos * 0.05 + p.airbrakePos * 0.08)); this.set(this.wind.fl.frequency, 500 + v * 900)
    this.set(this.shake.g.gain, on * (p.buffet * 0.9 + (p.onGround ? Math.min(0.5, p.tas / 120) : 0)))
    const f = p.type === 'l39' ? 900 : 620; this.set(this.whine.o.frequency, f + p.rpm * f * 1.6); this.set(this.whine2.o.frequency, f * 2.01 + p.rpm * f * 3.1); this.set(this.whine.g.gain, on * m * 0.022 * (0.4 + p.rpm)); this.set(this.whine2.g.gain, on * m * 0.012)
    const L = sim.lock; this.set(this.lock.o.frequency, L >= 1 ? 1150 : 620, 0.01); this.set(this.lock.g.gain, on * (L >= 1 ? 0.03 : L > 0.1 ? 0.012 : 0), 0.02)
    const t = this.c.currentTime
    if (on && p.firing && p.ammo > 0 && t > this.tGun) { this.tGun = t + 0.045; this.hit(0.05, 700, 0.5) }
    if (on && sim.warn && t > this.tBeep) { this.tBeep = t + [0, 0.9, 0.35, 0.13][sim.warn]; this.beep(sim.warn === 3 ? 1500 : 980, 0.06, 0.05) }
    if (on && p.ias > p.d.vne && t > this.tBeep) { this.tBeep = t + 0.4; this.beep(420, 0.2, 0.06) }
  }

  hit (dur, f, vol) { if (!this.c) return; const c = this.c; const s = c.createBufferSource(); s.buffer = this.noise; const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = f; const g = c.createGain(); g.gain.setValueAtTime(vol, c.currentTime); g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur); s.connect(fl).connect(g).connect(this.out); s.start(0, Math.random()); s.stop(c.currentTime + dur) }
  beep (f, dur, vol, type = 'sine') { if (!this.c) return; const c = this.c; const o = c.createOscillator(); o.type = type; o.frequency.value = f; const g = c.createGain(); g.gain.setValueAtTime(vol, c.currentTime); g.gain.setTargetAtTime(0, c.currentTime + dur * 0.8, 0.01); o.connect(g).connect(this.out); o.start(); o.stop(c.currentTime + dur + 0.1) }
  radio () { this.hit(0.09, 3200, 0.12) }
  boom (size, dist) { this.hit(1 + size / 14, 240, Math.min(1, 900 / (dist + 300))) }
  whoosh () { this.hit(1.2, 1500, 0.5) }
  shutter () { this.hit(0.03, 6000, 0.4); setTimeout(() => this.hit(0.04, 3500, 0.35), 70) }
  bell (n) { for (let i = 0; i < n; i++) setTimeout(() => this.beep(1300, 0.12, 0.09, 'triangle'), i * 160) }
  resume () { this.c?.resume?.() }
  close () { this.c?.close?.(); this.c = null }
}
