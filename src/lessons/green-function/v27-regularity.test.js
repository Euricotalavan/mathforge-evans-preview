import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const lesson = readFileSync(new URL('./index.html', import.meta.url), 'utf8');

test('Green formula records separate classical and weak boundary assumptions', () => {
  const portion = lesson.split('<section id="representation">')[1].split('<section id="symmetry">')[0];
  assert.match(portion, /原書的陳述[\s\S]*C\^1/);
  assert.match(portion, /下方經典證明的條件[\s\S]*C\^\{2,\\alpha\}[\s\S]*Theorem 6\.14/);
  assert.match(portion, /id="c1-boundary"[\s\S]*longrightarrow\+\\infty/);
  assert.match(portion, /id="weak-green-trace"[\s\S]*H\^\{-1\/2\}/);
});

test('Green counterexample has a shrinking horizontal normal distance', () => {
  const samples = 4096;
  let priorQuotient = 0;
  for (const k of [2, 4, 6, 8, 10, 12]) {
    const delta = 10 ** (-k);
    const logScale = Math.log(4 / delta);
    let averageSpeed = 0;
    for (let j = 0; j < samples; j += 1) {
      const q = (j + 0.5) / samples;
      averageSpeed += 1 / (logScale - Math.log(q));
    }
    averageSpeed /= samples;
    // The change of variable s=1-r avoids subtracting nearly equal F-values.
    const gap = delta * averageSpeed;
    const quotient = -Math.log1p(-delta) / (2 * Math.PI * gap);
    assert(gap > delta / (2 * Math.log(8 / delta)));
    assert(gap < delta / logScale);
    assert(quotient >= logScale / (2 * Math.PI));
    assert(quotient > priorQuotient);
    priorQuotient = quotient;
  }
});
