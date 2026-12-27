/** International Standard Atmosphere, 0–20 km. */
export const G = 9.80665
export const RHO0 = 1.225
export function isa (h) {
  h = Math.max(-200, Math.min(h, 20000))
  let T, p
  if (h < 11000) {
    T = 288.15 - 0.0065 * h
    p = 101325 * Math.pow(T / 288.15, 5.2559)
  } else {
    T = 216.65
    p = 22632 * Math.exp(-0.000157688 * (h - 11000))
  }
  return { rho: p / (287.05 * T), a: Math.sqrt(1.4 * 287.05 * T), T, p }
}
