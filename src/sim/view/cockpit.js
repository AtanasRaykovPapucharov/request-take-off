import * as THREE from 'three'
import { canvasTexture } from './textures.js'
import { drawPanel } from './gauges.js'

/** Cockpit seen from the pilot's eye at the origin. Lives in its own scene so it never clips against the world. */
export class Cockpit {
  constructor (type, T, sun, env) {
    this.type = type; this.scene = new THREE.Scene(); this.root = new THREE.Group(); this.scene.add(this.root)
    this.scene.environment = env; this.scene.environmentIntensity = T.night ? 0.12 : 0.55
    this.sun = new THREE.DirectionalLight(T.sunCol, T.sunI * 0.8); this.sunDir = sun.clone(); this.scene.add(this.sun, this.sun.target)
    this.scene.add(new THREE.HemisphereLight(T.horizon, '#1d2f2e', T.night ? 0.25 : 0.9))
    if (T.night) { const l = new THREE.PointLight('#ff6a4a', 0.5, 3); l.position.set(0, 0.05, -0.35); this.root.add(l) }
    const jet = type === 'mig21' || type === 'mig29'
    const S = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0.1, side: THREE.DoubleSide, ...o })
    const paint = S(jet ? '#3d8f88' : '#87918f'); const black = S('#131516', { roughness: 0.92 }); const frame = S(type === 'mig29' ? '#2b3233' : '#39423f'); const grey = S('#3a3f41')
    const add = (g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); this.root.add(o); return o }
    // instrument board
    this.cv = document.createElement('canvas'); this.cv.width = 1024; this.cv.height = 512; this.ctx = this.cv.getContext('2d')
    this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8
    this.panel = add(new THREE.PlaneGeometry(1.06, 0.53), new THREE.MeshStandardMaterial({ map: this.tex, roughness: 0.6, emissive: '#fff', emissiveMap: this.tex, emissiveIntensity: T.night ? 0.32 : 0.16 }), 0, -0.43, -0.76, -0.2)
    // lower panel, floor and pedals close the view downwards
    add(new THREE.PlaneGeometry(1.3, 0.75), paint, 0, -1.03, -0.7, 0.05); add(new THREE.PlaneGeometry(2.6, 1.6), black, 0, -1.25, 0, -Math.PI / 2)
    for (const s of [1, -1]) add(new THREE.BoxGeometry(0.13, 0.05, 0.03), black, s * 0.2, -0.95, -0.66, -0.4)
    add(new THREE.PlaneGeometry(2.4, 0.9), black, 0, -0.72, -0.92)
    // glare shield
    const sh = new THREE.Shape(); sh.moveTo(-0.58, -0.05); sh.quadraticCurveTo(-0.5, 0.05, -0.26, 0.055); sh.lineTo(0.26, 0.055); sh.quadraticCurveTo(0.5, 0.05, 0.58, -0.05); sh.lineTo(0.53, -0.05); sh.quadraticCurveTo(0.46, 0.02, 0.24, 0.022); sh.lineTo(-0.24, 0.022); sh.quadraticCurveTo(-0.46, 0.02, -0.53, -0.05)
    add(new THREE.ExtrudeGeometry(sh, { depth: 0.24, bevelEnabled: false, curveSegments: 14 }), black, 0, -0.19, -0.88)
    // side consoles and walls
    for (const s of [1, -1]) {
      add(new THREE.BoxGeometry(0.2, 0.05, 1.1), paint, s * 0.5, -0.52, -0.22); add(new THREE.BoxGeometry(0.03, 0.5, 1.5), paint, s * 0.61, -0.42, -0.3)
      for (let i = 0; i < 9; i++) { add(new THREE.CylinderGeometry(0.012, 0.014, 0.03, 10), i % 3 ? black : S('#b33324'), s * (0.45 + (i % 3) * 0.045), -0.482, -0.5 + ((i / 3) | 0) * 0.12) }
      add(new THREE.CylinderGeometry(0.024, 0.024, 1.6, 10), frame, s * 0.6, -0.175, -0.25, Math.PI / 2)
    }
    const tube = (pts, r, m = frame) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 40, r, 10), m)
    // windscreen: a flat armoured pane between two struts, then the main bow
    if (type === 'mig29') { tube([[-0.6, -0.17, -0.62], [-0.5, 0.2, -0.56], [0, 0.42, -0.5], [0.5, 0.2, -0.56], [0.6, -0.17, -0.62]], 0.017) } else {
      const w = type === 'mig21' ? 0.21 : 0.3
      tube([[-w - 0.04, -0.16, -0.98], [-w + 0.02, 0.2, -0.66], [-w + 0.08, 0.33, -0.5]], 0.011); tube([[w + 0.04, -0.16, -0.98], [w - 0.02, 0.2, -0.66], [w - 0.08, 0.33, -0.5]], 0.011)
      tube([[-0.6, -0.17, -0.42], [-0.5, 0.17, -0.44], [-0.24, 0.355, -0.48], [0.24, 0.355, -0.48], [0.5, 0.17, -0.44], [0.6, -0.17, -0.42]], 0.017)
    }
    tube([[-0.6, -0.17, 0.55], [-0.5, 0.25, 0.55], [0, 0.45, 0.55], [0.5, 0.25, 0.55], [0.6, -0.17, 0.55]], 0.03)
    const glass = new THREE.MeshPhysicalMaterial({ color: '#cfe8ea', transparent: true, opacity: 0.05, roughness: 0.02, metalness: 0, envMapIntensity: 2, side: THREE.DoubleSide, depthWrite: false })
    add(new THREE.SphereGeometry(0.62, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.75, 1.7), glass, 0, -0.17, -0.1)
    // sight head
    if (type !== 'l39' || true) {
      add(new THREE.BoxGeometry(0.13, 0.05, 0.12), black, 0, -0.125, -0.72)
      const pane = add(new THREE.PlaneGeometry(type === 'mig29' ? 0.21 : 0.12, type === 'mig29' ? 0.17 : 0.14), new THREE.MeshPhysicalMaterial({ color: '#b9f2dc', transparent: true, opacity: 0.09, roughness: 0.02, envMapIntensity: 1.5, side: THREE.DoubleSide, depthWrite: false }), 0, -0.03, -0.72, -0.5); void pane
      for (const s of [1, -1]) add(new THREE.BoxGeometry(0.006, 0.15, 0.012), black, s * (type === 'mig29' ? 0.108 : 0.063), -0.035, -0.72, -0.5)
    }
    // stick and throttle
    this.stick = new THREE.Group(); this.stick.position.set(0, -0.86, -0.42); this.root.add(this.stick)
    const st = (g, m, x, y, z, rx = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.rotation.x = rx; this.stick.add(o) }
    st(new THREE.CylinderGeometry(0.013, 0.017, 0.3, 12), grey, 0, 0.15, 0); st(new THREE.CapsuleGeometry(0.021, 0.085, 4, 12), black, 0, 0.34, 0, -0.14); st(new THREE.BoxGeometry(0.02, 0.012, 0.02), S('#c3272b'), 0, 0.405, -0.012)
    this.thr = new THREE.Group(); this.thr.position.set(-0.46, -0.5, -0.3); this.root.add(this.thr)
    const lever = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.13, 8).translate(0, 0.065, 0), grey); const knob = new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 0.05, 4, 10).rotateZ(Math.PI / 2).translate(0, 0.14, 0), black); this.thr.add(lever, knob)
    this.next = 0; this.night = T.night; this.q = new THREE.Quaternion()
    void canvasTexture
  }

  update (ac, sim, t) {
    if (t >= this.next || t < this.next - 1) { this.next = t + 0.05; drawPanel(this.ctx, 1024, 512, ac, sim, this.night); this.tex.needsUpdate = true }
    const p = ac.ctl.alpha != null ? 0 : ac.ctl.pitch
    this.stick.rotation.set(p * 0.24, 0, -ac.ctl.roll * 0.24); this.thr.rotation.x = 0.5 - ac.ctl.throttle * 0.9 - (ac.ctl.ab ? 0.2 : 0)
    // bring the sunlight into cockpit axes
    this.sun.position.copy(this.sunDir).applyQuaternion(this.q.copy(ac.q).invert()).multiplyScalar(5)
  }
}
