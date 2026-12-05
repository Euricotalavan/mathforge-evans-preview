import {renderDocumentMath, renderSegments, texNumber} from '../math.js';
import {teal, warm, blue, seq, show, path, plate, graph} from '../figures.js';
import {solution, solutionSlope, perturbation, perturbationSlope, squaredSlopeIntegral, minimumEnergy, trialEnergy, variation} from './model.js';

renderDocumentMath();

const ticks = [[0, '0'], [.25, '¼'], [.5, '½'], [.75, '¾'], [1, '1']];
const height = 184;

function rodPlot(heading, yDomain, yticks, curves, extras) {
  return graph({heading, height, xDomain: [0, 1], yDomain, xticks: ticks, yticks, curves, extras});
}

{
  const f = plate('uniqueness', renderSegments);
  f.watch(() => {
    const a = f.number('a');
    const square = x => perturbationSlope(a, x) ** 2;
    f.draw(
      rodPlot('兩個答案的差 w', [-1.1, 1.1], [-1, 0, 1], [[x => perturbation(a, x), warm]]),
      rodPlot('斜率 w′', [-3.25, 3.25], [-3, 0, 3], [[x => perturbationSlope(a, x), blue]]),
      rodPlot('斜率平方 (w′)²', [0, 10.2], [0, 4, 8], [[square, teal]],
        (x, y) => path([[x(0), y(0)], ...seq(0, 1, 100).map(t => [x(t), y(square(t))]), [x(1), y(0)]],
          'style="fill:var(--fill-green-deep)"')),
    );
    f.values({a: show(a)});
    f.math([String.raw`\int_0^1 |w'|^2\,dx=\frac{\pi^2 a^2}{2}\approx ${texNumber(squaredSlopeIntegral(a), 5)}`]);
  });
}

{
  const f = plate('energy', renderSegments);
  f.watch(() => {
    const a = f.number('a'), q = f.number('q');
    const low = minimumEnergy(q), energy = trialEnergy(q, a);
    const u = x => variation(q, 0, x), w = x => variation(q, a, x);
    const energyRange = [low - .28, low + 2.8];
    f.draw(
      rodPlot('解 u 與競爭函數 w', [-1.8, 2.8], [-1, 0, 1, 2], [[x => solution(q, x), teal], [x => w(x).value, warm]]),
      rodPlot('斜率 u′ 與 w′', [-7, 8.5], [-6, -3, 0, 3, 6], [[x => solutionSlope(q, x), teal], [x => w(x).slope, warm]]),
      rodPlot('能量密度 ½(w′)² − qw', [-25, 43], [-20, 0, 20, 40], [[x => u(x).density, teal], [x => w(x).density, warm]]),
      graph({heading: '總能量 I[u + t sin(πx)]', height, xDomain: [-1, 1], yDomain: energyRange,
        xticks: [[-1, '−1'], [-.5, '−½'], [0, '0'], [.5, '½'], [1, '1']], yticks: [low, low + 1, low + 2],
        curves: [[t => trialEnergy(q, t), teal]], marks: [[0, low, teal], [a, energy, warm]]}),
    );
    f.values({a: show(a), q: show(q)});
    f.math([`I[u]=${texNumber(low, 5)}`], '，', [`I[w]=${texNumber(energy, 5)}`], '，能量差 ',
      [String.raw`\frac{\pi^2a^2}{4}\approx ${texNumber(squaredSlopeIntegral(a) / 2, 5)}`], '。');
  });
}
