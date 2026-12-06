import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

function theta(r) {
  return r > 0 ? Math.exp(-1 / r ** 2) : 0;
}

function midpointIntegral(f, end) {
  const count = 4096;
  const step = end / count;
  let sum = 0;
  for (let i = 0; i < count; i++) sum += f((i + 0.5) * step);
  return sum * step;
}

function flatHamiltonian(p) {
  const r = Math.max(Math.abs(p) - 1, 0);
  return midpointIntegral(s => (r - s) * theta(s), r);
}

test('V26-007 a smooth flat Hamiltonian has distinct supporting slopes at zero velocity', () => {
  for (const p of [-1, -0.5, 0, 0.5, 1]) assert.equal(flatHamiltonian(p), 0);
  for (const p of [-3, -2, 2, 3]) assert.ok(flatHamiltonian(p) > 0);
  for (const offset of [0.5, 0.25, 0.125]) {
    const velocity = midpointIntegral(theta, offset);
    const conjugate = (1 + offset) * velocity - flatHamiltonian(1 + offset);
    const secant = conjugate / velocity;
    assert.ok(velocity > 0);
    assert.ok(secant > 1 && secant < 1 + offset);
    assert.equal(flatHamiltonian(-1 - offset), flatHamiltonian(1 + offset));
  }
});

test('V26-007 closed search contains the affine minimizer, including radius zero', () => {
  const x = 2;
  const t = 2;
  for (const a of [-1.5, 0, 1.5]) {
    const y = x - t * a;
    const radius = Math.abs(a) * t;
    const cost = point => (x - point) ** 2 / (2 * t) + a * point;
    assert.equal(Math.abs(y - x), radius);
    assert.equal(cost(y), a * x - t * a ** 2 / 2);
    if (radius === 0) assert.equal(y, x);
    else {
      const innerCosts = [0.5, 0.75, 0.875].map(fraction => cost(x + fraction * (y - x)));
      assert.ok(innerCosts[0] > innerCosts[1] && innerCosts[1] > innerCosts[2]);
      assert.ok(innerCosts[2] > cost(y));
    }
  }
});

test('V26-007 the full solution obtains the support inequality without differentiating L', () => {
  const lesson = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
  const question = lesson.split('id="q13"')[1].split('</article>')[0];
  assert.match(question, /Dg\(y_\*\)\\in\\partial L\(v_\*\)/);
  assert.doesNotMatch(question, /DL\(v_\*\)/);
});
