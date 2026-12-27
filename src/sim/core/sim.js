import { Vector3, Quaternion } from 'three'
import { Aircraft } from './flightmodel.js'
import { MISSILES, TRAFFIC } from './aircraft-data.js'
import { G, isa } from './atmosphere.js'
import { makeWorld } from './world.js'
import { Pilot, leadPoint } from './ai.js'
import { DEG, clamp, rng } from './math.js'

const a1 = new Vector3(); const a2 = new Vector3(); const a3 = new Vector3(); const seg = new Vector3()

/** Simulation without graphics. The 3D view reads its state; the tests run it headless. */
export class Sim {
  constructor (mission, opts = {}) {
    this.opts = { assist: 'standard', call: '417', ...opts }
    this.rand = rng(opts.seed || 7)
    this.t = 0; this.acc = 0; this.events = []; this.units = []; this.bullets = []; this.missiles = []; this.flares = []
    this.targets = []; this.sams = []; this.objectives = []; this.marks = []; this.gates = []
    this.wind = new Vector3(); this.result = null; this.guide = null; this.target = null; this.lock = 0; this.safe = false; this.camera = false
    this.sight = { on: false, p: new Vector3(), range: 0 }
    this.input = { pitch: 0, roll: 0, yaw: 0, fire: false }
    this.kills = 0; this.film = 0; this.time = 'day'
    this.mission = mission
    mission.setup(this)
    this.env = {
      ground: this.world.ground, hard: this.world.hard, wind: this.wind
    }
  }

  setWorld (kind) { this.world = makeWorld(kind); return this.world }

  addAircraft (type, place, opts = {}) {
    const ac = new Aircraft(type, opts)
    ac.acc = new Vector3(); ac.lastV = new Vector3(); ac.gunAcc = 0; ac.trigger = false; ac.kind = 'jet'; ac.radius = 7
    ac.place(place); ac.lastV.copy(ac.vel)
    this.units.push(ac)
    if (opts.skill != null) ac.pilot = new Pilot(ac, opts.skill, opts.ai || {})
    if (opts.player) { this.player = ac; ac.assist = this.opts.assist }
    return ac
  }

  addTraffic (type, { x, y, z, heading, speed }, opts = {}) {
    const u = {
      kind: 'traffic', type, radius: TRAFFIC[type].radius, id: opts.id || type, side: opts.side || 'neutral', name: opts.name || type,
      pos: new Vector3(x, y, z), vel: new Vector3(), q: new Quaternion(), hp: opts.hp || 100, alive: true, heading, speed: speed / 3.6, vy: 0, turn: 0, acc: new Vector3(),
      fwd: new Vector3(), up: new Vector3(0, 1, 0), right: new Vector3(), fall: 0,
      damage (n) { this.hp -= n; if (this.hp <= 0) this.alive = false }
    }
    this.units.push(u)
    return u
  }

  addTarget (t) { t.pos = new Vector3(t.x, t.y ?? this.world.ground(t.x, t.z), t.z); t.done = false; this.targets.push(t); return t }
  addSam (x, z) { const s = { pos: new Vector3(x, this.world.ground(x, z) + 6, z), track: 0, reload: 0, state: 'idle' }; this.sams.push(s); return s }

  emit (type, data = {}) { this.events.push({ type, t: this.t, ...data }) }
  radio (who, text, vars) { this.emit('radio', { who, text, vars }) }
  setObjectives (list) { this.objectives = list.map((o) => ({ state: 'todo', ...o })); if (this.objectives[0]) this.objectives[0].state = 'now' }
  /** Complete the current objective and move to the next. */
  advance (ok = true) {
    const i = this.objectives.findIndex((o) => o.state === 'now')
    if (i < 0) return
    this.objectives[i].state = ok ? 'done' : 'failed'
    if (this.objectives[i + 1]) this.objectives[i + 1].state = 'now'
    this.emit('objective', { ok })
  }

  get step_ () { return this.objectives.findIndex((o) => o.state === 'now') }

  finish (r) {
    if (this.result) return
    const score = clamp(Math.round(r.score), 0, 100)
    this.result = { success: r.success, score, grade: r.success ? Math.max(3, Math.round((2 + score * 0.04) * 100) / 100) : 2, notes: r.notes || [], data: r.data || {}, reason: r.reason || null, time: this.t }
    this.emit('finish')
  }

  /** Advance by real time, in fixed sub-steps. */
  update (dt) {
    this.acc += Math.min(dt, 0.1)
    const h = 1 / 120
    while (this.acc >= h) { this.tick(h); this.acc -= h }
  }

  tick (dt) {
    this.t += dt
    const p = this.player; const I = this.input
    if (p && !p.pilot) {
      p.ctl.pitch = I.pitch; p.ctl.roll = I.roll; p.ctl.yaw = I.yaw
      p.trigger = I.fire && !this.safe && !p.onGround
    }
    for (const u of this.units) {
      if (u.kind === 'traffic') { this.traffic(u, dt); continue }
      if (u.pilot && !u.crashed) u.pilot.step(dt, this)
      if (!u.alive && !u.crashed) { u.ctl.throttle = 0; u.ctl.ab = false; u.engineOut = 1; u.w.z += dt * 0.7; if (!u.pilot) { u.ctl.pitch = -0.2 } }
      u.step(dt / 2, this.env); u.step(dt / 2, this.env)
      u.acc.copy(u.vel).sub(u.lastV).divideScalar(dt).clampLength(0, 90); u.lastV.copy(u.vel)
      if (u.crashed && !u._boom) { u._boom = true; this.emit('explosion', { pos: u.pos.clone(), size: 26, ground: true, unit: u }) }
      this.gun(u, dt)
    }
    this.collide()
    this.stepBullets(dt); this.stepMissiles(dt); this.stepFlares(dt); this.stepSams(dt)
    if (p) this.playerSensors(dt)
    if (!this.result) this.mission.update(this, dt)
    else if (this.mission.after) this.mission.after(this, dt)
  }

  traffic (u, dt) {
    if (!u.alive) { u.fall += dt; u.vy -= 6 * dt }
    u.heading += u.turn * dt
    const h = u.heading * DEG
    u.vel.set(Math.sin(h) * u.speed, u.vy, -Math.cos(h) * u.speed)
    u.pos.addScaledVector(u.vel, dt)
    u.q.setFromAxisAngle(a1.set(0, 1, 0), -h)
    if (!u.alive) u.q.multiply(new Quaternion().setFromAxisAngle(a1.set(0, 0, 1), u.fall * 0.5)).multiply(new Quaternion().setFromAxisAngle(a1.set(1, 0, 0), -Math.min(1, u.fall * 0.15)))
    u.fwd.set(0, 0, -1).applyQuaternion(u.q); u.up.set(0, 1, 0).applyQuaternion(u.q); u.right.set(1, 0, 0).applyQuaternion(u.q)
    if (!u.alive && !u.crashed && u.pos.y < this.world.ground(u.pos.x, u.pos.z)) { u.crashed = true; u.speed = 0; u.vy = 0; this.emit('explosion', { pos: u.pos.clone(), size: 40, ground: true, unit: u }) }
    if (!u.alive && !u._k) { u._k = true; this.emit('killed', { unit: u }) }
  }

  gun (u, dt) {
    if (!u.trigger || !u.alive || u.ammo <= 0) { u.gunAcc = Math.min(u.gunAcc, 0); u.firing = false; return }
    u.firing = true
    if (this.camera) return
    const g = u.d.gun
    u.gunAcc += dt * g.rpm / 60
    while (u.gunAcc >= 2 && u.ammo > 0) {
      u.gunAcc -= 2; u.ammo -= 2
      const s = 0.0032 + (u.pilot ? (1 - u.pilot.skill) * 0.012 : 0)
      const v = u.fwd.clone().addScaledVector(u.right, (this.rand() - 0.5) * s).addScaledVector(u.up, (this.rand() - 0.5) * s).normalize().multiplyScalar(g.v).add(u.vel)
      this.bullets.push({ pos: u.pos.clone().addScaledVector(u.fwd, 6).addScaledVector(u.up, -0.6), vel: v, life: 2.2, own: u, dmg: g.dmg * 2 })
    }
  }

  stepBullets (dt) {
    const hitR = this.opts.assist === 'easy' ? 11 : this.opts.assist === 'standard' ? 8 : 5.5
    for (const b of this.bullets) {
      b.life -= dt
      b.vel.multiplyScalar(1 - 0.16 * dt); b.vel.y -= G * dt
      seg.copy(b.vel).multiplyScalar(dt)
      for (const u of this.units) {
        if (u === b.own || u.crashed || u.side === b.own.side) continue
        a1.copy(u.pos).sub(b.pos)
        if (a1.lengthSq() > 22500) continue
        const t = clamp(a1.dot(seg) / seg.lengthSq(), 0, 1)
        const R = b.own === this.player ? Math.max(hitR, u.radius * 0.9) : u === this.player ? 4.6 : 7
        if (a1.addScaledVector(seg, -t).lengthSq() < R * R) {
          b.life = 0
          this.hit(u, b.dmg * (b.own.pilot && u === this.player ? 0.45 : 1), b.own)
          this.emit('spark', { pos: b.pos.clone() })
          break
        }
      }
      b.pos.add(seg)
      if (b.life > 0 && b.pos.y < 60 && b.pos.y < this.world.ground(b.pos.x, b.pos.z)) { b.life = 0; this.emit('dust', { pos: b.pos.clone() }) }
    }
    if (this.bullets.length) this.bullets = this.bullets.filter((b) => b.life > 0)
  }

  hit (u, dmg, by) {
    const was = u.alive
    if (u === this.player) dmg *= { easy: 0.45, standard: 0.75, real: 1.1 }[this.opts.assist]
    u.damage(dmg)
    if (u.kind === 'jet' && u.hp < 55 && !u.asym) u.asym = (this.rand() - 0.5) * 1.2
    if (u === this.player) this.emit('hurt', { dmg })
    if (was && !u.alive) {
      this.emit('explosion', { pos: u.pos.clone(), size: 14, unit: u })
      if (u.kind === 'jet') this.emit('killed', { unit: u, by })
      if (u.kind === 'traffic') u._k = true
      if (by === this.player) this.kills++
      if (u.kind === 'traffic') this.emit('killed', { unit: u, by })
    }
  }

  /** Infrared seeker geometry: angle off the nose, range and target aspect. */
  canLock (s, t, spec = MISSILES[s.d.missile]) {
    if (!t || !t.alive) return false
    a1.copy(t.pos).sub(s.pos); const R = a1.length(); a1.divideScalar(R)
    if (R > spec.range || R < spec.min) return false
    if (Math.acos(clamp(a1.dot(s.fwd), -1, 1)) / DEG > spec.fov) return false
    const asp = 180 - Math.acos(clamp(a1.dot(t.fwd) * -1, -1, 1)) / DEG // 0 = straight behind
    const heat = t.abLit > 0.5 ? 1.45 : 1
    return asp < spec.aspect * heat && R < spec.range * (asp > 90 ? 0.6 : 1) * (heat > 1 ? 1.1 : 0.9)
  }

  launch (s, t) {
    if (s.missiles <= 0 || !this.canLock(s, t)) return false
    s.missiles--
    const spec = MISSILES[s.d.missile]
    this.missiles.push({ spec, own: s, tgt: t, pos: s.pos.clone().addScaledVector(s.up, -1.4).addScaledVector(s.right, s.missiles % 2 ? 2.5 : -2.5), vel: s.vel.clone(), t: 0, los: null, q: s.q.clone(), decoy: null })
    this.emit('launch', { pos: s.pos.clone(), own: s, tgt: t })
    return true
  }

  stepMissiles (dt) {
    for (const m of this.missiles) {
      m.t += dt
      const sp = m.spec; const boost = m.t < sp.boost
      const tgt = m.decoy || m.tgt
      let V = m.vel.length()
      if (tgt && m.t > 0.35) {
        a1.copy(tgt.pos).sub(m.pos); const R = a1.length()
        a2.copy(a1).divideScalar(R)
        const off = Math.acos(clamp(a2.dot(a3.copy(m.vel).divideScalar(V)), -1, 1)) / DEG
        if (sp.id === 'sam' && !m.decoy) {
          // the ground radar loses anything that hides behind terrain or hugs the surface
          if (m.t % 0.5 < dt && ((tgt.agl ?? 999) < 70 || !this.world.los(m.site, tgt.pos))) m.blind = (m.blind || 0) + 1
          if (m.blind > 2) m.tgt = null
        }
        if (off > sp.gimbal) { m.tgt = null; m.decoy = null } else {
          // proportional navigation
          a3.copy(tgt.vel).sub(m.vel)
          const om = a2.clone().cross(a3).divideScalar(R)
          const cmd = om.cross(a3.copy(m.vel).normalize()).multiplyScalar(4 * V)
          cmd.y += G * 0.9
          const lim = sp.g * G * clamp(V / 550, 0.25, 1)
          cmd.clampLength(0, lim)
          m.vel.addScaledVector(cmd, dt)
          m.vel.multiplyScalar(1 - (cmd.length() / lim) * 0.12 * dt)
        }
        if (R < 9 + V * dt) {
          if (tgt === m.tgt) this.hit(m.tgt, sp.dmg * (m.tgt === this.player ? 0.7 : 1.3), m.own)
          m.t = 999
          this.emit('explosion', { pos: m.pos.clone(), size: 7 })
        }
      }
      V = m.vel.length()
      const rho = isa(m.pos.y).rho
      if (boost && V < sp.vmax) m.vel.multiplyScalar(1 + sp.accel * dt / V)
      else m.vel.multiplyScalar(1 - 0.00013 * rho * V * dt)
      m.pos.addScaledVector(m.vel, dt)
      m.boost = boost
      if (m.t < 900 && m.pos.y < this.world.ground(m.pos.x, m.pos.z)) { this.emit('explosion', { pos: m.pos.clone(), size: 6, ground: true }); m.t = 999 }
      if (m.t > sp.life || (!boost && V < 180)) m.t = 999
    }
    if (this.missiles.length) this.missiles = this.missiles.filter((m) => m.t < 900)
  }

  dropFlare (u) {
    if (u.flares <= 0 || !u.alive) return false
    u.flares -= 2
    for (const s of [-1, 1]) this.flares.push({ pos: u.pos.clone(), vel: u.vel.clone().multiplyScalar(0.72).addScaledVector(u.right, s * 22).addScaledVector(u.up, -14), life: 4.5 })
    this.emit('flare', { pos: u.pos.clone() })
    for (const m of this.missiles) {
      if (m.tgt === u && !m.decoy && m.spec.flare && m.pos.distanceTo(u.pos) < 2600 && this.rand() < m.spec.flare * (u.pilot ? 0.5 + u.pilot.skill : 1)) m.decoy = this.flares[this.flares.length - 1]
    }
    return true
  }

  stepFlares (dt) {
    for (const f of this.flares) { f.life -= dt; f.vel.multiplyScalar(1 - 0.9 * dt); f.vel.y -= G * dt * 0.7; f.pos.addScaledVector(f.vel, dt) }
    this.flares = this.flares.filter((f) => f.life > 0)
    for (const m of this.missiles) if (m.decoy && m.decoy.life <= 0) { m.decoy = null; m.tgt = null }
  }

  stepSams (dt) {
    const p = this.player
    this.warn = 0
    for (const s of this.sams) {
      s.reload -= dt; s.chk = (s.chk || 0) - dt
      if (s.chk < 0) {
        s.chk = 0.4
        const R = s.pos.distanceTo(p.pos)
        s.sees = p.alive && R < MISSILES.sam.range && R > 1200 && p.agl > 95 && this.world.los(s.pos, p.pos)
      }
      s.track = clamp(s.track + (s.sees ? dt : -dt * 1.5), 0, 6)
      if (s.sees) { this.warn = Math.max(this.warn, s.track > 3 ? 2 : 1); this.warnFrom = s.pos }
      const need = { easy: 6, standard: 4.6, real: 3.4 }[this.opts.assist]
      if (s.track >= Math.min(5.9, need) && s.reload < 0) {
        s.reload = this.opts.assist === 'easy' ? 26 : 18; s.track = 1
        a1.copy(p.pos).sub(s.pos).normalize()
        const v = a1.clone().multiplyScalar(40); v.y += 60
        this.missiles.push({ spec: MISSILES.sam, own: s, site: s.pos, tgt: p, pos: s.pos.clone(), vel: v, t: 0, q: new Quaternion() })
        this.emit('sam', { pos: s.pos.clone() })
      }
    }
    for (const m of this.missiles) if (m.tgt === p && !m.decoy) this.warn = 3
  }

  pickTarget (ac, prefer) {
    let best = null; let bd = 1e9
    for (const u of this.units) {
      if (u === ac || !u.alive || u.side === ac.side || u.side === 'neutral') continue
      let d = u.pos.distanceTo(ac.pos)
      if (prefer && u.id === prefer) d *= 0.25
      if (d < bd) { bd = d; best = u }
    }
    return best
  }

  threatTo (ac) {
    for (const m of this.missiles) if (m.tgt === ac && !m.decoy) { if (ac.pilot && ac.flares > 0 && this.rand() < 0.012 * (0.4 + ac.pilot.skill)) this.dropFlare(ac); return m }
    for (const u of this.units) {
      if (u.kind !== 'jet' || !u.alive || u.side === ac.side || u === ac) continue
      a1.copy(ac.pos).sub(u.pos); const R = a1.length()
      if (R < 1900 && a1.divideScalar(R).dot(u.fwd) > 0.9 && a1.dot(ac.fwd) > 0.2) return u
    }
    return null
  }

  playerSensors (dt) {
    const p = this.player
    const foes = this.units.filter((u) => u.alive && u.side === 'red')
    if (!this.target || !this.target.alive || this.target.crashed) this.target = this.nearestToNose(foes)
    const t = this.target
    this.sight.on = false
    if (!t) { this.lock = 0; return }
    const ok = !this.safe && !this.camera && p.missiles > 0 && this.canLock(p, t)
    this.lock = ok ? Math.min(1, this.lock + dt / 0.9) : Math.max(0, this.lock - dt * 3)
    const R = p.pos.distanceTo(t.pos)
    this.sight.range = R
    if (R < 2200) { leadPoint(p, t, this.sight.p); this.sight.on = a1.copy(t.pos).sub(p.pos).dot(p.fwd) > 0 }
    if (this.camera && this.sight.on && this.input.fire) {
      const e = Math.acos(clamp(a1.copy(this.sight.p).sub(p.pos).normalize().dot(p.fwd), -1, 1)) / DEG
      if (e < { easy: 2.6, standard: 1.7, real: 1 }[this.opts.assist] && R < 1000 && R > 120) { this.film += dt; this.onFilm = true } else this.onFilm = false
    } else this.onFilm = false
  }

  nearestToNose (foes) {
    const p = this.player; let best = null; let bs = -9
    for (const u of foes) {
      const R = u.pos.distanceTo(p.pos)
      const s = a1.copy(u.pos).sub(p.pos).divideScalar(R).dot(p.fwd) - R / 9000
      if (s > bs) { bs = s; best = u }
    }
    return best
  }

  // --- player actions
  cycleTarget () {
    const foes = this.units.filter((u) => u.alive && u.side === 'red')
    if (!foes.length) return
    this.target = foes[(foes.indexOf(this.target) + 1) % foes.length]; this.lock = 0
  }

  fireMissile () {
    const p = this.player
    if (this.safe || this.camera || p.onGround) return 'safe'
    if (this.lock < 1) return 'nolock'
    return this.launch(p, this.target) ? 'ok' : 'nolock'
  }

  photo () { return this.mission.photo ? this.mission.photo(this) : null }

  collide () {
    const j = this.units
    for (let i = 0; i < j.length; i++) {
      for (let k = i + 1; k < j.length; k++) {
        const A = j[i]; const B = j[k]
        if (A.crashed || B.crashed || !A.alive || !B.alive) continue
        const r = (A.radius + B.radius) * 0.6
        if (A.pos.distanceToSquared(B.pos) < r * r) {
          A.damage(100); B.damage(100)
          this.emit('explosion', { pos: A.pos.clone(), size: 18 }); this.collided = true
          this.emit('killed', { unit: A }); this.emit('killed', { unit: B })
        }
      }
    }
  }
}
