import * as THREE from 'three'
import { gauges } from './gauges.js'
import { DEG } from '../core/math.js'

const v = new THREE.Vector3(); const TAU = Math.PI * 2
const G = '#8dffc0'; const A = '#ffc75a'; const R = '#ff5a45'

/** 2D overlay: sight symbols, target boxes and flight figures. */
export class Hud {
  constructor (canvas, t) { this.cv = canvas; this.g = canvas.getContext('2d'); this.t = t; this.photo = 0 }
  resize (w, h, dpr) { this.w = w; this.h = h; this.cv.width = w * dpr; this.cv.height = h * dpr; this.dpr = dpr }
  proj (p, cam) { v.copy(p).project(cam); const front = v.z < 1; return { x: (v.x * 0.5 + 0.5) * this.w, y: (-v.y * 0.5 + 0.5) * this.h, front } }

  text (s, x, y, size, col = G, align = 'center', weight = 600) {
    const g = this.g; g.font = `${weight} ${size}px "Sofia Sans Variable", system-ui, sans-serif`; g.textAlign = align; g.textBaseline = 'middle'
    g.lineWidth = 3; g.strokeStyle = 'rgba(4,16,14,.6)'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y)
  }

  line (col, w, fn) { const g = this.g; for (const [c, k] of [['rgba(4,16,14,.5)', w + 2], [col, w]]) { g.strokeStyle = c; g.lineWidth = k; g.beginPath(); fn(g); g.stroke() } }

  draw (sim, cam, view, o) {
    const g = this.g; const W = this.w; const H = this.h; const p = sim.player; const t = this.t
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); g.clearRect(0, 0, W, H)
    if (view.black > 0.02) { const q = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * (0.75 - view.black * 0.7), W / 2, H / 2, Math.max(W, H) * (0.95 - view.black * 0.4)); q.addColorStop(0, `rgba(0,0,0,${Math.max(0, view.black - 0.72) * 3})`); q.addColorStop(1, `rgba(0,0,0,${Math.min(1, view.black * 1.3)})`); g.fillStyle = q; g.fillRect(0, 0, W, H) }
    if (view.red > 0.02) { g.fillStyle = `rgba(170,10,0,${view.red * 0.5})`; g.fillRect(0, 0, W, H) }
    if (this.photo > 0) { g.fillStyle = `rgba(255,255,255,${this.photo * 0.55})`; g.fillRect(0, 0, W, H); this.photo -= 0.06 }
    if (p.crashed) return
    const S = Math.max(11, Math.min(16, Math.min(W, H) / 34)); const cx = W / 2
    const sm = W < 700 || H < 480

    // flight path marker and horizon
    if (o.aids) {
      if (p.tas > 30) { const f = this.proj(v.copy(p.vel).normalize().multiplyScalar(3000).add(cam.position).clone(), cam); if (f.front && (view.mode !== 'cockpit' || f.y < H * 0.6)) this.line(G, 1.6, (c) => { c.moveTo(f.x + 6, f.y); c.arc(f.x, f.y, 6, 0, TAU); c.moveTo(f.x - 15, f.y); c.lineTo(f.x - 6, f.y); c.moveTo(f.x + 6, f.y); c.lineTo(f.x + 15, f.y); c.moveTo(f.x, f.y - 6); c.lineTo(f.x, f.y - 12) }) }
      if (view.mode === 'cockpit') this.ladder(p, cam, S)
      const n = this.proj(v.copy(p.fwd).multiplyScalar(3000).add(cam.position).clone(), cam)
      if (n.front) this.line(G, 1.4, (c) => { c.moveTo(n.x - 11, n.y); c.lineTo(n.x - 4, n.y); c.moveTo(n.x + 4, n.y); c.lineTo(n.x + 11, n.y); c.moveTo(n.x, n.y + 4); c.lineTo(n.x, n.y + 9) })
    }

    // targets
    const foes = sim.units.filter((u) => u !== p && !u.crashed && u.alive)
    for (const u of foes) {
      const s = this.proj(u.pos, cam); const d = u.pos.distanceTo(p.pos); const main = u === sim.target || u === sim.mark
      if (!s.front || s.x < 0 || s.x > W || s.y < 0 || s.y > H) { if (main) this.arrow(u.pos, cam, u.side === 'red' ? R : A, d); continue }
      const c = u.side === 'red' ? R : u.side === 'blue' ? '#7cc4ff' : A
      if (!main && u.side === 'red' && d > 9000) continue
      const k = Math.max(main ? 13 : 7, Math.min(60, 9000 / d))
      if (main) this.line(c, 1.8, (q) => { for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { q.moveTo(s.x + a * k, s.y + b * k * 0.45); q.lineTo(s.x + a * k, s.y + b * k); q.lineTo(s.x + a * k * 0.45, s.y + b * k) } }); else this.line(c, 1.3, (q) => { q.moveTo(s.x, s.y - k - 5); q.lineTo(s.x - 4, s.y - k - 11); q.lineTo(s.x + 4, s.y - k - 11); q.closePath() })
      if (main || u.side === 'blue') this.text((d / 1000).toFixed(1) + ' ' + t('km'), s.x, s.y + k + S, S * 0.9, c)
    }
    for (const m of sim.targets) {
      if (m.done) continue
      const s = this.proj(m.pos, cam); const r = sim.mission.range(sim, m); const near = m === sim.mark
      if (!s.front || s.x < 0 || s.x > W || s.y < 0 || s.y > H) { if (near) this.arrow(m.pos, cam, A, r.R); continue }
      const c = r.ok ? G : A; this.line(c, 1.8, (q) => { q.rect(s.x - 16, s.y - 12, 32, 24); q.moveTo(s.x + 5, s.y); q.arc(s.x, s.y, 5, 0, TAU) })
      this.text(r.ok ? t('shoot') : (r.R / 1000).toFixed(1) + ' ' + t('km'), s.x, s.y + 24, S * (r.ok ? 1.1 : 0.9), c)
    }
    // gun pipper and missile seeker
    if (!sim.safe && !p.onGround && sim.target) {
      if (sim.sight.on && sim.sight.range < 2000) {
        // where the shells will be, relative to where the nose points now
        const l = this.proj(sim.sight.p, cam); const ready = sim.sight.range < 900
        if (l.front) this.line(sim.onFilm ? '#fff' : ready ? G : 'rgba(141,255,192,.55)', 1.8, (q) => { q.moveTo(l.x + 19, l.y); q.arc(l.x, l.y, 19, 0, TAU); q.moveTo(l.x + 2, l.y); q.arc(l.x, l.y, 2, 0, TAU) })
      }
      if (!sim.camera && p.missiles > 0) {
        const s = this.proj(sim.target.pos, cam)
        if (sim.lock > 0 && s.front) this.line(sim.lock >= 1 ? R : A, 2, (q) => { const k = 34 - 12 * sim.lock; q.moveTo(s.x, s.y - k); q.lineTo(s.x + k, s.y); q.lineTo(s.x, s.y + k); q.lineTo(s.x - k, s.y); q.closePath() })
        if (sim.lock >= 1 && s.front) this.text(t('launch'), s.x, s.y - 46, S * 1.05, R, 'center', 700)
      }
    }
    // glide path deviation
    if (sim.guide && !p.onGround && o.aids) this.glide(sim, p, W, H, S)

    // figures: speed on the left, altitude on the right
    const y0 = sm ? H * 0.36 : H * 0.42; const dx = Math.min(W * 0.36, sm ? 210 : 300)
    const big = S * 1.75; const warn = p.ias > p.d.vne || (!p.onGround && p.stall > 0.1)
    this.text(Math.round(p.ias), cx - dx, y0, big, warn ? R : G, 'center', 700); this.text(t('kmh'), cx - dx, y0 + big * 0.85, S * 0.85)
    const low = p.agl < 900; this.text(low ? Math.max(0, Math.round(p.agl - 1.7)) : Math.round(p.pos.y / 10) * 10, cx + dx, y0, big, low ? A : G, 'center', 700); this.text(low ? t('radioAlt') : t('m'), cx + dx, y0 + big * 0.85, S * 0.85)
    if (o.aids) { this.text((p.vel.y >= 0 ? '+' : '−') + Math.abs(p.vel.y).toFixed(0) + ' ' + t('ms'), cx + dx, y0 + big * 1.75, S); this.text(p.nz.toFixed(1) + ' g', cx - dx, y0 + big * 1.75, S, p.nz > p.d.gLimit * 0.85 ? A : G); this.text('M ' + p.mach.toFixed(2), cx - dx, y0 + big * 2.5, S * 0.9) }
    this.compass(p, W, S, sm)

    // status words
    let y = H * (sm ? 0.24 : 0.2); const word = (s, c) => { this.text(s, cx, y, S * 1.25, c, 'center', 700); y += S * 1.7 }
    const blink = Math.sin(sim.t * 14) > -0.3
    if (sim.warn === 3 && blink) word(t('missile'), R); else if (sim.warn === 2) word(t('tracked'), A); else if (sim.warn === 1) word(t('radar'), A)
    if (!p.onGround && p.stall > 0.15 && blink) word(t('stall'), R)
    if (!p.onGround && p.vel.y < -8 && p.agl / -p.vel.y < 4.5 && p.gearPos < 0.5 && blink) word(t('pullUp'), R)
    if (p.ias > p.d.vne) word(t('overspeed'), R)
    if (p.fuel < p.d.fuel * 0.12) word(t('fuelLow'), A)
    if (p.gearPos > 0.1 && p.ias > p.d.gearSpeed + 20) word(t('gearSpeed'), A)
    if (sim.camera && sim.film > 0) word(t('film') + ' ' + sim.film.toFixed(1) + ' / 2.5', G)
    if (view.mode !== 'cockpit' && !sm && o.aids) { const r = 44; const q = { type: p.type }; void q; gauges.adi(g, 168, H - 76, r, p) }
    // SPO-15 style threat direction
    if (sim.warn && sim.warnFrom) { const b = Math.atan2(sim.warnFrom.x - p.pos.x, -(sim.warnFrom.z - p.pos.z)) - p.heading * DEG; const X = cx; const Y = H * (sm ? 0.13 : 0.12) + 34; this.line(sim.warn === 3 ? R : A, 2, (c) => { c.moveTo(X + Math.sin(b) * 9, Y - Math.cos(b) * 9); c.lineTo(X + Math.sin(b) * 20, Y - Math.cos(b) * 20); c.moveTo(X + 6, Y); c.arc(X, Y, 6, 0, TAU) }) }
  }

  ladder (p, cam, S) {
    const g = this.g; const r = Math.min(this.w * 0.2, 130)
    const hd = Math.atan2(p.fwd.x, -p.fwd.z)
    g.save(); g.beginPath(); g.rect(this.w / 2 - r * 1.6, this.h * 0.13, r * 3.2, this.h * 0.43); g.clip()
    for (let d = -90; d <= 90; d += d === 0 ? 10 : 10) {
      if (Math.abs(d - p.pitch) > 22 || Math.abs(d) === 90) continue
      const c = Math.cos(d * DEG); const s = this.proj(v.set(Math.sin(hd) * c, Math.sin(d * DEG), -Math.cos(hd) * c).multiplyScalar(4000).add(cam.position).clone(), cam)
      if (!s.front) continue
      g.save(); g.translate(s.x, s.y); g.rotate(-p.bank * DEG); g.globalAlpha = 0.8
      const w = d === 0 ? r * 1.25 : r * 0.55; this.line(G, d === 0 ? 1.6 : 1.1, (q) => { if (d < 0) { for (let i = 0; i < 3; i++) for (const m of [1, -1]) { q.moveTo(m * (w * 0.45 + i * w * 0.19), 0); q.lineTo(m * (w * 0.45 + i * w * 0.19 + w * 0.12), 0) } } else { q.moveTo(-w, 0); q.lineTo(-w * 0.42, 0); q.moveTo(w * 0.42, 0); q.lineTo(w, 0) } })
      if (d) this.text(Math.abs(d), w + 14, 0, S * 0.8)
      g.restore()
    }
    g.restore()
  }

  compass (p, W, S, sm) {
    const y = sm ? 22 : 30; const g = this.g; const w = Math.min(W * 0.36, 230); g.save(); g.beginPath(); g.rect(W / 2 - w / 2, y - 18, w, 38); g.clip()
    const h = p.heading; const k = w / 60
    for (let d = Math.floor((h - 32) / 5) * 5; d <= h + 32; d += 5) { const x = W / 2 + (d - h) * k; const D = ((d % 360) + 360) % 360; this.line(G, 1.2, (c) => { c.moveTo(x, y + 12); c.lineTo(x, y + (D % 10 ? 8 : 5)) }); if (D % 10 === 0) this.text(String(D / 10).padStart(2, '0'), x, y - 5, S * 0.85) }
    g.restore(); this.line(A, 1.8, (c) => { c.moveTo(W / 2 - 5, y + 20); c.lineTo(W / 2, y + 13); c.lineTo(W / 2 + 5, y + 20) })
  }

  arrow (pos, cam, col, d) {
    v.copy(pos).applyMatrix4(cam.matrixWorldInverse); let a = Math.atan2(-v.y, v.x); if (Math.abs(v.x) + Math.abs(v.y) < 1) a = 0
    const r = Math.min(this.w, this.h) * 0.3; const x = this.w / 2 + Math.cos(a) * r; const y = this.h * 0.45 + Math.sin(a) * r * 0.8; const g = this.g
    g.save(); g.translate(x, y); g.rotate(a); this.line(col, 2.4, (c) => { c.moveTo(-9, -10); c.lineTo(6, 0); c.lineTo(-9, 10) }); g.restore()
    this.text((d / 1000).toFixed(1), x - Math.cos(a) * 24, y - Math.sin(a) * 24, 13, col)
  }

  glide (sim, p, W, H, S) {
    const w = sim.world; const rw = w.runway; const r = w.toRunway(p.pos.x, p.pos.z); const d = -rw.length / 2 + sim.guide.aim - r.along
    if (d < 120) return
    const dv = Math.atan2(p.pos.y - rw.elev, d) / DEG - sim.guide.angle; const dl = Math.atan2(r.across, d + 600) / DEG
    const cy = H * 0.42; const k = Math.min(W, H) * 0.028; const L = Math.max(-3, Math.min(3, dl * 1.1)); const V = Math.max(-3, Math.min(3, dv * 2))
    const x = W / 2; const c1 = Math.abs(dl) < 0.7 ? G : A; const c2 = Math.abs(dv) < 0.5 ? G : A
    this.line(c1, 2, (c) => { c.moveTo(x - L * k, cy - k * 3); c.lineTo(x - L * k, cy + k * 3) }); this.line(c2, 2, (c) => { c.moveTo(x - k * 3, cy + V * k); c.lineTo(x + k * 3, cy + V * k) })
    this.text((d / 1000).toFixed(1) + ' ' + this.t('km'), x, cy + k * 4.4, S)
  }
}
