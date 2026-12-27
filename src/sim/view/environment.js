import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { runwayTexture, cloud, canvasTexture } from './textures.js'
import { buildAircraft } from './models.js'
import { rng, smooth, lerp, DEG } from '../core/math.js'
import { noise } from '../core/world.js'

/** Light moods. sun: [azimuth°, elevation°]. */
export const TIMES = {
  morning: { sun: [128, 24], zenith: '#2f6fb0', horizon: '#cfe0e6', ground: '#9db0ac', sunCol: '#fff0d2', sunI: 3.0, amb: 1.15, fog: '#c3d5dc', exp: 1.0, cloud: '#ffffff' },
  day: { sun: [205, 52], zenith: '#2465b4', horizon: '#c5dcea', ground: '#9fb3b4', sunCol: '#fff8ea', sunI: 3.4, amb: 1.3, fog: '#bcd3e0', exp: 1.0, cloud: '#ffffff' },
  dawn: { sun: [92, 5], zenith: '#30507c', horizon: '#f0b087', ground: '#8d7f80', sunCol: '#ffc093', sunI: 2.8, amb: 1.5, fog: '#c99f94', exp: 1.05, cloud: '#ffd0b4' },
  dusk: { sun: [262, 7], zenith: '#2c3e68', horizon: '#eb9a6d', ground: '#5b5563', sunCol: '#ffb68c', sunI: 2.5, amb: 1.35, fog: '#a98083', exp: 1.05, cloud: '#f2ae93' },
  night: { sun: [150, 38], zenith: '#050b18', horizon: '#1a2a40', ground: '#0b121c', sunCol: '#a9c0e8', sunI: 1.15, amb: 0.8, fog: '#111c2b', exp: 1.15, cloud: '#33415a', night: true }
}
export const sunVector = (t, out = new THREE.Vector3()) => { const [a, e] = TIMES[t].sun; const c = Math.cos(e * DEG); return out.set(Math.sin(a * DEG) * c, Math.sin(e * DEG), -Math.cos(a * DEG) * c) }

function skyDome (T, sun) {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, toneMapped: false,
    uniforms: { zen: { value: new THREE.Color(T.zenith) }, hor: { value: new THREE.Color(T.horizon) }, gr: { value: new THREE.Color(T.fog) }, sc: { value: new THREE.Color(T.sunCol) }, sun: { value: sun }, night: { value: T.night ? 1 : 0 } },
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position,1.); gl_Position = p.xyww; }',
    fragmentShader: `varying vec3 d; uniform vec3 zen,hor,gr,sc,sun; uniform float night;
      float h31(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
      void main(){ vec3 n=normalize(d); float y=n.y; float s=max(dot(n,normalize(sun)),0.);
        vec3 c=mix(hor,zen,pow(smoothstep(-.02,.75,y),.55));
        c=mix(c,gr,smoothstep(.03,-.05,y));
        c+=sc*(pow(s,8.)*.16+pow(s,64.)*.22)*(1.-night*.8);
        c=mix(c,sc*1.15,smoothstep(.99965,.9998,s)*(1.-night*.25));
        if(night>.5&&y>0.){ vec3 q=floor(n*230.); float r=h31(q); vec3 f=fract(n*230.)-.5; c+=vec3(.85,.9,1.)*step(.9965,r)*smoothstep(.4,.05,length(f))*smoothstep(0.,.25,y)*(.4+.6*fract(r*777.)); }
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  })
  const m = new THREE.Mesh(new THREE.SphereGeometry(1000, 32, 20), mat); m.frustumCulled = false; m.renderOrder = -100
  return m
}

const C = { grass: new THREE.Color('#7c8f4d'), forest: new THREE.Color('#3b5433'), rock: new THREE.Color('#87807a'), snow: new THREE.Color('#e9eef0'), sand: new THREE.Color('#c9b98f'), dry: new THREE.Color('#a59a62') }

/** Field patchwork, forest speckle and roads computed per pixel from world position. */
function terrainMaterial (kind) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true })
  m.onBeforeCompile = (s) => {
    s.uniforms.uFields = { value: kind === 'islands' ? 0 : 1 }
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; attribute float field; varying float vF;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz; vF=field;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vW; varying float vF; uniform float uFields;
      float h2(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
      float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      { vec2 p=vW.xz; float dist=length(vViewPosition);
        float big=n2(p/2600.);
        float ang=floor(n2(floor(p/2100.)*7.3)*5.)*.42; mat2 R=mat2(cos(ang),-sin(ang),sin(ang),cos(ang));
        vec2 q=R*p/vec2(720.,310.); q.x+=h2(vec2(floor(q.y),3.))*3.; vec2 c=floor(q); vec2 f=fract(q); float r=h2(c+ang);
        vec3 fc= r<.2?vec3(.62,.55,.27): r<.36?vec3(.34,.42,.17): r<.52?vec3(.47,.36,.22): r<.68?vec3(.5,.56,.24): r<.8?vec3(.72,.62,.2): r<.9?vec3(.27,.36,.16):vec3(.55,.5,.36);
        float rows=sin(q.y*310.*.75)*.5+.5; float near=1.-smoothstep(200.,1600.,dist);
        fc*=.93+.1*n2(p/38.)+.09*rows*near;
        float edge=min(min(f.x,1.-f.x)*720.,min(f.y,1.-f.y)*310.); fc=mix(vec3(.36,.4,.22),fc,smoothstep(1.5,6.+dist*.0022,edge)); fc=mix(fc,vec3(dot(fc,vec3(.33,.5,.17)))*vec3(1.02,1.03,.86),.26); fc=mix(fc,vec3(.47,.49,.29),smoothstep(2500.,16000.,dist)*.55);
        diffuseColor.rgb=mix(diffuseColor.rgb,fc*fc*1.25,vF*uFields*smoothstep(.12,.3,big));
        float g=n2(p/7.)*.5+n2(p/31.)*.5; diffuseColor.rgb*=.8+.4*mix(.5,g,1.-smoothstep(1500.,9000.,dist)); diffuseColor.rgb*=.88+.24*n2(p/420.);
        vec2 rd=vec2(abs(p.x-900.*sin(p.y/2900.)-6200.),abs(p.y+700.*sin(p.x/3300.)-4300.)); float road=1.-smoothstep(4.,7.+dist*.002,min(rd.x,rd.y)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.32,.31,.29),road*vF*uFields); }`)
  }
  return m
}

class Terrain {
  constructor (world, quality) {
    this.w = world; this.group = new THREE.Group(); this.size = 5000
    this.R = quality === 'low' ? 5 : quality === 'medium' ? 7 : 8
    this.res = quality === 'low' ? [40, 16, 8] : quality === 'medium' ? [64, 24, 10] : [96, 32, 12]
    this.mat = terrainMaterial(world.kind); this.map = new Map(); this.queue = []
    this.key = null
  }

  geo (cx, cz, n) {
    const S = this.size; const st = S / n; const w = this.w; const N = n + 3 // one extra ring becomes a skirt
    const pos = new Float32Array(N * N * 3); const col = new Float32Array(N * N * 3); const nor = new Float32Array(N * N * 3); const fld = new Float32Array(N * N)
    const H = new Float32Array((N + 2) * (N + 2)); const M = N + 2
    for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) H[j * M + i] = w.heightAt(cx + (i - 2) * st, cz + (j - 2) * st)
    const c = new THREE.Color()
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        const k = j * N + i; const ii = i + 1; const jj = j + 1
        const skirt = i === 0 || j === 0 || i === N - 1 || j === N - 1
        const ei = Math.min(n + 1, Math.max(1, i)); const ej = Math.min(n + 1, Math.max(1, j))
        let h = H[(ej + 1) * M + ei + 1]
        const dx = (H[(ej + 1) * M + ei + 2] - H[(ej + 1) * M + ei]) / (2 * st); const dz = (H[(ej + 2) * M + ei + 1] - H[ej * M + ei + 1]) / (2 * st)
        const l = Math.hypot(dx, 1, dz); const slope = 1 - 1 / l
        const x = cx + (ei - 1) * st; const z = cz + (ej - 1) * st
        // colour by height and slope
        const nn = noise(x / 900, z / 900); const isl = w.kind === 'islands'
        c.copy(C.grass).lerp(C.dry, isl ? 0.25 + nn * 0.5 : nn * 0.55)
        const wood = isl ? smooth(0.45, 0.62, nn) * 0.9 : Math.max(smooth(0.66, 0.74, nn), smooth(230, 420, h))
        c.lerp(C.forest, wood)
        c.lerp(C.rock, Math.max(smooth(0.13, 0.32, slope), smooth(1050, 1450, h)))
        c.lerp(C.snow, smooth(1350, 1650, h) * (1 - smooth(0.25, 0.4, slope)))
        c.lerp(C.sand, 1 - smooth(2, 9, h))
        if (skirt) h -= st * 0.5 + 12
        pos[k * 3] = x - cx; pos[k * 3 + 1] = h; pos[k * 3 + 2] = z - cz
        nor[k * 3] = -dx / l; nor[k * 3 + 1] = 1 / l; nor[k * 3 + 2] = -dz / l
        col[k * 3] = c.r; col[k * 3 + 1] = c.g; col[k * 3 + 2] = c.b
        fld[k] = (1 - smooth(0.012, 0.05, slope)) * (1 - wood) * smooth(9, 16, h) * (1 - smooth(200, 320, h))
        if (w.runway) { const r = w.toRunway(x, z); if (Math.abs(r.along) < 2300 && Math.abs(r.across) < 700) fld[k] = 0 }
        void ii; void jj
      }
    }
    const idx = new Uint32Array((N - 1) * (N - 1) * 6); let q = 0
    for (let j = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) { const a = j * N + i; idx[q++] = a; idx[q++] = a + N; idx[q++] = a + 1; idx[q++] = a + 1; idx[q++] = a + N; idx[q++] = a + N + 1 }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('field', new THREE.BufferAttribute(fld, 1))
    g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeBoundingSphere()
    return g
  }

  update (x, z, budget = 1) {
    const S = this.size; const ix = Math.floor(x / S); const iz = Math.floor(z / S); const key = ix + ',' + iz
    if (key !== this.key) {
      this.key = key; const want = new Map()
      for (let j = -this.R; j <= this.R; j++) for (let i = -this.R; i <= this.R; i++) { const d = Math.max(Math.abs(i), Math.abs(j)); if (i * i + j * j > this.R * this.R + 2) continue; want.set((ix + i) + ',' + (iz + j), { x: ix + i, z: iz + j, d, lod: d <= 1 ? 0 : d <= 3 ? 1 : 2 }) }
      for (const [k, m] of this.map) if (!want.has(k)) { this.group.remove(m); m.geometry.dispose(); this.map.delete(k) }
      this.queue = [...want].filter(([k, v]) => !this.map.has(k) || this.map.get(k).userData.lod !== v.lod).sort((a, b) => a[1].d - b[1].d)
    }
    while (budget-- > 0 && this.queue.length) {
      const [k, v] = this.queue.shift(); const g = this.geo(v.x * S, v.z * S, this.res[v.lod]); const old = this.map.get(k)
      if (old) { old.geometry.dispose(); old.geometry = g; old.userData.lod = v.lod } else { const m = new THREE.Mesh(g, this.mat); m.position.set(v.x * S, 0, v.z * S); m.userData.lod = v.lod; m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); this.map.set(k, m); this.group.add(m) }
    }
    return this.queue.length
  }
}

function water (T, sun) {
  const mat = new THREE.ShaderMaterial({
    fog: true, uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { t: { value: 0 }, sun: { value: sun }, sc: { value: new THREE.Color(T.sunCol) }, sky: { value: new THREE.Color(T.horizon) }, zen: { value: new THREE.Color(T.zenith) }, deep: { value: new THREE.Color(T.night ? '#050d16' : '#12414f') }, si: { value: T.night ? 0.25 : 1 } }]),
    vertexShader: '#include <common>\n#include <fog_pars_vertex>\nvarying vec3 w; void main(){ vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; vec4 mvPosition=viewMatrix*p; gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader: `#include <common>
      #include <fog_pars_fragment>
      varying vec3 w; uniform float t,si; uniform vec3 sun,sc,sky,zen,deep;
      float h2(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
      float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
      float hh(vec2 p){ return n2(p/34.+t*.35)*1.2+n2(p/13.-t*.6)*.5+n2(p/5.+t*1.1)*.2; }
      void main(){ vec3 V=cameraPosition-w; float d=length(V); V/=d; float e=1.+d*.004; float h=hh(w.xz);
        vec3 n=normalize(vec3((h-hh(w.xz+vec2(e,0.)))/e,1.2+d*.0004,(h-hh(w.xz+vec2(0.,e)))/e));
        float fr=.03+.97*pow(1.-max(dot(n,V),0.),4.); vec3 r=reflect(-V,n);
        vec3 c=mix(deep*(.75+.5*n2(w.xz/900.)),mix(sky,zen,clamp(r.y*1.6,0.,1.)),clamp(fr,0.,.85));
        c+=sc*pow(max(dot(r,normalize(sun)),0.),160.)*1.6*si;
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`
  })
  mat.uniforms.sun.value = sun
  const m = new THREE.Mesh(new THREE.PlaneGeometry(130000, 130000, 1, 1).rotateX(-Math.PI / 2), mat); m.position.y = -0.5
  return m
}

function inst (geo, mat, list, shadow) {
  const m = new THREE.InstancedMesh(geo, mat, list.length); const M = new THREE.Matrix4(); const q = new THREE.Quaternion(); const e = new THREE.Euler(); const p = new THREE.Vector3(); const s = new THREE.Vector3()
  list.forEach((l, i) => { M.compose(p.set(l.x, l.y, l.z), q.setFromEuler(e.set(0, l.r || 0, 0)), s.set(l.sx || l.s || 1, l.sy || l.s || 1, l.sz || l.s || 1)); m.setMatrixAt(i, M); if (l.c) m.setColorAt(i, l.c) })
  m.castShadow = !!shadow; m.receiveShadow = true; m.computeBoundingSphere?.()
  return m
}

let slabTex = null
/** Concrete slabs, 6 m each, with tar joints, stains and patches. */
const slabs = () => slabTex || (slabTex = canvasTexture(512, 512, (g, W) => {
  const r = rng(9); g.fillStyle = '#85877f'; g.fillRect(0, 0, W, W)
  for (let i = 0; i < 16; i++) { const v = (r() - 0.5) * 22; g.fillStyle = `rgb(${133 + v},${135 + v},${127 + v})`; g.fillRect((i % 4) * 128, (i >> 2) * 128, 128, 128) }
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,255,250' : '20,20,20'},${r() * 0.08})`; g.fillRect(r() * W, r() * W, 1 + r() * 4, 1 + r() * 4) }
  for (let i = 0; i < 9; i++) { const x = r() * W; const y = r() * W; const R = 8 + r() * 34; const q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, 'rgba(25,24,22,.3)'); q.addColorStop(1, 'rgba(25,24,22,0)'); g.fillStyle = q; g.fillRect(x - R, y - R, R * 2, R * 2) }
  g.strokeStyle = 'rgba(28,28,26,.75)'; g.lineWidth = 2.5; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, W); g.moveTo(0, i * 128); g.lineTo(W, i * 128); g.stroke() }
}, { repeat: true, aniso: 16 }))

function airfield (w, T, quality) {
  const g = new THREE.Group(); const rw = w.runway; if (!rw) return g
  g.position.y = rw.elev; g.rotation.y = -rw.heading * DEG // local −Z runs along the runway
  const tarmac = new THREE.MeshLambertMaterial({ map: slabs(), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
  const strip = (wd, len, x, z, m) => { const pg = new THREE.PlaneGeometry(wd, len).rotateX(-Math.PI / 2); if (m === tarmac) { const uv = pg.attributes.uv; for (let i = 0; i < 4; i++) uv.setXY(i, uv.getX(i) * wd / 24, uv.getY(i) * len / 24) } const o = new THREE.Mesh(pg, m); o.position.set(x, 0.12, z); o.receiveShadow = true; g.add(o); return o }
  strip(rw.width, rw.length, 0, 0, new THREE.MeshLambertMaterial({ map: runwayTexture(rw.names[0], rw.names[1]), polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })).position.y = 0.16
  strip(24, rw.length, 230, 0, tarmac)
  for (const a of [-1220, 0, 1220]) strip(230, 24, 115, -a, tarmac)
  strip(150, 620, 330, 700, tarmac)
  // hardened shelters
  const conc = new THREE.MeshLambertMaterial({ color: '#8b8f82', side: THREE.DoubleSide }); const dark = new THREE.MeshLambertMaterial({ color: '#1c2021' })
  for (let i = 0; i < 7; i++) {
    const s = new THREE.Mesh(new THREE.CylinderGeometry(10, 11, 30, 20, 1, true, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2).rotateY(Math.PI / 2), conc); s.position.set(440, 0, 960 - i * 88); s.scale.y = 0.75; s.castShadow = true; g.add(s)
    const b = new THREE.Mesh(new THREE.CircleGeometry(10, 20, 0, Math.PI).rotateY(-Math.PI / 2), dark); b.position.set(438 - 8, 0, 960 - i * 88); b.scale.y = 0.72; g.add(b)
  }
  // tower and buildings
  const wall = new THREE.MeshLambertMaterial({ color: '#d8d4c4' }); const roof = new THREE.MeshLambertMaterial({ color: '#8c4a38' }); const glass = new THREE.MeshLambertMaterial({ color: T.night ? '#ffdc9a' : '#4a6a72', emissive: T.night ? '#c98f3a' : '#000' })
  const box = (a, b, c, x, y, z, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o }
  box(9, 16, 9, 300, 8, 60, wall); box(13, 4, 13, 300, 18, 60, glass); box(14.5, 0.8, 14.5, 300, 20.4, 60, roof); box(28, 8, 14, 322, 4, 60, wall); box(29, 1, 15, 322, 8.4, 60, roof)
  for (let i = 0; i < 4; i++) { box(44, 9, 15, 520, 4.5, 260 - i * 46, wall); box(45, 1.2, 16, 520, 9.4, 260 - i * 46, roof) }
  // windsock
  const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.8, 4.5, 12, 1, true).rotateZ(Math.PI / 2).translate(2.2, 0, 0), new THREE.MeshLambertMaterial({ color: '#e2502b', side: THREE.DoubleSide })); sock.position.set(80, 7, 900); g.add(sock); box(0.2, 7, 0.2, 80, 3.5, 900, conc)
  // lights: runway edge, threshold, approach line
  const P = []; const Cc = []; const add = (x, y, z, c) => { P.push(x, y, z); const k = new THREE.Color(c); Cc.push(k.r, k.g, k.b) }
  for (let z = -rw.length / 2; z <= rw.length / 2; z += 60) for (const x of [-rw.width / 2 - 1.5, rw.width / 2 + 1.5]) add(x, 0.6, z, '#fff3cf')
  for (let x = -24; x <= 24; x += 4) { add(x, 0.6, rw.length / 2 + 2, '#3dff74'); add(x, 0.6, -rw.length / 2 - 2, '#ff3a2a') }
  for (let d = 60; d <= 900; d += 60) { for (const x of d === 300 ? [-16, -8, 0, 8, 16] : [-1.5, 1.5]) add(x, 1.5, rw.length / 2 + d, '#fff') }
  for (let z = -rw.length / 2; z <= rw.length / 2; z += 90) add(217, 0.4, z, '#3f7bff')
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); lg.setAttribute('color', new THREE.Float32BufferAttribute(Cc, 3))
  g.add(new THREE.Points(lg, new THREE.PointsMaterial({ size: T.night ? 3.4 : 2.2, sizeAttenuation: false, vertexColors: true, fog: false, transparent: true, opacity: T.night ? 1 : 0.75 })))
  // parked aircraft
  if (quality !== 'low') {
    const type = w.kind === 'plain' ? 'l39' : 'mig21'; const h = type === 'l39' ? 1.6 : 1.8
    for (let i = 0; i < (quality === 'high' ? 6 : 4); i++) { const a = buildAircraft(type); a.position.set(355, h, 930 - i * 24); a.rotation.y = Math.PI / 2; a.userData.lights.forEach((l) => { l.visible = false }); g.add(a) }
  }
  return g
}

function scenery (w, T, quality) {
  const g = new THREE.Group(); const r = rng(21); const isl = w.kind === 'islands'
  const nT = { low: 500, medium: 1600, high: 3200 }[quality]; const trees = []; const cols = ['#33502b', '#3f5f31', '#2b4427', '#54682f'].map((c) => new THREE.Color(c))
  let guard = 0
  while (trees.length < nT && guard++ < nT * 12) {
    const R = isl ? 9000 : 5200; const x = (r() - 0.5) * 2 * R; const z = (r() - 0.5) * 2 * R
    if (w.runway) { const q = w.toRunway(x, z); if (Math.abs(q.across) < 90 && Math.abs(q.along) < 5000) continue; if (Math.abs(q.across) < 640 && Math.abs(q.along) < 1700) continue }
    if (noise(x / 260, z / 260) < 0.56) continue
    const y = w.heightAt(x, z); if (y < 4) continue
    trees.push({ x, y: y - 0.5, z, s: 5 + r() * 6, r: r() * 6, c: cols[(r() * 4) | 0] })
  }
  const crown = mergeGeometries([new THREE.IcosahedronGeometry(0.42, 1).scale(1, 1.15, 1).translate(0, 0.72, 0), new THREE.IcosahedronGeometry(0.3, 0).translate(0.24, 0.52, 0.1)].map((x) => x.index ? x.toNonIndexed() : x))
  g.add(inst(crown, new THREE.MeshLambertMaterial({ color: '#fff' }), trees, quality === 'high'))
  // villages
  const H = []; const L = []; const vil = isl ? [[3300, -99]] : [[-3600, 2600], [4200, -3600], [-5200, -4200], [6400, 3700], [1200, 5600], [9500, -5200], [-9800, 1500]]
  for (const [vx, vz] of vil) {
    if (vz === -99) continue
    for (let i = 0; i < 46; i++) { const a = r() * 7; const d = Math.sqrt(r()) * 420; const x = vx + Math.cos(a) * d; const z = vz + Math.sin(a) * d; const y = w.heightAt(x, z); if (y > 5) { H.push({ x, y, z, r: r() * 3, sx: 8 + r() * 5, sy: 5 + r() * 2, sz: 9 + r() * 6 }); L.push(x, y + 5, z) } }
  }
  if (H.length) {
    const body = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0); const rf = new THREE.CylinderGeometry(0.01, 0.78, 0.6, 4, 1).rotateY(Math.PI / 4).translate(0, 1.3, 0)
    g.add(inst(body, new THREE.MeshLambertMaterial({ color: '#e4dccb' }), H, true), inst(rf, new THREE.MeshLambertMaterial({ color: '#a2553d' }), H, true))
    if (T.night || T.sun[1] < 9) { const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(L, 3)); g.add(new THREE.Points(lg, new THREE.PointsMaterial({ size: 2.4, sizeAttenuation: false, color: '#ffc977', fog: false }))) }
  }
  // clouds
  const tex = [1, 2, 3].map((s) => cloud(s)); g.userData.clouds = []
  const nC = { low: 26, medium: 60, high: 95 }[quality]
  for (let i = 0; i < nC; i++) {
    const m = new THREE.SpriteMaterial({ map: tex[i % 3], transparent: true, depthWrite: false, color: T.cloud, opacity: T.night ? 0.5 : 0.9, fog: true, rotation: 0 })
    const s = new THREE.Sprite(m); const a = r() * 7; const d = 3000 + r() * 24000; const k = 900 + r() * 1700
    s.position.set(Math.cos(a) * d, 1750 + r() * 700 + (i % 7 === 0 ? 2600 : 0), Math.sin(a) * d); s.scale.set(k * 1.7, k * 0.85, 1); g.add(s); g.userData.clouds.push(s)
  }
  return g
}

/** Things to photograph on the island. */
export function buildTarget (t) {
  const g = new THREE.Group(); const c = (o) => new THREE.MeshLambertMaterial(o)
  const grey = c({ color: '#6f7a7e' }); const conc = c({ color: '#b3b0a3' }); const dk = c({ color: '#30363a' }); const wh = c({ color: '#d9ddda' }); const rust = c({ color: '#8c5138' })
  const add = (geo, m, x, y, z, ry = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = true; g.add(o); return o }
  if (t.kind === 'radar') {
    add(new THREE.BoxGeometry(26, 7, 16), conc, 0, 3.5, 0); add(new THREE.BoxGeometry(6, 14, 6), grey, 24, 7, 0)
    const d = add(new THREE.SphereGeometry(11, 24, 10, 0, Math.PI * 2, 0, 0.75).rotateX(-Math.PI / 2), c({ color: '#cfd5d2', side: THREE.DoubleSide }), 24, 19, 0); g.userData.spin = d
    add(new THREE.SphereGeometry(8, 22, 16), wh, -24, 7, 6)
  } else if (t.kind === 'boats') {
    for (let i = 0; i < 4; i++) {
      const b = new THREE.Group(); b.position.set(-60 + i * 40, -5, 0); g.add(b)
      const hull = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 4, 46, 4, 1).rotateY(Math.PI / 4).rotateX(Math.PI / 2).scale(1, 0.55, 1), grey); hull.castShadow = true; b.add(hull)
      const s = new THREE.Mesh(new THREE.BoxGeometry(5, 6, 14), wh); s.position.set(0, 4.5, -3); s.castShadow = true; b.add(s)
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, 9), dk); m.position.set(0, 11, -2); b.add(m)
      for (const x of [-2.6, 2.6]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 8, 12).rotateX(Math.PI / 2 - 0.25), dk); r.position.set(x, 3.6, 11); b.add(r) }
    }
    add(new THREE.BoxGeometry(190, 4, 10), conc, 0, -3, -32); add(new THREE.BoxGeometry(60, 12, 24), rust, -40, 6, -62); add(new THREE.BoxGeometry(50, 9, 20), conc, 40, 5, -62)
  } else {
    for (let i = 0; i < 8; i++) { add(new THREE.CylinderGeometry(11, 11, 10, 26), i % 3 ? wh : grey, -45 + (i % 4) * 30, 5, i > 3 ? 30 : 0); add(new THREE.CylinderGeometry(11.3, 11.3, 0.6, 26), rust, -45 + (i % 4) * 30, 10.2, i > 3 ? 30 : 0) }
    add(new THREE.BoxGeometry(40, 7, 14), conc, 0, 3.5, -34)
  }
  g.position.copy(t.pos)
  return g
}

export class Environment {
  constructor (scene, world, time, quality) {
    const T = this.T = TIMES[time]; this.world = world; this.sun = sunVector(time)
    this.sky = skyDome(T, this.sun); scene.add(this.sky)
    this.hazeNear = 9000; this.far = quality === 'low' ? 24000 : 36000
    scene.fog = new THREE.Fog(T.fog, quality === 'low' ? 5000 : this.hazeNear, this.far)
    this.hemi = new THREE.HemisphereLight(T.horizon, T.ground, T.amb); scene.add(this.hemi)
    const L = this.light = new THREE.DirectionalLight(T.sunCol, T.sunI); L.position.copy(this.sun).multiplyScalar(300); scene.add(L, L.target)
    if (quality !== 'low') { L.castShadow = true; const s = quality === 'high' ? 2048 : 1024; L.shadow.mapSize.set(s, s); const c = L.shadow.camera; c.left = c.bottom = -45; c.right = c.top = 45; c.near = 10; c.far = 900; L.shadow.bias = -0.0006; L.shadow.normalBias = 0.05 }
    this.terrain = new Terrain(world, quality); scene.add(this.terrain.group)
    this.water = water(T, this.sun); scene.add(this.water)
    this.field = airfield(world, T, quality); scene.add(this.field)
    this.scenery = scenery(world, T, quality); scene.add(this.scenery)
  }

  prime (x, z) { this.terrain.update(x, z, 999) }
  update (cam, focus, t) {
    this.terrain.update(focus.x, focus.z, 1)
    this.water.position.x = cam.position.x; this.water.position.z = cam.position.z; this.water.material.uniforms.t.value = t
    this.light.target.position.copy(focus); this.light.position.copy(focus).addScaledVector(this.sun, 420)
  }
}
/** Reflection map from the sky, so paint and glass pick up the light of the hour. */
export function skyEnv (renderer, time) {
  const p = new THREE.PMREMGenerator(renderer); const s = new THREE.Scene(); s.add(skyDome(TIMES[time], sunVector(time)))
  const rt = p.fromScene(s, 0, 1, 2000); p.dispose()
  return rt.texture
}
export { lerp, canvasTexture }
