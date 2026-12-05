const inv4Pi = 1 / (4 * Math.PI);
const depth = r => r * r * inv4Pi;
const unitVolume = [1, 2, Math.PI, 4 * Math.PI / 3, Math.PI ** 2 / 2, 8 * Math.PI ** 2 / 15];

function section(n, r, fraction) {
  const age = depth(r) * fraction;
  const radius = fraction <= 0 || fraction >= 1
    ? 0
    : r * Math.sqrt(-2 * n * inv4Pi * fraction * Math.log(fraction));
  return {age, radius, volume: unitVolume[n] * radius ** n};
}

function logThresholdRatio(n, r, distance, age) {
  return n / 2 * Math.log(depth(r) / age) - distance ** 2 / (4 * age);
}

function profile(kind, x, t, k = 2) {
  switch (kind) {
    case 'constant': return 1;
    case 'linear': return x;
    case 'wave': return Math.exp(-k * k * t) * Math.cos(k * x);
    default: return x * x + 2 * t;
  }
}

function snapshot(kind, x, t, r) {
  const evolving = kind === 'warm';
  const value = evolving ? profile('quadratic', x, t) : 1 + x;
  const gap = evolving ? r * r / 3 : 0;
  const ut = evolving ? 2 : 0;
  const uxx = evolving ? 2 : 0;
  return {value, mean: value + gap, gap, ut, uxx, residual: ut - uxx};
}

// Slice means in dimension one. The power series avoids cancellation in
// the radius-squared weighted cosine integral when the ball is small.
function cosineSlice(z, weighted) {
  if (Math.abs(z) >= .4) {
    if (!weighted) return Math.sin(z) / z;
    return 3 * ((z * z - 2) * Math.sin(z) + 2 * z * Math.cos(z)) / z ** 3;
  }
  let term = 1, sum = 1;
  for (let j = 1; j <= 10; j++) {
    term *= -z * z / (2 * j * (2 * j - 1));
    sum += weighted ? 3 * term / (2 * j + 3) : term / (2 * j + 1);
  }
  return sum;
}

function sliceMean(kind, x, t, radius, k, weighted) {
  if (kind === 'wave') return profile(kind, x, t, k) * cosineSlice(k * radius, weighted);
  const center = profile(kind, x, t, k);
  return kind === 'quadratic' ? center + radius * radius * (weighted ? 3 / 5 : 1 / 3) : center;
}

function simpson(fn, n) {
  const right = Math.sqrt(96), h = right / n;
  let sum = fn(0) + fn(right);
  for (let i = 1; i < n; i++) sum += (i % 2 ? 4 : 2) * fn(h * i);
  return sum * h / 3;
}

function heatMeans(kind, x, t, r, k, count = 512) {
  const A = depth(r);
  // v = log(A/age) = q²; the two normalized laws are gamma densities.
  function integrate(weighted, includeField, steps) {
    const rate = weighted ? .5 : 1.5;
    const shape = weighted ? 2.5 : 1.5;
    const gamma = weighted ? 3 * Math.sqrt(Math.PI) / 4 : Math.sqrt(Math.PI) / 2;
    const constant = 2 * rate ** shape / gamma;
    return simpson(q => {
      const v = q * q, age = A * Math.exp(-v);
      const density = constant * q ** (2 * shape - 1) * Math.exp(-rate * v);
      const value = includeField ? sliceMean(kind, x, t - age, Math.sqrt(2 * age * v), k, weighted) : 1;
      return density * value;
    }, steps);
  }
  const ordinary = integrate(false, true, count), weighted = integrate(true, true, count);
  return {
    ordinary, weighted, exact: profile(kind, x, t, k), mass: integrate(true, false, count),
    difference: Math.max(Math.abs(ordinary - integrate(false, true, count / 2)),
      Math.abs(weighted - integrate(true, true, count / 2))),
  };
}

function maximumField(kind, x, t, a) {
  if (kind === 'side') {
    const derivative = a * Math.exp(x + t);
    return {value: 20 + a * Math.expm1(x + t), ut: derivative, uxx: derivative};
  }
  const wave = a * Math.exp(-(Math.PI ** 2) * t) * Math.sin(Math.PI * x);
  const derivative = -(Math.PI ** 2) * wave;
  return {value: 20 + wave, ut: derivative, uxx: derivative};
}

function maximumValues(kind, t, a, T = 1) {
  const location = kind === 'side' ? 1 : .5;
  const initial = maximumField(kind, location, 0, a).value;
  const sides = maximumField(kind, 1, T, a).value;
  return {location, boundary: Math.max(initial, sides), initial, sides, current: maximumField(kind, location, t, a).value};
}

function chain(x, target, t, earlier, left, right) {
  const duration = t - earlier, speed = Math.abs(target - x) / duration;
  const margin = Math.min(x - left, target - left, right - x, right - target);
  const radius = Math.min(4 * margin, Math.sqrt(4 * Math.PI * earlier * .8));
  const maxStep = Math.min(depth(radius) / (2 * Math.E), 1 / (1 + speed ** 2));
  const steps = Math.ceil(duration / maxStep);
  const at = step => [x + (target - x) * step / steps, t - duration * step / steps];
  return {radius, steps, at};
}

export {
  depth, section, logThresholdRatio, profile, snapshot, heatMeans,
  maximumField, maximumValues, chain,
};
