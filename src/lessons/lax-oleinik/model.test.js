import {strict as assert} from 'node:assert';
import {test} from 'node:test';
import {bump,bumpDerivative,bumpIntegral,burgers,jump,pulse,pulseValue} from '../conservation-integral/model.js';
import {initialData,fluxLaw,dualState,routePair,stationaryCost,stationaryChoice,
  pulseCost,pulseChoice,initialTestTerm} from './model.js';

const near=(actual,expected,tolerance=1e-10)=>{
  assert.ok(Math.abs(actual-expected)<=tolerance,actual+' ≉ '+expected);
};

test('primitive respects oriented integration, vanishes at zero, and has the sharp slope bound',()=>{
  const state={a:-.4,b:1.3,left:-.3,inner:1.2,right:-.5};
  const at=x=>initialData(x,state);
  near(at(0).height,0);
  near(at(-.3).height,-.36);
  near(at(-1).height,-.3);
  near(at(2).height,1.21);
  assert.equal(at(state.a).slope,null);
  assert.equal(at(state.b).slope,null);
  for(let i=-12;i<=20;i++){
    const x=i/9,dx=.0001;
    if(at(x).slope!==null)near((at(x+dx).height-at(x).height)/dx,at(x).slope,2e-11);
    for(let j=-24;j<=45;j++){
      const y=j/11;
      assert.ok(Math.abs(at(y).height-at(x).height)<=1.2*Math.abs(y-x)+1e-12);
    }
  }
});

test('three dual fluxes satisfy inversion, conjugate identity and strict curvature',()=>{
  for(const [kind,a] of [['burgers',1],['scaled',.25],['scaled',2.65],['quartic',1]]){
    const law=fluxLaw(kind,a);
    for(const v of [-3,-2.3,-.05,0,.05,1.22,2.75,3]){
      const d=dualState(v,kind,a);
      near(law.velocity(d.p),v,2e-14);
      near(d.conjugate+law.flux(d.p),v*d.p);
      assert.ok(d.conjugate>=-1e-12);
      for(const p of [-2,-.3,.1,1,3]) assert.ok(d.conjugate>=v*p-law.flux(p)-1e-12);
      const h=.0001;
      const left=dualState(v-h,kind,a);
      const right=dualState(v+h,kind,a);
      near((right.conjugate-left.conjugate)/(2*h),d.p,1e-7);
      assert.ok(right.p>left.p);
    }
  }
});

test('route exchange identity and the two strict convex-combination inequalities',()=>{
  for(const [x1,x2,y0,y1,t] of [[-1,1,-1,1,1],[.3,.7,-1.25,.1,.3],[-2,-1,1,1.9,2.2]]){
    const pair=routePair(x1,x2,y0,y1,t);
    near(pair.crossedCost-pair.orderedCost,pair.difference);
    assert.ok(pair.difference>0);
    const a=x1-y1,b=x2-y0, tau=(y1-y0)/(b-a);
    assert.ok(tau>0&&tau<1);
    near(x2-y1,tau*a+(1-tau)*b);
    near(x1-y0,(1-tau)*a+tau*b);
    const L=v=>dualState(v,'quartic').conjugate;
    assert.ok(L((x2-y1)/t)+L((x1-y0)/t)<L(a/t)+L(b/t));
  }
});

test('two stationary shock minima tie only at x=0 and Rankine–Hugoniot speed is zero',()=>{
  for(const t of [.3,.8,1.2,2]){
    for(const x of [-2,-1.2,-.02,0,.02,1.2,2]){
      const s=stationaryChoice(x,t);
      near(s.height,-Math.abs(x)-t/2);
      near((x-s.y)/t,s.value);
      assert.equal(s.minimizers.length,x===0?2:1);
      near(stationaryCost(x,s.y,t),s.height);
      for(let j=-225;j<=225;j++) assert.ok(stationaryCost(x,j/50,t)>=s.height-1e-11);
      if(x===0) near(s.minimizers[1],t);
    }
  }
  const info=jump(burgers,1,-1);
  near(info.speed,0);
  near(info.fluxJump,0);
  assert.ok(info.compressive);
  near(burgers.flux(1),.5);
});

test('pulse minimization matches all three branches and the V21 solution at every sampled regular point',()=>{
  for(const t of [.05,.19,.7,1,1.95,2,2.05,4.5,7]){
    const front=pulse(t);
    let previous=-Infinity;
    for(let i=-48;i<=240;i++){
      const x=i/48,s=pulseChoice(x,t,front.position);
      near(s.height,Math.min(...s.branches.map(q=>q.cost)));
      assert.ok(s.y>=previous);
      previous=s.y;
      for(let j=-22;j<=110;j++)assert.ok(s.height<=pulseCost(x,j/20,t)+1e-10);
      if(x!==front.position)near(s.value,pulseValue(x,t));
      near(s.value,(x-s.y)/t);
    }
    const nearFront=pulseChoice(front.position,t,front.position);
    assert.equal(nearFront.minimizers.length,2);
    assert.ok(nearFront.minimizers[0]<nearFront.minimizers[1]);
    for(const y of nearFront.minimizers)near(pulseCost(front.position,y,t),1);
    near(nearFront.value,front.left);
    near(pulseChoice(front.position+1e-6,t,front.position).value,0);
  }
});

test('pulse value differentiates into the conserved state off the shock and its mass remains 1',()=>{
  for(const t of [.05,.75,1.75,2,2.1,4.5,7]){
    const f=pulse(t);
    const value=x=>pulseChoice(x,t,f.position).height;
    const state=x=>pulseChoice(x,t,f.position).value;
    const half=1e-6;
    for(const x of [-.3,.2*f.fanEnd,.73*f.fanEnd,f.position+.5]){
      near((value(x+half)-value(x-half))/(2*half),state(x),1e-8);
    }
    const numMass=state(f.fanEnd/2)*f.fanEnd+(f.position-f.fanEnd);
    near(numMass,1);
    near(value(10)-value(-10),numMass);
    near(jump(burgers,f.left,0).speed,f.speed);
  }
});

test('test function initial term agrees with integration by parts and vanishes off the time boundary',()=>{
  const a=.68,b=.5,n=6000;
  for(const x of [-1,-.3,0,.3,1]){
    for(const t of [0,.15,.5,1]){
      const v=initialTestTerm(x,t,a,b,bump,bumpIntegral);
      const shape=bump(-t/b);
      let fromH=0;
      for(let i=0;i<n;i++){
        const y=x-a+2*a*(i+.5)/n;
        fromH+=Math.abs(y)*bumpDerivative((y-x)/a)*shape*(2/n);
      }
      near(v.initial,fromH,v.error+2e-7);
      if(t>=b||x===0)near(v.initial,0);
      else assert.equal(Math.sign(v.initial),-Math.sign(x));
    }
  }
});
