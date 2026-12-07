import {test} from 'node:test';
import assert from 'node:assert/strict';
import {collision,interactionTimes,waveState,waveCandidates,unboundedShock,unboundedState,characteristic,linearDensity,distanceProbe,cosineMinimum} from './model.js';

const close=(a,b,tolerance=1e-9)=>assert.ok(Math.abs(a-b)<=tolerance,a+' differs from '+b);

test('all four characteristic phases agree with independent constrained Lax–Oleinik minimization',()=>{
  const times=[1e-4,.23,.9999,1,1.0001,1.6,1.9999,2,2.0001,4,9,collision-1e-4,collision,collision+1e-4,30,1000,1e6];
  for(const t of times){
    const model=waveState(t);
    for(let i=0;i<=100;i++){
      const x=-3+(8+t)*i/100;
      if(model.fronts.some(f=>Math.abs(x-f.x)<1e-8))continue;
      const optimum=waveCandidates(x,t).near;
      assert.ok(optimum.length);
      for(const {u} of optimum)close(u,model.state(x));
    }
    for(const {x,l,r} of model.fronts){
      const traces=waveCandidates(x,t).near.map(p=>p.u);
      assert.ok(traces.some(u=>Math.abs(u-l)<1e-8));
      assert.ok(traces.some(u=>Math.abs(u-r)<1e-8));
      assert.ok(l>r,'admissible downward jump');
    }
  }
});
test('the three interaction times match the boundary rays and retain all distinct tied candidates',()=>{
  const [first,second]=interactionTimes;
  close(waveState(first).fronts[1].x,2*first);
  close(waveState(second).fronts[0].x,0);
  const m=waveState(collision).fronts[0];
  close(m.x,2*Math.sqrt(collision));
  const {near:active}=waveCandidates(m.x,collision);
  assert.equal(active.length,3);
  for(const [i,y] of [m.x-collision,0,m.x].entries())close(active[i].y,y);
  for(const t of [.5,1.4,2.4,8,13,35]){
    const h=1e-5;
    for(const [i,f] of waveState(t).fronts.entries()){
      const slope=(waveState(t+h).fronts[i].x-waveState(t-h).fronts[i].x)/(2*h);
      close(slope,(f.l+f.r)/2,1e-8);
    }
  }
});
test('unbounded shock obeys its quadratic inverse and exact jump speed',()=>{
  for(const t of [.1,1,5]){
    const s=unboundedShock(t);
    close(unboundedState(s,t),-t);
    close(unboundedState(s-1,t),0);
    for(const x of [s+.005,0,s+1,8]){
      const u=unboundedState(x,t);
      close(t*u+3*u*u/4,x);
    }
  }
});
test('characteristic fold, transported area and mass are computed from the analytic flow',()=>{
  close(characteristic('a',1,0).y,1);
  close(characteristic('b',1,0).jacobian,1);
  for(const a of [-1,0,1,2,3]){
    const fold=characteristic('c',a,2-a);
    close(fold.x,2);close(fold.y,2);close(fold.jacobian,0);
  }
  for(const t of [0,1,2]){
    const z=linearDensity(.8,-.5,t);
    close(z.area,Math.exp(.3*t));close(z.area*z.density,1);
  }
});
test('distance projection handles ties, and minimum-value errors are bounded despite moving candidates',()=>{
  assert.equal(distanceProbe('pair',0,.15).nearest.length,2);
  close(distanceProbe('disk',0,0).distance,0);
  close(distanceProbe('disk',1.8,0).distance,1);
  for(const x of [-3,-1,0,1,3]){
    const result=cosineMinimum(x,1.2,.75);
    assert.ok(Math.abs(result.value)<=.75+1e-12);
    close(result.y-x-1.2*.75*Math.sin(result.y),0);
  }
  close(cosineMinimum(0,1.2,.75).value,.75);
});
