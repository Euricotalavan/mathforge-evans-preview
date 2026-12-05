const solution = (q, x) => x + q * x * (1 - x) / 2;
const solutionSlope = (q, x) => 1 + q * (1 - 2 * x) / 2;
const perturbation = (a, x) => a * Math.sin(Math.PI * x);
const perturbationSlope = (a, x) => a * Math.PI * Math.cos(Math.PI * x);
const squaredSlopeIntegral = a => (a * Math.PI) ** 2 / 2;
const minimumEnergy = q => .5 - q / 2 - q * q / 24;
const trialEnergy = (q, a) => minimumEnergy(q) + squaredSlopeIntegral(a) / 2;
const variation = (q, a, x) => {
  const value = solution(q, x) + perturbation(a, x);
  const slope = solutionSlope(q, x) + perturbationSlope(a, x);
  return {value, slope, density: .5 * slope * slope - q * value};
};

export {solution, solutionSlope, perturbation, perturbationSlope, squaredSlopeIntegral, minimumEnergy, trialEnergy, variation};
