const logHalfPi = Math.log(Math.PI / 2);
const logTwo = Math.log(2);

export function logSumExp(terms) {
  if (!terms.length) return -Infinity;
  const top = Math.max(...terms);
  if (top === -Infinity) return top;
  return top + Math.log(terms.reduce((sum, term) => sum + Math.exp(term - top), 0));
}

export function modeLogAmplitude(a, k, t) {
  return a === 0 ? -Infinity : Math.log(Math.abs(a)) - k * k * t;
}

export function spectrum(modes, t) {
  const parts = modes.filter(({a}) => a !== 0).map(({a, k}) => ({
    k, rate: 2 * k * k, log: logHalfPi + 2 * modeLogAmplitude(a, k, t),
  }));
  const logE = logSumExp(parts.map(p => p.log));
  const logSpeed = logSumExp(parts.map(p => p.log + Math.log(p.rate)));
  const logSecond = logSumExp(parts.map(p => p.log + 2 * Math.log(p.rate)));
  // Evaluate the determinant via pairs, avoiding cancellation between near-equal products.
  const pairTerms = [];
  for (let i = 0; i < parts.length; i++) {
    for (let j = i + 1; j < parts.length; j++) {
      const gap = parts[i].rate - parts[j].rate;
      if (gap !== 0) pairTerms.push(parts[i].log + parts[j].log + 2 * Math.log(Math.abs(gap)));
    }
  }
  const logGap = logSumExp(pairTerms);
  return {
    parts, logE, logSpeed, logSecond, logGap,
    logGradient: logSpeed - logTwo,
    logLaplacian: logSecond - 2 * logTwo,
    logCurvature: logGap === -Infinity ? -Infinity : logGap - 2 * logE,
    rate: parts.length ? Math.exp(logSpeed - logE) : null,
  };
}

export function chordPoint(leftTime, rightTime, theta, leftLog, rightLog) {
  return {
    time: (1 - theta) * leftTime + theta * rightTime,
    logBound: (1 - theta) * leftLog + theta * rightLog,
  };
}

export const trueModes = [{k: 1, a: 1}, {k: 6, a: .42}];

export function inverseModel(t, noise, k, keep) {
  const end = trueModes.map(mode => ({k: mode.k, log: modeLogAmplitude(mode.a, mode.k, t)}));
  const omitted = trueModes.filter(mode => mode.k > keep);
  const logAmplification = k * k * t;
  const logNoiseAtEnd = Math.log(noise);
  const logBackNoise = k <= keep ? logNoiseAtEnd + logAmplification : -Infinity;
  // The kept noise mode cannot coincide with an omitted true mode.
  const errorLogs = omitted.map(mode => 2 * Math.log(mode.a));
  if (logBackNoise !== -Infinity) errorLogs.push(2 * logBackNoise);
  return {
    end, kept: trueModes.filter(mode => mode.k <= keep), omitted,
    logAmplification, logNoiseAtEnd, logBackNoise,
    logError: .5 * (logHalfPi + logSumExp(errorLogs)),
  };
}
