import test from 'node:test';import assert from 'node:assert/strict';
import {initialEnd,place,rate,readSource,walk} from './source';
const near=(a:number,b:number,t=1e-10)=>assert.ok(Math.abs(a-b)<t,`${a} != ${b}`);
test('station is compact, nonnegative, C1 at both edges and of unit peak',()=>{
  for(const x of [-2,0,1,2])assert.equal(rate(x),0);near(rate(.5),1);
  for(const x of [0,1])near((rate(x+1e-6)-rate(x-1e-6))/.000002,0,1e-5);
});
test('a probe past the station can carry dye though the present rate is zero',()=>{
  const s=readSource(initialEnd,true);near(s.a,.5);near(s.initial,Math.exp(-.25));near(s.added,4/15);assert.equal(s.currentRate,0);
  near(s.total,s.initial+4/15);near(readSource({x:1.5,t:2},true).added,8/15);
  for(const e of [{x:0,t:0},{x:1.7,t:.5},{x:0,t:2}])near(readSource(e,true).added,0);
  assert.equal(readSource({x:.5,t:1},false).added,0);near(readSource({x:.5,t:0},true).total,Math.exp(-.25));
});
test('analytic integral cross-checked with split Simpson quadrature and primitive',()=>{
  const H=(s:number)=>{const v=Math.max(0,Math.min(1,s));return 16*(v**3/3-v**4/2+v**5/5);};
  for(const x of [-1,-.2,.01,.25,.77,1,1.33,2])for(const t of [0,.002,.25,.9,1.65,2]){
    const s=readSource({x,t},true);near(s.added,H(x)-H(s.a));let sum=0;
    const N=512,h=(s.leave-s.enter)/N;for(let i=0;i<=N;i++){sum+=(i===0||i===N?1:i%2?4:2)*rate(s.a+s.enter+i*h);}
    near(s.added,sum*h/3);assert.ok(s.added>=0&&s.added<=8/15+1e-12);
  }
});
test('material derivative equals source; Eulerian PDE holds even off the support',()=>{
  for(const x of [-.4,.25,.55,1,1.5])for(const t of [.1,.7,1.3]){
    const h=.00001,u=(x:number,t:number)=>readSource({x,t},true).total;
    near((u(x+h,t+h)-u(x-h,t-h))/(2*h),rate(x),1e-8);
    near((u(x,t+h)-u(x,t-h)+u(x+h,t)-u(x-h,t))/(2*h),rate(x),1e-8);
  }
});
test('bounded flow stepping never switches the initial parcel; free dragging can change it',()=>{
  for(const x of [-1,.6,2])for(const t of [0,1,2])for(const dt of [-5,-.25,.25,5]){const v=walk({x,t},dt);near(v.x-v.t,x-t);assert.deepEqual(v,place(v.x,v.t));}
  assert.deepEqual(place(4,-1),{x:2,t:0});assert.throws(()=>place(Infinity,0));assert.throws(()=>readSource({x:1,t:-1},true));
});
