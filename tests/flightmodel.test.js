// Compares the flight model with published performance figures.
import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { Aircraft } from '../src/sim/core/flightmodel.js'
import { AIRCRAFT } from '../src/sim/core/aircraft-data.js'
import { DEG, clamp } from '../src/sim/core/math.js'

const env = { ground: () => 0, hard: () => true, wind: new Vector3() }
const DT = 1 / 240
const run = (ac, sec, fn) => { for (let i = 0; i < sec / DT; i++) { fn?.(ac, i * DT); ac.step(DT, env) } }

function takeoff (type) {
  const ac = new Aircraft(type)
  ac.place({ y: ac.d.gear.main[1] * -1, speed: 0, gear: true, flaps: 1, throttle: 1 })
  ac.ctl.ab = true
  let start = null; let res = null
  const ro = ac.d.speeds.rotate
  run(ac, 60, (a) => {
    if (start == null && a.vel.length() > 1) start = a.pos.z
    if (a.onGround || a.agl < 5) a.ctl.pitch = a.ias > ro ? clamp((11 - a.pitch) * 0.12 - a.w.x * 0.8, -0.2, 1) : 0
    if (!res && a.ias > 120 && !a.onGround && a.agl > -a.d.gear.main[1] + 0.3) res = { run: Math.abs(a.pos.z - start), ias: a.ias, t: a.t }
  })
  return res
}
function topSpeed (type, alt, ab) {
  const ac = new Aircraft(type).place({ y: alt, speed: 700, throttle: 1 })
  ac.ctl.ab = ab
  run(ac, 260, (a) => { a.fuel = a.d.fuel * 0.6; a.ctl.alpha = a.alphaFor(1 + clamp((alt - a.pos.y) * 0.01 - a.vel.y * 0.08, -0.6, 0.6), 0.5 * 1.225 * (a.ias / 3.6) ** 2) })
  return { kmh: ac.tas * 3.6, mach: ac.mach }
}
function climb (type, alt, ab) {
  let best = 0
  const ac = new Aircraft(type)
  for (let v = 250; v <= 1150; v += 50) {
    ac.place({ y: alt, speed: v, throttle: 1 }); ac.ctl.ab = ab; ac.abLit = ab && ac.d.ab ? 1 : 0; ac.ctl.alpha = ac.alphaFor(1, 0.5 * 1.225 * (v / 3.6) ** 2)
    const e0 = ac.pos.y + ac.vel.lengthSq() / 19.6
    run(ac, 1, (a) => { a.fuel = a.d.fuel * 0.6; a.abLit = ab && a.d.ab ? 1 : 0 })
    best = Math.max(best, ac.pos.y + ac.vel.lengthSq() / 19.6 - e0)
  }
  return best
}
function stallSpeed (type, flaps) {
  const d = AIRCRAFT[type]; const ac = new Aircraft(type); ac.flapPos = flaps; ac.fuel = d.fuel * 0.3
  let max = 0
  for (let a = 0; a < 35; a += 0.2) max = Math.max(max, ac.liftCoef(a * DEG))
  return Math.sqrt(2 * ac.mass * 9.81 / (1.225 * d.S * max)) * 3.6
}
const near = (v, lo, hi, what) => assert.ok(v >= lo && v <= hi, `${what}: ${v.toFixed(1)} not in ${lo}–${hi}`)

for (const [type, x] of Object.entries({
  l39: { run: [430, 700], lift: [175, 220], vmax: [5000, false, 700, 800], climb: [18, 27], stall: [145, 175] },
  mig21: { run: [650, 1000], lift: [320, 385], vmax: [12500, true, 1950, 2300], climb: [185, 260], stall: [200, 270] },
  mig29: { run: [230, 600], lift: [220, 300], vmax: [13000, true, 2200, 2550], climb: [270, 370], stall: [172, 230] },
  f5: { run: [500, 900], lift: [260, 330], vmax: [11000, true, 1550, 1800], climb: [150, 200], stall: [190, 235] },
  f1: { run: [500, 900], lift: [250, 345], vmax: [11000, true, 2050, 2400], climb: [175, 260], stall: [195, 245] }
})) {
  test(type, () => {
    const t = takeoff(type); const v = topSpeed(type, x.vmax[0], x.vmax[1]); const c = climb(type, 300, true); const s = stallSpeed(type, 2)
    const sl = topSpeed(type, 300, true)
    console.log(type, { run: t && Math.round(t.run), lift: t && Math.round(t.ias), vmax: Math.round(v.kmh), mach: v.mach.toFixed(2), seaLevel: Math.round(sl.kmh), climb: Math.round(c), stall: Math.round(s) })
    near(t.run, ...x.run, 'take-off run m'); near(t.ias, ...x.lift, 'lift-off km/h')
    near(v.kmh, x.vmax[2], x.vmax[3], 'top speed km/h'); near(c, ...x.climb, 'climb m/s'); near(s, ...x.stall, 'stall km/h')
  })
}
