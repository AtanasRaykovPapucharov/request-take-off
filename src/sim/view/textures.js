import * as THREE from 'three'
import { rng } from '../core/math.js'

const cache = new Map()
const memo = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k) }
export function canvasTexture (w, h, draw, opts = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = opts.linear ? THREE.NoColorSpace : THREE.SRGBColorSpace
  if (opts.repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.anisotropy = opts.aniso || 4
  return t
}

/** Painted skin: camouflage patches, panel lines, rivets and exhaust grime. One tile covers 16 m. */
export const skin = (key, colors, opts = {}) => memo('skin' + key, () => canvasTexture(1024, 1024, (g, W) => {
  const r = rng(opts.seed || 11)
  g.fillStyle = colors[0]; g.fillRect(0, 0, W, W)
  const S = W / 16
  for (let ci = 1; ci < colors.length; ci++) {
    g.fillStyle = colors[ci]
    for (let i = 0; i < (opts.patches || 9); i++) {
      const cx = r() * W; const cy = r() * W; const R = (1 + r() * 1.7) * S
      for (const [ox, oy] of [[0, 0], [W, 0], [-W, 0], [0, W], [0, -W], [W, W], [-W, -W]]) {
        const q = rng(ci * 100 + i)
        g.beginPath()
        for (let k = 0; k <= 14; k++) {
          const a = k / 14 * Math.PI * 2; const rr = R * (0.6 + 0.65 * (k === 14 ? rng(ci * 100 + i)() : q()))
          const x = cx + ox + Math.cos(a) * rr * 1.7; const y = cy + oy + Math.sin(a) * rr
          k ? g.quadraticCurveTo(x + rr * 0.1, y - rr * 0.1, x, y) : g.moveTo(x, y)
        }
        g.fill()
      }
    }
  }
  // weathering
  for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '0,0,0'},${r() * 0.05})`; g.fillRect(r() * W, r() * W, 2 + r() * 26, 1 + r() * 3) }
  // panel lines and rivets
  const line = opts.line || 'rgba(10,16,18,.42)'
  g.strokeStyle = line; g.lineWidth = 1.4
  const xs = [0.4, 1.3, 2.5, 3.1, 4.4, 5.2, 6.6, 7.3, 8.5, 9.6, 10.4, 11.7, 12.6, 13.4, 14.8, 15.5]
  for (const x of xs) { g.beginPath(); g.moveTo(x * S, 0); g.lineTo(x * S, W); g.stroke() }
  for (const y of [0.55, 1.4, 2.2, 3.4, 4.5, 5.3, 6.7, 8, 8.9, 10.1, 11.3, 12.6, 13.5, 14.9]) { g.beginPath(); g.moveTo(0, y * S); g.lineTo(W, y * S); g.stroke() }
  g.fillStyle = 'rgba(10,16,18,.3)'
  for (const x of xs) for (let y = 0; y < W; y += 9) g.fillRect(x * S + 4, y, 1.4, 1.4)
  for (let i = 0; i < 26; i++) { g.strokeRect(r() * W, r() * W, (0.3 + r() * 0.8) * S, (0.2 + r() * 0.5) * S) }
}, { repeat: true, aniso: 8 }))

export const roundel = (kind) => memo('r' + kind, () => canvasTexture(256, 256, (g) => {
  g.translate(128, 128)
  if (kind === 'red') { // fictional Calderia: black ring, yellow chevron
    g.fillStyle = '#f1c40f'; g.beginPath(); g.arc(0, 0, 118, 0, 7); g.fill()
    g.fillStyle = '#161616'; g.beginPath(); g.arc(0, 0, 100, 0, 7); g.fill()
    g.fillStyle = '#f1c40f'; g.beginPath(); g.moveTo(-70, 40); g.lineTo(0, -55); g.lineTo(70, 40); g.lineTo(40, 40); g.lineTo(0, -12); g.lineTo(-40, 40); g.fill()
    return
  }
  const star = (R) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5; const r = i % 2 ? R * 0.39 : R; g.lineTo(Math.cos(a) * r, Math.sin(a) * r) } g.closePath(); g.fill() }
  g.fillStyle = '#fff'; star(126); g.fillStyle = '#c8202a'; star(112)
  g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 38, 0, 7); g.fill()
  g.fillStyle = '#0a8a4a'; g.beginPath(); g.arc(0, 0, 26, 0, 7); g.fill()
  g.fillStyle = '#c8202a'; g.beginPath(); g.arc(0, 0, 13, 0, 7); g.fill()
}))

export const number = (txt, color = '#c8202a') => memo('n' + txt + color, () => canvasTexture(256, 128, (g) => {
  g.font = '700 118px "Sofia Sans Extra Condensed Variable", "Arial Narrow", sans-serif'
  g.textAlign = 'center'; g.textBaseline = 'middle'
  g.lineWidth = 10; g.strokeStyle = '#fff'; g.strokeText(txt, 128, 70); g.fillStyle = color; g.fillText(txt, 128, 70)
}))

export const puff = () => memo('puff', () => canvasTexture(128, 128, (g) => {
  const r = rng(4)
  for (let i = 0; i < 26; i++) {
    const a = r() * 7; const d = r() * 30; const x = 64 + Math.cos(a) * d; const y = 64 + Math.sin(a) * d; const R = 14 + r() * 20
    const q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, 'rgba(255,255,255,.22)'); q.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = q; g.fillRect(0, 0, 128, 128)
  }
}, { linear: true }))

export const cloud = (seed) => memo('cloud' + seed, () => canvasTexture(256, 160, (g, W, H) => {
  const r = rng(seed)
  for (let i = 0; i < 70; i++) {
    const t = r(); const x = W * (0.16 + 0.68 * t); const env = Math.sin(t * Math.PI)
    const y = H * (0.72 - r() * 0.45 * env); const R = 14 + r() * 30 * env
    const sh = 205 + 50 * (1 - y / H)
    const q = g.createRadialGradient(x, y - 4, 0, x, y, R); q.addColorStop(0, `rgba(${sh},${sh},${Math.min(255, sh + 6)},.5)`); q.addColorStop(1, 'rgba(220,226,235,0)')
    g.fillStyle = q; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill()
  }
}))

export const runwayTexture = (a, b) => memo('rw' + a, () => canvasTexture(256, 4096, (g, W, H) => {
  const r = rng(3)
  g.fillStyle = '#5a5d5c'; g.fillRect(0, 0, W, H)
  for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '0,0,0'},${r() * 0.06})`; g.fillRect(r() * W, r() * H, 1 + r() * 6, 1 + r() * 14) }
  g.strokeStyle = 'rgba(0,0,0,.18)'; for (let y = 0; y < H; y += 24) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke() }
  for (const x of [64, 128, 192]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke() }
  // rubber
  for (const y of [H * 0.1, H * 0.9]) { const q = g.createLinearGradient(0, y - 320, 0, y + 320); q.addColorStop(0, 'rgba(15,15,15,0)'); q.addColorStop(0.5, 'rgba(15,15,15,.5)'); q.addColorStop(1, 'rgba(15,15,15,0)'); g.fillStyle = q; g.fillRect(88, y - 320, 80, 640) }
  g.fillStyle = '#eceee8'
  g.fillRect(8, 0, 4, H); g.fillRect(W - 12, 0, 4, H)
  for (let y = 330; y < H - 330; y += 82) g.fillRect(W / 2 - 2, y, 4, 49)
  const end = (n) => {
    for (let i = 0; i < 6; i++) { g.fillRect(22 + i * 17, 14, 9, 74); g.fillRect(W - 31 - i * 17, 14, 9, 74) }
    g.fillRect(56, 480, 22, 98); g.fillRect(W - 78, 480, 22, 98)
    g.save(); g.translate(W / 2, 175); g.rotate(Math.PI); g.scale(1, 1.5); g.font = '700 74px "Sofia Sans Extra Condensed Variable", Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, 0, 0); g.restore()
  }
  end(b) // the canvas top is the far end
  g.save(); g.translate(W, H); g.rotate(Math.PI); end(a); g.restore()
}, { aniso: 16 }))
