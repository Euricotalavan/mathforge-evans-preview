import test from 'node:test';import assert from 'node:assert/strict';import {fmt,sample,select} from './model';
const near=(a:number,b:number,t=1e-9)=>assert.ok(Math.abs(a/b-1)<t,`${a} vs ${b}`);
test('the eight independent paper-figure fixtures agree on phi and signed second derivative, including the tiny positive tail',()=>{
  const rows=[[0,.05,1.26156626101008,-12.615662610100799],[0,.01,2.8209479177387813,-141.04739588693906],[0,.002,6.3078313050504,-1576.9578262626],[0,.0005,12.6156626101008,-12615.6626101008],
    [.45,.05,.4583390950054302,4.697975723805658],[.45,.01,.017855797555044954,8.14670763448926],[.45,.002,6.409158279508415e-11,7.951361990515128e-7],[.45,.0005,1.3446020625878182e-43,2.709373156114454e-38]];
  for(const [d,t,p,k] of rows){const s=sample(d,t);near(s.phi!,p);near(s.dxx!,k);near(10**s.logabs!,Math.abs(k));assert.notEqual(fmt(s.dxx),'0');}
});
test('crossover, time derivative identity and finite difference in signed distance away from the pole',()=>{
  for(const t of [.0008,.003,.025,.045]){assert.equal(sample(Math.sqrt(2*t),t).dxx,0);
    for(const d of [0,.04,.12,.35]){const q=sample(d,t),z=d*d/(4*t),expected=(z-.5)*q.phi!/t,scale=Math.max(Math.abs(expected),q.phi!*.01/t);
      assert.ok(Math.abs(q.dxx!-expected)<1e-10*scale);
      const h=t*.00001,dp=(sample(d,t+h).phi!-sample(d,t-h).phi!)/(2*h);assert.ok(Math.abs(q.dxx!-dp)<2e-6*scale);
      const k=.0002*Math.sqrt(t),dd=(sample(Math.abs(d-k),t).phi!+sample(d+k,t).phi!-2*q.phi!)/(k*k);assert.ok(Math.abs(q.dxx!-dd)<.0001*scale);}}
});
test('one separation is enough; null at origin is distinct from the zero extension away from it',()=>{
  assert.deepEqual(select('early',0,.0005),{d:0,t:.01});assert.deepEqual(select('collar',0,.0005),{d:.45,t:.0005});
  assert.deepEqual(select('collar',.65,0),{d:.65,t:0});assert.equal(sample(0,0).kind,'pole');assert.equal(sample(.45,0).dxx,0);
  assert.equal(sample(.45,0).logabs,null);assert.ok(sample(.8,.0005).dxx!>0);assert.notEqual(fmt(sample(.8,.0005).dxx),'0');
});
