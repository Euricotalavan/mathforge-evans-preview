const observation = .65;
const logGrowth = {
  constant: () => 0,
  polynomial: r => Math.log1p(r * r),
  exponential: r => r,
  gaussian: r => r * r / 4,
  faster: r => r ** 3 / 18,
};

function timeSlab(a) {
  const length = 1 / (8 * a), padding = length / 2;
  return {length, padding, horizon: length + padding};
}

function barrier(n, distance, t, horizon, logMu = 0) {
  const d = horizon - t;
  const log = logMu - n / 2 * Math.log(d) + distance ** 2 / (4 * d);
  const rate = n / (2 * d) + (distance / (2 * d)) ** 2;
  return {log, rate};
}

function sideLog(a, radius, center = observation) {
  return a * (radius + Math.abs(center)) ** 2;
}

function signedDifference(logLeft, logRight) {
  const sign = Math.sign(logLeft - logRight);
  if (!sign) return {sign: 0, log: -Infinity};
  const log = Math.max(logLeft, logRight) + Math.log(-Math.expm1(-Math.abs(logLeft - logRight)));
  return {sign, log};
}

function wallThreshold(a, horizon, logMu, n = 1, center = observation) {
  const gamma = 1 / (4 * horizon) - a;
  const linear = a * Math.abs(center);
  const constant = logMu - n / 2 * Math.log(horizon) - a * center ** 2;
  return (linear + Math.sqrt(Math.max(0, linear ** 2 - gamma * constant))) / gamma;
}

function uniquenessExample(x, t, sign = 1) {
  const u = Math.exp(-t) * Math.cos(x) + t;
  return {u, sameData: Math.cos(x), source: 1, difference: sign * (u - u)};
}

function flatLog(t) {
  return t <= 0 ? -Infinity : -1 / (t * t);
}

export {observation, logGrowth, timeSlab, barrier, sideLog, signedDifference, wallThreshold, uniquenessExample, flatLog};
