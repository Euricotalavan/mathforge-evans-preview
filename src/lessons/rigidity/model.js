export const modeAmplitude = (m, r) => r ** m;
export const modeValue = (m, r, theta) => modeAmplitude(m, r) * Math.cos(m * theta);

export function estimateGeometry(k) {
  const inner = 1 / Math.max(k, 2);
  return {inner, shifted: 1 - inner, surfaceFactor2D: 2 / inner, constant2D: (16 * k) ** k / Math.PI};
}

export const universeBound = logRadius => 16 * Math.SQRT2 * 10 ** -logRadius;
export const sourceDensity = s => s < 1 ? 8 * Math.exp(-1 / (1 - s * s)) : 0;
export const quadraturePanels = 4096;

function midpoint(fn, a, b) {
  let sum = 0;
  const step = (b - a) / quadraturePanels;
  for (let j = 0; j < quadraturePanels; j++) sum += fn(a + (j + .5) * step);
  return step * sum;
}

const radialMass = midpoint(s => s * s * sourceDensity(s), 0, 1);
export function potential(r) {
  if (r >= 1) return radialMass / r;
  const enclosed = r === 0 ? 0 : r * r * midpoint(t => t * t * sourceDensity(r * t), 0, 1);
  return enclosed + midpoint(s => s * sourceDensity(s), r, 1);
}

export const flat = x => x === 0 ? 0 : Math.exp(-1 / (x * x));
export const exactDiagonal = t => Math.exp(t) * Math.cos(t);
export function diagonalSeries(t, degree) {
  let re = 1, im = 0, polynomial = 1, tail = 0;
  // Accumulate the tail directly. At |t| <= 1.2, degrees above 64 are negligible
  // compared with the displayed precision even when the polynomial rounds to u.
  for (let j = 1; j <= 64; j++) {
    [re, im] = [(re - im) * t / j, (re + im) * t / j];
    if (j <= degree) polynomial += re;
    else tail += re;
  }
  return {polynomial, error: Math.abs(tail)};
}

export const remainderFraction = n => 2 ** -n;
export function diskComparison(a, rho, positive) {
  if (!positive) return {max: rho, min: -rho, ratio: null, gap: 1 - rho};
  const max = 1 + a * rho, min = 1 - a * rho;
  return {max, min, ratio: max / min, gap: 1 - rho};
}

const span = 380, bend = 44;
const speedBound = Math.hypot(span, 2 * Math.PI * bend);
export const channelPoint = t => [100 + span * t, 166 + bend * Math.sin(2 * Math.PI * t)];
export function channelChain(a, b, gap) {
  const r = gap / 4;
  const steps = Math.ceil(speedBound * Math.abs(a - b) / r);
  const points = steps ? Array.from({length: steps + 1}, (_, i) => channelPoint(a + (b - a) * i / steps)) : [channelPoint(a)];
  return {r, steps, points};
}
