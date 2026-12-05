import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults,taylor,fromCartesian,setOrder,setAngle,setR} from './model';
const near=(a:number,b:number,t=2e-12)=>assert.ok(Math.abs(a-b)<=t*Math.max(1,Math.abs(b)),`${a} vs ${b}`);
test('default, origin, negative and near-pole real axes',()=>{
  const d=taylor(defaults);assert.deepEqual([d.exact,d.approx,d.error,d.bound],[2,1.75,.25,.25]);
  for(const angle of [0,52,180,270])for(const order of [0,4,20]){
    const v=taylor({r:0,angle,order});assert.equal(v.exact,1);assert.equal(v.approx,1);assert.equal(v.error,0);assert.equal(v.bound,0);
  }
  for(const order of [0,4,20]){
    const positive=taylor({r:.9,angle:0,order});near(positive.exact,10);near(positive.error,positive.bound);
    const negative=taylor({r:.9,angle:180,order});near(negative.exact,1/1.9);near(negative.error,negative.bound);
  }
});
test('exact real cancellation can be lost in the next partial sum while the proven bound decreases',()=>{
  const n0=taylor({r:.5,angle:60,order:0}),n1=taylor({r:.5,angle:60,order:1});
  assert.equal(n0.exact,1);assert.equal(n0.error,0);near(n0.bound,1/Math.sqrt(3));
  assert.equal(n1.approx,1.25);assert.equal(n1.error,.25);near(n1.bound,.5/Math.sqrt(3));assert.ok(n1.bound<n0.bound);
});
test('independent complex recurrence, real part inequality, consecutive bound ratio and conjugate symmetry',()=>{
  for(const r of [0,.01,.33,.5,.88,.9])for(let angle=0;angle<360;angle+=7){
    const d=angle*Math.PI/180,x=r*Math.cos(d),y=r*Math.sin(d),sq=(1-x)**2+y*y;
    const exact=(1-x)/sq;let re=1,im=0,sum=0,last=NaN;
    for(let order=0;order<=20;order++){
      sum+=re;[re,im]=[re*x-im*y,re*y+im*x];
      const v=taylor({r,angle,order}),other=taylor({r,angle:(360-angle)%360,order});
      near(v.exact,exact);near(v.approx,sum);near(v.error,Math.abs((re*(1-x)-im*y)/sq));
      near(v.bound,Math.hypot(re,im)/Math.sqrt(sq));assert.ok(v.error<=v.bound*(1+2e-13));
      near(v.error,other.error);if(order>0)near(v.bound,last*r);last=v.bound;
    }
  }
});
test('tiny true remainders are not computed by lost-precision subtraction',()=>{
  const v=taylor({r:.01,angle:0,order:20});
  assert.equal(v.exact-v.approx,0);assert.ok(v.error>0&&v.error<1e-40);
  near(v.error/(.01**21/.99),1);
});
test('a dragged probe never reaches the singularity; center keeps its last direction',()=>{
  assert.deepEqual(fromCartesian(2,0,0),{r:.9,angle:0});assert.deepEqual(fromCartesian(0,0,123),{r:0,angle:123});
  assert.deepEqual(fromCartesian(0,-.5,0),{r:.5,angle:270});assert.equal(setOrder(21),20);
  assert.equal(setAngle(-1),359);assert.equal(setR(.944),.9);
  assert.throws(()=>taylor({r:1,angle:0,order:2}));assert.throws(()=>taylor({r:.5,angle:0,order:-1}));
});
