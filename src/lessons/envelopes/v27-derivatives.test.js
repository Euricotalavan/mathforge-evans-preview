import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

function cap(x, a, sign) {
  const normSquared = x.reduce((sum, xi, i) => sum + (xi - a[i]) ** 2, 0);
  assert.ok(normSquared < 1, 'the cap is defined on the open unit ball');
  return sign * Math.sqrt(1 - normSquared);
}

function shifted(point, index, delta) {
  return point.map((coordinate, axis) => coordinate + (axis === index ? delta : 0));
}

function finiteDifference(f, h) {
  return (f(h, h) - f(h, -h) - f(-h, h) + f(-h, -h)) / (4 * h * h);
}

test('V26-002 sphere cap mixed derivative and parameter Hessian have opposite signs', () => {
  const cases = [
    { x: [0], a: [0] },
    { x: [0.3, -0.2], a: [-0.1, 0.1] },
  ];
  for (const { x, a } of cases) {
    const q = x.map((xi, i) => xi - a[i]);
    const d = Math.sqrt(1 - q.reduce((sum, qi) => sum + qi ** 2, 0));
    for (const sign of [-1, 1]) {
      for (const [i, qi] of q.entries()) {
        for (const [j, qj] of q.entries()) {
          const expectedMixed = sign * (Number(i === j) / d + qi * qj / d ** 3);
          const mixed = finiteDifference((h, k) => cap(shifted(x, j, k), shifted(a, i, h), sign), 1e-4);
          const hessian = finiteDifference((h, k) => cap(x, shifted(shifted(a, i, h), j, k), sign), 1e-4);
          assert.ok(Math.abs(mixed - expectedMixed) < 1e-6, `mixed ${sign} ${i} ${j}`);
          assert.ok(Math.abs(hessian + expectedMixed) < 1e-6, `parameter Hessian ${sign} ${i} ${j}`);
        }
      }
    }
  }
});

test('V26-002 the published formulas distinguish the mixed block from the parameter Hessian', () => {
  const lesson = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
  const sphere = lesson.split('id="spheres"')[1].split('</section>')[0];
  assert.match(sphere, /D_xD_aw\s*&=\s*s\\big/);
  assert.match(sphere, /D_a\^2w\s*&=\s*-s\\big/);
});
