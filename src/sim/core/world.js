import { clamp, smooth, lerp, DEG } from './math.js'

/** Deterministic terrain: the same function feeds the 3D mesh, collisions and radar masking. */
function hash (x, y) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}
export function noise (x, y) {
  const xi = Math.floor(x); const yi = Math.floor(y)
  const xf = x - xi; const yf = y - yi
  const u = xf * xf * (3 - 2 * xf); const v = yf * yf * (3 - 2 * yf)
  const a = hash(xi, yi); const b = hash(xi + 1, yi); const c = hash(xi, yi + 1); const d = hash(xi + 1, yi + 1)
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
}
function fbm (x, y, o) { let s = 0; let a = 0.5; for (let i = 0; i < o; i++) { s += a * noise(x, y); x = x * 2.03 + 17; y = y * 2.03 + 9; a *= 0.5 } return s }
function ridge (x, y, o) { let s = 0; let a = 0.5; for (let i = 0; i < o; i++) { const n = 1 - Math.abs(noise(x, y) * 2 - 1); s += a * n * n; x = x * 2.1 + 31; y = y * 2.1 + 7; a *= 0.5 } return s }

export const fjordZ = (x) => 1500 * Math.sin(x / 3000) + 500 * Math.sin(x / 1350 + 1)

const RUNWAYS = {
  plain: { heading: 100, length: 2500, width: 50, elev: 100, names: ['10', '28'] },
  coast: { heading: 110, length: 2480, width: 50, elev: 23, names: ['11', '29'] },
  islands: null
}

export function makeWorld (kind = 'plain') {
  const rw = RUNWAYS[kind]
  let dirx = 0; let dirz = 0
  if (rw) { dirx = Math.sin(rw.heading * DEG); dirz = -Math.cos(rw.heading * DEG) }
  /** along the runway from its centre, and across it (right positive) */
  const toRunway = (x, z) => ({ along: x * dirx + z * dirz, across: x * -dirz + z * dirx })
  const fromRunway = (along, across = 0) => ({ x: along * dirx - across * dirz, z: along * dirz + across * dirx })

  function heightAt (x, z) {
    if (kind === 'islands') return islands(x, z)
    const { along, across } = toRunway(x, z)
    // flat apron around the field
    const flat = 1 - smooth(0, 1, Math.max((Math.abs(along) - 2600) / 3500, (Math.abs(across) - 700) / 2200))
    let h
    if (kind === 'plain') {
      h = 82 + fbm(x / 5200, z / 5200, 4) * 46
      const s = smooth(22000, 38000, z + (noise(x / 7000, 3) - 0.5) * 6000)
      if (s > 0) h += s * (300 + 1500 * ridge(x / 9000, z / 9000, 5))
      const river = Math.abs(z + 25000 + 1800 * Math.sin(x / 7000))
      h = lerp(-6, h, smooth(420, 1300, river))
    } else {
      h = 14 + fbm(x / 4200, z / 4200, 4) * 74
      const s = smooth(15000, 30000, -z + (noise(x / 6000, 8) - 0.5) * 5000)
      if (s > 0) h += s * (120 + 1150 * ridge(x / 8000, z / 8000, 5))
      const shore = 15500 + 2600 * Math.sin(z / 6100) + 1200 * Math.sin(z / 2300 + 2) + 500 * noise(z / 700, 1)
      const c = x - shore
      if (c > -1400) h = lerp(h, -30, smooth(-1400, 500, c) ** 0.6 * (h < 60 ? 1 : 0.98))
    }
    return flat > 0 ? lerp(h, rw.elev, flat) : h
  }

  function islands (x, z) {
    const r = Math.hypot(x / 1.35, z) + (fbm(x / 4500, z / 4500, 3) - 0.45) * 5200
    let h = -40
    const mask = 1 - smooth(7000, 10500, r)
    if (mask > 0) {
      const m = 120 + 900 * ridge(x / 5200 + 4, z / 5200, 5)
      const f = Math.abs(z - fjordZ(x))
      const basin = 1 - smooth(1500, 2600, Math.abs(x - 3300))
      const w = 300 + basin * 650
      h = lerp(-40, m, mask)
      h = lerp(-25, h, smooth(w, w + 750, f))
      // harbour quay on the north side
      const q = basin * smooth(w * 0.55, w * 0.62, fjordZ(x) - z) * (1 - smooth(w * 1.15, w * 1.3, fjordZ(x) - z))
      if (q > 0) h = lerp(h, 7, q)
    }
    // smaller islets to the west
    const i2 = Math.hypot(x + 19000, z - 5200) + (noise(x / 900, z / 900) - 0.5) * 900
    h = Math.max(h, lerp(190 * ridge(x / 1500, z / 1500, 3), -40, smooth(500, 1700, i2)))
    const i3 = Math.hypot(x + 24000, z + 6000) + (noise(x / 900, z / 900) - 0.5) * 900
    return Math.max(h, lerp(140, -40, smooth(300, 1500, i3)))
  }

  const ground = (x, z) => Math.max(0, heightAt(x, z))
  const hard = (x, z) => {
    if (!rw) return false
    const p = toRunway(x, z)
    if (Math.abs(p.along) < rw.length / 2 + 60 && Math.abs(p.across) < rw.width / 2 + 2) return true
    // parallel taxiway and links
    if (Math.abs(p.along) < rw.length / 2 && Math.abs(p.across - 230) < 14) return true
    return Math.abs(p.across - 115) < 125 && [-1220, 0, 1220].some((a) => Math.abs(p.along - a) < 14)
  }
  /** Line of sight between two points, sampled over the terrain. */
  const los = (a, b) => {
    const n = clamp(Math.ceil(a.distanceTo(b) / 350), 3, 48)
    for (let i = 1; i < n; i++) {
      const t = i / n
      if (lerp(a.y, b.y, t) < heightAt(lerp(a.x, b.x, t), lerp(a.z, b.z, t))) return false
    }
    return true
  }
  return { kind, runway: rw, heightAt, ground, hard, toRunway, fromRunway, los }
}
