
const period = 2 * Math.PI;
export const kinetic = v => v * v / 2;
export const initialCost = (data, y) => data === 'cosine' ? Math.cos(y)
  : data === 'up' ? Math.abs(y) : data === 'down' ? -Math.abs(y) : 0;

export function quadraticCandidate(data, x, t, y) {
  return initialCost(data, y) + (x - y) ** 2 / (2 * t);
}

export function absoluteSolution(data, x, t) {
  const a = Math.abs(x), sign = Math.sign(x);
  if (t === 0) return {value: initialCost(data, x), winners: [x],
    p: data === 'zero' ? 0 : a === 0 ? null : data === 'up' ? sign : -sign, ut: null};
  if (data === 'zero') return {value: 0, winners: [x], p: 0, ut: 0};
  if (data === 'up') {
    const p = a <= t ? x / t : sign;
    return {value: a <= t ? x * x / (2 * t) : a - t / 2,
      winners: [a <= t ? 0 : x - t * sign], p, ut: -kinetic(p)};
  }
  return {value: -a - t / 2, winners: a === 0 ? [-t, t] : [x + t * sign],
    p: a === 0 ? null : -sign, ut: -.5};
}

export function downBranches(x, t) {
  return [Math.min(x - t, 0), Math.max(x + t, 0)];
}

export function segmentAction(positions, t, L = kinetic) {
  const dt = t / (positions.length - 1);
  const speeds = positions.slice(1).map((y,i) => (y - positions[i]) / dt);
  const mean = (positions.at(-1) - positions[0]) / t;
  const action = dt * speeds.reduce((sum,v) => sum + L(v), 0);
  return {speeds, mean, action, direct: t * L(mean)};
}

export function coerciveModel(k, t, q) {
  const speed = k ** (1 / (q - 1));
  const radius = t * (q * k) ** (1 / (q - 1));
  const distance = t * speed;
  const movement = y => t * (Math.abs(y) / t) ** q / q;
  const initial = y => -k * Math.abs(y);
  return {radius, winners: k === 0 ? [0] : [-distance, distance],
    value: -t * (1 - 1/q) * k * speed, movement, initial, cost: y => initial(y) + movement(y)};
}

export function splitCost(data, y, z, x, s, t) {
  const first = (z - y) / s, second = (x - z) / (t - s);
  const action1 = s * kinetic(first), action2 = (t - s) * kinetic(second);
  const direct = t * kinetic((x - y) / t);
  const intermediate = absoluteSolution(data, z, s).value;
  const whole = absoluteSolution(data, x, t);
  return {first, second, action1, action2, direct, intermediate, whole,
    fixed: action1 + action2 + initialCost(data, y), two: intermediate + action2};
}

export function shortComparison(data, direction, x, t, h, v) {
  const state = absoluteSolution(data, x, t);
  const forward = direction === 'forward';
  const z = x + (forward ? h : -h) * v;
  const time = t + (forward ? h : -h);
  const other = absoluteSolution(data, z, time).value;
  const quotient = (forward ? other - state.value : state.value - other) / h;
  const expense = h * kinetic(v);
  const comparison = (forward ? state.value : other) + expense;
  const gap = state.p === null ? null : kinetic(v - state.p);
  const residual = state.p === null ? null : state.ut + kinetic(state.p);
  return {state, z, time, quotient, expense, comparison, gap, residual};
}

export function cosineMap(y, k) {
  if (Math.abs(y) >= .15) return y - k * Math.sin(y);
  // Keep the cubic contribution near the first cusp even when k is close to 1.
  const s = y * y;
  const correction = y * s / 6 * (1 + s * (-1/20 + s * (1/840 + s * (-1/60480 + s/6652800))));
  return (1 - k) * y + k * correction;
}

function fold(x) {
  const shift = Math.round(x / period) * period;
  return {x0: x - shift, shift};
}

const bisect = (f, a, b) => {
  let left = f(a);
  if (left === 0) return a;
  if (f(b) === 0) return b;
  for (let i = 0; i < 85 && b - a > 1e-13; i++) {
    const mid = a + (b - a) / 2, fm = f(mid);
    if (fm === 0) return mid;
    if ((left < 0) === (fm < 0)) {
      a = mid;
      left = fm;
    } else b = mid;
  }
  return a + (b - a) / 2;
};

const rootTolerance = (a,b) => 12 * Number.EPSILON * (1 + Math.abs(a) + Math.abs(b));

function stationaryOnFold(x, k) {
  const guard = rootTolerance(x,k);
  const lo = x - k - guard, hi = x + k + guard;
  const turns = [];
  const f = y => cosineMap(y,k) - x;
  if (k > 1) {
    const angle = Math.acos(1/k);
    for (const sign of [-1,1]) {
      const shift = sign * angle;
      for (let j = Math.ceil((lo-shift)/period); j <= Math.floor((hi-shift)/period); j++) {
        const y = j * period + shift;
        if (lo < y && y < hi) turns.push(y);
      }
    }
    turns.sort((a,b)=>a-b);
  }
  const bounds = [lo,...turns,hi];
  const roots = [];
  for (const y of bounds) {
    if (f(y) === 0) roots.push(y);
  }
  for (let i = 0; i < bounds.length-1; i++) {
    const a = bounds[i], b = bounds[i+1];
    const fa = f(a), fb = f(b);
    if (roots.includes(a) || roots.includes(b)) continue;
    if ((fa < 0) !== (fb < 0)) roots.push(bisect(f,a,b));
  }
  return roots.sort((a,b)=>a-b);
}

function cosineWinners(x, k) {
  if (x === 0) {
    if (k <= 1) return [0];
    const q = bisect(y=>cosineMap(y,k),Math.acos(1/k),Math.PI);
    return [-q,q];
  }
  const a = Math.abs(x);
  if (a === Math.PI) return [x];
  const q = bisect(y=>cosineMap(y,k)-a,a,Math.PI);
  return [Math.sign(x) * q];
}

export function cosineSolution(x, t, A = 1, all = false) {
  const {x0, shift} = fold(x);
  if (t === 0) return {value:A*Math.cos(x0), p:-A*Math.sin(x0), ut:null, winners:[x], candidates:[]};
  const k = t === 1/A ? 1 : A*t;
  const winners = cosineWinners(x0,k);
  const cost = y => A*Math.cos(y)+(x0-y)**2/(2*t);
  const chosen = winners[0];
  const p = winners.length === 1 ? (x0-chosen)/t : null;
  const foldRoots = all ? stationaryOnFold(x0,k) : [];
  const candidates = all ? [...winners.map(y=>({y,best:true})),
    ...foldRoots.filter(r=>!winners.some(y=>Math.abs(y-r)<3e-12)).map(y=>({y,best:false}))]
      .sort((a,b)=>a.y-b.y).map(({y,best})=>({
        y:y+shift, cost:cost(y), jacobian:1-k*Math.cos(y), best,
      })) : [];
  return {value:cost(chosen), p, ut:p === null ? null : -kinetic(p),
    winners:winners.map(y=>y+shift), candidates};
}
