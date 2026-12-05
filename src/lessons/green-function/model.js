const tau = 2 * Math.PI;
const distance = ([x, y], [a, b]) => Math.hypot(x - a, y - b);
const circlePoint = (r, angle) => [r * Math.cos(angle), r * Math.sin(angle)];
const phi2 = d => -Math.log(d) / tau;
const phi3 = d => 1 / (4 * Math.PI * d);
const inverse = ([x, y]) => {
  const square = x * x + y * y;
  return square === 0 ? null : [x / square, y / square];
};

function diskPotentials(x, y) {
  const [a, b] = x;
  const [c, d] = y;
  const direct = distance(x, y);
  const scaled = Math.hypot(1 - a * c - b * d, a * d - b * c);
  // D² = |x-y|² + (1-|x|²)(1-|y|²). This form preserves small differences.
  const surplus = Math.max(0, 1 - a * a - b * b) * Math.max(0, 1 - c * c - d * d);
  const green = direct === 0 ? Infinity : Math.log1p(surplus / (direct * direct)) / (2 * tau);
  return {direct, scaled, free: phi2(direct), fix: phi2(scaled), green};
}

function diskWall(source, angle) {
  const boundary = circlePoint(1, angle);
  const {free, fix, direct, scaled} = diskPotentials(source, boundary);
  return {free, fix, direct, scaled, green: free - fix};
}

function mirrorPotentials(s, h, x, y) {
  const direct = Math.hypot(x - s, y - h);
  const reflected = Math.hypot(x - s, y + h);
  const free = phi3(direct), fix = phi3(reflected);
  return {direct, reflected, free, fix, green: free - fix};
}

function intervalSolution(q, left, right, x) {
  const source = q * x * (1 - x) / 2;
  const boundary = left * (1 - x) + right * x;
  return {source, boundary, total: source + boundary};
}

const halfKernel = (h, offset) => h / (Math.PI * (offset * offset + h * h));
function halfTemperature(shape, amplitude, offset, h = 0) {
  const width = 1 + h;
  return 18 + amplitude * (shape === 'wave'
    ? Math.exp(-h) * Math.cos(offset)
    : width / (width * width + offset * offset));
}

const diskKernel = (r, offset) => (1 - r * r) /
  (tau * ((1 - r) ** 2 + 4 * r * Math.sin(offset / 2) ** 2));
const diskTemperature = (c, a, b, r, angle) =>
  c + a * r * Math.cos(angle) + b * r * r * Math.cos(2 * angle);

function angularAverage(fn, count = 1024) {
  let total = 0;
  for (let i = 0; i < count; i++) total += fn(tau * i / count);
  return total * tau / count;
}

export {
  distance, circlePoint, inverse, diskPotentials, diskWall, mirrorPotentials,
  intervalSolution, halfKernel, halfTemperature, diskKernel, diskTemperature, angularAverage,
};
