function mode(x, t, k) {
  const envelope = Math.exp(-k * k * t);
  return {
    value: envelope * Math.cos(k * x),
    dx: -k * envelope * Math.sin(k * x),
    dxx: -k * k * envelope * Math.cos(k * x),
    logAmplitude: -k * k * t,
  };
}

// A flat-at-the-ends smooth transition, evaluated without subtracting two
// nearly equal soft steps when forming the derivative.
function smoothStep(q) {
  if (q <= 0 || q >= 1) return {value: Number(q >= 1), dx: 0, dxx: 0};
  const h = 1 / (1 - q) - 1 / q, p = Math.exp(-Math.abs(h));
  const value = h >= 0 ? 1 / (1 + p) : p / (1 + p);
  if (p === 0) return {value, dx: 0, dxx: 0};
  const h1 = 1 / q ** 2 + 1 / (1 - q) ** 2;
  const h2 = 2 / (1 - q) ** 3 - 2 / q ** 3;
  const weight = p / (1 + p) ** 2;
  return {value, dx: weight * h1, dxx: weight * ((1 - 2 * value) * h1 ** 2 + h2)};
}

const innerRadius = .75, innerDepth = innerRadius ** 2, bottomFade = .96;
const field = (y, s) => 1 + y * y + 2 * (s + 1);

function cutoff(y, s, center, width) {
  const dist = Math.abs(y - center);
  const space = smoothStep((innerRadius + width - dist) / width);
  const time = smoothStep((s + bottomFade) / (bottomFade - innerDepth));
  const zeta = space.value * time.value;
  const dx = -Math.sign(y - center) * space.dx * time.value / width;
  const dxx = space.dxx * time.value / width ** 2;
  const dt = space.value * time.dx / (bottomFade - innerDepth);
  const u = field(y, s);
  return {u, zeta, dx, dxx, dt, product: zeta * u, source: u * (dt - dxx) - 4 * y * dx};
}

function gaps(x, t, center) {
  return {space: innerRadius - Math.abs(x - center), time: t + innerDepth};
}

function derivativeScale(r, n, k, l) {
  const logarithm = Math.log10(r);
  return {spatial: -k * logarithm, temporal: -2 * l * logarithm,
    volume: -(n + 2) * logarithm, total: -(k + 2 * l + n + 2) * logarithm};
}

export {mode, smoothStep, cutoff, gaps, field, derivativeScale, innerRadius, innerDepth, bottomFade};
