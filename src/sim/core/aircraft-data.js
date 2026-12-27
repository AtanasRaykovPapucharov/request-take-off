/**
 * Flight data. Masses, areas and thrusts are published figures; the aerodynamic
 * coefficients are fitted so that take-off run, climb, top speed and touchdown speed
 * land near published performance (see tests/flightmodel.test.js).
 *
 * cla  lift slope 1/rad      aCrit critical angle of attack, deg
 * k    induced drag factor   spool seconds from idle to full rpm
 * vRef speed (m/s) at which the controls reach full authority
 */
export const AIRCRAFT = {
  l39: {
    id: 'l39', mass: 3950, fuel: 800, S: 18.8, span: 9.46, length: 12.13,
    cl0: 0.12, cla: 4.7, aCrit: 16, clMinus: -0.9, cd0: 0.0255, k: 0.082,
    mdd: 0.7, mmax: 1.5, wave: 0.075, thrust: 16870, ab: 0, engines: 1, spool: 9, sfc: 0.6,
    flapCl: [0, 0.42, 0.68], flapCd: [0, 0.02, 0.06], gearCd: 0.022, brakeCd: 0.045, chuteCd: 0,
    gLimit: 8, gNeg: -4, roll: 175, vRef: 110, wn: 3.4,
    gear: { nose: [0, -1.55, -3.5], main: [1.22, -1.55, 0.72] }, inertia: [16000, 19000, 4800],
    flapSpeed: 330, gearSpeed: 330, vne: 910,
    speeds: { rotate: 165, liftoff: 190, approach: 230, touchdown: 185, climb: 400 },
    gun: { v: 715, rpm: 3000, ammo: 150, dmg: 9 }, missiles: 0, missile: 'r60', flares: 0
  },
  mig21: {
    id: 'mig21', mass: 6400, fuel: 2200, S: 23, span: 7.15, length: 14.1,
    cl0: 0.0, cla: 2.6, aCrit: 28, clMinus: -0.8, cd0: 0.0185, k: 0.185,
    mdd: 0.9, mmax: 2.25, wave: 0.0215, thrust: 40200, ab: 69600, engines: 1, spool: 6.5, sfc: 0.95,
    flapCl: [0, 0.14, 0.26], flapCd: [0, 0.015, 0.04], gearCd: 0.024, brakeCd: 0.03, chuteCd: 0.95,
    gLimit: 8.5, gNeg: -3.5, roll: 240, vRef: 190, wn: 4.2,
    gear: { nose: [0, -1.75, -4.0], main: [1.39, -1.75, 0.95] }, inertia: [62000, 66000, 6500],
    flapSpeed: 450, gearSpeed: 600, vne: 1300,
    speeds: { rotate: 270, liftoff: 350, approach: 350, touchdown: 290, climb: 850 },
    gun: { v: 715, rpm: 3400, ammo: 200, dmg: 9 }, missiles: 4, missile: 'r60', flares: 0
  },
  mig29: {
    id: 'mig29', mass: 11200, fuel: 3000, S: 38, span: 11.36, length: 17.32,
    cl0: 0.03, cla: 3.8, aCrit: 25, clMinus: -1.0, cd0: 0.0205, k: 0.125,
    mdd: 0.9, mmax: 2.45, wave: 0.029, thrust: 98800, ab: 162800, engines: 2, spool: 4, sfc: 0.8,
    flapCl: [0, 0.28, 0.45], flapCd: [0, 0.02, 0.05], gearCd: 0.024, brakeCd: 0.05, chuteCd: 0.75,
    gLimit: 9, gNeg: -3, roll: 270, vRef: 170, wn: 4.6,
    gear: { nose: [0, -2.0, -3.0], main: [1.55, -2.0, 0.65] }, inertia: [150000, 180000, 26000],
    flapSpeed: 500, gearSpeed: 700, vne: 1500,
    speeds: { rotate: 210, liftoff: 260, approach: 290, touchdown: 240, climb: 900 },
    gun: { v: 860, rpm: 1500, ammo: 150, dmg: 22 }, missiles: 6, missile: 'r73', flares: 30
  },
  f5: {
    id: 'f5', mass: 4900, fuel: 1300, S: 17.3, span: 8.13, length: 14.45,
    cl0: 0.03, cla: 3.7, aCrit: 22, clMinus: -0.8, cd0: 0.02, k: 0.13,
    mdd: 0.88, mmax: 1.95, wave: 0.031, thrust: 31000, ab: 44400, engines: 2, spool: 4, sfc: 1,
    flapCl: [0, 0.2, 0.35], flapCd: [0, 0.02, 0.05], gearCd: 0.024, brakeCd: 0.04, chuteCd: 0,
    gLimit: 7.3, gNeg: -3, roll: 230, vRef: 170, wn: 4.2,
    gear: { nose: [0, -1.7, -4.2], main: [1.7, -1.7, 0.9] }, inertia: [55000, 60000, 5000],
    flapSpeed: 500, gearSpeed: 450, vne: 1300,
    speeds: { rotate: 260, liftoff: 290, approach: 290, touchdown: 240, climb: 800 },
    gun: { v: 1030, rpm: 1700, ammo: 280, dmg: 8 }, missiles: 2, missile: 'r60', flares: 15
  },
  f1: {
    id: 'f1', mass: 8200, fuel: 2300, S: 25, span: 8.4, length: 15.3,
    cl0: 0.02, cla: 3.5, aCrit: 21, clMinus: -0.8, cd0: 0.0195, k: 0.145,
    mdd: 0.9, mmax: 2.55, wave: 0.0265, thrust: 49000, ab: 70200, engines: 1, spool: 5, sfc: 0.95,
    flapCl: [0, 0.25, 0.45], flapCd: [0, 0.02, 0.05], gearCd: 0.024, brakeCd: 0.04, chuteCd: 0.7,
    gLimit: 7.8, gNeg: -3, roll: 240, vRef: 175, wn: 4.3,
    gear: { nose: [0, -1.9, -4.2], main: [1.25, -1.9, 0.9] }, inertia: [85000, 90000, 8000],
    flapSpeed: 500, gearSpeed: 500, vne: 1350,
    speeds: { rotate: 260, liftoff: 290, approach: 280, touchdown: 230, climb: 850 },
    gun: { v: 815, rpm: 2400, ammo: 270, dmg: 13 }, missiles: 2, missile: 'r60', flares: 24
  }
}
/** Non-manoeuvring traffic: flown along simple rails, not simulated aerodynamically. */
export const TRAFFIC = {
  airliner: { id: 'airliner', radius: 22 },
  mi17: { id: 'mi17', radius: 10 },
  bomber: { id: 'bomber', radius: 14 }
}
export const MISSILES = {
  r60: { id: 'r60', fov: 12, gimbal: 45, range: 6500, min: 300, boost: 3, accel: 260, vmax: 900, g: 38, life: 21, aspect: 95, flare: 0.5, dmg: 75 },
  r73: { id: 'r73', fov: 45, gimbal: 70, range: 11000, min: 300, boost: 4, accel: 240, vmax: 950, g: 45, life: 24, aspect: 180, flare: 0.28, dmg: 100 },
  sam: { id: 'sam', fov: 80, gimbal: 85, range: 14000, min: 1500, boost: 6, accel: 160, vmax: 850, g: 13, life: 26, aspect: 180, flare: 0, dmg: 80 }
}
