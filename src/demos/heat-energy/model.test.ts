import test from 'node:test';import assert from 'node:assert/strict';
import {chord,energy,epsilon,field,noise} from './model';
const near=(a:number,b:number,tol=1e-10)=>assert.ok(Math.abs(a-b)<=tol*Math.max(1,Math.abs(b)),a+' != '+b);
test('squared-norm and dissipation agree with direct spatial quadrature of the field and its derivative',()=>{
  for(const mode of ['one','two'] as const)for(const t of [0,.01,.15,.3]){
    let e=0,i=0;const n=400,h=1e-6;
    for(let j=0;j<n;j++){const x=(j+.5)/n;e+=field(x,t,mode)**2/n;i+=((field(x+h,t,mode)-field(x-h,t,mode))/(2*h))**2/n;}
    const m=energy(t,mode);near(m.E,e);near(m.slope,-2*i,2e-8);assert(m.E>0&&m.slope<0);
    near(field(0,t,mode),0);near(field(1,t,mode),0);
  }
});
test('log convexity defects, including single-mode equality, coincide with analytic oracle',()=>{
  const sample=[[0,.745,-29.2140290272245,773.9725083734079],[.15,.025888394420136934,-.5111206642127105,.2384271744249986],[.3,.0013402356640657043,-.02645519236608494,3.3092650255639455e-5]];
  for(const [t,e,ep,lc] of sample){const m=energy(t,'two');near(m.E,e);near(m.slope,ep);near(m.curvature,lc,2e-11);}
  for(let j=0;j<=100;j++){const t=.3*j/100;
    near(chord(t,'one'),energy(t,'one').log);assert.equal(energy(t,'one').curvature,0);
    assert(energy(t,'two').curvature>0);if(j>0&&j<100)assert(chord(t,'two')>energy(t,'two').log);}
  assert.throws(()=>energy(-1,'two'));assert.throws(()=>energy(Infinity,'one'));
});
test('reverse one known Fourier mode, with independent forward decay of the predicted error',()=>{
  near(noise(.15,1).gain,4.394881903657117);near(noise(.3,2).gain,139180.2704142522);
  for(const k of [1,2] as const)for(const t of [0,.02,.15,.3]){const n=noise(t,k);
    near(n.initial*Math.exp(-((k*Math.PI)**2)*t),epsilon);if(t===0)near(n.gain,1);else assert(n.gain>1);}
});
