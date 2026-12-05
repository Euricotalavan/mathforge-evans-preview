import test from 'node:test';import assert from 'node:assert/strict';
import {averages,depth,initialRatio,relativeWeight,section} from './model';
const near=(a:number,b:number,t=1e-9)=>assert.ok(Math.abs(a-b)<t,`${a} vs ${b}`);
test('known independent heat-ball oracle values, downward age, and no false ordinary mean property',()=>{
  for(const [r,t,plain] of [[.6,1,1.9786970624132345],[1,1,1.940825173370096],[1.4,1,1.8840173398053883],[1,-.25,-.5591748266299039]]){
    const m=averages(r,t);near(m.plain,plain);near(m.weighted,2*t);assert.ok(m.deficit>0);near(m.T,r*r/(4*Math.PI));
  }near(averages(1.2,1).deficit/averages(.6,1).deficit,4);
});
test('kernel threshold at both sides, fixed-slice weights and degenerate endcaps',()=>{
  for(const r of [.6,1,1.4])for(const l of [.000001,.1,initialRatio,.5,.9,.999999]){
    const p=section(r,1,l),K=Math.exp(-p.b*p.b/(4*p.age))/Math.sqrt(4*Math.PI*p.age);
    near(K,1/r,1e-8);assert.ok(p.time<1);near(relativeWeight(p.b/2,p.b)!, .25);near(relativeWeight(-p.b,p.b)!,1);assert.equal(relativeWeight(0,p.b),0);
    assert.ok(p.weightedSlice!>p.plainSlice!);near(section(r,1,initialRatio).b>=p.b?1:0,1);
  }
  for(const l of [0,1]){const p=section(1,1,l);assert.equal(p.b,0);assert.equal(p.plainSlice,null);assert.equal(relativeWeight(0,p.b),null);}
});
test('integrate actual time-slice moments independently after age=T exp(−q²), never divide by a zero-age tip',()=>{
  for(const [r,t] of [[.6,1],[1,1],[1.4,-.25]]){const T=depth(r);let W=0,M=0,V=0,U=0;
    const N=4096,dq=9/N;for(let j=0;j<N;j++){const q=(j+.5)*dq,age=T*Math.exp(-q*q),B=Math.sqrt(2*age)*q,da=2*q*age*dq;
      const vol=2*B*da,mass=(2*B**3/3)/(4*r*age**2)*da;
      W+=mass;M+=mass*(3*B**2/5+2*(t-age));V+=vol;U+=vol*(B**2/3+2*(t-age));}
    const m=averages(r,t);near(W,1,2e-9);near(M,m.weighted,2e-9);near(U/V,m.plain,2e-9);
  }
});
