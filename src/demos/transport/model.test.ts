import test from 'node:test';
import assert from 'node:assert/strict';
import {characteristic, concentration, sample, type Profile} from './model';

const profiles: readonly Profile[] = ['smooth', 'step'];
const speeds = [-2, -1, -0.25, 0, 0.25, 1, 2];
const times = [0, 0.25, 1, 2, 3];

test('same starting point, unit peak, independent of chosen speed', () => {
  for (const p of profiles) for (const b of speeds) {
    assert.deepEqual(sample(p, b, 0), {shore: {x: 0, c: 1}, boat: {x: 0, c: 1}});
  }
});

test('zero speed keeps the entire profile fixed, not just the two readouts', () => {
  for (const p of profiles) for (const t of times) {
    for (const x of [-4, -1, 0, 0.75, 1, 2]) {
      assert.equal(concentration(p, x, 0, t), concentration(p, x, 0, 0));
    }
    assert.equal(sample(p, 0, t).boat.x, 0);
  }
});

test('shore loses the smooth peak; the drifting observer rides it even at both speed limits', () => {
  for (const b of speeds) for (const t of times) {
    const {shore, boat} = sample('smooth', b, t);
    assert.equal(shore.x, 0);
    assert.equal(shore.c, Math.exp(-((b*t)**2)));
    assert.equal(boat.x, b*t || 0);
    assert.equal(boat.c, 1);
  }
  assert.equal(sample('smooth', 1, 1).shore.c, Math.exp(-1));
  assert.equal(sample('smooth', -2, 3).boat.x, -6);
});

test('smooth concentration and step concentration are invariant on every characteristic', () => {
  for (const p of profiles) for (const b of speeds) for (const t of times) {
    for (const foot of [-3, -1, -0.5, 0, 0.5, 1, 3]) {
      assert.equal(concentration(p, characteristic(foot, b, t), b, t),
        concentration(p, foot, 0, 0));
    }
  }
});

test('step moves without a fake ramp: its edges are closed and the outside is zero', () => {
  for (const b of [-2, -0.7, 0, 0.7, 2]) for (const t of [0, 0.1, 3]) {
    const left = characteristic(-1, b, t), right = characteristic(1, b, t);
    for (const [x, expected] of [[left - 1e-9, 0], [left, 1], [left + 1e-9, 1],
      [right - 1e-9, 1], [right, 1], [right + 1e-9, 0]]) {
      assert.equal(concentration('step', x, b, t), expected);
    }
  }
  for (const b of [-1, 1]) {
    assert.equal(sample('step', b, 1).shore.c, 1);
    assert.equal(sample('step', b, 1.001).shore.c, 0);
    assert.equal(sample('step', b, 3).boat.c, 1);
  }
});

test('the signed direction of travel is visible away from the fixed observation point', () => {
  assert.equal(concentration('smooth', 2, 1, 2), 1);
  assert.equal(concentration('smooth', 2, -1, 2), Math.exp(-16));
  assert.equal(concentration('step', -2, -1, 2), 1);
  assert.equal(concentration('step', -2, 1, 2), 0);
});
