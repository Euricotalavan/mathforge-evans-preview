import { test } from 'node:test';
import assert from 'node:assert/strict';
import { characteristic, characteristicProbe, linearDensity } from './model.js';

const near = (actual, expected, tolerance=1e-9) =>
  assert.ok(Math.abs(actual-expected)<=tolerance, actual+' differs from '+expected);

test('Q5(c) singular image is one point, with no preimage on the remaining line', () => {
  for (const a of [-3,-1,0,1,2,3,7]) {
    const image = characteristic('c',a,2-a);
    assert.deepEqual(image,{x:2,y:2,jacobian:0});
  }
  assert.equal(characteristicProbe(2,2).preimages,Infinity);
  assert.equal(characteristicProbe(3,2).preimages,0);
  assert.equal(characteristicProbe(-1,2).preimages,0);
});

test('Q5(c) uniquely invert the regular projection and classify reachability', () => {
  const configurations = [
    [0,0,'regular'],
    [4,-1,'regular'],
    [3,-2,'crosses'],
    [0,3,'crosses'],
    [2,1,'singular-start'],
  ];
  for (const [a,s,expected] of configurations) {
    const { x, y, jacobian } = characteristic('c',a,s);
    const probe = characteristicProbe(x,y);
    assert.equal(probe.preimages,1);
    assert.equal(probe.domain,expected);
    near(probe.a,a);
    near(probe.s,s);
    const h=1e-5;
    const da=characteristic('c',a+h,s).x-characteristic('c',a-h,s).x;
    const ds=characteristic('c',a,s+h).x-characteristic('c',a,s-h).x;
    near((da-ds)/(2*h),jacobian,1e-8);
  }
});

test('Q6 two flow Jacobians are reciprocal and mass agrees with initial density', () => {
  for (const [alpha,beta] of [[.5,-.2],[-.5,.2],[.8,-.8]]) {
    for (const t of [0,1,2]) {
      const p=linearDensity(alpha,beta,t);
      near(p.divergence,alpha+beta);
      near(p.area,Math.exp((alpha+beta)*t));
      near(p.backward,Math.exp(-alpha*t)*Math.exp(-beta*t));
      near(p.area*p.backward,1);
      near(p.initialDensity,1);
      near(p.density*p.area,p.initialDensity);
    }
  }
  const reproduction=linearDensity(.5,-.2,1);
  near(reproduction.area,1.3498588075760032);
  near(reproduction.backward,.7408182206817179);
});
