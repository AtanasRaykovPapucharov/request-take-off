import { clamp } from '../core/math.js'

/** Keyboard, touch stick and gamepad merged into one pair of hands. */
export class Input {
  constructor (act) {
    this.keys = new Set(); this.act = act; this.touch = { x: 0, y: 0, on: false, yaw: 0 }; this.fire = false; this.k = { p: 0, r: 0, y: 0 }; this.pad = {}
    this.down = (e) => {
      if (e.target?.closest?.('input,textarea')) return
      const c = e.code; if (e.repeat && !this.keys.has(c)) return
      const once = { KeyG: 'gear', KeyF: 'flaps', KeyV: 'view', KeyB: 'brake', KeyH: 'airbrake', KeyT: 'target', Enter: 'missile', KeyM: 'missile', KeyX: 'flare', KeyC: 'photo', KeyP: 'pause', Escape: 'pause', KeyU: 'chute' }[c]
      if (once && !e.repeat) { act(once); e.preventDefault() }
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(c)) e.preventDefault()
      this.keys.add(c)
    }
    this.up = (e) => this.keys.delete(e.code); this.blur = () => this.keys.clear()
    window.addEventListener('keydown', this.down); window.addEventListener('keyup', this.up); window.addEventListener('blur', this.blur)
  }

  dispose () { window.removeEventListener('keydown', this.down); window.removeEventListener('keyup', this.up); window.removeEventListener('blur', this.blur) }

  read (dt, ac, s) {
    const K = (...a) => a.some((x) => this.keys.has(x)); const k = this.k
    // the key is a hand moving the stick, not a switch
    const move = (c, t, up, back) => c + clamp(t - c, -(t === 0 ? back : up) * dt, (t === 0 ? back : up) * dt)
    k.p = move(k.p, (K('ArrowDown', 'KeyS') ? 1 : 0) - (K('ArrowUp', 'KeyW') ? 1 : 0), 2.2, 4.5); k.r = move(k.r, (K('ArrowRight', 'KeyD') ? 1 : 0) - (K('ArrowLeft', 'KeyA') ? 1 : 0), 3.2, 6)
    k.y = move(k.y, (K('KeyE') ? 1 : 0) - (K('KeyQ') ? 1 : 0), 2, 4)
    let p = k.p; let r = k.r; let y = k.y; let fire = K('Space') || this.fire
    if (this.touch.on) { const cv = (a) => Math.sign(a) * Math.abs(a) ** 1.5; p = cv(this.touch.y); r = cv(this.touch.x) }
    if (this.touch.yaw) y = this.touch.yaw
    const gp = navigator.getGamepads?.()[0]
    if (gp) {
      const dz = (a) => Math.abs(a) < 0.08 ? 0 : (a - Math.sign(a) * 0.08) / 0.92; const c = (a) => Math.sign(a) * Math.abs(a) ** 1.6
      const gx = dz(gp.axes[0] || 0); const gy = dz(gp.axes[1] || 0); if (gx || gy) { r = c(gx); p = c(gy) }
      const rx = dz(gp.axes[2] || 0); if (rx) y = c(rx)
      const ry = dz(gp.axes[3] || 0); if (ry) this.throttle(ac, -ry * dt * 0.8)
      const B = (i) => gp.buttons[i]?.pressed; fire = fire || B(7)
      for (const [i, a] of [[0, 'missile'], [1, 'flare'], [2, 'gear'], [3, 'view'], [4, 'flaps'], [5, 'target'], [9, 'pause'], [12, 'airbrake'], [13, 'brake'], [6, 'photo']]) { if (B(i) && !this.pad[i]) this.act(a); this.pad[i] = B(i) }
    }
    if (s.invert) p = -p
    const q = s.sensitivity ?? 1
    if (K('ShiftLeft', 'ShiftRight', 'Equal', 'NumpadAdd', 'KeyR')) this.throttle(ac, dt * 0.55)
    if (K('ControlLeft', 'ControlRight', 'Minus', 'NumpadSubtract', 'KeyL', 'KeyZ')) this.throttle(ac, -dt * 0.55)
    return { pitch: clamp(p * q, -1, 1), roll: clamp(r * q, -1, 1), yaw: clamp(y, -1, 1), fire }
  }

  throttle (ac, d) {
    const c = ac.ctl
    if (d > 0) { if (c.throttle >= 1 && ac.d.ab) { this.det = (this.det || 0) + d; if (this.det > 0.12) c.ab = true } c.throttle = Math.min(1, c.throttle + d) } else { this.det = 0; if (c.ab) { c.ab = false; this.hold = performance.now() } else if (performance.now() - (this.hold || 0) > 250) c.throttle = Math.max(0, c.throttle + d) }
  }
}
