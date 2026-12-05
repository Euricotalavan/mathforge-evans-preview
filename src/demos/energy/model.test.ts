import test from 'node:test';
import assert from 'node:assert/strict';
import {amplitude,equilibrium,measurement,referenceEnergy,slope,trial} from './model';
const modes=['fixed','shift'] as const;
const near=(a:number,b:number,t=1e-10)=>assert.ok(Math.abs(a-b)<t,`${a} vs ${b}`);
test('equilibrium solves −u″=2, has zero trace and negative raw energy',()=>{
  near(equilibrium(0),0);near(equilibrium(1),0);near(equilibrium(.5),.25);
  for(const x of [.1,.3,.67,.9]){
    const h=.001;near(-(equilibrium(x+h)+equilibrium(x-h)-2*equilibrium(x))/(h*h),2,1e-9);
  }
  near(referenceEnergy,-1/6);near(measurement('shift',0).energy,-1/6);near(measurement('fixed',0).energy,-1/6);
});
test('entire energy agrees with a direct integral, for both families and both signs',()=>{
  for(const mode of modes)for(const s of [-.5,-.413,-.25,-.002,0,.035,.25,.5]){
    // Simpson quadrature of the functional itself (not the closed-form difference).
    const N=1024;let sum=0;
    for(let j=0;j<=N;j++){const x=j/N,d=slope(mode,x,s),v=trial(mode,x,s);
      sum+=(j===0||j===N?1:j%2?4:2)*(.5*d*d-2*v);}
    near(sum/(3*N),measurement(mode,s).energy);
    near(measurement(mode,s).mid,.25+s);
  }
});
test('trace, rather than whether a signed energy difference is positive, is the admission rule',()=>{
  for(const s of [-.5,-.25,0,.25,.5]){
    const fixed=measurement('fixed',s),shift=measurement('shift',s);
    assert.equal(fixed.admissible,true);assert.equal(fixed.left,0);assert.equal(fixed.right,0);
    assert.equal(fixed.gap===0,s===0);assert.ok(fixed.gap>=0);near(fixed.energy,measurement('fixed',-s).energy);
    assert.equal(shift.admissible,s===0);assert.equal(shift.left,s);assert.equal(shift.right,s);
    assert.equal(shift.energy<referenceEnergy,s>0);near(shift.gap,-2*s);
  }
  near(measurement('fixed',.25).energy,-.0124540978996454);near(measurement('shift',.25).energy,-2/3);
});
test('UI clamp and derivative agree with the marked curve',()=>{
  assert.equal(amplitude(-3),-.5);assert.equal(amplitude(1),.5);assert.equal(amplitude(.371),.371);
  for(const mode of modes)for(const s of [-.5,0,.25,.5])for(const x of [.13,.52,.91]){
    const h=.00002;near((trial(mode,x+h,s)-trial(mode,x-h,s))/(2*h),slope(mode,x,s),2e-9);
  }
  assert.throws(()=>amplitude(NaN));assert.throws(()=>trial('shift',1.01,0));assert.throws(()=>measurement('fixed',Infinity));
});
