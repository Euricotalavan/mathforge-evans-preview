
import test from 'node:test';
import assert from 'node:assert/strict';
import {routePresets, routeCost, variationPath, variationAction, variationSlope,
  stationaryOscillator, oscillator, conjugateFamily, momentumSection, wellConjugate, wellEnvelope, wellSlope, wellValue} from './model.js';

function near(actual, expected, tolerance = 1e-9) {
  assert.ok(Math.abs(actual - expected) <= tolerance * Math.max(1,Math.abs(expected)),
    String(actual) + ' ≠ ' + String(expected));
}

function integrate(f, end, panels = 4000) {
  let total = 0;
  for (let i = 0; i < panels; i++) total += f((i + .5) * end / panels);
  return total * end / panels;
}

test('Equal-length routes can have different exact actions', () => {
  const route = key => routeCost([[0,0],...routePresets[key],[1,0]],3);
  const steady = route('steady');
  near(steady.length,1);
  near(steady.action,1/6);
  for (const key of ['fast','pause']) {
    const other = route(key);
    near(other.length,1);
    assert.ok(other.action > steady.action);
  }
  assert.equal(route('pause').speeds[0],0);
  assert.ok(route('detour').length > steady.length);
});

test('Action excess equals the squared deviations from mean velocity', () => {
  const points = [[0,0],[.4,.5],[-.1,.8],[.9,-.3],[1,0]];
  for (const T of [.8,3,10]) {
    const {action,dt} = routeCost(points,T);
    let excess = 0;
    for (let i = 1; i < points.length; i++) {
      excess += dt/2 * (((points[i][0]-points[i-1][0])/dt-1/T)**2 + ((points[i][1]-points[i-1][1])/dt)**2);
    }
    near(action,1/(2*T)+excess);
  }
});

test('First variation and its direction are reproduced by independent time integration', () => {
  const a = .34, h = 1e-5;
  for (const j of [1,2]) {
    for (const e of [-.41,0,.42]) {
      const exact = integrate(s => {
        const velocity = Math.PI*a*Math.cos(Math.PI*s) + j*Math.PI*e*Math.cos(j*Math.PI*s);
        return (1+velocity**2)/2;
      },1);
      near(variationAction(a,e,j),exact);
      near(variationPath(0,a,e,j),0);
      near(variationPath(1,a,e,j),0);
    }
    near((variationAction(a,h,j)-variationAction(a,-h,j))/(2*h), variationSlope(a,j),1e-8);
  }
  assert.equal(variationSlope(a,2),0);
});

test('Zero oscillator path is stationary in all intervals but can lose local minimality', () => {
  for (const [m,k] of [[1,1],[2,3],[.5,4]]) {
    for (const ratio of [.76,1,1.22]) {
      const e = .23;
      const {action,duration} = stationaryOscillator(m,k,ratio,e);
      const numeric = integrate(s => {
        const angle = Math.PI*s/duration;
        return (m*(e*Math.PI/duration*Math.cos(angle))**2-k*(e*Math.sin(angle))**2)/2;
      },duration);
      near(action,numeric);
      assert.equal(Math.sign(action),Math.sign(1-ratio));
      near(stationaryOscillator(m,k,ratio,0).action,0);
      near(stationaryOscillator(m,k,ratio,e/10).action,action/100);
    }
  }
});

test('Exact oscillator solves Newton and Hamilton equations and conserves H', () => {
  for (const [m,k,x0,v0] of [[1,1,0,0],[1,1,1,0],[.5,4,.8,-2],[3,.5,-1.4,2]]) {
    const init = oscillator(m,k,x0,v0,0);
    near(init.x,x0);
    near(init.v,v0);
    for (const t of [.1,.83,6,12]) {
      const state = oscillator(m,k,x0,v0,t), dt = 1e-5;
      const before = oscillator(m,k,x0,v0,t-dt), after = oscillator(m,k,x0,v0,t+dt);
      near((after.x-before.x)/(2*dt),state.p/m,1e-8);
      near((after.p-before.p)/(2*dt),-k*state.x,1e-8);
      near((after.v-before.v)/(2*dt),state.force/m,1e-8);
      near(state.hamiltonian,init.hamiltonian);
      near(state.lagrangian,state.kinetic-state.potential);
      near(k*state.x*state.v+state.p/m*state.force,0);
    }
  }
});

test('Momentum inversion distinguishes invertible, flat and nonconvex slices', () => {
  for (const v of [-1.5,-.001,0,.003,1.5]) {
    const quadratic = momentumSection('quadratic',2.4,v);
    near(quadratic.slope(v),2.4*v);
    near(quadratic.roots[0],v);
    const quartic = momentumSection('quartic',1,v);
    near(quartic.roots[0],v);
  }
  assert.deepEqual(momentumSection('flat',1,.42).interval,[-.5,.5]);
  assert.deepEqual(momentumSection('double',1,0).roots,[-1,0,1]);
});

test('Conjugate partners attain Fenchel–Young equality and recover both functions', () => {
  for (const [kind,m,q] of [['unit',3,3],['mass',.5,2],['mass',3,2],['power',1,1.5],['power',1,2.7],['power',1,4]]) {
    const {L,H,slope,argmax} = conjugateFamily(kind,m,q);
    for (const p of [-2,-.07,0,.11,2]) {
      const v = argmax(p);
      near(slope(v),p);
      near(H(p),p*v-L(v));
      for (const other of [-4,-1,0,.7,4]) assert.ok(H(p)+L(other)-p*other >= -1e-10);
    }
    for (const v of [-4,-.05,0,.18,4]) {
      const p = slope(v);
      near(argmax(p),v);
      near(L(v),v*p-H(p));
    }
  }
});

test('Double-well stationary roots, global maxima and biconjugate', () => {
  const critical = 8/(3*Math.sqrt(3));
  for (const p of [-30,-3,-critical-1e-9,-critical+1e-9,-.001,0,.001,critical-1e-9,critical+1e-9,3,30]) {
    const {roots,winners,maximum} = wellConjugate(p);
    const objective = v => p*v-wellValue(v);
    assert.equal(roots.length,Math.abs(p)<critical?3:1);
    for (const root of roots) {
      near(wellSlope(root),p,2e-12);
      assert.ok(objective(root) <= maximum + 1e-10);
    }
    for (let i=0;i<=2000;i++) assert.ok(objective(-4+8*i/2000) <= maximum + 1e-10);
    assert.equal(winners.length,p===0?2:1);
    for (const winner of winners) near(objective(winner),maximum);
  }
  for (const v of [-2,-1.1,-1,-.1,0,.8,1,1.1,2]) {
    const p = Math.abs(v) <= 1 ? 0 : wellSlope(v);
    near(p*v-wellConjugate(p).maximum,wellEnvelope(v));
    const envelope = wellEnvelope(v);
    assert.ok(envelope <= wellValue(v));
    for (const q of [-10,-2,0,2,10]) assert.ok(q*v-wellConjugate(q).maximum <= envelope + 1e-10);
  }
});
