
export const routePresets = {
  steady: [[1 / 3, 0], [2 / 3, 0]],
  fast: [[.58, 0], [.84, 0]],
  detour: [[.27, .55], [.74, .32]],
  pause: [[0, 0], [.49, 0]],
};

export function routeCost(points, duration) {
  const dt = duration / (points.length - 1);
  const speeds = points.slice(1).map(([x, y], index) => {
    const [px, py] = points[index];
    return Math.hypot(x - px, y - py) / dt;
  });
  const length = dt * speeds.reduce((sum, speed) => sum + speed, 0);
  const squareIntegral = dt * speeds.reduce((sum, speed) => sum + speed ** 2, 0);
  return {dt, speeds, length, squareIntegral, action: squareIntegral / 2};
}

export const variationPath = (s, a, epsilon, j) => a * Math.sin(Math.PI * s) + epsilon * Math.sin(j * Math.PI * s);
export function variationAction(a, epsilon, j) {
  const modeOne = a + (j === 1 ? epsilon : 0);
  const modeTwo = j === 2 ? 2 * epsilon : 0;
  return .5 + Math.PI ** 2 / 4 * (modeOne ** 2 + modeTwo ** 2);
}
export const variationSlope = (a, j) => j === 1 ? Math.PI ** 2 * a / 2 : 0;

export function stationaryOscillator(m, k, ratio, epsilon) {
  const critical = Math.PI * Math.sqrt(m / k);
  const duration = ratio * critical;
  // Factored form keeps the sign and zero at the critical ratio.
  const coefficient = k * critical / 4 * (1 - ratio) * (1 + ratio) / ratio;
  return {critical, duration, coefficient, action: coefficient * epsilon ** 2};
}

export function oscillator(m, k, x0, v0, time) {
  const omega = Math.sqrt(k / m);
  const c = Math.cos(omega * time), s = Math.sin(omega * time);
  const x = x0 * c + v0 / omega * s;
  const v = -omega * x0 * s + v0 * c;
  const p = m * v;
  const kinetic = m * v ** 2 / 2;
  const potential = k * x ** 2 / 2;
  return {x, v, p, force: -k * x, kinetic, potential, omega,
    lagrangian: kinetic - potential, hamiltonian: kinetic + potential};
}

export const wellValue = v => (v ** 2 - 1) ** 2;
export const wellSlope = v => 4 * v * (v ** 2 - 1);
export const wellEnvelope = v => Math.abs(v) <= 1 ? 0 : wellValue(v);

function bracketedRoot(a, b, target, increasing) {
  const sign = increasing ? 1 : -1;
  if (wellSlope(a) === target) return a;
  if (wellSlope(b) === target) return b;
  for (let i = 0; i < 56 && b - a > 1e-13 * Math.max(1, Math.abs(a), Math.abs(b)); i++) {
    const mid = (a + b) / 2;
    if (sign * (wellSlope(mid) - target) < 0) a = mid;
    else b = mid;
  }
  return (a + b) / 2;
}

const turning = 1 / Math.sqrt(3);
export function wellRoots(p) {
  if (p === 0) return [-1, 0, 1];
  const bound = 2 + Math.cbrt(Math.abs(p));
  const intervals = [[-bound, -turning, true], [-turning, turning, false], [turning, bound, true]];
  const roots = [];
  for (const [a, b, increasing] of intervals) {
    const fa = wellSlope(a), fb = wellSlope(b);
    if (p >= Math.min(fa, fb) && p <= Math.max(fa, fb)) {
      const root = bracketedRoot(a, b, p, increasing);
      if (root !== roots.at(-1)) roots.push(root);
    }
  }
  return roots;
}

export function wellConjugate(p) {
  const roots = wellRoots(p);
  // Reflection rules out the opposite half-line when p is nonzero.
  // On the matching half-line the only local maximum is the outer root.
  const winners = p === 0 ? [-1, 1] : [p > 0 ? roots.at(-1) : roots[0]];
  const maximum = p * winners[0] - wellValue(winners[0]);
  return {roots, winners, maximum};
}

export function momentumSection(kind, m, v) {
  if (kind === 'quartic') return {L: x => x ** 4 / 4, slope: x => x ** 3, roots: [Math.cbrt(v ** 3)]};
  if (kind === 'flat') {
    const slope = x => Math.sign(x) * Math.max(Math.abs(x) - .5, 0);
    return {L: x => slope(x) ** 2 / 2, slope, roots: slope(v) === 0 ? [] : [v], interval: slope(v) === 0 ? [-.5, .5] : null};
  }
  if (kind === 'double') return {L: wellValue, slope: wellSlope, roots: wellRoots(wellSlope(v))};
  return {L: x => m * x ** 2 / 2, slope: x => m * x, roots: [v]};
}

export function conjugateFamily(kind, m, q) {
  if (kind === 'power') {
    const r = q / (q - 1);
    return {L: v => Math.abs(v) ** q / q, H: p => Math.abs(p) ** r / r,
      slope: v => Math.sign(v) * Math.abs(v) ** (q - 1),
      argmax: p => Math.sign(p) * Math.abs(p) ** (1 / (q - 1))};
  }
  const mass = kind === 'unit' ? 1 : m;
  return {L: v => mass * v ** 2 / 2, H: p => p ** 2 / (2 * mass),
    slope: v => mass * v, argmax: p => p / mass};
}
