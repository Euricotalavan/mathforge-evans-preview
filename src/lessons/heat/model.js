const PI_SQUARED = Math.PI ** 2;
const FOUR_PI = 4 * Math.PI;
const gamma = [0, Math.sqrt(Math.PI), 1, Math.sqrt(Math.PI) / 2, 1, 3 * Math.sqrt(Math.PI) / 4];

function logKernel(n, r, t) {
  return -n / 2 * (Math.log(FOUR_PI) + Math.log(t)) - (r / Math.sqrt(t)) ** 2 / 4;
}

function kernel(n, r, t) {
  return t <= 0 ? (t < 0 || r !== 0 ? 0 : Infinity) : Math.exp(logKernel(n, r, t));
}

const rod = (x, t, a) => x + a * Math.exp(-PI_SQUARED * t) * Math.sin(Math.PI * x);
const similarity = (x, t, scale = 1) => kernel(1, x / scale, .15 + t / (scale * scale));

// The sphere integral is P(n/2, R²/(4t)). Use the series for P and
// the continued fraction for Q, so the small tail is never obtained as 1 - P.
function radialMass(n, radius, time) {
  const a = n / 2, z = (radius / Math.sqrt(time)) ** 2 / 4;
  if (z === 0) return {inside: 0, logOutside: 0};
  if (!Number.isFinite(z)) return {inside: 1, logOutside: -Infinity};
  const exponent = a * Math.log(z) - z - Math.log(gamma[n]);
  if (z < a + 1) {
    let term = 1 / a, sum = term;
    for (let k = 1; k < 250; k++) {
      term *= z / (a + k);
      sum += term;
      if (term <= 2e-16 * sum) break;
    }
    const inside = Math.exp(exponent) * sum;
    return {inside, logOutside: Math.log1p(-inside)};
  }
  let b = z + 1 - a, c = 1e300, d = 1 / b, h = d;
  for (let i = 1; i < 250; i++) {
    const k = i * (a - i);
    b += 2;
    d = 1 / (b + k * d);
    c = b + k / c;
    const correction = c * d;
    h *= correction;
    if (Math.abs(correction - 1) < 2e-15) break;
  }
  const logOutside = exponent + Math.log(h);
  return {inside: -Math.expm1(logOutside), logOutside};
}

const gaussian = (x, variance) => Math.exp(-x * x / (2 * variance)) / Math.sqrt(2 * Math.PI * variance);
const gaussianSpread = (x, sigma, t) => sigma * Math.sqrt(2 * Math.PI) * gaussian(x, sigma * sigma + 2 * t);
const waveNumber = parameter => Math.round(2 + 3 * parameter);

function boxSpread(x, width, t) {
  const r = Math.abs(x);
  if (t === 0) return r < width ? 1 : r === width ? .5 : 0;
  const far = radialMass(1, r + width, t);
  const near = radialMass(1, Math.abs(r - width), t);
  if (r <= width) return (far.inside + near.inside) / 2;
  return .5 * Math.exp(near.logOutside) * -Math.expm1(far.logOutside - near.logOutside);
}

function initialProfile(kind, x, parameter, t = 0) {
  switch (kind) {
    case 'double': return gaussianSpread(x + parameter, .47, t) + .75 * gaussianSpread(x - parameter, .61, t);
    case 'box': return boxSpread(x, parameter, t);
    case 'wave': {
      const k = waveNumber(parameter);
      return .8 + .55 * Math.exp(-k * k * t) * Math.cos(k * x);
    }
    default: return gaussianSpread(x, parameter, t);
  }
}

function convergence(t, delta) {
  const value = 1 / Math.sqrt(1 + 4 * t);
  return {value, difference: 4 * t / (Math.sqrt(1 + 4 * t) * (1 + Math.sqrt(1 + 4 * t))),
    variation: -Math.expm1(-delta * delta), logOutside: radialMass(1, delta, t).logOutside};
}

const pulseAge = (time, arrival) => time >= arrival ? time - arrival : null;
function pulse(x, time, arrival, strength, center, variance = .14) {
  const age = pulseAge(time, arrival);
  return age === null ? 0 : strength * gaussian(x - center, variance + 2 * age);
}

function integratedKernel(x, t) {
  const tail = radialMass(1, Math.abs(x), t);
  return 2 * t * kernel(1, x, t) - Math.abs(x) / 2 * Math.exp(tail.logOutside);
}

const sourceOffset = .12;
const continuousSource = (x, t, q) =>
  q * Math.max(0, integratedKernel(x, sourceOffset + t) - integratedKernel(x, sourceOffset));

export {
  logKernel, kernel, rod, similarity, radialMass, gaussian, gaussianSpread, initialProfile, waveNumber,
  convergence, pulseAge, pulse, integratedKernel, sourceOffset, continuousSource,
};
