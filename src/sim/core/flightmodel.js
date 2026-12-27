import { Vector3, Quaternion, Euler } from 'three'
import { AIRCRAFT } from './aircraft-data.js'
import { isa, G, RHO0 } from './atmosphere.js'
import { DEG, clamp, smooth, wrapPi, lerp } from './math.js'

/*
 * Body axes follow three.js: +X right wing, +Y up, −Z nose.
 * World axes: −Z north, +X east, +Y up. SI units throughout.
 */
const F = new Vector3(); const M = new Vector3(); const vb = new Vector3(); const tmp = new Vector3()
const tmp2 = new Vector3(); const acc = new Vector3(); const path = new Vector3(); const pt = new Vector3()
const qi = new Quaternion(); const dq = new Quaternion(); const eul = new Euler()

export class Aircraft {
  constructor (type, opts = {}) {
    this.d = AIRCRAFT[type]
    this.type = type
    this.id = opts.id || type
    this.side = opts.side || 'blue'
    this.name = opts.name || type
    /** 'easy' | 'standard' | 'real' — how much the control system helps */
    this.assist = opts.assist || 'standard'
    this.pos = new Vector3(); this.vel = new Vector3()
    this.q = new Quaternion(); this.w = new Vector3()
    this.ctl = { pitch: 0, roll: 0, yaw: 0, throttle: 0, ab: false, brake: false, flaps: 0, gear: true, airbrake: false, chute: false, alpha: null, trim: 0 }
    this.rpm = 0; this.abLit = 0; this.gearPos = 1; this.flapPos = 0; this.airbrakePos = 0
    this.fuel = this.d.fuel; this.ammo = this.d.gun.ammo; this.missiles = this.d.missiles; this.flares = this.d.flares
    this.hp = 100; this.alive = true; this.crashed = false; this.ejected = false
    this.engineOut = 0 // 0..1 lost thrust
    this.asym = 0 // rolling tendency caused by damage
    this.alpha = 0; this.beta = 0; this.nz = 1; this.mach = 0; this.ias = 0; this.tas = 0; this.agl = 0
    this.onGround = false; this.wow = 0; this.touchdown = null; this.chuteLost = false
    this.trimAlpha = 0; this.stall = 0; this.buffet = 0; this.t = 0; this.overG = 0
    this.fwd = new Vector3(0, 0, -1); this.up = new Vector3(0, 1, 0); this.right = new Vector3(1, 0, 0)
    this.crashReason = null
  }

  /** Place in the air or on the ground. heading in degrees, speed in km/h. */
  place ({ x = 0, y = 1000, z = 0, heading = 0, speed = 600, pitch = 0, bank = 0, throttle = 0.7, gear = false, flaps = 0 }) {
    this.pos.set(x, y, z)
    this.q.setFromEuler(eul.set(pitch * DEG, -heading * DEG, -bank * DEG, 'YXZ'))
    this.vel.set(0, 0, -speed / 3.6).applyQuaternion(this.q)
    this.w.set(0, 0, 0)
    Object.assign(this.ctl, { throttle, gear, flaps, ab: false })
    this.rpm = throttle; this.gearPos = gear ? 1 : 0; this.flapPos = flaps
    if (speed > 100) this.trimAlpha = this.alphaFor(1, 0.5 * isa(y).rho * (speed / 3.6) ** 2)
    this.updateFrame()
    return this
  }

  get mass () { return this.d.mass + this.fuel }
  get heading () { return (Math.atan2(this.fwd.x, -this.fwd.z) / DEG + 360) % 360 }
  get pitch () { return Math.asin(clamp(this.fwd.y, -1, 1)) / DEG }
  /** Bank in degrees, positive to the right, ±180. */
  get bank () { return Math.atan2(-this.right.y, this.up.y) / DEG }
  get vs () { return this.vel.y }

  updateFrame () {
    this.fwd.set(0, 0, -1).applyQuaternion(this.q)
    this.up.set(0, 1, 0).applyQuaternion(this.q)
    this.right.set(1, 0, 0).applyQuaternion(this.q)
  }

  /** Lift curve with a rounded stall and a usable post-stall branch. */
  liftCoef (a) {
    const d = this.d
    const crit = d.aCrit * DEG * (1 - 0.25 * (1 - this.hp / 100))
    const lin = d.cl0 + d.cla * a
    const s = smooth(crit * 0.92, crit * 1.45, Math.abs(a))
    const post = 1.05 * Math.sin(2 * a) * (d.cla > 4.5 ? 0.85 : 1)
    let cl = lerp(lin, post, s)
    if (a < 0) cl = Math.max(cl, d.clMinus)
    return cl + this.flapCl() * (1 - s * 0.6)
  }

  flapCl () { const f = this.d.flapCl; const p = this.flapPos; return p <= 1 ? f[1] * p : lerp(f[1], f[2], p - 1) }
  flapCd () { const f = this.d.flapCd; const p = this.flapPos; return p <= 1 ? f[1] * p : lerp(f[1], f[2], p - 1) }

  alphaFor (nz, qbar) {
    const d = this.d
    return clamp((nz * this.mass * G / (Math.max(qbar, 200) * d.S) - d.cl0 - this.flapCl()) / d.cla, -12 * DEG, d.aCrit * DEG)
  }

  dragCoef (cl, a) {
    const d = this.d; const m = this.mach
    let wave = 0
    if (m > d.mdd - 0.1) wave = d.wave * smooth(d.mdd - 0.05, 1.08, m) * (m > 1.15 ? Math.pow(1.15 / m, 0.9) : 1)
    let k = d.k * (1 + 1.1 * smooth(0.95, 1.5, m))
    if (this.agl < d.span) k *= 0.65 + 0.35 * this.agl / d.span
    const over = Math.max(0, Math.abs(a) - d.aCrit * DEG * 0.8)
    return d.cd0 + wave + k * cl * cl + 2.2 * over * Math.sin(Math.abs(a)) +
      this.gearPos * d.gearCd + this.flapCd() + this.airbrakePos * d.brakeCd + (100 - this.hp) * 0.00012
  }

  thrustNow (rho) {
    const d = this.d; const m = this.mach
    const sigma = rho / RHO0
    const lapse = Math.pow(sigma, 0.75) * (1 - 0.85 * smooth(d.mmax * 0.7, d.mmax * 1.12, m))
    const dry = d.thrust * lapse * (d.ab ? 1 - 0.28 * m + 0.42 * m * m : 1 - 0.42 * m + 0.12 * m * m)
    const idle = 0.06
    let T = dry * (idle + (1 - idle) * Math.pow(this.rpm, 1.6))
    if (this.abLit > 0) {
      const wet = d.ab * lapse * (1 - 0.1 * m + 0.42 * m * m)
      T += this.abLit * (wet - dry)
    }
    return this.fuel > 0 ? T * (1 - this.engineOut) : 0
  }

  systems (dt) {
    const c = this.ctl; const d = this.d
    const want = clamp(c.throttle, 0, 1)
    // Turbojets answer slowly from idle and faster near full rpm.
    const rate = (0.35 + 1.3 * this.rpm) / d.spool * dt
    this.rpm += clamp(want - this.rpm, -rate * 1.6, rate)
    const lit = d.ab && c.ab && this.rpm > 0.93 && this.fuel > 0 ? 1 : 0
    this.abLit += clamp(lit - this.abLit, -dt * 1.4, dt * 0.7)
    this.gearPos += clamp((c.gear ? 1 : 0) - this.gearPos, -dt / 5, dt / 5)
    this.flapPos += clamp(c.flaps - this.flapPos, -dt / 2.5, dt / 2.5)
    this.airbrakePos += clamp((c.airbrake ? 1 : 0) - this.airbrakePos, -dt * 1.2, dt * 1.2)
    if (c.chute && !this.chuteLost && d.chuteCd && this.tas > 95) { this.chuteLost = true; c.chute = false }
    const burn = (d.thrust * (0.12 + 0.88 * this.rpm ** 2) * d.sfc + this.abLit * d.ab * 1.35) / 36000
    this.fuel = Math.max(0, this.fuel - burn * dt)
  }

  /** One fixed step. env: { ground(x,z), hard(x,z), wind:Vector3, rand() } */
  step (dt, env) {
    if (this.crashed) return
    this.t += dt
    this.systems(dt)
    const d = this.d; const c = this.ctl; const m = this.mass
    const air = isa(this.pos.y)
    qi.copy(this.q).invert()
    vb.copy(this.vel); if (env.wind) vb.sub(env.wind)
    vb.applyQuaternion(qi)
    const V = Math.max(vb.length(), 0.01)
    this.tas = V
    this.mach = V / air.a
    const qbar = 0.5 * air.rho * V * V
    this.ias = V * Math.sqrt(air.rho / RHO0) * 3.6
    const a = V > 4 ? Math.atan2(-vb.y, -vb.z) : 0
    const b = V > 4 ? Math.asin(clamp(vb.x / V, -1, 1)) : 0
    this.alpha = a / DEG; this.beta = b / DEG
    const ground = env.ground(this.pos.x, this.pos.z)
    this.agl = this.pos.y - ground

    // --- aerodynamic forces, body frame
    const cl = this.liftCoef(a)
    const cd = this.dragCoef(cl, a) + (c.chute && !this.chuteLost && this.onGround ? d.chuteCd * 0.45 : 0)
    const L = qbar * d.S * cl; const D = qbar * d.S * cd
    const ca = Math.cos(a); const sa = Math.sin(a)
    F.set(-qbar * d.S * 0.9 * b, L * ca + D * sa, -L * sa + D * ca)
    const aeroUp = F.y
    F.z -= this.thrustNow(air.rho)
    const crit = d.aCrit * DEG
    this.stall = V > 25 && !this.onGround ? smooth(crit * 0.95, crit * 1.25, Math.abs(a)) : 0
    this.buffet = V > 40 && !this.onGround ? Math.max(smooth(crit * 0.78, crit * 1.05, a), smooth(0.98, 1.0, this.mach) * (1 - smooth(1.0, 1.03, this.mach)) * 0.35) : 0

    // --- landing gear and airframe contact
    M.set(0, 0, 0)
    const wasGround = this.onGround
    this.wow = 0
    if (this.agl < 40) this.contact(env, m, dt)
    this.onGround = this.wow > 0
    if (this.onGround && !wasGround && this.t > 0.5) {
      this.touchdown = { sink: -this._sink, ias: this.ias, bank: this.bank, pitch: this.pitch, x: this.pos.x, z: this.pos.z, hard: env.hard(this.pos.x, this.pos.z) }
    }
    if (this.crashed) return

    // --- translation
    acc.copy(F).divideScalar(m)
    this.nz = lerp(this.nz, (aeroUp / m + (this._gearUp || 0)) / G, 0.25)
    acc.applyQuaternion(this.q)
    acc.y -= G
    // rate at which the flight path itself is turning
    path.set(0, 0, 0)
    if (V > 20) path.crossVectors(this.vel, acc).divideScalar(this.vel.lengthSq()).applyQuaternion(qi)

    // --- rotation
    const auth = clamp(V / d.vRef, 0, 1.6)
    const press = clamp(qbar / (0.5 * RHO0 * d.vRef * d.vRef), 0, 3)
    const wn = d.wn * Math.sqrt(press)
    const aim = this.alphaCommand(qbar, dt)
    const zeta = 0.75
    let pd = wn * wn * clamp(aim - a, -0.35, 0.35) - 2 * zeta * wn * (this.w.x - (this.onGround ? 0 : path.x))
    if (this.onGround) {
      // Tail force needed to lift the nose wheel, sized so it becomes possible at rotation speed.
      const need = m * G * d.gear.main[2] / d.inertia[0]
      const qr = 0.5 * RHO0 * (d.speeds.rotate / 3.6) ** 2
      pd = pd * 0.4 + need * 1.5 * (qbar / qr) * Math.max(0, c.pitch) * clamp((aim - a) / (6 * DEG), 0, 1) - this.w.x * 3
    }
    // aerodynamic pitch-down past the stall
    pd -= this.stall * 0.9 * press * Math.sign(a)

    const wy = 2.1 * Math.sqrt(press)
    const betaCmd = -c.yaw * 7 * DEG / Math.max(0.7, auth)
    const yd = -wy * wy * (b - betaCmd) - 2 * 0.6 * wy * (this.w.y - (this.onGround ? 0 : path.y))

    const eff = (1 - 0.75 * smooth(crit * 0.6, crit * 1.1, Math.abs(a))) * (0.6 + 0.4 * this.hp / 100)
    const pmax = d.roll * DEG * Math.min(1, auth) * eff
    let rollCmd = c.roll
    if (this.assist === 'easy' && Math.abs(c.roll) < 0.04 && !this.onGround) {
      const bk = this.bank
      if (Math.abs(bk) < 14 && Math.abs(this.pitch) < 40) rollCmd = clamp(-bk * 0.018, -0.2, 0.2)
    }
    const tau = 0.16 + 0.12 / Math.max(0.3, auth)
    let rd = (-rollCmd * pmax - this.w.z) / tau * Math.min(1, press * 2)
    rd += 1.6 * press * b + this.asym * press * 0.35
    if (this.stall > 0.05 && this.assist !== 'easy') {
      // wing drop: whichever wing is already slower stalls first
      const sgn = Math.sign(this.w.z + (b * 3) || 1)
      rd += sgn * this.stall * (this.assist === 'real' ? 2.6 : 1.2)
    }
    this.w.x += (pd + M.x / d.inertia[0]) * dt
    this.w.y += (yd + M.y / d.inertia[1]) * dt
    this.w.z += (rd + M.z / d.inertia[2]) * dt
    this.w.clampLength(0, 8)

    this.vel.addScaledVector(acc, dt)
    this.pos.addScaledVector(this.vel, dt)
    dq.set(this.w.x * dt / 2, this.w.y * dt / 2, this.w.z * dt / 2, 1).normalize()
    this.q.multiply(dq).normalize()
    this.updateFrame()

    if (this.pos.y < ground - 0.5 && this.agl > -400) {
      if (!this.onGround) this.crash('terrain')
    }
    if (this.ias > d.vne * 1.12) { this.overG += dt; if (this.overG > 2.5) this.damage(12 * dt) } else this.overG = 0
  }

  /** Stick to angle-of-attack: a real elevator sets the angle the aircraft wants to fly at. */
  alphaCommand (qbar, dt) {
    const d = this.d; const c = this.ctl
    const crit = d.aCrit * DEG
    const gA = this.alphaFor(d.gLimit, qbar)
    const gN = this.alphaFor(d.gNeg, qbar)
    const lim = this.assist === 'easy' ? crit * 0.8 : this.assist === 'standard' ? crit * 0.98 : crit * 1.3
    const hi = Math.min(gA >= crit ? lim : gA, lim); const lo = Math.max(gN, -crit * 0.6)
    if (c.alpha != null) return clamp(c.alpha, lo, Math.min(hi, crit * 0.93))
    let nzT = 1
    if (this.assist === 'easy') {
      const bk = Math.abs(this.bank)
      if (bk < 65) nzT = Math.cos(this.pitch * DEG) / Math.max(0.42, Math.cos(bk * DEG))
    }
    const want = this.onGround ? 1.5 * DEG : this.alphaFor(nzT, qbar)
    const tau = this.assist === 'real' ? 3.5 : 0.35
    this.trimAlpha += (want - this.trimAlpha) * Math.min(1, dt / tau)
    const t = clamp(this.trimAlpha + c.trim * DEG, lo, hi)
    return c.pitch >= 0 ? lerp(t, hi, c.pitch) : lerp(t, lo, -c.pitch)
  }

  contact (env, m, dt) {
    const d = this.d; const g = d.gear
    this._sink = Math.min(0, this.vel.y); this._gearUp = 0
    let up = 0
    if (this.gearPos > 0.95) {
      const pts = [[...g.nose, 0.18, 1], [g.main[0], g.main[1], g.main[2], 0.41, 0], [-g.main[0], g.main[1], g.main[2], 0.41, 0]]
      for (const [x, y, z, share, steer] of pts) {
        pt.set(x, y, z).applyQuaternion(this.q)
        const gy = env.ground(this.pos.x + pt.x, this.pos.z + pt.z)
        const comp = gy - (this.pos.y + pt.y)
        if (comp <= 0) continue
        // velocity of the wheel
        tmp.set(x, y, z); tmp2.crossVectors(this.w, tmp).applyQuaternion(this.q).add(this.vel)
        const K = m * G * share / 0.12; const C = 2 * 0.55 * Math.sqrt(K * m * share)
        let N = K * comp - C * tmp2.y
        if (N < 0) N = 0
        N = Math.min(N, m * G * 5 * share)
        this.wow++
        const hard = env.hard(this.pos.x + pt.x, this.pos.z + pt.z)
        if (!wheelOk(this, comp, hard)) return
        const sp = Math.hypot(tmp2.x, tmp2.z)
        // wheel axes on the ground plane
        const st = steer ? -this.ctl.yaw * clamp(1 - sp / 70, 0.06, 1) * 35 * DEG : 0
        const hd = Math.atan2(this.fwd.x, -this.fwd.z) - st
        const fx = Math.sin(hd); const fz = -Math.cos(hd)
        const vl = tmp2.x * fx + tmp2.z * fz
        const vs = tmp2.x * -fz + tmp2.z * fx
        const brake = !steer && this.ctl.brake ? 0.34 : 0
        const roll = (hard ? 0.022 : 0.11) + brake
        const Fl = -N * roll * clamp(vl / 0.6, -1, 1)
        const Fs = -N * (hard ? 0.75 : 0.5) * clamp(vs / 1.6, -1, 1)
        tmp.set(fx * Fl - fz * Fs, N, fz * Fl + fx * Fs)
        tmp.applyQuaternion(qi)
        F.add(tmp); up += tmp.y / m
        tmp2.set(x, y, z)
        M.add(tmp2.cross(tmp))
      }
    }
    this._gearUp = up
    // airframe: wing tips, tail, nose, belly
    const hl = d.length / 2; const hs = d.span / 2
    const body = [[hs, -0.2, 1], [-hs, -0.2, 1], [0, -0.3, hl * 0.95], [0, -0.7, -hl * 0.9], [0, -0.95, 1]]
    for (const [x, y, z] of body) {
      pt.set(x, y, z).applyQuaternion(this.q)
      const gy = env.ground(this.pos.x + pt.x, this.pos.z + pt.z)
      const comp = gy - (this.pos.y + pt.y)
      if (comp <= 0) continue
      if (gy < 0.6) return this.crash('water')
      const hit = -this.vel.y
      const tail = z > 2
      if (hit > 5 || (!tail && (this.tas > 110 || Math.abs(this.bank) > 25 || this.pitch < -8))) return this.crash('terrain')
      if (tail) this.tailStrike = true; else this.belly = true
      const N = Math.min(m * G * (comp / 0.1) - m * 4 * this.vel.y, m * G * 4)
      if (N <= 0) continue
      this.wow++
      const sp = Math.max(0.5, Math.hypot(this.vel.x, this.vel.z))
      tmp.set(-N * 0.45 * this.vel.x / sp, N, -N * 0.45 * this.vel.z / sp).applyQuaternion(qi)
      F.add(tmp)
      tmp2.set(x, y, z); M.add(tmp2.cross(tmp).multiplyScalar(tail ? 0.6 : 0.35))
      this.damage((tail ? 4 : 10) * dt)
    }
  }

  damage (n) {
    if (!this.alive || this.god) return
    this.hp = Math.max(0, this.hp - n)
    if (this.hp <= 0) { this.alive = false }
  }

  crash (why) { this.crashed = true; this.alive = false; this.hp = 0; this.crashReason = why; this.vel.set(0, 0, 0) }

  headingTo (p) { return Math.atan2(p.x - this.pos.x, -(p.z - this.pos.z)) / DEG }
  turnTo (deg) { return wrapPi((deg - this.heading) * DEG) / DEG }
}

function wheelOk (ac, comp, hard) {
  const sink = -ac._sink
  if (!ac.onGround) {
    if (sink > 7 || (!hard && ac.tas > 75 && sink > 4.2)) { ac.crash('hard'); return false }
    if (sink > 4.2 && !ac._bent) { ac._bent = true; ac.damage(18) }
    if (ac.gearPos < 1 && ac.gearPos > 0.95) return true
  }
  if (comp > 1.4) { ac.crash('hard'); return false }
  return true
}
