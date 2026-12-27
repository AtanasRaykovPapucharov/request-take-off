import * as THREE from 'three'
import { Sim } from '../core/sim.js'
import { makeMission } from '../missions/index.js'
import { buildAircraft, animate } from './models.js'
import { Environment, buildTarget, skyEnv, TIMES } from './environment.js'
import { Particles, Tracers } from './effects.js'
import { Cockpit } from './cockpit.js'
import { Hud } from './hud.js'
import { Input } from './input.js'
import { SimAudio } from './audio.js'
import { clamp } from '../core/math.js'

const a = new THREE.Vector3(); const b = new THREE.Vector3(); const q = new THREE.Quaternion(); const X = new THREE.Vector3(1, 0, 0); const m4 = new THREE.Matrix4()

/** Joins the headless simulation to the screen, the speakers and the pilot's hands. */
export class SimView {
  constructor ({ canvas, hud, mission, opts, settings, t, onRadio, onFinish, onState }) {
    this.settings = settings; this.cb = { onRadio, onFinish, onState }; this.quality = settings.quality
    this.sim = new Sim(makeMission(mission), opts)
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: this.quality !== 'low', powerPreference: 'high-performance' })
    this.dpr = Math.min(window.devicePixelRatio || 1, { low: 1, medium: 1.5, high: 2 }[this.quality]); r.setPixelRatio(this.dpr)
    r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.autoClear = false
    const T = TIMES[this.sim.time]; r.toneMappingExposure = T.exp; r.shadowMap.enabled = this.quality !== 'low'; r.shadowMap.type = THREE.PCFSoftShadowMap
    this.scene = new THREE.Scene(); this.scene.environment = skyEnv(r, this.sim.time); this.scene.environmentIntensity = T.night ? 0.15 : 0.45
    this.env = new Environment(this.scene, this.sim.world, this.sim.time, this.quality)
    this.cam = new THREE.PerspectiveCamera(62, 1, 1.2, 60000); this.cam.rotation.order = 'YXZ'
    this.fx = new Particles(this.scene, this.quality === 'low' ? 700 : 1600); this.tr = new Tracers(this.scene)
    this.models = new Map(); this.msl = new Map(); this.flr = []
    this.cockpit = new Cockpit(this.sim.player.type, T, this.env.sun, this.scene.environment)
    this.ccam = new THREE.PerspectiveCamera(62, 1, 0.02, 20)
    for (const s of this.sim.targets) { s.mesh = buildTarget(s); this.scene.add(s.mesh) }
    this.hud = new Hud(hud, t); this.input = new Input((n) => this.action(n)); this.audio = new SimAudio(settings.volume)
    this.mode = settings.view || 'cockpit'; this.black = 0; this.red = 0; this.shake = 0; this.paused = true; this.t = 0; this.frame = 0; this.slow = 0; this.look = { x: 0, y: 0 }
    this.cp = new THREE.Vector3(); this.cq = new THREE.Quaternion(); this.cq.copy(this.sim.player.q); this.first = true
    const p = this.sim.player.pos; this.env.prime(p.x, p.z)
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(canvas.parentElement); this.resize()
    this.loop = this.loop.bind(this); this.last = performance.now(); this.raf = requestAnimationFrame(this.loop)
    this.vis = () => { if (document.hidden && !this.paused) this.action('pause') }; document.addEventListener('visibilitychange', this.vis)
  }

  resize () {
    const el = this.r.domElement.parentElement; const w = Math.max(2, el.clientWidth); const h = Math.max(2, el.clientHeight)
    this.r.setSize(w, h, false); this.cam.aspect = this.ccam.aspect = w / h
    this.fov = w / h < 0.8 ? 74 : w / h > 1.9 ? 54 : 62; this.cam.fov = this.ccam.fov = this.fov; this.cam.updateProjectionMatrix(); this.ccam.updateProjectionMatrix()
    this.hud.resize(w, h, Math.min(2, window.devicePixelRatio || 1)); this.h = h
  }

  start () { this.paused = false; this.last = performance.now(); this.audio.resume(); this.cb.onState?.({ paused: false }) }

  action (n) {
    const p = this.sim.player; const c = p.ctl; const s = this.sim
    if (n === 'pause') { this.paused = !this.paused; this.cb.onState?.({ paused: this.paused }); return }
    if (this.paused) return
    if (n === 'gear') { if (!p.onGround) { c.gear = !c.gear; this.audio.hit(0.5, 260, 0.4) } } else if (n === 'flaps') { c.flaps = (c.flaps + 1) % 3; this.audio.beep(240, 0.12, 0.03) } else if (n === 'brake') c.brake = !c.brake
    else if (n === 'airbrake') c.airbrake = !c.airbrake
    else if (n === 'chute') { if (p.d.chuteCd && !p.chuteLost) c.chute = !c.chute } else if (n === 'view') { const L = ['cockpit', 'chase', 'padlock']; let i = L.indexOf(this.mode) + 1; if (L[i % 3] === 'padlock' && !(s.target || s.mark)) i++; this.mode = L[i % 3]; this.first = true } else if (n === 'target') s.cycleTarget()
    else if (n === 'missile') { const r = s.fireMissile(); if (r === 'nolock') this.audio.beep(180, 0.15, 0.06, 'square') } else if (n === 'flare') { if (s.dropFlare(p)) this.audio.hit(0.25, 900, 0.35) } else if (n === 'photo') { if (s.photo() !== null) { this.audio.shutter(); this.hud.photo = 1 } }
    this.cb.onState?.({})
  }

  events () {
    for (const e of this.sim.events) {
      if (e.type === 'radio') { this.audio.radio(); this.cb.onRadio?.(e) } else if (e.type === 'explosion') { this.fx.burst(e.pos, e.size, e.ground); this.audio.boom(e.size, e.pos.distanceTo(this.cam.position)); if (e.unit && e.ground) { const m = this.models.get(e.unit); if (m) m.visible = false } if (e.pos.distanceTo(this.sim.player.pos) < 60) this.shake = 1 } else if (e.type === 'spark') this.fx.spawn(e.pos, null, { life: 0.25, size: 2.6, grow: 4, color: [1, 0.8, 0.4], alpha: 0, glow: 1 })
      else if (e.type === 'dust') this.fx.spawn(e.pos, null, { life: 0.8, size: 2, grow: 5, color: [0.5, 0.44, 0.34], alpha: 0.4 })
      else if (e.type === 'hurt') { this.shake = Math.min(1, this.shake + 0.35); this.audio.hit(0.18, 420, 0.8) } else if (e.type === 'launch' && e.own === this.sim.player) this.audio.whoosh()
      else if (e.type === 'finish') this.end = this.t + (this.sim.result.data.crashed ? 3.2 : 2.6)
    }
    this.sim.events.length = 0
  }

  syncUnits (dt) {
    const s = this.sim
    for (const u of s.units) {
      let m = this.models.get(u)
      if (!m) { m = buildAircraft(u.type, u === s.player && u.type !== 'l39' ? { number: s.opts.call } : {}); m.traverse((o) => { if (o.isMesh && this.quality !== 'high' && u !== s.player) o.castShadow = false }); this.models.set(u, m); this.scene.add(m) }
      m.position.copy(u.pos); m.quaternion.copy(u.q); animate(m, u, this.t, dt)
      if (u.crashed) { m.visible = false; if (this.frame % 5 === 0) this.fx.spawn(u.pos, null, { life: 6, size: 9, grow: 4, color: [0.06, 0.06, 0.06], alpha: 0.6, rise: 5, drag: 0.3 }); continue }
      const o = m.userData
      if (u.d) {
        // damage smoke, wing-tip vapour and dust of touchdown
        const near = u.pos.distanceTo(this.cam.position) < 5000
        if (u.hp < 55 && near) this.fx.spawn(a.copy(u.pos).addScaledVector(u.fwd, -5), b.copy(u.vel).multiplyScalar(0.15), { life: 2.6, size: 1.6, grow: 4, color: u.alive ? [0.35, 0.35, 0.36] : [0.05, 0.05, 0.05], alpha: 0.5 })
        if (!u.alive && near) this.fx.spawn(a.copy(u.pos).addScaledVector(u.fwd, -3), b.copy(u.vel).multiplyScalar(0.5), { life: 0.5, size: 3, grow: 4, color: [1, 0.5, 0.15], alpha: 0.1, glow: 1 })
        if (u.nz > 4.6 && u.pos.y < 6000 && near && (u !== s.player || this.mode !== 'cockpit')) for (const tp of o.tips) this.fx.spawn(a.set(...tp).applyQuaternion(u.q).add(u.pos), null, { life: 0.45, size: 0.4, grow: 0.8, color: [1, 1, 1], alpha: clamp((u.nz - 4.6) * 0.18, 0, 0.5) })
        if (u.firing && near) this.fx.spawn(a.copy(u.pos).addScaledVector(u.fwd, 5).addScaledVector(u.up, -0.8), u.vel, { life: 0.06, size: 1.6, grow: 2, color: [1, 0.8, 0.45], alpha: 0, glow: 1 })
        if (u.touchdown && !u._puff && u.onGround) { u._puff = 1; for (let i = 0; i < 14; i++) this.fx.spawn(a.copy(u.pos).addScaledVector(u.right, i % 2 ? 1.3 : -1.3).addScaledVector(u.up, -1.5), b.set(Math.random() - 0.5, Math.random(), Math.random() - 0.5).multiplyScalar(4), { life: 1.6, size: 1.5, grow: 3, color: [0.8, 0.8, 0.82], alpha: 0.4 }) }
        if (u.chuteLost === false && u.ctl.chute && u.onGround && u.d.chuteCd && u.tas > 8) { if (!u._ch) { u._ch = new THREE.Mesh(new THREE.SphereGeometry(2.6, 20, 10, 0, Math.PI * 2, 0, 1.25).rotateX(Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#e9e4d4', side: THREE.DoubleSide })); this.scene.add(u._ch) } u._ch.visible = true; u._ch.position.copy(u.pos).addScaledVector(u.fwd, -19).addScaledVector(u.up, 0.8); u._ch.quaternion.copy(u.q) } else if (u._ch) u._ch.visible = false
      }
    }
    // missiles and flares
    for (const x of s.missiles) {
      let g = this.msl.get(x)
      if (!g) { g = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.4, 8).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#eee' })); this.msl.set(x, g); this.scene.add(g) }
      g.position.copy(x.pos); g.lookAt(a.copy(x.pos).add(x.vel))
      if (x.boost && !this.paused) { const n = 3; for (let i = 0; i < n; i++) this.fx.spawn(a.copy(x.pos).addScaledVector(x.vel, -i / n * dt), null, { life: 3.2, size: 0.9, grow: 1.4, color: [0.9, 0.9, 0.92], alpha: 0.42 }); this.fx.spawn(x.pos, x.vel, { life: 0.07, size: 3.2, grow: 0, color: [1, 0.72, 0.36], alpha: 0, glow: 1.2 }) }
    }
    for (const [x, g] of this.msl) if (!s.missiles.includes(x)) { this.scene.remove(g); this.msl.delete(x) }
    for (const f of s.flares) { this.fx.spawn(f.pos, null, { life: 0.12, size: 5, grow: 0, color: [1, 0.85, 0.6], alpha: 0, glow: 1.4 }); if (this.frame % 2) this.fx.spawn(f.pos, null, { life: 2, size: 0.8, grow: 1.4, color: [0.85, 0.85, 0.85], alpha: 0.35 }) }
  }

  camera (dt) {
    const p = this.sim.player; const c = this.cam; const m = this.models.get(p); const o = m.userData
    this.shake = Math.max(0, this.shake - dt * 1.6)
    const sh = (p.buffet * 0.35 + this.shake * 0.9 + (p.onGround ? Math.min(0.16, p.tas / 500) : 0)) * (this.settings.shake === false ? 0 : 1)
    const j = (f) => (Math.sin(this.t * f) + Math.sin(this.t * f * 1.7 + 1)) * 0.5 * sh
    const inside = this.mode === 'cockpit' && !p.crashed; m.visible = !p.crashed
    for (const x of o.pilot) x.visible = !inside
    if (this.inside !== inside) { this.inside = inside; m.traverse((x) => { if (x.material === o.kit.glass) x.visible = !inside }) }
    if (inside) {
      const tilt = this.h > this.r.domElement.parentElement.clientWidth ? -0.16 : -0.12
      a.set(...o.eye).applyQuaternion(p.q); c.position.copy(p.pos).add(a).addScaledVector(p.up, j(37) * 0.02)
      q.setFromAxisAngle(X, tilt + clamp(-(p.nz - 1) * 0.006, -0.05, 0.02) + j(41) * 0.008); c.quaternion.copy(p.q).multiply(q)
      if (this.look.x || this.look.y) c.quaternion.multiply(q.setFromEuler(new THREE.Euler(this.look.y, this.look.x, 0, 'YXZ')))
      this.ccam.quaternion.copy(p.q).invert().multiply(c.quaternion); this.ccam.position.set(j(33) * 0.004, clamp(-(p.nz - 1) * 0.006, -0.03, 0.02), 0)
    } else if (this.mode === 'padlock' && (this.sim.target || this.sim.mark) && !p.crashed) {
      const t = (this.sim.target && this.sim.target.alive ? this.sim.target : this.sim.mark || this.sim.target); a.copy(t.pos).sub(p.pos).normalize()
      b.copy(p.pos).addScaledVector(a, -24).addScaledVector(p.up, 6); this.cp.lerp(b, this.first ? 1 : 1 - Math.exp(-dt * 14)); this.cp.addScaledVector(p.vel, this.first ? 0 : 0)
      c.position.copy(b); m4.lookAt(c.position, t.pos, a.set(0, 1, 0).lerp(p.up, 0.4)); q.setFromRotationMatrix(m4); this.cq.slerp(q, this.first ? 1 : 1 - Math.exp(-dt * 7)); c.quaternion.copy(this.cq)
    } else {
      this.cq.slerp(p.q, this.first ? 1 : 1 - Math.exp(-dt * 5.5)); const back = p.d.length * 1.55
      a.set(0, p.d.length * 0.3, back).applyQuaternion(this.cq); c.position.copy(p.pos).add(a); const g = this.sim.world.ground(c.position.x, c.position.z) + 1.4; if (c.position.y < g) c.position.y = g
      if (p.crashed) { a.set(Math.sin(this.t * 0.2) * 60, 26, Math.cos(this.t * 0.2) * 60); c.position.copy(p.pos).add(a); c.lookAt(p.pos) } else { b.copy(p.pos).addScaledVector(p.fwd, 40).addScaledVector(p.up, 2); m4.lookAt(c.position, b, a.set(0, 1, 0).applyQuaternion(this.cq)); c.quaternion.setFromRotationMatrix(m4) }
      c.position.addScaledVector(p.up, j(35) * 0.12)
    }
    this.first = false
    // vision under load: grey-out builds slowly, recovers slowly
    const hard = { easy: 0, standard: 0.55, real: 1 }[this.sim.opts.assist]
    const over = p.crashed ? 0 : clamp((p.nz - 6.2) / 2.8, 0, 1) * hard; this.black += (over - this.black) * Math.min(1, dt * (over > this.black ? 0.5 : 0.9)); this.red += (clamp((-p.nz - 1.4) / 2, 0, 1) * hard - this.red) * Math.min(1, dt)
  }

  loop (now) {
    this.raf = requestAnimationFrame(this.loop)
    if (this.manual) return
    this.tick(Math.min(0.1, (now - this.last) / 1000)); this.last = now
  }

  /** One frame. Also called directly by the tests. */
  tick (dt) {
    const s = this.sim; const p = s.player; this.frame++
    if (!this.paused) {
      this.t += dt; const I = this.input.read(dt, p, this.settings); if (!p.pilot) Object.assign(s.input, I)
      s.update(dt); this.events()
      const mk = s.target || s.mark; s.markBearing = mk ? Math.atan2(mk.pos.x - p.pos.x, -(mk.pos.z - p.pos.z)) * 180 / Math.PI : null
      if (s.guide && s.world.runway) { const d = -s.world.runway.length / 2 - s.world.toRunway(p.pos.x, p.pos.z).along; if (this.pd > 4000 && d <= 4000) this.audio.bell(3); if (this.pd > 1000 && d <= 1000) this.audio.bell(6); this.pd = d }
    }
    this.syncUnits(this.paused ? 0 : dt); this.camera(this.paused ? 0 : dt)
    if (!this.paused) this.fx.update(dt, this.h / Math.tan(this.fov * Math.PI / 360) / 2 * this.r.getPixelRatio()); this.tr.update(s.bullets)
    for (const t of s.targets) if (t.mesh.userData.spin) t.mesh.userData.spin.rotation.y += dt
    this.env.update(this.cam, p.pos, this.t)
    this.r.clear(); this.r.render(this.scene, this.cam)
    if (this.mode === 'cockpit' && !p.crashed) { this.cockpit.update(p, s, this.t); this.r.clearDepth(); this.r.render(this.cockpit.scene, this.ccam) }
    this.cam.updateMatrixWorld(); this.hud.draw(s, this.cam, this, { aids: this.settings.aids })
    this.audio.update(s, this.mode === 'cockpit', this.paused)
    if (this.frame % 6 === 0) this.cb.onState?.({})
    if (this.end && this.t > this.end && !this.done) { this.done = true; this.paused = true; this.audio.update(s, true, true); this.cb.onFinish?.(s.result) }
    // keep the frame rate: lower the internal resolution on weak graphics
    if (dt > 0.034) this.slow++; else this.slow = Math.max(0, this.slow - 0.5)
    if (this.slow > 40 && this.r.getPixelRatio() > 0.6) { this.slow = 0; this.r.setPixelRatio(Math.max(0.6, this.r.getPixelRatio() * 0.8)); this.resize() }
  }

  dispose () {
    cancelAnimationFrame(this.raf); this.ro.disconnect(); this.input.dispose(); this.audio.close(); document.removeEventListener('visibilitychange', this.vis)
    this.scene.traverse((o) => { o.geometry?.dispose?.() }); this.cockpit.scene.traverse((o) => { o.geometry?.dispose?.() }); this.r.dispose(); this.r.forceContextLoss?.()
  }
}
