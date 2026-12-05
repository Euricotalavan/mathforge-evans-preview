export function roomValue(c, a, b, x, y, harmonic) {
  return c + (harmonic ? a * x + b * (x * x - y * y) : a * (x * x + y * y));
}

export function roomAverages(c, a, r, harmonic) {
  const shift = harmonic ? 0 : a * r * r;
  return {center: c, circle: c + shift, disk: c + shift / 2};
}

// u = 20 + 3x + 4(x²−y²) + q(x²+y²)
export function meanBalance(q, r) {
  return {
    mean: 20 + q * r * r,
    derivative: 2 * q * r,
    integral: 4 * Math.PI * q * r * r,
    normal: theta => 3 * Math.cos(theta) + 8 * r * Math.cos(2 * theta) + 2 * q * r,
  };
}

export function poissonCandidate(a, x, y) {
  const bump = 1 - x * x - y * y;
  const u = 20 + 3 * x + 2 * bump;
  return {u, v: u + a * bump, difference: -a * bump, residual: 4 * a};
}

export function bump(t) {
  return Math.abs(t) < 1 ? Math.exp(-1 / (1 - t * t)) : 0;
}

export const midpointCount = 8192;
const midpoints = Array.from({length: midpointCount}, (_, i) => (i + .5) / midpointCount);
const weights = midpoints.map(bump);
const sum = weights.reduce((acc, next) => acc + next, 0);
const moment2D = weights.reduce((acc, w, i) => acc + w * midpoints[i] ** 3, 0) /
  weights.reduce((acc, w, i) => acc + w * midpoints[i], 0);

export function smoothAbsolute(x, epsilon) {
  const a = Math.abs(x);
  if (a >= epsilon) return a;
  // Combining the two symmetric samples gives max(|x|, epsilon*t).
  return weights.reduce((acc, w, i) => acc + w * Math.max(a, epsilon * midpoints[i]), 0) / sum;
}

export function radialSmoothing(epsilon) {
  return {harmonic: 0, quadratic: 4 * epsilon * epsilon * moment2D};
}
