
export const burgers = {
  flux: u => u * u / 2,
  characteristic: u => u,
  secant: (left, right) => (left + right) / 2,
};
export const traffic = {
  flux: u => u * (1 - u),
  characteristic: u => 1 - 2 * u,
  secant: (left, right) => 1 - left - right,
  vehicle: u => 1 - u,
};

export function jump(model, left, right, speed = model.secant(left, right)) {
  const a = model.characteristic(left);
  const b = model.characteristic(right);
  const stateJump = left - right;
  const fluxJump = model.flux(left) - model.flux(right);
  return {left, right, speed, a, b, stateJump, fluxJump,
    residual: fluxJump - speed * stateJump,
    hasJump: left !== right,
    compressive: a > speed && speed > b};
}

export const clip = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
export const compressionInitial = x => clip(1 - x, 0, 1);
export const compressionShock = t => (1 + t) / 2;
export function compression(x, t) {
  if (t >= 1) return x < compressionShock(t) ? 1 : 0;
  return clip((1 - x) / (1 - t), 0, 1);
}

export const smoothInitial = x => .5 - .45 * Math.sin(x);
export const smoothBreak = 1 / .45;
export const smoothMap = (y, t) => y + t * smoothInitial(y);

export function fan(x, t) {
  if (t === 0) return x < 0 ? 0 : 1;
  return clip(x / t, 0, 1);
}

export function fanProbe(x, t) {
  const value = fan(x, t);
  if (t === 0 || x === 0 || x === t) return {value, derivatives: null};
  const inside = x > 0 && x < t;
  return {value, derivatives: inside ? {x: 1 / t, t: -value / t} : {x: 0, t: 0}};
}

export const pulseShock = t => t <= 2 ? 1 + t / 2 : Math.sqrt(2 * t);
export function pulse(t) {
  const position = pulseShock(t);
  const left = t <= 2 ? 1 : position / t;
  const speed = left / 2;
  const fanEnd = Math.min(t, position);
  return {position, left, right: 0, speed, fanEnd,
    mass: (t === 0 ? 0 : fanEnd ** 2 / (2 * t)) + position - fanEnd};
}
export function pulseValue(x, t) {
  if (x < 0 || x >= pulseShock(t)) return 0;
  return t === 0 ? 1 : Math.min(x / t, 1);
}

export function bump(z) {
  return Math.abs(z) < 1 ? Math.exp(-1 / (1 - z * z)) : 0;
}
export function bumpDerivative(z) {
  if (Math.abs(z) >= 1) return 0;
  const w = 1 / (1 - z * z);
  return -2 * z * w * w * Math.exp(-w);
}

const bumpLipschitz = 8 / Math.exp(2);
// The composite midpoint error for a Lipschitz integrand is at most K d²/(4N).
export function bumpIntegral(lower, upper, panels = 1024) {
  const lo = clip(lower, -1, 1);
  const hi = clip(upper, -1, 1);
  const step = (hi - lo) / panels;
  let total = 0;
  for (let j = 0; j < panels; j++) total += bump(lo + (j + .5) * step);
  return {value: step * total, error: bumpLipschitz * (hi - lo) ** 2 / (4 * panels)};
}

export function weakProbe({offset, center, speed, spaceRadius = .65, timeRadius = .45}) {
  const a = bumpIntegral(-Infinity, -offset / spaceRadius);
  const j = bumpIntegral(-center / timeRadius, Infinity);
  const initialFactor = bump(-center / timeRadius) * spaceRadius;
  const crossingFactor = bump(-offset / spaceRadius) * timeRadius;
  const initial = initialFactor * a.value;
  const interfaceWeight = crossingFactor * j.value;
  const time = -initial - speed * interfaceWeight;
  const flux = interfaceWeight / 2;
  return {time, flux, initial, interfaceWeight, residual: (.5 - speed) * interfaceWeight,
    error: Math.abs(.5 - speed) * crossingFactor * j.error,
    termsError: initialFactor * a.error + (Math.abs(speed) + .5) * crossingFactor * j.error};
}
