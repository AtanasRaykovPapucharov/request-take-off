import * as THREE from 'three'
import { puff } from './textures.js'

/** One point cloud for smoke, fire, vapour and sparks. */
export class Particles {
  constructor (scene, max = 1400) {
    this.n = max; this.i = 0; this.p = Array.from({ length: max }, () => ({ life: 0 }))
    const g = this.g = new THREE.BufferGeometry()
    for (const [k, s] of [['position', 3], ['col', 4], ['size', 1]]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(max * s), s).setUsage(THREE.DynamicDrawUsage))
    this.mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { map: { value: puff() }, h: { value: 800 } }, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: 'attribute vec4 col; attribute float size; varying vec4 c; uniform float h; void main(){ c=col; vec4 m=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*m; gl_PointSize=min(size*h/max(.1,-m.z),420.); }',
      // premultiplied: alpha 0 with colour adds light, alpha 1 covers
      fragmentShader: 'uniform sampler2D map; varying vec4 c; void main(){ float a=texture2D(map,gl_PointCoord).a; if(a<.01) discard; gl_FragColor=vec4(c.rgb*a,abs(c.a)*a); }'
    })
    this.o = new THREE.Points(g, this.mat); this.o.frustumCulled = false; this.o.renderOrder = 10; scene.add(this.o)
  }

  spawn (pos, vel, { life = 1, size = 2, grow = 3, color = [1, 1, 1], alpha = 0.6, glow = 0, drag = 1, rise = 0 }) {
    const p = this.p[this.i]; this.i = (this.i + 1) % this.n
    p.x = pos.x; p.y = pos.y; p.z = pos.z; p.vx = vel?.x || 0; p.vy = vel?.y || 0; p.vz = vel?.z || 0
    p.life = p.max = life; p.size = size; p.grow = grow; p.c = color; p.a = alpha; p.glow = glow; p.drag = drag; p.rise = rise
  }

  burst (pos, size, ground) {
    const v = new THREE.Vector3()
    for (let i = 0; i < 26; i++) { v.randomDirection().multiplyScalar(size * (0.5 + Math.random())); if (ground) v.y = Math.abs(v.y) * 1.4; this.spawn(pos, v, { life: 0.5 + Math.random() * 0.7, size: size * 0.8, grow: size, color: [1, 0.5 + Math.random() * 0.3, 0.14], alpha: 0.15, glow: 1, drag: 2.4 }) }
    for (let i = 0; i < 24; i++) { v.randomDirection().multiplyScalar(size * 0.6 * Math.random()); if (ground) v.y = Math.abs(v.y); this.spawn(pos, v, { life: 3 + Math.random() * 5, size: size * 0.9, grow: size * 0.6, color: [0.07, 0.065, 0.06], alpha: 0.75, drag: 1.2, rise: size * 0.18 }) }
  }

  update (dt, h) {
    this.mat.uniforms.h.value = h
    const P = this.g.attributes.position.array; const C = this.g.attributes.col.array; const S = this.g.attributes.size.array
    for (let i = 0; i < this.n; i++) {
      const p = this.p[i]
      if (p.life <= 0) { S[i] = 0; P[i * 3 + 1] = -9999; continue }
      p.life -= dt; const f = Math.exp(-p.drag * dt); p.vx *= f; p.vy = p.vy * f + p.rise * dt; p.vz *= f
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.size += p.grow * dt
      const k = Math.max(0, p.life / p.max); const a = p.a * Math.min(1, k * 1.6)
      P[i * 3] = p.x; P[i * 3 + 1] = p.y; P[i * 3 + 2] = p.z; S[i] = p.size
      const m = p.glow ? k * 1.5 : a
      C[i * 4] = p.c[0] * m; C[i * 4 + 1] = p.c[1] * m; C[i * 4 + 2] = p.c[2] * m; C[i * 4 + 3] = a
    }
    for (const k of ['position', 'col', 'size']) this.g.attributes[k].needsUpdate = true
  }
}

export class Tracers {
  constructor (scene, max = 400) {
    this.max = max; const g = this.g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(max * 6), 3).setUsage(THREE.DynamicDrawUsage))
    this.o = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#ffd27a', fog: false, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending })); this.o.frustumCulled = false; scene.add(this.o)
  }

  update (bullets) {
    const a = this.g.attributes.position; const n = Math.min(bullets.length, this.max)
    for (let i = 0; i < n; i++) { const b = bullets[bullets.length - 1 - i]; a.setXYZ(i * 2, b.pos.x, b.pos.y, b.pos.z); a.setXYZ(i * 2 + 1, b.pos.x - b.vel.x * 0.022, b.pos.y - b.vel.y * 0.022, b.pos.z - b.vel.z * 0.022) }
    this.g.setDrawRange(0, n * 2); a.needsUpdate = true
  }
}
