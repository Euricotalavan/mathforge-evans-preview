import assert from 'node:assert/strict';
import {test} from 'node:test';
import {candidates, riemann} from './model.js';

const flux = u => u ** 2 + Math.abs(u) ** 3;
const velocity = u => 2 * u + 3 * u * Math.abs(u);
const secondDerivative = u => 2 + 6 * Math.abs(u);
const inverse = v => Math.sign(v) * 2 * Math.abs(v) / (2 + Math.sqrt(4 + 12 * Math.abs(v)));
const law = {flux, velocity, inverse};

function close(actual, expected, tolerance = 1e-12) {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} versus ${expected}`);
}

test('a uniformly convex C² flux may fail to be C³ at the center of a fan', () => {
  close(secondDerivative(0), 2);
  for (const h of [1e-2, 1e-3, 1e-4]) {
    close((velocity(h) - velocity(-h)) / (2 * h), 2 + 3 * h);
    close((secondDerivative(h) - secondDerivative(0)) / h, 6, 1e-9);
    close((secondDerivative(-h) - secondDerivative(0)) / -h, -6, 1e-9);
  }
  for (const speed of [-3, -1e-7, 0, 1e-7, 2, 5]) close(velocity(inverse(speed)), speed);
});

test('the C² flux satisfies shock, rarefaction, and constrained cost formulas', () => {
  const left = 1;
  const right = -0.5;
  const shock = riemann(left, right, law);
  close(shock.speed, 13 / 12);
  close(shock.speed * (left - right), flux(left) - flux(right));
  assert.ok(shock.b < shock.speed && shock.speed < shock.a);
  assert.equal(shock.state(shock.speed - 1e-7), left);
  assert.equal(shock.state(shock.speed + 1e-7), right);

  const fan = riemann(right, left, law);
  close(fan.a, -7 / 4);
  close(fan.b, 5);
  close(fan.state(fan.a), right);
  close(fan.state(0), 0);
  close(fan.state(fan.b), left);
  for (const [start, end] of [[-3, -1], [-0.01, 0.01], [4, 6], [-3, 7]]) {
    const increment = fan.state(end) - fan.state(start);
    assert.ok(0 <= increment && increment <= (end - start) / 2);
  }

  const t = 2;
  const tie = candidates(t * shock.speed, t, left, right, law);
  close(tie.l.cost, tie.r.cost);
  assert.ok(tie.l.y < 0 && 0 < tie.r.y);
  for (const speed of [-3, -1.75, -0.5, 0, 2, 5, 6]) {
    close(candidates(t * speed, t, right, left, law).best.p, fan.state(speed));
    close(candidates(t * speed, t, left, right, law).best.p, shock.state(speed));
  }
});
