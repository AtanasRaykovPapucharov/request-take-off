import { Vector3, Quaternion } from 'three'
import { G, RHO0 } from './atmosphere.js'
import { clamp, DEG } from './math.js'

const want = new Vector3(); const dir = new Vector3(); const v = new Vector3(); const body = new Vector3()
const aim = new Vector3(); const tmp = new Vector3(); const qi = new Quaternion()

/** Turn a wished-for lift acceleration into stick movement, the way a pilot does: roll the lift vector onto it, then pull. */
export function fly (ac, accel, maxG = 6) {
  qi.copy(ac.q).invert()
  body.copy(accel).applyQuaternion(qi)
  const rollErr = Math.atan2(body.x, body.y)
  const mag = Math.hypot(body.x, body.y)
  const small = clamp(mag / 4, 0, 1)
  ac.ctl.roll = clamp(rollErr * 2.1 * small + ac.w.z * 0.42, -1, 1)
  const nz = Math.abs(rollErr) < 1.9 ? body.y / G : 0.2
  const qbar = 0.5 * RHO0 * (ac.ias / 3.6) ** 2
  ac.ctl.alpha = ac.alphaFor(clamp(nz, -0.8, maxG), qbar)
}

export function flyToward (ac, dirWorld, { gain = 1.1, maxG = 6, nose = false } = {}) {
  const V = Math.max(60, ac.vel.length())
  v.copy(nose ? ac.fwd : ac.vel).normalize()
  want.copy(dirWorld).addScaledVector(v, -dirWorld.dot(v))
  const along = dirWorld.dot(v)
  if (along < 0 && want.lengthSq() > 1e-6) want.normalize()
  want.multiplyScalar(V * gain)
  want.y += G * (1 - 0.0 * along)
  fly(ac, want, maxG)
}

export function speedHold (ac, kmh) {
  const e = kmh - ac.ias
  ac.ctl.throttle = clamp(0.62 + e * 0.012, 0, 1)
  ac.ctl.ab = e > 60
  ac.ctl.airbrake = e < -90
}

function avoidGround (ac, world, floor = 250) {
  const V = ac.vel.length()
  // height needed to recover from the present dive at 4.5 g
  const dive = clamp(-ac.vel.y / V, 0, 1)
  const need = V * V / (4.5 * G) * (1 - Math.sqrt(1 - dive * dive)) + floor + Math.max(0, -ac.vel.y) * (Math.abs(ac.bank) > 60 ? 1.6 : 0.6)
  let worst = ac.pos.y - world.ground(ac.pos.x, ac.pos.z) - need
  for (let t = 1.2; t < 9; t += 1.3) {
    const y = ac.pos.y + ac.vel.y * Math.min(t, 3)
    worst = Math.min(worst, y - world.ground(ac.pos.x + ac.vel.x * t, ac.pos.z + ac.vel.z * t) - floor * 0.6)
  }
  if (worst < 0) {
    // pull at right angles to the flight path, straight up as seen from the cockpit
    want.set(0, 1, 0).addScaledVector(ac.vel, -ac.vel.y / (V * V)).normalize().multiplyScalar(6.5 * G)
    fly(ac, want, 7)
    ac.ctl.throttle = ac.ias > 850 ? 0.3 : 1; ac.ctl.ab = false; ac.ctl.airbrake = false; ac.trigger = false
    return true
  }
  return false
}

/** Steer clear when the closest point of approach is too close. */
function avoidCollision (ac, sim) {
  for (const u of sim.units) {
    if (u === ac || u.crashed) continue
    tmp.copy(u.pos).sub(ac.pos); const R = tmp.length()
    if (R > 2600) continue
    v.copy(u.vel).sub(ac.vel); const vv = v.lengthSq(); if (vv < 1) continue
    const t = clamp(-tmp.dot(v) / vv, 0, 3)
    if (t <= 0) continue
    const miss = tmp.addScaledVector(v, t).length()
    if (miss < 65 && t < 2.6) {
      want.copy(tmp).multiplyScalar(-1); if (want.lengthSq() < 9) want.copy(ac.right)
      want.addScaledVector(ac.vel, -want.dot(ac.vel) / ac.vel.lengthSq()).normalize().multiplyScalar(6 * G); want.y += G
      fly(ac, want, 7); ac.trigger = false
      return true
    }
  }
  return false
}

/** Lead point for guns: where the target will be when the shells arrive. */
export function leadPoint (shooter, target, out) {
  const R = shooter.pos.distanceTo(target.pos)
  const vb = shooter.d.gun.v
  let t = R / vb
  for (let i = 0; i < 2; i++) {
    out.copy(target.vel).sub(shooter.vel).multiplyScalar(t).add(target.pos)
    if (target.acc) out.addScaledVector(target.acc, 0.5 * t * t)
    out.y += 0.5 * G * t * t
    t = out.distanceTo(shooter.pos) / vb
  }
  return out
}

export class Pilot {
  /** skill 0..1 */
  constructor (ac, skill, opts = {}) {
    this.ac = ac; this.skill = skill; this.mode = 'fight'; this.t = 0; this.opts = opts
    this.jink = 0; this.missileT = opts.firstMissile ?? 9; this.gunT = 0; this.wander = Math.random() * 6; this.bored = 0
    ac.assist = 'standard'
  }

  step (dt, sim) {
    const ac = this.ac
    if (!ac.alive) { ac.ctl.roll = 0.25; ac.ctl.alpha = 0; ac.ctl.throttle = 0; ac.ctl.ab = false; return }
    this.t += dt
    if (this.mode === 'route') return this.route(dt, sim)
    if (this.mode === 'follow') return this.follow(dt, sim)
    let tgt = this.target
    if (!tgt || !tgt.alive) { tgt = this.target = sim.pickTarget(ac, this.opts.prefer); this.bored = 0 }
    if (avoidGround(ac, sim.world) || avoidCollision(ac, sim)) return
    if (!tgt) { this.home = this.home || { x: 0, y: 4000, z: 0 }; return this.goto(this.home, 750) }
    const s = this.skill; const maxG = 3.6 + s * 4
    const R = ac.pos.distanceTo(tgt.pos)
    dir.copy(tgt.pos).sub(ac.pos).normalize()
    const off = Math.acos(clamp(dir.dot(ac.fwd), -1, 1)) / DEG
    // is somebody on my tail?
    const threat = sim.threatTo(ac)
    if (threat && off > 40) {
      const td = tmp.copy(threat.pos).sub(ac.pos).normalize()
      this.jink += dt
      // break into the attacker, changing plane from time to time
      dir.copy(td).applyAxisAngle(ac.fwd, Math.sin(this.jink * (0.5 + s * 0.5)) * 0.9)
      dir.y -= ac.ias < 480 ? 0.35 : 0.0
      flyToward(ac, dir.normalize(), { gain: 1.2, maxG })
      ac.ctl.throttle = 1; ac.ctl.ab = true; ac.ctl.airbrake = false
      return
    }
    if (tgt.d) leadPoint(ac, tgt, aim); else aim.copy(tgt.pos)
    if (R > 2500) aim.copy(tgt.pos)
    dir.copy(aim).sub(ac.pos).normalize()
    if (ac.ias < 420) dir.y -= 0.25 * (1 - ac.ias / 420) // unload when slow
    const close = off < 14 && R < 1800
    const wob = (1 - s) * 0.03
    dir.x += Math.sin(this.t * 1.3 + this.wander) * wob; dir.y += Math.sin(this.t * 1.7) * wob
    dir.normalize()
    flyToward(ac, dir, { gain: close ? 1.9 : 1.25, maxG, nose: close })
    // speed control
    const corner = 760
    const clos = tmp.copy(ac.vel).sub(tgt.vel).dot(dir)
    if (R < 500 && clos > 40 && off < 40) { ac.ctl.throttle = 0.2; ac.ctl.ab = false; ac.ctl.airbrake = true } else speedHold(ac, off > 50 ? corner : 860)
    if (R < 140) { dir.set(0, 1, 0).addScaledVector(ac.right, 0.5).normalize(); flyToward(ac, dir, { maxG }) }
    this.weapons(dt, sim, tgt, R, off, aim)
  }

  weapons (dt, sim, tgt, R, off, lead) {
    const ac = this.ac; const s = this.skill
    this.missileT -= dt; this.gunT -= dt
    const le = Math.acos(clamp(tmp.copy(lead).sub(ac.pos).normalize().dot(ac.fwd), -1, 1)) / DEG
    ac.trigger = le < 1.1 + s * 0.6 && R < 700 + s * 250 && this.gunT < 0
    if (ac.trigger) { this.burst = (this.burst || 0) + dt; if (this.burst > 0.8) { this.burst = 0; this.gunT = 2.6 - s * 1.6 } }
    if (ac.missiles > 0 && this.missileT < 0 && !sim.camera && sim.canLock(ac, tgt) && R > 700 && R < 4200) {
      if (sim.launch(ac, tgt)) this.missileT = 14 - s * 5
    }
  }

  goto (p, kmh) {
    const ac = this.ac
    dir.set(p.x - ac.pos.x, p.y - ac.pos.y, p.z - ac.pos.z).normalize()
    flyToward(ac, dir, { gain: 0.6, maxG: 3.5 })
    speedHold(ac, kmh)
    ac.trigger = false
  }

  route (dt, sim) {
    const pts = this.opts.route; this.i = this.i || 0
    const p = pts[this.i % pts.length]
    if (Math.hypot(p.x - this.ac.pos.x, p.z - this.ac.pos.z) < 900) this.i++
    if (!avoidGround(this.ac, sim.world, 120)) this.goto(p, p.v || 650)
  }

  follow (dt, sim) {
    const L = this.opts.leader; const o = this.opts.offset || [60, 0, 60]
    aim.set(o[0], o[1], o[2]).applyQuaternion(L.q).add(L.pos)
    const ac = this.ac; const d = aim.distanceTo(ac.pos)
    dir.copy(aim).addScaledVector(L.vel, clamp(d / 220, 0.8, 4)).sub(ac.pos).normalize()
    flyToward(ac, dir, { gain: 0.9, maxG: 5 })
    const ahead = tmp.copy(aim).sub(ac.pos).dot(L.fwd)
    speedHold(ac, L.ias + clamp(ahead * 0.5, -160, 260))
    ac.trigger = false
  }
}
