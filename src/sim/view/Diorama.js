import * as THREE from 'three'
import { makeWorld } from '../core/world.js'
import { AIRCRAFT } from '../core/aircraft-data.js'
import { Environment, skyEnv, TIMES } from './environment.js'
import { buildAircraft, animate } from './models.js'
import { Particles } from './effects.js'
import { rng } from '../core/math.js'

/** Living pictures for the pages of the book. Three kinds of set: airfield, sky and interior. */
const S = (time, kind, o) => ({ set: 'sky', time, kind, ...o })
const F = (time, type, o) => ({ set: 'field', time, type, ...o })
const SCENES = {
  field_morning: F('morning', 'l39', { shot: 'wide' }), field_day: F('day', 'l39', { shot: 'wide' }), field_dusk: F('dusk', 'l39', { shot: 'wide' }), field_night: F('night', 'l39', { shot: 'wide' }),
  field_morning_l39: F('morning', 'l39'), field_day_l39: F('day', 'l39'), field_dusk_l39: F('dusk', 'l39'), night_apron: F('night', 'mig21', { shot: 'low' }), dawn_apron: F('dawn', 'mig21', { shot: 'low' }),
  field_day_mig21: F('day', 'mig21'), field_dusk_mig21: F('dusk', 'mig21'), field_night_mig21: F('night', 'mig21'), field_morning_mig21: F('morning', 'mig21'), field_night_mig29: F('night', 'mig29'), field_dawn_mig29: F('dawn', 'mig29', { shot: 'low' }),
  field_day_flypast: F('day', 'mig21', { shot: 'wide', flypast: 'mig21' }), base_fire: F('dawn', 'mig21', { fire: true, shot: 'low' }),
  hangar_l39: { set: 'hangar', type: 'l39' }, hangar_mig21: { set: 'hangar', type: 'mig21' }, hangar_mig29: { set: 'hangar', type: 'mig29' },
  cell: { set: 'room', lamp: '#ffd9a0' }, darkroom: { set: 'room', lamp: '#ff2a1a' }, office: { set: 'room', lamp: '#ffe9c8', desk: true },
  sky_an2: S('morning', 'plain', { y: 800, v: 50, a: [['an2', 0, 0, 0]] }), sky_canopy: S('day', 'plain', { y: 600, v: 6, chute: 2 }), sea_canopy: S('dawn', 'islands', { y: 260, v: 5, chute: 1 }),
  sky_l39: S('day', 'plain', { y: 2500, a: [['l39', 0, 0, 0]], roll: true }), sky_low: S('day', 'islands', { y: 70, a: [['mig21', 0, 0, 0]], low: true }), sky_mig21: S('day', 'plain', { y: 3600, a: [['mig21', 0, 0, 0], ['mig21', 34, -3, 30]] }),
  sky_high: S('day', 'plain', { y: 11500, a: [['f1', 0, 0, 0]] }), sky_dawn: S('dawn', 'coast', { y: 3400, a: [['mig21', 0, 0, 0]] }), sky_airliner: S('dawn', 'coast', { y: 3600, a: [['airliner', 0, 0, 0], ['mig21', -34, -2, -9]], far: 1.9 }),
  sky_dogfight: S('dusk', 'coast', { y: 2600, a: [['mig21', 0, 0, 0], ['f1', 26, 7, 62]], roll: true, smoke: true }), sky_mig29: S('dusk', 'islands', { y: 2200, a: [['mig29', 0, 0, 0], ['mig29', 36, 2, 34]] }), sky_dusk: S('dusk', 'islands', { y: 900, a: [['mi17', 0, 0, 0]], v: 45 }),
  sky_night_mig29: S('night', 'coast', { y: 1500, a: [['mig29', 0, 0, 0], ['mig29', 38, 0, 10]], smoke: true }), sky_karvel: S('dawn', 'coast', { y: 5200, a: [['mig29', 0, 0, 0], ['f1', -32, 1, -12]] }),
  menu: F('dawn', 'mig21', { shot: 'hero' }), epilogue: F('day', 'mig21', { shot: 'up', flypast: 'mig29' })
}
const v = new THREE.Vector3()

export class Diorama {
  constructor (canvas, quality) {
    this.q = quality; const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: quality !== 'low', powerPreference: 'low-power' })
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality === 'high' ? 1.75 : quality === 'low' ? 0.8 : 1.25)); r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.shadowMap.enabled = quality !== 'low'; r.shadowMap.type = THREE.PCFSoftShadowMap
    this.cam = new THREE.PerspectiveCamera(42, 1, 0.5, 60000); this.t = 0; this.actors = []; this.run = true; this.frame = 0
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(canvas.parentElement); this.resize(); this.last = performance.now()
    this.loop = this.loop.bind(this); this.raf = requestAnimationFrame(this.loop)
    this.io = new IntersectionObserver((e) => { this.visible = e[0].isIntersecting }); this.io.observe(canvas); this.visible = true
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  }

  resize () { const p = this.r.domElement.parentElement; const w = Math.max(2, p.clientWidth); const h = Math.max(2, p.clientHeight); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.fov = w / h < 0.9 ? 58 : 42; this.cam.updateProjectionMatrix(); this.h = h; this.dirty = true }

  show (name) {
    if (this.name === name) return
    this.name = name; const c = this.c = SCENES[name] || SCENES.field_day; const env = c.set === 'field' ? (c.type === 'l39' ? 'plain' : 'coast') : c.kind
    const key = c.set + env + c.time + (c.set === 'hangar' || c.set === 'room' ? name : '')
    for (const a of this.actors) this.scene.remove(a.m); this.actors = []; this.t = 0; this.dirty = true
    if (key !== this.key) {
      this.scene?.traverse((o) => o.geometry?.dispose?.()); this.scene = new THREE.Scene(); this.env = null; this.key = key; this.fx = null; this.flood = null
      if (c.set === 'hangar') this.hangar(c); else if (c.set === 'room') this.room(c); else {
        const T = TIMES[c.time]; this.scene.environment = skyEnv(this.r, c.time); this.scene.environmentIntensity = T.night ? 0.2 : 0.45; this.r.toneMappingExposure = T.exp
        this.world = makeWorld(env); this.env = new Environment(this.scene, this.world, c.time, this.q === 'high' ? 'medium' : 'low'); this.fx = new Particles(this.scene, 500)
        if (this.q !== 'low') { this.env.light.castShadow = true; this.env.light.shadow.mapSize.set(1024, 1024); const k = this.env.light.shadow.camera; k.left = k.bottom = -30; k.right = k.top = 30; k.near = 10; k.far = 900; k.updateProjectionMatrix(); this.env.light.shadow.bias = -0.0008; this.env.light.shadow.normalBias = 0.05 }
      }
    }
    if (c.set === 'field') this.field(c); else if (c.set === 'sky') this.sky(c)
    this.warm = 1
    if (this.env) { const o = this.org; this.env.prime(o.x, o.z) }
  }

  add (type, pos, ry = 0, st = {}) {
    const m = buildAircraft(type); m.position.copy(pos); m.rotation.y = ry; this.scene.add(m)
    const d = AIRCRAFT[type]; const ac = { ctl: d ? { pitch: 0, roll: 0, yaw: 0, alpha: null } : null, nz: 1, flapPos: 0, gearPos: 0, abLit: 0, rpm: 0.7, engineOut: 0, d, missiles: 9, ...st }
    const a = { m, ac, p: pos.clone(), ry }; this.actors.push(a); return a
  }

  burn (f) {
    const j = (k) => (Math.random() - 0.5) * k
    this.fx.spawn(v.set(f.x + j(8), f.y, f.z + j(8)), { x: 0, y: 6, z: 0 }, { life: 1, size: 5, grow: 2, color: [1, 0.42, 0.1], alpha: 0.1, glow: 1, drag: 0.3 })
    if (this.frame % 2) this.fx.spawn(v.set(f.x + j(5), f.y + 6, f.z + j(5)), { x: 3, y: 8, z: 1 }, { life: 7, size: 6, grow: 3.6, color: [0.06, 0.055, 0.055], alpha: 0.5, drag: 0.1 })
  }

  local (x, y, z) { const w = this.world; const p = w.fromRunway(-z, x); return new THREE.Vector3(p.x, w.runway.elev + y, p.z) }

  field (c) {
    const hd = -this.world.runway.heading * Math.PI / 180; const n = c.type === 'mig29' ? 5 : 7; const h = { l39: 1.62, mig21: 1.83, mig29: 2.08 }[c.type]; const gap = c.type === 'mig29' ? 17 : 13
    for (let i = 0; i < n; i++) this.add(c.type, this.local(342, h, 860 - i * gap), hd + Math.PI / 2, { gearPos: 1, rpm: 0 }).m.userData.lights.forEach((l) => { l.visible = false })
    this.org = this.local(342, 0, 860); this.shot = c.shot || 'stand'
    if (TIMES[c.time].night && !this.flood) { // apron floodlights
      this.flood = [[318, 13, 872, 850], [322, 12, 815, 800], [372, 12, 845, 450]].map(([x, y, z, I]) => { const l = new THREE.PointLight('#ffd9a0', I, 95, 1.9); l.position.copy(this.local(x, y, z)); this.scene.add(l); return l })
    }
    if (c.flypast) for (const [i, o] of [[0, 0], [22, 20], [-22, 20]].entries()) { const a = this.add(c.flypast, this.local(0, 0, 0), 0); a.fly = o; a.i = i }
    if (c.fire) this.fires = [this.local(322, 0.5, 806), this.local(384, 1, 800), this.local(352, 1, 742)]; else this.fires = null
  }

  sky (c) {
    this.org = new THREE.Vector3(c.kind === 'islands' ? -13500 : 0, c.y, c.kind === 'islands' ? 0 : 6000); this.v = c.v || 210; this.fires = null
    for (const [type, x, y, z] of c.a || []) { const a = this.add(type, new THREE.Vector3(x, y, z)); a.off = new THREE.Vector3(x, y, z); a.ac.abLit = c.smoke ? 0.8 : 0 }
    for (let i = 0; i < (c.chute || 0); i++) {
      const g = new THREE.Group(); const cn = new THREE.Mesh(new THREE.SphereGeometry(4, 32, 12, 0, Math.PI * 2, 0, 1.2).scale(1, 0.8, 1), new THREE.MeshStandardMaterial({ color: '#f1efe6', roughness: 0.9, side: THREE.DoubleSide })); cn.castShadow = true; g.add(cn)
      const pts = []; for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; pts.push(Math.cos(a) * 3.7, 1.2, Math.sin(a) * 3.7, 0, -5.4, 0) } const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); g.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: '#cfcdbf' })))
      const man = new THREE.Group(); man.position.y = -6.2; const mt = (col) => new THREE.MeshStandardMaterial({ color: col, roughness: 0.8 }); const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.6, 4, 12), mt('#4d5f47')); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 12), mt('#eceee9')); hd.position.y = 0.68; man.add(b, hd); for (const s of [1, -1]) { const l = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.65, 3, 8), mt('#3a4736')); l.position.set(s * 0.14, -0.75, 0.05); const ar = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.6, 3, 8), mt('#4d5f47')); ar.position.set(s * 0.3, 0.6, 0); ar.rotation.z = -s * 0.25; man.add(l, ar) } g.add(man)
      this.scene.add(g); this.actors.push({ m: g, ac: { ctl: null }, off: new THREE.Vector3(i * 26, i * -9, i * -24), chute: true, p: new THREE.Vector3() })
    }
  }

  hangar (c) {
    const s = this.scene; s.background = new THREE.Color('#0d1c1d'); s.fog = new THREE.Fog('#0d1c1d', 22, 60); s.environment = skyEnv(this.r, 'day'); s.environmentIntensity = 0.28; this.r.toneMappingExposure = 1.1
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(120, 120).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#5b6a68', roughness: 0.42, metalness: 0.1 })); const h = { l39: -1.55, mig21: -1.75, mig29: -2 }[c.type]; fl.position.y = h; fl.receiveShadow = true; s.add(fl)
    for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.TorusGeometry(17, 0.35, 8, 40, Math.PI), new THREE.MeshStandardMaterial({ color: '#2f4d4c', roughness: 0.7 })); b.position.set(0, h, -16 + i * 9); s.add(b) }
    s.add(new THREE.HemisphereLight('#bfe0dc', '#1b2a2a', 0.5))
    for (const [x, y, z, I, col] of [[8, 11, -7, 900, '#fff1d6'], [-9, 10, 4, 520, '#cfeae6'], [0, 12, 10, 380, '#ffdcae']]) { const l = new THREE.SpotLight(col, I, 45, 0.62, 0.7); l.position.set(x, y, z); l.castShadow = x === 8 && this.q !== 'low'; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -0.0005; s.add(l, l.target) }
    const a = this.add(c.type, new THREE.Vector3(0, 0, 0), 0.6, { gearPos: 1, rpm: 0 }); a.still = true
  }

  room (c) {
    const s = this.scene; s.background = new THREE.Color('#0b0c0c'); s.fog = null; this.r.toneMappingExposure = 1.2; const r = rng(8)
    const M = (color, o) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...o }); const add = (g, m, x, y, z, ry = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = o.receiveShadow = true; s.add(o); return o }
    add(new THREE.BoxGeometry(9, 0.1, 9), M('#4a4640'), 0, -0.05, 0); add(new THREE.BoxGeometry(9, 5, 0.1), M('#5b6a63'), 0, 2.5, -2.6); add(new THREE.BoxGeometry(0.1, 5, 9), M('#53615a'), -3.4, 2.5, 0); add(new THREE.BoxGeometry(9, 1.2, 0.04), M('#2f7f7b'), 0, 0.6, -2.52)
    add(new THREE.BoxGeometry(2.6, 0.08, 1.2), M('#6d4c33'), 0, 0.86, -0.7); for (const x of [-1.2, 1.2]) for (const z of [-1.2, -0.2]) add(new THREE.BoxGeometry(0.08, 0.86, 0.08), M('#4e3624'), x, 0.43, z)
    for (let i = 0; i < 7; i++) { const p = add(new THREE.BoxGeometry(0.34, 0.006, 0.24), M('#e9ece6'), -0.8 + i * 0.27, 0.905 + i * 0.002, -0.75 + r() * 0.35, r() - 0.5); void p }
    add(new THREE.CylinderGeometry(0.05, 0.045, 0.12, 20), M('#cfe3df', { roughness: 0.1, transparent: true, opacity: 0.6 }), 0.9, 0.96, -0.45); if (c.desk) { add(new THREE.BoxGeometry(0.26, 0.2, 0.02), M('#6d4c33'), -0.95, 1.0, -0.85, 0.4); add(new THREE.BoxGeometry(0.32, 0.1, 0.24), M('#141617'), 0.55, 0.95, -0.95, -0.3) }
    add(new THREE.CylinderGeometry(0.02, 0.02, 1.8, 6), M('#111'), 0, 3.6, -0.6); const sh = add(new THREE.ConeGeometry(0.42, 0.28, 28, 1, true), M('#1f4a48', { side: THREE.DoubleSide }), 0, 2.62, -0.6); sh.castShadow = false
    const l = new THREE.SpotLight(c.lamp, 46, 9, 1.0, 0.6); l.position.set(0, 2.55, -0.6); l.target.position.set(0, 0, -0.6); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); s.add(l, l.target); this.lamp = l; const b = new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 10), new THREE.MeshBasicMaterial({ color: c.lamp })); b.position.set(0, 2.5, -0.6); s.add(b); s.add(new THREE.HemisphereLight(c.lamp, '#1a2422', 0.75)); this.org = new THREE.Vector3()
  }

  tick (dt) {
    const c = this.c; if (!c) return
    if (this.reduced) dt = this.dirty ? 0.016 : 0
    this.t += dt; const t = this.t; const cam = this.cam; this.frame++
    if (c.set === 'field') {
      const sway = Math.sin(t * 0.06)
      const P = { stand: [[320, 2.6, 878], [346, 1.7, 851]], low: [[325, 0.75, 873], [344, 2.4, 846]], wide: [[318, 2.1, 889], [349, 4.8, 838]], hero: [[324.5, 1.15, 871.5], [343, 3.4, 849]], up: [[330, 1.2, 880], [310, 40, 760]] }[this.shot]
      cam.position.copy(this.local(P[0][0] + sway * 1.6, P[0][1] + Math.sin(t * 0.09) * 0.12, P[0][2] - sway * 2.4)); cam.up.set(0, 1, 0); const drop = this.shot === 'hero' && cam.aspect < 0.95 ? 10.5 : 0; cam.lookAt(this.local(P[1][0], P[1][1] - drop, P[1][2]))
      for (const a of this.actors) if (a.fly) { const k = ((t * 0.05 + 0.25) % 1); const hd = -this.world.runway.heading * Math.PI / 180; const q = this.shot === 'up' ? [-900 + k * 2400 + a.fly[1], 520, 300 - k * 900 + a.fly[0]] : [300 + a.fly[0], 95, 1500 - k * 2600 + a.fly[1]]; a.m.position.copy(this.local(...q)); a.m.rotation.set(0, hd + (this.shot === 'up' ? -1.2 : 0), 0); if (this.frame % 2 === 0) this.fx.spawn(v.set(0, 0, 9).applyQuaternion(a.m.quaternion).add(a.m.position), null, { life: 7, size: 2, grow: 1.1, color: [1, 1, 1], alpha: 0.35 }) }
      if (this.fires && dt) for (const f of this.fires) this.burn(f)
      this.env.update(cam, this.org, t)
    } else if (c.set === 'sky') {
      const R = 9000; const a0 = t * this.v / R; const isl = c.kind === 'islands'; const o = this.org; const ang = isl ? 0.5 * Math.sin(a0 * 0.6) : a0
      const x = isl ? o.x + ((t * this.v) % 9000) : o.x + R * Math.sin(a0); const z = isl ? o.z + 700 * Math.sin(t * 0.05) : o.z - R * (1 - Math.cos(a0)) * 0.6; const hd = isl ? -Math.PI / 2 : -Math.PI / 2 + a0 * 0.8; const base = new THREE.Vector3(x, c.y, z); void ang
      const q = new THREE.Quaternion().setFromAxisAngle(v.set(0, 1, 0), hd); const main = this.actors[0]
      this.actors.forEach((a, i) => {
        const bob = Math.sin(t * 0.7 + i * 2) * 0.7; a.m.position.copy(a.off).applyQuaternion(q).add(base); a.m.position.y += bob + (a.chute ? -((t * 2.2) % 200) * 0.25 : 0)
        const roll = c.roll ? Math.sin(t * 0.28 + i) * 0.9 : Math.sin(t * 0.33 + i * 1.7) * 0.1; a.m.quaternion.copy(q).multiply(new THREE.Quaternion().setFromAxisAngle(v.set(0, 0, 1), a.chute ? Math.sin(t * 0.8 + i) * 0.09 : roll)); if (a.ac.ctl) a.ac.ctl.roll = Math.cos(t * 0.33) * 0.3
        if (c.smoke && i === 0 && this.frame % 2 === 0) this.fx.spawn(v.set(0, 0, 8).applyQuaternion(a.m.quaternion).add(a.m.position), null, { life: 3, size: 1.6, grow: 3, color: [0.2, 0.2, 0.2], alpha: 0.4 })
      })
      const f = (c.far || 1) * ({ airliner: 1.2, mi17: 0.95, an2: 0.75 }[c.a?.[0]?.[0]] || 1); const o2 = t * 0.05 + 2.45; const two = c.a?.length > 1; const slim = cam.aspect < 0.95; const aim = cam.aspect < 1.5 ? 0.09 : 0.3; const D = c.chute ? 17 : (two ? 27 : slim ? 24 : 19) * f
      cam.position.set(Math.sin(o2) * D, c.low ? 2.4 : 4.5 * f, Math.cos(o2) * D).applyQuaternion(q).add(main.m.position); cam.up.set(0, 1, 0); cam.lookAt(v.copy(main.m.position).add(new THREE.Vector3(two ? c.a[1][1] * aim : 0, c.chute ? -1.5 : 0, two ? c.a[1][3] * aim * 0.8 : 0).applyQuaternion(q)))
      this.env.update(cam, base, t)
    } else if (c.set === 'hangar') {
      const a = -0.75 + Math.sin(t * 0.07) * 0.5; const D = { l39: 14.5, mig21: 14.5, mig29: 18 }[c.type] * (this.cam.aspect < 0.9 ? 1.35 : 1); cam.position.set(Math.sin(a) * D, 2.4, -Math.cos(a) * D); cam.up.set(0, 1, 0); cam.lookAt(0, 0.1, 0)
    } else { cam.position.set(1.6 + Math.sin(t * 0.08) * 0.25, 1.75, 2.0); cam.up.set(0, 1, 0); cam.lookAt(-0.15, 1.12, -0.7); this.lamp.intensity = 46 + Math.sin(t * 9) * Math.sin(t * 1.3) * 2.4 }
    for (const a of this.actors) if (a.ac.ctl || a.m.userData.rotor || a.m.userData.prop) animate(a.m, a.ac, t, dt)
    if (this.warm && this.fires) { this.warm = 0; for (let i = 0; i < 90; i++) { this.frame++; for (const f of this.fires) this.burn(f); this.fx.update(0.066, 800) } }
    this.fx?.update(dt, this.h / Math.tan(cam.fov * Math.PI / 360) / 2 * this.r.getPixelRatio())
    this.r.render(this.scene, cam); this.dirty = false
  }

  loop (now) {
    this.raf = requestAnimationFrame(this.loop); if (this.manual) return
    const dt = Math.min(0.05, (now - this.last) / 1000)
    if (!this.run || !this.visible || document.hidden || !this.c) { this.last = now; return }
    if (now - this.last < 1000 / 40) return // forty frames a second are plenty for a picture in a book
    this.last = now; this.tick(dt)
  }

  dispose () { cancelAnimationFrame(this.raf); this.ro.disconnect(); this.io.disconnect(); this.scene?.traverse((o) => o.geometry?.dispose?.()); this.r.dispose(); this.r.forceContextLoss?.() }
}
