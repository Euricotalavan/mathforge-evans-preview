const sphereMeasures = {2: 2 * Math.PI, 3: 4 * Math.PI, 4: 2 * Math.PI ** 2, 5: 8 * Math.PI ** 2 / 3};

export function fundamental(n, radius) {
  const sigma = sphereMeasures[n];
  return n === 2 ? -Math.log(radius) / sigma : radius ** (2 - n) / ((n - 2) * sigma);
}

export function unitFlux(n, radius) {
  const area = sphereMeasures[n] * radius ** (n - 1);
  const density = 1 / area;
  return {area, density, total: area * density};
}

export function cutoff(k) {
  return {epsilon: 10 ** -k, integral: k * Math.LN10};
}

export function boundaryTerms(epsilon) {
  const square = epsilon ** 2;
  const average = 2 + square;
  return {inner: 3 * square, boundary: -2 * square, kernel: -average, average};
}
