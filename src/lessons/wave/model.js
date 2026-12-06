export const gaussian = x => Math.exp(-x * x);
export const gaussianHeat = (x, t) => {
  const span = 1 + 4 * t;
  return Math.exp(-x * x / span) / Math.sqrt(span);
};

export function bump(x) {
  return Math.abs(x) < 1 ? (1 - x * x) ** 3 : 0;
}
export function bumpSlope(x) {
  return Math.abs(x) < 1 ? -6 * x * (1 - x * x) ** 2 : 0;
}
function bumpPrimitive(x) {
  const z = Math.max(-1, Math.min(1, x)), z2 = z * z;
  return z * (1 + z2 * (-1 + z2 * (.6 - z2 / 7)));
}
export function profile(amplitude, center, width) {
  return {
    value: x => amplitude * bump((x - center) / width),
    slope: x => (amplitude / width) * bumpSlope((x - center) / width),
    primitive: x => amplitude * width * bumpPrimitive((x - center) / width),
  };
}
export const zeroProfile = profile(0, 0, 1);
export const plusProfile = (a, b) => ({
  value: x => a.value(x) + b.value(x),
  slope: x => a.slope(x) + b.slope(x),
  primitive: x => a.primitive(x) + b.primitive(x),
});

export function dalembert(x, t, g, h = zeroProfile, c = 1) {
  const left = x - c * t, right = x + c * t;
  const gLeft = g(left), gRight = g(right);
  const integral = h.primitive(right) - h.primitive(left);
  const displacement = (gLeft + gRight) / 2;
  const kick = integral / (2 * c);
  return {left, right, gLeft, gRight, integral, displacement, kick, value: displacement + kick};
}

export function compactWave(x, t, c) {
  const distance = Math.abs(x), shift = c * t;
  // Test the support in the original coordinates before subtracting the shift.
  if (distance >= 1 + shift) return 0;
  const outgoing = distance > shift - 1 ? bump(distance - shift) : 0;
  const incoming = distance < 1 - shift ? bump(distance + shift) : 0;
  return (outgoing + incoming) / 2;
}

export function packets(x, t, left, right) {
  const a = left.value(x + t), b = right.value(x - t);
  return {left: a, right: b, value: a + b, velocity: left.slope(x + t) - right.slope(x - t)};
}

export function dependenceEdit(kind, gain, x, t) {
  const width = Math.min(.65, t / 2);
  const inside = profile(gain, x, width);
  const endpoint = profile(gain, x - t, width);
  const outside = profile(gain, x + t + 1, .48);
  return {
    g: kind === 'inside-g' ? inside : kind === 'end-g' ? endpoint : kind === 'outside' ? outside : zeroProfile,
    h: kind === 'inside-h' ? inside : kind === 'outside' ? outside : zeroProfile,
  };
}

export function stringForces(shape, x, tension, density) {
  const offset = .23;
  const height = y => .22 * Math.cos(y) + (shape === 'ripple' ? .075 * Math.sin(2 * y) : 0);
  const slope = y => -.22 * Math.sin(y) + (shape === 'ripple' ? .15 * Math.cos(2 * y) : 0);
  const curvature = -.22 * Math.cos(x) - (shape === 'ripple' ? .3 * Math.sin(2 * x) : 0);
  const a = x - offset, b = x + offset;
  const tana = Math.hypot(1, slope(a)), tanb = Math.hypot(1, slope(b));
  const left = [-tension / tana, -tension * slope(a) / tana];
  const right = [tension / tanb, tension * slope(b) / tanb];
  const net = [left[0] + right[0], left[1] + right[1]];
  const linearNet = tension * (slope(b) - slope(a));
  return {a, b, height, left, right, net, linearNet, curvature,
    acceleration: net[1] / (density * (b - a)),
    localAcceleration: tension * curvature / density, speed: Math.sqrt(tension / density)};
}

export function reflectingValue(x, t, g, h = zeroProfile) {
  const low = Math.abs(x - t), high = x + t;
  const sign = x >= t ? 1 : -1;
  return (g(high) + sign * g(low) + h.primitive(high) - h.primitive(low)) / 2;
}

// Outside [-1,1], pull the dominant exponential and the narrow boundary-layer
// width out of the integral before any exponentiation.
function outsideKernel(x, t) {
  const d = Math.abs(x) - 1;
  const q = Math.max(1, d / (2 * t), 1 / (2 * Math.sqrt(t)));
  const a = (d / (2 * t)) / q;
  const b = (1 / (2 * Math.sqrt(t)) / q) ** 2;
  const factor = -d * d / (4 * t) - .5 * Math.log(4 * Math.PI * t) - 4 * Math.log(q);
  const limit = Math.min(2 * q, 46);
  const f = s => (s * Math.max(0, 2 - s / q)) ** 3 * Math.exp(-s * (a + b * s));
  return {q, a, b, factor, limit, f};
}

export function outsideHeatBounds(x, t) {
  if (t === 0) return {logValue: -Infinity, logLower: -Infinity, logUpper: -Infinity, error: 0};
  const {q, a, b, factor, limit, f} = outsideKernel(x, t);
  // The log derivative strictly decreases. Split at its zero, then use monotone
  // lower/upper rectangle sums. The tiny bisection interval gets its own bound.
  let lo = 0, hi = limit;
  for (let i = 0; i < 48; i++) {
    const s = (lo + hi) / 2;
    if (3 / s - 3 / (2 * q - s) - a - 2 * b * s > 0) lo = s;
    else hi = s;
  }
  let lower = 0, upper = 0;
  const rects = (start, end, increasing) => {
    const count = 1536, step = (end - start) / count;
    let edge = f(start);
    for (let j = 1; j <= count; j++) {
      const next = f(start + j * step);
      lower += step * (increasing ? edge : next);
      upper += step * (increasing ? next : edge);
      edge = next;
    }
  };
  rects(0, lo, true);
  rects(hi, limit, false);
  upper += (hi - lo) * (2 * hi) ** 3 * Math.exp(-lo * (a + b * lo));
  // If truncated, either a=1 or b=1. Beyond 46 the envelope is 8s³e^-s.
  if (limit < 2 * q) upper += 8 * Math.exp(-limit) * (limit ** 3 + 3 * limit ** 2 + 6 * limit + 6);
  return {
    logValue: factor + Math.log((upper + lower) / 2),
    logLower: factor + Math.log(lower), logUpper: factor + Math.log(upper),
    error: (upper - lower) / (2 * lower),
  };
}

function simpson(f, a, b, count = 96) {
  const step = (b - a) / count;
  let sum = f(a) + f(b);
  for (let i = 1; i < count; i++) sum += (i % 2 ? 4 : 2) * f(a + i * step);
  return sum * step / 3;
}

export function compactHeatSample(x, t) {
  if (t === 0) return bump(x);
  if (Math.abs(x) >= 1) {
    const {factor, limit, f} = outsideKernel(x, t);
    return Math.exp(factor) * simpson(f, 0, limit, 192);
  }
  const scale = 2 * Math.sqrt(t);
  const lo = Math.max(-8, (-1 - x) / scale), hi = Math.min(8, (1 - x) / scale);
  return simpson(z => Math.exp(-z * z) * bump(x + scale * z), lo, hi) / Math.sqrt(Math.PI);
}
