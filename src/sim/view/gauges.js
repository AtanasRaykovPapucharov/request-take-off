/** Instruments drawn on canvas, laid out and marked after the metric cockpits of the period. */
const TAU = Math.PI * 2
const F = (px, w = 600) => `${w} ${px}px "Sofia Sans Variable", "Segoe UI", sans-serif`

function face (g, x, y, r) {
  g.save(); g.translate(x, y)
  g.fillStyle = '#0c0f10'; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill()
  const q = g.createLinearGradient(-r, -r, r, r); q.addColorStop(0, '#5d6466'); q.addColorStop(1, '#16191a')
  g.strokeStyle = q; g.lineWidth = r * 0.09; g.beginPath(); g.arc(0, 0, r * 0.97, 0, TAU); g.stroke()
}
const at = (f) => -Math.PI / 2 + f * TAU
function ticks (g, r, n, major, from = 0, to = 1, col = '#eef0ea') {
  g.strokeStyle = col
  for (let i = 0; i <= n; i++) { const a = at(from + (to - from) * i / n); const M = i % major === 0; g.lineWidth = r * (M ? 0.032 : 0.016); g.beginPath(); g.moveTo(Math.cos(a) * r * 0.88, Math.sin(a) * r * 0.88); g.lineTo(Math.cos(a) * r * (M ? 0.74 : 0.8), Math.sin(a) * r * (M ? 0.74 : 0.8)); g.stroke() }
}
function label (g, r, f, t, d = 0.58, s = 0.19) { const a = at(f); g.fillStyle = '#eef0ea'; g.font = F(r * s); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, Math.cos(a) * r * d, Math.sin(a) * r * d) }
function needle (g, r, f, len = 0.72, w = 0.05, col = '#fff') { g.save(); g.rotate(f * TAU); g.fillStyle = col; g.beginPath(); g.moveTo(-r * w, r * 0.16); g.lineTo(-r * w * 0.6, -r * len * 0.8); g.lineTo(0, -r * len); g.lineTo(r * w * 0.6, -r * len * 0.8); g.lineTo(r * w, r * 0.16); g.fill(); g.restore() }
const cap = (g, r) => { g.fillStyle = '#2a2f31'; g.beginPath(); g.arc(0, 0, r * 0.1, 0, TAU); g.fill() }
const unit = (g, r, t, y = 0.36) => { g.fillStyle = '#aab3b0'; g.font = F(r * 0.14, 500); g.textAlign = 'center'; g.fillText(t, 0, r * y) }

export const gauges = {
  speed (g, x, y, r, ac) { // km/h ×100
    face(g, x, y, r); const max = ac.type === 'l39' ? 1000 : 1600; const S = 0.88
    ticks(g, r, max / 50, 2, 0, S); for (let v = 200; v <= max; v += 200) label(g, r, v / max * S, v / 100)
    const w = ac.d.speeds.rotate / max * S; g.strokeStyle = '#d9a520'; g.lineWidth = r * 0.05; g.beginPath(); g.arc(0, 0, r * 0.9, at(w * 0.85), at(w)); g.stroke()
    const l = Math.min(1, ac.d.vne / max) * S; g.strokeStyle = '#d4321f'; g.beginPath(); g.arc(0, 0, r * 0.9, at(l), at(l + 0.03)); g.stroke()
    unit(g, r, 'КМ/Ч ×100', 0.3); needle(g, r, Math.min(1.02, ac.ias / max) * S); cap(g, r); g.restore()
  },
  alt (g, x, y, r, ac) { // long needle hundreds of metres, short needle kilometres
    face(g, x, y, r); ticks(g, r, 50, 5); for (let i = 0; i < 10; i++) label(g, r, i / 10, i)
    unit(g, r, 'ВЫС. М ×100', 0.32); const h = Math.max(0, ac.pos.y)
    g.fillStyle = '#d8dcd6'; g.font = F(r * 0.17); g.fillText(Math.round(h / 10) * 10, 0, -r * 0.28)
    needle(g, r, (h % 10000) / 10000, 0.46, 0.075, '#e9c04a'); needle(g, r, (h % 1000) / 1000); cap(g, r); g.restore()
  },
  /** Soviet attitude indicator: the horizon only pitches, the aircraft symbol banks. */
  adi (g, x, y, r, ac) {
    face(g, x, y, r); const R = r * 0.82; g.save(); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.clip()
    const p = ac.pitch; const inv = Math.abs(ac.bank) > 90; const k = R / 42; const yy = p * k
    g.fillStyle = '#5fa3c4'; g.fillRect(-R, -R, R * 2, R + yy); g.fillStyle = '#7a4f31'; g.fillRect(-R, yy, R * 2, R * 2 + Math.abs(yy))
    g.strokeStyle = '#fff'; g.lineWidth = r * 0.02; g.beginPath(); g.moveTo(-R, yy); g.lineTo(R, yy); g.stroke()
    g.font = F(r * 0.13); g.fillStyle = '#fff'; g.textAlign = 'left'; g.textBaseline = 'middle'
    for (let d = -80; d <= 80; d += 10) { if (!d) continue; const q = yy - d * k; if (Math.abs(q) > R) continue; const w = d % 20 ? R * 0.16 : R * 0.28; g.beginPath(); g.moveTo(-w, q); g.lineTo(w, q); g.stroke(); if (!(d % 20)) g.fillText(Math.abs(d), w + 4, q) }
    g.restore(); void inv
    for (const b of [-60, -45, -30, -15, 0, 15, 30, 45, 60]) { const a = Math.PI / 2 + b / 180 * Math.PI; g.strokeStyle = '#eef0ea'; g.lineWidth = r * 0.018; g.beginPath(); g.moveTo(Math.cos(a) * r * 0.82, Math.sin(a) * r * 0.82); g.lineTo(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9); g.stroke() }
    g.rotate(ac.bank / 180 * Math.PI); g.strokeStyle = '#ffb43a'; g.lineWidth = r * 0.055; g.lineCap = 'round'
    g.beginPath(); g.moveTo(-r * 0.6, 0); g.lineTo(-r * 0.2, 0); g.moveTo(r * 0.6, 0); g.lineTo(r * 0.2, 0); g.moveTo(0, -r * 0.16); g.lineTo(0, 0); g.stroke(); g.beginPath(); g.arc(0, 0, r * 0.13, 0, Math.PI); g.stroke(); g.restore()
  },
  vsi (g, x, y, r, ac) {
    face(g, x, y, r); const max = ac.type === 'l39' ? 80 : 200; const f = (v) => -0.25 + Math.sign(v) * Math.sqrt(Math.min(1, Math.abs(v) / max)) * 0.44
    for (const v of [0, 5, 10, 20, 40, 80, 120, 200]) if (v <= max) for (const s of v ? [1, -1] : [1]) { const a = at(f(v * s)); g.strokeStyle = '#eef0ea'; g.lineWidth = r * 0.028; g.beginPath(); g.moveTo(Math.cos(a) * r * 0.88, Math.sin(a) * r * 0.88); g.lineTo(Math.cos(a) * r * 0.76, Math.sin(a) * r * 0.76); g.stroke(); if (v !== 5 && v !== 120) label(g, r, f(v * s), v, 0.6, 0.17) }
    unit(g, r, 'М/С', 0.3); needle(g, r, f(ac.vel.y)); cap(g, r); g.restore()
  },
  hsi (g, x, y, r, ac, mark) {
    face(g, x, y, r); g.save(); g.rotate(-ac.heading / 180 * Math.PI)
    ticks(g, r, 72, 6); for (let i = 0; i < 12; i++) { g.save(); g.rotate(i / 12 * TAU); g.fillStyle = i % 3 ? '#eef0ea' : '#ffb43a'; g.font = F(r * 0.18); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(i * 3, 0, -r * 0.6); g.restore() }
    if (mark != null) needle(g, r, mark / 360, 0.5, 0.04, '#ffb43a')
    g.restore(); g.strokeStyle = '#fff'; g.lineWidth = r * 0.035; g.beginPath(); g.moveTo(0, -r * 0.3); g.lineTo(0, r * 0.3); g.moveTo(-r * 0.2, -r * 0.02); g.lineTo(r * 0.2, -r * 0.02); g.stroke(); g.fillStyle = '#d4321f'; g.beginPath(); g.moveTo(0, -r * 0.76); g.lineTo(-r * 0.05, -r * 0.92); g.lineTo(r * 0.05, -r * 0.92); g.fill(); g.restore()
  },
  aoa (g, x, y, r, ac) { // УУА and accelerometer
    face(g, x, y, r); const f = (v) => -0.25 + (v + 5) / 40 * 0.62
    for (let v = -5; v <= 35; v += 5) { const a = at(f(v)); g.strokeStyle = v >= ac.d.aCrit ? '#d4321f' : '#eef0ea'; g.lineWidth = r * 0.03; g.beginPath(); g.moveTo(Math.cos(a) * r * 0.88, Math.sin(a) * r * 0.88); g.lineTo(Math.cos(a) * r * 0.75, Math.sin(a) * r * 0.75); g.stroke(); if (v % 10 === 0) label(g, r, f(v), v, 0.58, 0.18) }
    g.strokeStyle = '#d4321f'; g.lineWidth = r * 0.05; g.beginPath(); g.arc(0, 0, r * 0.9, at(f(ac.d.aCrit)), at(f(35))); g.stroke()
    unit(g, r, 'УУА', 0.24); g.fillStyle = '#ffb43a'; g.font = F(r * 0.26, 700); g.fillText(ac.nz.toFixed(1) + ' g', 0, r * 0.55); needle(g, r, f(Math.max(-5, Math.min(36, ac.alpha)))); cap(g, r); g.restore()
  },
  rpm (g, x, y, r, ac) {
    face(g, x, y, r); ticks(g, r, 22, 4, 0, 0.8); for (let i = 0; i <= 100; i += 20) label(g, r, i / 110 * 0.8, i)
    unit(g, r, 'ОБОР. %', 0.36); needle(g, r, (30 + ac.rpm * 70) / 110 * 0.8 * (1 - ac.engineOut * 0.0)); if (ac.engineOut > 0.3) needle(g, r, 8 / 110 * 0.8, 0.66, 0.045, '#e9c04a'); cap(g, r); g.restore()
  },
  fuel (g, x, y, r, ac) {
    face(g, x, y, r); ticks(g, r, 20, 5, 0, 0.75); for (let i = 0; i <= 4; i++) label(g, r, i / 4 * 0.75, Math.round(ac.d.fuel * i / 400) / 10, 0.56, 0.17)
    g.strokeStyle = '#d4321f'; g.lineWidth = r * 0.05; g.beginPath(); g.arc(0, 0, r * 0.9, at(0), at(0.12)); g.stroke(); unit(g, r, 'ГОРИВО Т', 0.36); needle(g, r, ac.fuel / ac.d.fuel * 0.75); cap(g, r); g.restore()
  }
}

/** Whole instrument board for the cockpit texture: 1024×512. */
export function drawPanel (g, W, H, ac, sim, night) {
  if (!g._bg) {
    const c = g._bg = document.createElement('canvas'); c.width = W; c.height = H; const b = c.getContext('2d')
    b.fillStyle = night ? '#17393a' : '#3d8f88'; b.fillRect(0, 0, W, H)
    for (let i = 0; i < 3000; i++) { b.fillStyle = `rgba(${Math.random() > 0.5 ? '255,255,255' : '0,0,0'},.035)`; b.fillRect(Math.random() * W, Math.random() * H, 3, 2) }
    b.fillStyle = '#26302f'; for (let x = 14; x < W; x += 83) for (const y of [12, H - 12]) { b.beginPath(); b.arc(x, y, 4, 0, TAU); b.fill() }
  }
  g.drawImage(g._bg, 0, 0)
  gauges.speed(g, 190, 140, 104, ac); gauges.adi(g, 425, 150, 122, ac); gauges.alt(g, 660, 140, 104, ac)
  gauges.aoa(g, 190, 368, 94, ac); gauges.hsi(g, 425, 388, 104, ac, sim?.markBearing); gauges.vsi(g, 660, 368, 94, ac)
  gauges.rpm(g, 858, 120, 84, ac); gauges.fuel(g, 858, 300, 78, ac)
  const lamp = (x, y, t, on, c) => { g.fillStyle = on ? c : '#1d2726'; g.fillRect(x, y, 84, 30); g.strokeStyle = '#0c1211'; g.lineWidth = 2; g.strokeRect(x, y, 84, 30); g.fillStyle = on ? '#101010' : '#5a6b68'; g.font = F(17, 700); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x + 42, y + 16) }
  lamp(770, 402, 'ШАСИ', ac.gearPos > 0.95, '#48d46a'); lamp(862, 402, 'КЛАПИ', ac.flapPos > 0.3, '#48d46a'); lamp(770, 440, 'ФОРСАЖ', ac.abLit > 0.3, '#ffb43a'); lamp(862, 440, 'ПОЖАР', ac.hp < 45, '#ff3b2a')
  lamp(24, 24, 'α КРИТ', ac.buffet > 0.4, '#ff3b2a'); lamp(24, 62, 'ГОРИВО', ac.fuel < ac.d.fuel * 0.16, '#ff3b2a'); lamp(24, 440, 'СПИРАЧКА', ac.ctl.airbrake || ac.ctl.brake, '#ffb43a')
}
