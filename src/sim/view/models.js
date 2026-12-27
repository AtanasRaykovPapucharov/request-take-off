import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { skin, roundel, number } from './textures.js'

/*
 * All aircraft are built from code: fuselages are lofted through cross-sections, wings from
 * aerofoil stations. One unit is one metre, nose towards −Z.
 */
const UV = 1 / 16

/** sections: [z, halfWidth, halfHeight, centreY, squareness]. Geometry group 0 is the upper skin, group 1 the lower. */
export function loft (sections, seg = 28, split = 0.12) {
  const pos = []; const uv = []; const idx = [[], []]
  const n = sections.length
  for (const [z, rx, ry, cy = 0, p = 2] of sections) {
    for (let i = 0; i <= seg; i++) {
      const a = i / seg * Math.PI * 2 // starts at the top
      const s = Math.sin(a); const c = Math.cos(a); const e = 2 / p
      pos.push(Math.sign(s) * Math.abs(s) ** e * rx, cy + Math.sign(c) * Math.abs(c) ** e * ry, z)
      uv.push(z * UV, (i / seg) * (rx + ry) * 3.1 * UV)
    }
  }
  const w = seg + 1
  for (let j = 0; j < n - 1; j++) {
    for (let i = 0; i < seg; i++) {
      const mid = (i + 0.5) / seg; const low = Math.cos(mid * Math.PI * 2) < -split
      const a = j * w + i; const b = a + 1; const c = a + w; const d = c + 1
      idx[low ? 1 : 0].push(a, c, b, b, c, d)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex([...idx[0], ...idx[1]]); g.addGroup(0, idx[0].length, 0); g.addGroup(idx[0].length, idx[1].length, 1)
  g.computeVertexNormals()
  // weld the seam normals
  const N = g.attributes.normal
  for (let j = 0; j < n; j++) { const a = j * w; const b = a + seg; const x = N.getX(a) + N.getX(b); const y = N.getY(a) + N.getY(b); const z = N.getZ(a) + N.getZ(b); const l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l) }
  return g
}

const PROF = [[0, 0], [0.04, 0.5], [0.15, 0.85], [0.38, 1], [0.7, 0.62], [1, 0.03]]
/** Aerofoil surface through stations {p:[x,y,zLeadingEdge], c:chord, t:thickness}; n is the "up" side. */
export function foil (st, n = [0, 1, 0]) {
  const pos = []; const uv = []; const idx = [[], []]; const m = PROF.length
  const N = new THREE.Vector3(...n)
  for (const side of [1, -1]) {
    for (const s of st) {
      for (const [u, h] of PROF) {
        const o = side * h * s.t / 2
        pos.push(s.p[0] + N.x * o, s.p[1] + N.y * o, s.p[2] + u * s.c)
        uv.push((s.p[2] + u * s.c) * UV, (Math.abs(s.p[0]) + Math.abs(s.p[1]) + 3) * UV)
      }
    }
  }
  const S = st.length
  for (let k = 0; k < 2; k++) {
    const base = k * S * m
    for (let j = 0; j < S - 1; j++) {
      for (let i = 0; i < m - 1; i++) {
        const a = base + j * m + i; const b = a + 1; const c = a + m; const d = c + 1
        idx[k].push(a, c, b, b, c, d)
      }
    }
  }
  // tip cap
  const last = S - 1
  for (let i = 0; i < m - 1; i++) { const a = last * m + i; const b = a + 1; const c = S * m + a; const d = c + 1; idx[0].push(a, c, b, b, c, d) }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  // fix winding so faces look outwards
  const P = (i) => new THREE.Vector3(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2])
  for (let k = 0; k < 2; k++) {
    const L = idx[k]
    for (let i = 0; i < L.length; i += 3) {
      const a = P(L[i]); const f = P(L[i + 1]).sub(a).cross(P(L[i + 2]).sub(a))
      if (f.dot(N) * (k ? -1 : 1) < 0) { const t = L[i + 1]; L[i + 1] = L[i + 2]; L[i + 2] = t }
    }
  }
  g.setIndex([...idx[0], ...idx[1]]); g.addGroup(0, idx[0].length, 0); g.addGroup(idx[0].length, idx[1].length, 1)
  g.computeVertexNormals()
  return g
}

const PAINT = {
  l39: { top: ['l39', ['#8d9a86', '#5c6c52', '#6f5f47']], bottom: ['lb', ['#a9b9c0']], metal: 0.1, rough: 0.62, num: '26' },
  mig21: { top: ['m21', ['#8f9b8b', '#4f6350', '#7b6a4c']], bottom: ['lb', ['#a9b9c0']], metal: 0.15, rough: 0.58, num: '417' },
  mig29: { top: ['m29', ['#9aa39c', '#66756a']], bottom: ['lb2', ['#aab4b4']], metal: 0.1, rough: 0.6, num: '15' },
  f5: { top: ['f5', ['#b39a72', '#6d5a3f', '#8a7a55']], bottom: ['lb3', ['#c3c0b4']], metal: 0.1, rough: 0.6, num: '7' },
  f1: { top: ['f1', ['#46566a', '#2d3a4b']], bottom: ['lb3', ['#c3c0b4']], metal: 0.12, rough: 0.55, num: '1' },
  airliner: { top: ['air', ['#eef0ef']], bottom: ['lb4', ['#c9ced0']], metal: 0.2, rough: 0.35 },
  bomber: { top: ['bom', ['#5d5748', '#3f4236']], bottom: ['lbk', ['#2c2f31']], metal: 0.1, rough: 0.7 },
  an2: { top: ['an', ['#d9d2b8', '#c9bf9c']], bottom: ['lb4', ['#c9ced0']], metal: 0.05, rough: 0.7 },
  mi17: { top: ['mi', ['#6b7552', '#4a5440']], bottom: ['lb', ['#a9b9c0']], metal: 0.1, rough: 0.7 }
}

function kit (id) {
  const P = PAINT[id]
  const std = (o) => new THREE.MeshStandardMaterial({ envMapIntensity: 0.8, ...o })
  const top = std({ map: skin(P.top[0], P.top[1], { seed: P.top[0].length * 7 + 3, patches: 8 }), metalness: P.metal, roughness: P.rough })
  const bottom = std({ map: skin(P.bottom[0], P.bottom[1]), metalness: P.metal, roughness: P.rough })
  return {
    P, skin: [top, bottom],
    dark: std({ color: '#1b1e20', metalness: 0.3, roughness: 0.6 }),
    metal: std({ color: '#8d9294', metalness: 0.85, roughness: 0.34 }),
    burnt: std({ color: '#5c5148', metalness: 0.8, roughness: 0.42, side: THREE.DoubleSide }),
    glass: new THREE.MeshPhysicalMaterial({ color: '#9fc7cf', metalness: 0, roughness: 0.05, transparent: true, opacity: 0.32, envMapIntensity: 1.6, side: THREE.DoubleSide, depthWrite: false }),
    white: std({ color: '#e8eae6', roughness: 0.5 }), green: std({ color: '#3d5b46', roughness: 0.7 }), rubber: std({ color: '#17181a', roughness: 0.95 }),
    aqua: std({ color: '#3f9a92', roughness: 0.8 }), red: std({ color: '#c3272b', roughness: 0.6 })
  }
}

function mesh (g, m, part, parent) { const o = new THREE.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; if (part) o.userData.part = part; parent?.add(o); return o }

/** Symmetric pair of surfaces. Returns [right, left]; each may rotate about its own hinge. */
function pair (st, k, part, parent, hinge) {
  return [1, -1].map((s) => {
    const h = hinge || [0, 0, 0]
    const g = foil(st.map((q) => ({ p: [q.p[0] - h[0], q.p[1] - h[1], q.p[2] - h[2]], c: q.c, t: q.t })))
    const o = mesh(g, k.skin, part, parent)
    o.position.set(h[0] * s, h[1], h[2])
    if (s < 0) { g.scale(-1, 1, 1); const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t } g.computeVertexNormals() }
    return o
  })
}

function wheel (k, x, y, z, r, strut, parent, part = 'gear') {
  const g = new THREE.Group(); g.position.set(x, strut, z)
  const L = strut - y
  mesh(new THREE.CylinderGeometry(0.055, 0.07, L - r, 10).translate(0, -(L - r) / 2, 0), k.metal, part, g)
  mesh(new THREE.CylinderGeometry(r, r, 0.17, 22).rotateZ(Math.PI / 2).translate(0, -L + r, 0), k.rubber, part, g)
  mesh(new THREE.CylinderGeometry(r * 0.55, r * 0.55, 0.19, 16).rotateZ(Math.PI / 2).translate(0, -L + r, 0), k.green, part, g)
  mesh(new THREE.BoxGeometry(0.04, L * 0.62, 0.5).translate(x ? Math.sign(x) * 0.2 : 0.26, -L * 0.33, 0.05), k.skin[1], part, g)
  parent.add(g)
  return g
}

function nozzle (k, x, y, z, r, len, parent) {
  const pts = [[r * 0.86, 0], [r * 1.02, 0], [r * 1.0, len * 0.35], [r * 0.82, len], [r * 0.76, len], [r * 0.8, len * 0.4], [r * 0.7, -len * 0.6]].map(([a, b]) => new THREE.Vector2(a, b))
  const o = mesh(new THREE.LatheGeometry(pts, 28).rotateX(Math.PI / 2), k.burnt, 'nozzle', parent); o.position.set(x, y, z)
  const disc = mesh(new THREE.CircleGeometry(r * 0.72, 24), new THREE.MeshBasicMaterial({ color: '#2a1208' }), 'nozzle', parent); disc.position.set(x, y, z - len * 0.4)
  const fl = new THREE.Group(); fl.position.set(x, y, z + len * 0.8)
  const cone = (rr, l, c, o2) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rr * 0.12, rr, l, 18, 1, true).rotateX(Math.PI / 2).translate(0, 0, l / 2), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o2, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); fl.add(m); return m }
  cone(r * 0.74, r * 7, '#ff7a2e', 0.34); cone(r * 0.55, r * 4.6, '#ffc48a', 0.5); cone(r * 0.36, r * 2.6, '#dfe9ff', 0.8)
  fl.visible = false; parent.add(fl)
  return { flame: fl, disc }
}

function decals (k, parent, list, kind = 'blue') {
  const map = roundel(kind)
  for (const d of list) {
    const m = new THREE.MeshStandardMaterial({ map: d.num ? number(d.num, kind === 'red' ? '#f1c40f' : '#c8202a') : map, transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -4, depthWrite: false })
    const o = new THREE.Mesh(new THREE.PlaneGeometry(d.s * (d.num ? 2 : 1), d.s), m)
    o.position.set(...d.p); if (d.r) o.rotation.set(...d.r); parent.add(o)
  }
}

function lights (g, half, y, z, tail) {
  const L = []
  for (const [x, c] of [[half, '#35ff6a'], [-half, '#ff3b30']]) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: c, fog: false })); m.position.set(x, y, z); g.add(m); L.push(m) }
  const w = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff', fog: false })); w.position.set(...tail); g.add(w); L.push(w)
  return L
}

function seat (k, g, y, z) {
  mesh(new THREE.BoxGeometry(0.46, 0.85, 0.16).rotateX(0.25).translate(0, y + 0.1, z + 0.3), k.dark, 'seat', g)
  mesh(new THREE.BoxGeometry(0.44, 0.14, 0.45).translate(0, y - 0.28, z), k.dark, 'seat', g)
  const p = new THREE.Group(); p.position.set(0, y, z); g.add(p)
  mesh(new THREE.SphereGeometry(0.17, 18, 14).translate(0, 0.42, 0.06), k.white, 'pilot', p)
  mesh(new THREE.SphereGeometry(0.15, 14, 10, 0, Math.PI * 2, 0.9, 0.9).rotateX(-Math.PI / 2 + 0.3).translate(0, 0.42, 0.03), k.dark, 'pilot', p)
  mesh(new THREE.CapsuleGeometry(0.2, 0.3, 4, 12).translate(0, 0.05, 0.1), k.green, 'pilot', p)
  return p
}
const missile = (k, g, x, y, z, len = 2.1, r = 0.06, part = 'missiles') => {
  const m = new THREE.Group(); m.position.set(x, y, z)
  mesh(new THREE.CylinderGeometry(r, r, len, 12).rotateX(Math.PI / 2), k.white, part, m)
  mesh(new THREE.SphereGeometry(r, 12, 8).translate(0, 0, -len / 2), k.dark, part, m)
  for (let i = 0; i < 4; i++) { const f = foil([{ p: [r * 0.9, 0, len * 0.28], c: 0.34, t: 0.012 }, { p: [0.22, 0, len * 0.38], c: 0.18, t: 0.01 }]); f.rotateZ(i * Math.PI / 2 + Math.PI / 4); mesh(f, k.white, part, m); const c = foil([{ p: [r * 0.9, 0, -len * 0.38], c: 0.18, t: 0.01 }, { p: [0.15, 0, -len * 0.33], c: 0.08, t: 0.008 }]); c.rotateZ(i * Math.PI / 2 + Math.PI / 4); mesh(c, k.white, part, m) }
  mesh(new THREE.BoxGeometry(0.06, 0.22, 1.1).translate(0, 0.16, 0), k.dark, 'pylons', m)
  g.add(m); return m
}
const rod = (k, g, x, y, z, len, r = 0.03) => mesh(new THREE.CylinderGeometry(r * 0.5, r, len, 8).rotateX(-Math.PI / 2).translate(x, y, z - len / 2), k.metal, 'pitot', g)

/* ───────── individual types ───────── */
const BUILD = {
  mig21 (k, g, o) {
    mesh(loft([[-5.95, 0.44, 0.44, 0], [-5.6, 0.5, 0.5, 0], [-4.4, 0.57, 0.6, 0.02], [-3, 0.6, 0.68, 0.04], [-1.4, 0.62, 0.74, 0.08], [0.5, 0.63, 0.74, 0.08], [2.6, 0.62, 0.68, 0.04], [4.4, 0.58, 0.58, 0], [5.9, 0.5, 0.5, 0]]), k.skin, 'fuselage', g)
    mesh(loft([[-3.0, 0.2, 0.2, 0.55], [-2.2, 0.3, 0.36, 0.72], [-0.6, 0.3, 0.38, 0.74], [1.4, 0.26, 0.34, 0.68], [3.4, 0.16, 0.24, 0.58], [4.4, 0.06, 0.1, 0.5]], 20), k.skin, 'spine', g)
    // intake lip and shock cone
    mesh(new THREE.TorusGeometry(0.45, 0.022, 10, 36).translate(0, 0, -5.95), k.metal, 'intake', g)
    mesh(new THREE.CircleGeometry(0.44, 28).rotateY(Math.PI).translate(0, 0, -5.55), k.dark, 'intake', g)
    mesh(new THREE.ConeGeometry(0.29, 0.95, 26).rotateX(-Math.PI / 2).translate(0, 0, -6.05), k.green, 'cone', g)
    rod(k, g, 0.18, 0.46, -5.7, 1.9)
    pair([{ p: [0.5, -0.02, -1.35], c: 5.05, t: 0.24 }, { p: [3.55, -0.12, 3.05], c: 0.62, t: 0.05 }], k, 'wing', g)
    o.ail = pair([{ p: [2.0, -0.07, 3.55], c: 0.38, t: 0.07 }, { p: [3.35, -0.115, 3.6], c: 0.3, t: 0.04 }], k, 'aileron', g, [0, -0.07, 3.55])
    o.flap = pair([{ p: [0.62, -0.04, 3.5], c: 0.75, t: 0.1 }, { p: [1.95, -0.08, 3.5], c: 0.55, t: 0.07 }], k, 'flap', g, [0, -0.05, 3.5])
    o.stab = pair([{ p: [0.45, 0.02, 4.3], c: 1.5, t: 0.1 }, { p: [1.87, 0.02, 5.75], c: 0.5, t: 0.03 }], k, 'stabilator', g, [0, 0.02, 5.2])
    mesh(foil([{ p: [0, 0.4, 2.1], c: 3.6, t: 0.2 }, { p: [0, 1.1, 3.35], c: 2.35, t: 0.13 }, { p: [0, 2.35, 5.15], c: 0.95, t: 0.05 }], [1, 0, 0]), k.skin, 'fin', g)
    o.rud = [mesh(foil([{ p: [0, 0.75, 0], c: 0.42, t: 0.08 }, { p: [0, 2.1, 0.5], c: 0.22, t: 0.04 }], [1, 0, 0]), k.skin, 'rudder', g)]; o.rud[0].position.z = 5.6
    mesh(foil([{ p: [0, -0.45, 3.6], c: 1.7, t: 0.07 }, { p: [0, -1.0, 4.2], c: 0.9, t: 0.04 }], [1, 0, 0]), k.skin, 'ventral', g)
    mesh(loft([[-3.95, 0.06, 0.06, 0.62], [-3.5, 0.32, 0.38, 0.72], [-2.9, 0.38, 0.5, 0.78], [-2.35, 0.33, 0.42, 0.76]], 22), k.glass, 'canopy', g)
    for (const z of [-3.3, -2.35]) mesh(new THREE.TorusGeometry(0.37, 0.022, 6, 24, Math.PI).translate(0, 0.76, z), k.dark, 'canopy', g)
    o.pilot = [seat(k, g, 0.45, -2.9)]
    o.noz = [nozzle(k, 0, 0, 5.75, 0.47, 0.55, g)]
    mesh(new THREE.BoxGeometry(0.3, 0.2, 1.5).translate(0, -0.72, -0.9), k.dark, 'gun', g)
    for (const x of [1.35, 2.25]) for (const s of [1, -1]) o.msl.push(missile(k, g, s * x, -0.5, x > 2 ? 1.6 : 0.6))
    o.gear.push([wheel(k, 0, -1.75, -4.0, 0.25, -0.35, g), 'x', 1.65], [wheel(k, 1.39, -1.75, 0.95, 0.4, -0.12, g), 'z', -1.5], [wheel(k, -1.39, -1.75, 0.95, 0.4, -0.12, g), 'z', 1.5])
    o.lights = lights(g, 3.55, -0.12, 3.1, [0, 2.3, 6.1]); o.eye = [0, 0.92, -2.95]; o.tips = [[3.55, -0.1, 3.4], [-3.55, -0.1, 3.4]]
    decals(k, g, [{ p: [2.05, 0.07, 1.8], s: 1.0, r: [-Math.PI / 2, 0, 0] }, { p: [-2.05, 0.07, 1.8], s: 1.0, r: [-Math.PI / 2, 0, 0] }, { p: [0.12, 1.25, 4.7], s: 0.62, r: [0, Math.PI / 2, 0] }, { p: [-0.12, 1.25, 4.7], s: 0.62, r: [0, -Math.PI / 2, 0] }, { num: k.P.num, p: [0.66, 0.2, -3.9], s: 0.55, r: [0, Math.PI / 2, 0] }, { num: k.P.num, p: [-0.66, 0.2, -3.9], s: 0.55, r: [0, -Math.PI / 2, 0] }])
  },
  mig29 (k, g, o) {
    mesh(loft([[-9.3, 0.05, 0.05, -0.05], [-8.6, 0.3, 0.3, -0.02], [-7.4, 0.56, 0.56, 0.04], [-6.2, 0.66, 0.74, 0.12], [-4.8, 0.72, 0.86, 0.2], [-3, 0.82, 0.78, 0.2, 2.2], [-1, 1.1, 0.55, 0.12, 2.4], [2, 1.25, 0.42, 0.08, 2.6], [5, 0.9, 0.26, 0.05, 2.4], [7.4, 0.22, 0.12, 0.05]], 32), k.skin, 'fuselage', g)
    mesh(new THREE.ConeGeometry(0.31, 0.75, 24).rotateX(-Math.PI / 2).translate(0, -0.03, -8.98), k.green, 'radar', g)
    // nacelles
    for (const s of [1, -1]) {
      const n = loft([[-3.6, 0.46, 0.46, -0.72, 5], [-2.4, 0.5, 0.52, -0.66, 5], [0.5, 0.54, 0.54, -0.5, 3.6], [3.5, 0.58, 0.56, -0.28, 2.6], [6.3, 0.52, 0.52, -0.1, 2]], 28); n.translate(s * 1.12, 0, 0); mesh(n, k.skin, 'engine', g)
      mesh(new THREE.PlaneGeometry(0.86, 0.86).rotateX(-0.45).rotateY(Math.PI).translate(s * 1.12, -0.72, -3.52), k.dark, 'intake', g)
    }
    pair([{ p: [0.55, 0.22, -5.6], c: 4.6, t: 0.08 }, { p: [1.75, 0.2, -1.4], c: 5.0, t: 0.26 }], k, 'lerx', g)
    pair([{ p: [1.5, 0.19, -1.3], c: 4.9, t: 0.28 }, { p: [5.68, 0.05, 2.55], c: 1.3, t: 0.07 }], k, 'wing', g)
    o.ail = pair([{ p: [3.7, 0.1, 3.5], c: 0.6, t: 0.09 }, { p: [5.4, 0.05, 3.7], c: 0.4, t: 0.05 }], k, 'aileron', g, [0, 0.1, 3.5])
    o.flap = pair([{ p: [1.8, 0.16, 3.25], c: 0.95, t: 0.14 }, { p: [3.6, 0.1, 3.4], c: 0.75, t: 0.09 }], k, 'flap', g, [0, 0.14, 3.3])
    o.stab = pair([{ p: [1.55, 0.02, 4.9], c: 2.4, t: 0.12 }, { p: [3.9, -0.05, 6.9], c: 0.95, t: 0.04 }], k, 'stabilator', g, [0, 0.02, 6.2])
    o.rud = []
    for (const s of [1, -1]) {
      mesh(foil([{ p: [s * 1.62, 0.25, 1.9], c: 4.6, t: 0.14 }, { p: [s * 1.68, 0.62, 3.3], c: 2.7, t: 0.13 }, { p: [s * 1.98, 2.85, 5.35], c: 1.15, t: 0.05 }], [1, 0, 0]), k.skin, 'fin', g)
      const r = mesh(foil([{ p: [0, 0.75, 0], c: 0.5, t: 0.08 }, { p: [s * 0.27, 2.4, 0.55], c: 0.35, t: 0.04 }], [1, 0, 0]), k.skin, 'rudder', g); r.position.set(s * 1.7, 0, 5.85); o.rud.push(r)
    }
    mesh(loft([[-6.4, 0.08, 0.05, 0.78], [-5.8, 0.42, 0.42, 0.82], [-4.9, 0.5, 0.62, 0.86], [-3.9, 0.42, 0.42, 0.84], [-3.2, 0.2, 0.16, 0.8]], 24), k.glass, 'canopy', g)
    mesh(new THREE.TorusGeometry(0.46, 0.025, 6, 24, Math.PI).translate(0, 0.86, -5.45), k.dark, 'canopy', g)
    mesh(new THREE.SphereGeometry(0.11, 14, 10).translate(0.26, 0.85, -6.5), k.glass, 'irst', g)
    o.pilot = [seat(k, g, 0.6, -4.8)]
    o.noz = [nozzle(k, 1.12, -0.08, 6.2, 0.5, 0.75, g), nozzle(k, -1.12, -0.08, 6.2, 0.5, 0.75, g)]
    mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.1, 10).rotateX(Math.PI / 2).translate(-0.98, 0.26, -5.0), k.dark, 'gun', g)
    for (const x of [2.5, 3.4, 4.3]) for (const s of [1, -1]) o.msl.push(missile(k, g, s * x, -0.28, 0.6 + (x - 2.5) * 0.9, 2.8, 0.085))
    rod(k, g, 0, -0.05, -9.3, 0.9)
    o.gear.push([wheel(k, 0, -2.0, -3.0, 0.3, -0.45, g), 'x', -1.6], [wheel(k, 1.55, -2.0, 0.65, 0.42, -0.6, g), 'x', 1.65], [wheel(k, -1.55, -2.0, 0.65, 0.42, -0.6, g), 'x', 1.65])
    o.lights = lights(g, 5.68, 0.05, 2.9, [1.98, 2.8, 6.5]); o.eye = [0, 1.16, -5.0]; o.tips = [[5.68, 0.05, 3.5], [-5.68, 0.05, 3.5]]
    decals(k, g, [{ p: [3.4, 0.27, 1.9], s: 1.3, r: [-Math.PI / 2, 0, 0] }, { p: [-3.4, 0.27, 1.9], s: 1.3, r: [-Math.PI / 2, 0, 0] }, { p: [1.92, 1.6, 5.6], s: 0.75, r: [0, Math.PI / 2, 0.0] }, { p: [-1.92, 1.6, 5.6], s: 0.75, r: [0, -Math.PI / 2, 0] }, { num: k.P.num, p: [0.77, 0.12, -6.0], s: 0.62, r: [0, Math.PI / 2, 0] }, { num: k.P.num, p: [-0.77, 0.12, -6.0], s: 0.62, r: [0, -Math.PI / 2, 0] }])
  },
  l39 (k, g, o) {
    mesh(loft([[-6.05, 0.04, 0.04, -0.12], [-5.7, 0.2, 0.2, -0.1], [-5, 0.36, 0.38, -0.05], [-4, 0.46, 0.54, 0.02], [-2.6, 0.5, 0.66, 0.05], [-0.8, 0.56, 0.68, 0.06], [1, 0.58, 0.64, 0.06], [2.8, 0.5, 0.52, 0.1], [4.6, 0.34, 0.36, 0.2], [5.4, 0.28, 0.3, 0.24]]), k.skin, 'fuselage', g)
    for (const s of [1, -1]) {
      const n = loft([[-0.9, 0.2, 0.34, 0.16, 3], [0, 0.26, 0.4, 0.14, 2.6], [1.6, 0.22, 0.38, 0.14], [3, 0.06, 0.16, 0.16]], 20); n.translate(s * 0.62, 0, 0); mesh(n, k.skin, 'intake', g)
      mesh(new THREE.PlaneGeometry(0.34, 0.6).rotateY(Math.PI).translate(s * 0.64, 0.16, -0.88), k.dark, 'intake', g)
      mesh(loft([[-1.7, 0.03, 0.03, -0.28], [-1.2, 0.16, 0.16, -0.28], [0.2, 0.2, 0.2, -0.28], [1.1, 0.14, 0.14, -0.28], [1.6, 0.03, 0.03, -0.28]], 16).translate(s * 4.63, 0, 0), k.skin, 'tiptank', g)
    }
    pair([{ p: [0.35, -0.45, -1.05], c: 2.5, t: 0.3 }, { p: [4.6, -0.26, -0.45], c: 1.25, t: 0.13 }], k, 'wing', g)
    o.ail = pair([{ p: [2.9, -0.34, 0.75], c: 0.42, t: 0.1 }, { p: [4.4, -0.27, 0.62], c: 0.34, t: 0.06 }], k, 'aileron', g, [0, -0.32, 0.72])
    o.flap = pair([{ p: [0.6, -0.44, 1.2], c: 0.72, t: 0.15 }, { p: [2.85, -0.35, 0.95], c: 0.55, t: 0.1 }], k, 'flap', g, [0, -0.42, 1.1])
    o.stab = pair([{ p: [0.18, 0.62, 4.3], c: 1.3, t: 0.12 }, { p: [2.15, 0.62, 4.85], c: 0.65, t: 0.06 }], k, 'stabilator', g, [0, 0.62, 5.2])
    mesh(foil([{ p: [0, 0.3, 2.9], c: 2.6, t: 0.18 }, { p: [0, 0.75, 3.9], c: 1.75, t: 0.16 }, { p: [0, 2.55, 5.1], c: 0.85, t: 0.07 }], [1, 0, 0]), k.skin, 'fin', g)
    o.rud = [mesh(foil([{ p: [0, 0.6, 0], c: 0.5, t: 0.1 }, { p: [0, 2.35, 0.3], c: 0.35, t: 0.05 }], [1, 0, 0]), k.skin, 'rudder', g)]; o.rud[0].position.z = 5.55
    mesh(loft([[-4.35, 0.05, 0.05, 0.42], [-3.8, 0.36, 0.4, 0.55], [-3, 0.42, 0.58, 0.66], [-1.9, 0.42, 0.68, 0.74], [-1, 0.36, 0.5, 0.68], [-0.4, 0.16, 0.16, 0.62]], 24), k.glass, 'canopy', g)
    for (const z of [-3.75, -2.35, -1.05]) mesh(new THREE.TorusGeometry(z === -2.35 ? 0.42 : 0.38, 0.024, 6, 24, Math.PI).scale(1, 1.4, 1).translate(0, 0.62, z), k.dark, 'canopy', g)
    o.pilot = [seat(k, g, 0.3, -2.95), seat(k, g, 0.52, -1.55)]
    o.noz = [nozzle(k, 0, 0.26, 5.35, 0.27, 0.35, g)]
    mesh(new THREE.BoxGeometry(0.26, 0.24, 1.3).translate(0, -0.72, -1.9), k.dark, 'gun', g)
    o.gear.push([wheel(k, 0, -1.55, -3.5, 0.22, -0.4, g), 'x', -1.6], [wheel(k, 1.22, -1.55, 0.72, 0.3, -0.45, g), 'z', -1.5], [wheel(k, -1.22, -1.55, 0.72, 0.3, -0.45, g), 'z', 1.5])
    o.lights = lights(g, 4.85, -0.28, -1.2, [0, 2.5, 6]); o.eye = [0, 0.84, -3.0]; o.tips = [[4.7, -0.28, 1.2], [-4.7, -0.28, 1.2]]
    decals(k, g, [{ p: [3.3, -0.21, 0.1], s: 0.85, r: [-Math.PI / 2, 0, 0] }, { p: [-3.3, -0.21, 0.1], s: 0.85, r: [-Math.PI / 2, 0, 0] }, { p: [0.1, 1.45, 5.0], s: 0.6, r: [0, Math.PI / 2, 0] }, { p: [-0.1, 1.45, 5.0], s: 0.6, r: [0, -Math.PI / 2, 0] }, { num: k.P.num, p: [0.5, 0.05, -4.35], s: 0.5, r: [0, Math.PI / 2, 0] }, { num: k.P.num, p: [-0.5, 0.05, -4.35], s: 0.5, r: [0, -Math.PI / 2, 0] }])
  },
  f5 (k, g, o) {
    mesh(loft([[-7.2, 0.04, 0.03, -0.1], [-6.4, 0.24, 0.18, -0.08], [-5, 0.36, 0.38, 0], [-3.2, 0.42, 0.56, 0.06], [-1, 0.62, 0.6, 0.06, 2.4], [1.5, 0.66, 0.5, 0.04, 2.6], [4, 0.62, 0.42, 0.02, 2.6], [5.9, 0.56, 0.34, 0.02, 2.6]]), k.skin, 'fuselage', g)
    for (const s of [1, -1]) { const n = loft([[-1.9, 0.18, 0.34, 0.02, 3], [-0.6, 0.24, 0.38, 0.02, 2.6], [2, 0.12, 0.3, 0]], 18); n.translate(s * 0.62, 0, 0); mesh(n, k.skin, 'intake', g); mesh(new THREE.PlaneGeometry(0.28, 0.58).rotateY(Math.PI).translate(s * 0.63, 0.02, -1.88), k.dark, 'intake', g) }
    pair([{ p: [0.55, -0.12, -2.2], c: 2.6, t: 0.06 }, { p: [1.05, -0.14, -0.3], c: 2.9, t: 0.14 }, { p: [4.0, -0.16, 1.55], c: 0.75, t: 0.05 }], k, 'wing', g)
    o.stab = pair([{ p: [0.6, -0.12, 4.2], c: 1.5, t: 0.08 }, { p: [2.15, -0.25, 5.2], c: 0.6, t: 0.03 }], k, 'stabilator', g, [0, -0.12, 5])
    mesh(foil([{ p: [0, 0.35, 2.4], c: 3.1, t: 0.14 }, { p: [0, 2.35, 5.0], c: 0.85, t: 0.05 }], [1, 0, 0]), k.skin, 'fin', g)
    mesh(loft([[-4.6, 0.05, 0.05, 0.42], [-3.9, 0.3, 0.36, 0.5], [-3, 0.34, 0.42, 0.54], [-1.9, 0.1, 0.1, 0.56]], 22), k.glass, 'canopy', g)
    o.pilot = [seat(k, g, 0.22, -3.3)]
    o.noz = [nozzle(k, 0.29, 0.02, 5.8, 0.26, 0.45, g), nozzle(k, -0.29, 0.02, 5.8, 0.26, 0.45, g)]
    for (const s of [1, -1]) o.msl.push(missile(k, g, s * 4.05, -0.16, 1.5, 2.8, 0.06))
    o.gear.push([wheel(k, 0, -1.7, -4.2, 0.25, -0.4, g), 'x', -1.6], [wheel(k, 1.7, -1.7, 0.9, 0.33, -0.2, g), 'z', -1.5], [wheel(k, -1.7, -1.7, 0.9, 0.33, -0.2, g), 'z', 1.5])
    o.lights = lights(g, 3.9, -0.16, 1.5, [0, 2.3, 5.9]); o.eye = [0, 0.66, -3.3]; o.tips = [[4, -0.16, 2.3], [-4, -0.16, 2.3]]
    decals(k, g, [{ p: [2.6, -0.06, 1.3], s: 0.85, r: [-Math.PI / 2, 0, 0] }, { p: [-2.6, -0.06, 1.3], s: 0.85, r: [-Math.PI / 2, 0, 0] }, { p: [0.09, 1.2, 4.6], s: 0.6, r: [0, Math.PI / 2, 0] }, { p: [-0.09, 1.2, 4.6], s: 0.6, r: [0, -Math.PI / 2, 0] }], 'red')
  },
  f1 (k, g, o) {
    mesh(loft([[-7.5, 0.03, 0.03, -0.05], [-6.6, 0.24, 0.24, -0.03], [-5.2, 0.42, 0.44, 0.02], [-3.4, 0.5, 0.62, 0.08], [-1, 0.56, 0.72, 0.08], [2, 0.56, 0.66, 0.06], [4.5, 0.5, 0.52, 0.02], [6.2, 0.42, 0.42, 0]]), k.skin, 'fuselage', g)
    for (const s of [1, -1]) { const n = loft([[-2.4, 0.26, 0.42, 0.05], [-1, 0.34, 0.5, 0.05], [1.8, 0.26, 0.46, 0.05], [3.8, 0.06, 0.2, 0.03]], 22); n.translate(s * 0.62, 0, 0); mesh(n, k.skin, 'intake', g); mesh(new THREE.ConeGeometry(0.2, 0.8, 18).rotateX(-Math.PI / 2).translate(s * 0.58, 0.05, -2.5), k.metal, 'cone', g); mesh(new THREE.CircleGeometry(0.36, 20).rotateY(Math.PI).translate(s * 0.66, 0.05, -2.3), k.dark, 'intake', g) }
    pair([{ p: [0.45, 0.55, -1.9], c: 4.1, t: 0.24 }, { p: [2.8, 0.4, 0.4], c: 2.6, t: 0.14 }, { p: [4.2, 0.32, 2.0], c: 1.25, t: 0.06 }], k, 'wing', g)
    o.stab = pair([{ p: [0.4, -0.12, 4.3], c: 1.8, t: 0.1 }, { p: [2.1, -0.2, 5.9], c: 0.6, t: 0.03 }], k, 'stabilator', g, [0, -0.12, 5.3])
    mesh(foil([{ p: [0, 0.45, 2.3], c: 3.7, t: 0.18 }, { p: [0, 2.75, 5.0], c: 1.05, t: 0.05 }], [1, 0, 0]), k.skin, 'fin', g)
    for (const s of [1, -1]) mesh(foil([{ p: [s * 0.3, -0.35, 4], c: 1.4, t: 0.05 }, { p: [s * 0.45, -0.85, 4.6], c: 0.7, t: 0.03 }], [1, 0, 0]), k.skin, 'ventral', g)
    mesh(loft([[-5.1, 0.05, 0.05, 0.42], [-4.4, 0.32, 0.36, 0.52], [-3.6, 0.38, 0.46, 0.58], [-2.6, 0.26, 0.2, 0.6]], 22), k.glass, 'canopy', g)
    o.pilot = [seat(k, g, 0.25, -3.8)]
    o.noz = [nozzle(k, 0, 0, 6.05, 0.42, 0.6, g)]
    for (const s of [1, -1]) o.msl.push(missile(k, g, s * 4.28, 0.32, 1.9, 2.8, 0.08))
    o.gear.push([wheel(k, 0, -1.9, -4.2, 0.27, -0.4, g), 'x', 1.6], [wheel(k, 1.25, -1.9, 0.9, 0.36, -0.3, g), 'x', 1.6], [wheel(k, -1.25, -1.9, 0.9, 0.36, -0.3, g), 'x', 1.6])
    o.lights = lights(g, 4.2, 0.32, 2.2, [0, 2.7, 6.1]); o.eye = [0, 0.72, -3.8]; o.tips = [[4.2, 0.32, 3], [-4.2, 0.32, 3]]
    decals(k, g, [{ p: [2.8, 0.49, 1.6], s: 1.0, r: [-Math.PI / 2, 0, 0] }, { p: [-2.8, 0.49, 1.6], s: 1.0, r: [-Math.PI / 2, 0, 0] }, { p: [0.11, 1.5, 4.9], s: 0.7, r: [0, Math.PI / 2, 0] }, { p: [-0.11, 1.5, 4.9], s: 0.7, r: [0, -Math.PI / 2, 0] }], 'red')
  },
  airliner (k, g, o) {
    mesh(loft([[-17.5, 0.2, 0.2, -0.3], [-16.6, 0.9, 0.9, -0.1], [-15, 1.4, 1.4, 0], [-12, 1.5, 1.5, 0], [9, 1.5, 1.5, 0], [14, 1.1, 1.1, 0.4], [18, 0.25, 0.3, 0.9]]), k.skin, 'fuselage', g)
    pair([{ p: [1.2, -0.8, -3.5], c: 7, t: 0.7 }, { p: [14.5, 0, 5.5], c: 2.2, t: 0.2 }], k, 'wing', g)
    pair([{ p: [0.2, 5.2, 16.5], c: 3, t: 0.3 }, { p: [5.8, 5.2, 18.6], c: 1.4, t: 0.12 }], k, 'stabilator', g)
    mesh(foil([{ p: [0, 1, 11.5], c: 6, t: 0.5 }, { p: [0, 5.3, 16.2], c: 3.4, t: 0.3 }], [1, 0, 0]), k.skin, 'fin', g)
    for (const s of [1, -1]) { const n = loft([[8.5, 0.62, 0.62, 0.6], [10, 0.72, 0.72, 0.6], [13, 0.5, 0.5, 0.6]], 20); n.translate(s * 2.3, 0, 0); mesh(n, k.skin, 'engine', g) }
    const win = new THREE.InstancedMesh(new THREE.BoxGeometry(0.03, 0.34, 0.26), new THREE.MeshBasicMaterial({ color: '#ffe2a6' }), 60); const m = new THREE.Matrix4()
    for (let i = 0; i < 60; i++) win.setMatrixAt(i, m.makeTranslation(i % 2 ? 1.47 : -1.47, 0.45, -12 + (i >> 1) * 0.72)); g.add(win)
    mesh(loft([[-14.5, 1.52, 0.18, 0.1, 4], [12, 1.32, 0.16, 0.2, 4]], 24), k.red, null, g)
    o.lights = lights(g, 14.5, 0, 6, [0, 5.4, 19.8])
  },
  bomber (k, g, o) {
    mesh(loft([[-11, 0.1, 0.1, 0], [-10.2, 0.7, 0.7, 0], [-8, 1.05, 1.05, 0], [4, 1.05, 1.05, 0], [9, 0.7, 0.7, 0.2], [11.5, 0.3, 0.3, 0.4]]), k.skin, 'fuselage', g)
    pair([{ p: [0.9, 0, -3], c: 5.6, t: 0.6 }, { p: [3.2, 0, -2.2], c: 4.6, t: 0.5 }, { p: [11, 0.2, 2.2], c: 1.8, t: 0.15 }], k, 'wing', g)
    pair([{ p: [0.3, 0.6, 8], c: 2.6, t: 0.2 }, { p: [4.4, 0.9, 9.8], c: 1.2, t: 0.08 }], k, 'stabilator', g)
    mesh(foil([{ p: [0, 0.6, 6.5], c: 4.6, t: 0.3 }, { p: [0, 4.4, 10], c: 1.6, t: 0.1 }], [1, 0, 0]), k.skin, 'fin', g)
    for (const s of [1, -1]) { const n = loft([[-4.4, 0.6, 0.6, 0], [-3, 0.72, 0.72, 0], [2.4, 0.6, 0.6, 0]], 20); n.translate(s * 2.8, 0, 0); mesh(n, k.skin, 'engine', g); mesh(new THREE.CircleGeometry(0.56, 20).rotateY(Math.PI).translate(s * 2.8, 0, -4.38), k.dark, null, g) }
    decals(k, g, [{ p: [7, 0.32, 1.2], s: 1.6, r: [-Math.PI / 2, 0, 0] }, { p: [-7, 0.32, 1.2], s: 1.6, r: [-Math.PI / 2, 0, 0] }], 'red')
    o.lights = lights(g, 11, 0.2, 3, [0, 4.4, 11.6])
  },
  an2 (k, g, o) {
    mesh(loft([[-5.1, 0.45, 0.45, 0], [-4.9, 0.72, 0.72, 0], [-3.6, 0.78, 0.8, 0], [-2.4, 0.85, 1.05, 0.05, 2.6], [1.5, 0.82, 1, 0.05, 2.6], [5, 0.4, 0.55, 0.25], [6.8, 0.1, 0.2, 0.4]]), k.skin, 'fuselage', g)
    mesh(loft([[-3.2, 0.5, 0.2, 0.9], [-2.7, 0.72, 0.5, 1.1, 3], [-1.6, 0.7, 0.5, 1.1, 3], [-1, 0.5, 0.2, 1]], 20), k.dark, 'canopy', g)
    pair([{ p: [0.4, 1.5, -2.6], c: 2.4, t: 0.32 }, { p: [9, 1.75, -2.6], c: 2.4, t: 0.26 }], k, 'wing', g); pair([{ p: [0.6, -0.8, -2.3], c: 2, t: 0.28 }, { p: [7.1, -0.5, -2.3], c: 2, t: 0.22 }], k, 'wing', g)
    for (const s of [1, -1]) { const b = mesh(new THREE.BoxGeometry(0.08, 2.3, 0.7).translate(s * 5.6, 0.55, -1.5), k.dark, null, g); void b }
    pair([{ p: [0.1, 0.6, 5.1], c: 1.5, t: 0.16 }, { p: [3.6, 0.6, 5.3], c: 1.2, t: 0.1 }], k, 'stabilator', g)
    mesh(foil([{ p: [0, 0.4, 4.6], c: 2.3, t: 0.2 }, { p: [0, 2.6, 5.2], c: 1.5, t: 0.1 }], [1, 0, 0]), k.skin, 'fin', g)
    o.prop = new THREE.Group(); o.prop.position.set(0, 0, -5.3); for (let i = 0; i < 4; i++) { const b = mesh(new THREE.BoxGeometry(0.2, 1.75, 0.05).translate(0, 0.9, 0), k.dark, null, o.prop); b.rotation.z = i * Math.PI / 2 } mesh(new THREE.ConeGeometry(0.2, 0.5, 14).rotateX(-Math.PI / 2), k.metal, null, o.prop); g.add(o.prop)
    for (const x of [1.6, -1.6]) wheel(k, x, -2.2, -2, 0.5, -0.8, g)
    o.lights = lights(g, 9, 1.75, -2, [0, 2.6, 6.7])
  },
  mi17 (k, g, o) {
    mesh(loft([[-5.2, 0.3, 0.3, -0.3], [-4.6, 0.95, 0.95, 0], [-3, 1.25, 1.25, 0.05, 2.6], [2, 1.25, 1.25, 0.05, 2.6], [4.2, 0.6, 0.6, 0.6], [11, 0.25, 0.3, 1]]), k.skin, 'fuselage', g)
    mesh(loft([[-3, 0.3, 0.3, 1.5], [-2, 0.7, 0.5, 1.6], [1.4, 0.7, 0.5, 1.6], [3, 0.2, 0.2, 1.4]], 20), k.skin, 'engine', g)
    mesh(foil([{ p: [0, 1, 10], c: 1.6, t: 0.2 }, { p: [0, 3.2, 11], c: 0.8, t: 0.1 }], [1, 0, 0]), k.skin, 'fin', g)
    o.rotor = new THREE.Group(); o.rotor.position.set(0, 2.5, -0.6)
    for (let i = 0; i < 5; i++) { const b = mesh(new THREE.BoxGeometry(10.4, 0.05, 0.45).translate(5.2, 0, 0), k.dark, null, o.rotor); b.rotation.y = i * Math.PI * 0.4 }
    g.add(o.rotor)
    for (const [x, z] of [[1.9, 1.4], [-1.9, 1.4], [0, -3.8]]) wheel(k, x, -2, z, 0.35, -1, g)
    decals(k, g, [{ p: [1.27, 0.2, 0], s: 1.1, r: [0, Math.PI / 2, 0] }, { p: [-1.27, 0.2, 0], s: 1.1, r: [0, -Math.PI / 2, 0] }])
    o.lights = lights(g, 1.3, 0.5, -3, [0, 3.2, 11.6])
  }
}

/** Merge the static skin of one aircraft by material, so each needs only a dozen draw calls. */
function compact (root, keep) {
  const by = new Map(); root.updateMatrixWorld(true)
  const kill = []
  root.traverse((m) => {
    if (!m.isMesh || m.isInstancedMesh || m.material.transparent) return
    for (let p = m; p; p = p.parent) if (keep.has(p)) return
    const mats = Array.isArray(m.material) ? m.material : [m.material]
    const g = m.geometry.index ? m.geometry : null; if (!g) return
    const groups = g.groups.length ? g.groups : [{ start: 0, count: g.index.count, materialIndex: 0 }]
    for (const gr of groups) {
      const p = g.clone(); p.clearGroups(); p.setIndex(Array.from(g.index.array.slice(gr.start, gr.start + gr.count))); p.applyMatrix4(m.matrixWorld)
      for (const n of Object.keys(p.attributes)) if (!['position', 'normal', 'uv'].includes(n)) p.deleteAttribute(n)
      const mat = mats[gr.materialIndex] || mats[0]
      if (!by.has(mat)) by.set(mat, []); by.get(mat).push(p)
    }
    kill.push(m)
  })
  kill.forEach((m) => m.parent.remove(m))
  for (const [mat, list] of by) { const m = new THREE.Mesh(mergeGeometries(list), mat); m.castShadow = true; m.receiveShadow = true; root.add(m) }
}

/** opts.detail keeps every named part separate, for the hangar. */
export function buildAircraft (type, opts = {}) {
  const k = kit(type); if (opts.number) k.P = { ...k.P, num: String(opts.number) }; const g = new THREE.Group()
  const o = { gear: [], msl: [], noz: [], ail: [], flap: [], stab: [], rud: [], lights: [], pilot: [], tips: [], rotor: null, eye: [0, 1, -3] }
  BUILD[type](k, g, o)
  if (!opts.detail) {
    const keep = new Set([...o.gear.map((x) => x[0]), ...o.msl, ...o.ail, ...o.flap, ...o.stab, ...o.rud, ...o.pilot, ...(o.rotor ? [o.rotor] : []), ...(o.prop ? [o.prop] : [])])
    compact(g, keep)
    // each undercarriage leg and missile is a single object per material too
    for (const [w] of o.gear) { const m = w.position.clone(); const q = new THREE.Group(); while (w.children.length) q.add(w.children[0]); compact(q, new Set()); w.add(q); w.position.copy(m) }
    for (const w of o.msl) { const q = new THREE.Group(); while (w.children.length) q.add(w.children[0]); compact(q, new Set()); w.add(q) }
  }
  g.userData = o; o.kit = k; o.type = type
  return g
}

/** Move control surfaces, gear and flame to match the simulation. */
export function animate (model, ac, t, dt) {
  const o = model.userData; const c = ac.ctl
  if (o.prop) { o.prop.rotation.z += dt * 40; return }
  if (o.rotor) { o.rotor.rotation.y += dt * 19; return }
  if (!c) return
  const s = o.s || (o.s = { p: 0, r: 0, y: 0 }); const f = Math.min(1, dt * 12)
  const pit = c.alpha != null ? Math.max(-1, Math.min(1, (ac.nz - 1) / 6)) : c.pitch
  s.p += (pit - s.p) * f; s.r += (c.roll - s.r) * f; s.y += (c.yaw - s.y) * f
  o.stab.forEach((m, i) => { m.rotation.x = s.p * 0.28 + (i ? 1 : -1) * s.r * -0.08 })
  o.ail.forEach((m, i) => { m.rotation.x = (i ? -1 : 1) * -s.r * 0.35 })
  o.flap.forEach((m) => { m.rotation.x = -ac.flapPos * 0.33 })
  o.rud.forEach((m) => { m.rotation.y = -s.y * -0.35 })
  for (const [w, ax, ang] of o.gear) { w.visible = ac.gearPos > 0.02; w.rotation[ax] = (1 - ac.gearPos) * ang }
  o.msl.forEach((m, i) => { m.visible = ac.d.missiles === 0 || i < ac.missiles })
  for (const n of o.noz) { const l = ac.abLit * (1 - ac.engineOut * 0.9); n.flame.visible = l > 0.03; const j = 0.92 + Math.sin(t * 61) * 0.05 + Math.sin(t * 97) * 0.05; n.flame.scale.set(l, l, l * j); n.disc.material.color.setRGB(0.12 + ac.rpm * 0.35 + ac.abLit * 0.6, 0.05 + ac.rpm * 0.08 + ac.abLit * 0.35, 0.03 + ac.abLit * 0.12) }
  o.lights.forEach((m, i) => { m.visible = i < 2 || Math.sin(t * 5) > 0.3 })
}
