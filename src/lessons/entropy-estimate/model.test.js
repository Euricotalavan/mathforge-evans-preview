import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {fan,pulse,bump} from '../conservation-integral/model.js';
import {pulseChoice,stationaryChoice} from '../lax-oleinik/model.js';
import {secantBound,terminalProfile,mountains,partitionVariation,terminalSample,demoProfile} from './model.js';

const near=(a,b,tol=1e-10)=>assert.ok(Math.abs(a-b)<=tol,a+' ≉ '+b);

test('one-sided secants allow compression and exclude upward jumps uniformly as the ruler shrinks',()=>{
  for(const t of [.2,1,2,3])for(const z of [.1,.01,.001]){
    near(secantBound(x=>fan(x,t),(t-z)/2,z,t,1).slope,1/t);
    assert.ok(secantBound(x=>stationaryChoice(x,t).value,-z/2,z,t,1).margin>=0);
    const up=secantBound(x=>Number(x>=t/2),(t-z)/2,z,t,1);
    near(up.slope,1/z);
    assert.ok(up.margin<0);
  }
});

test('ordered departures give exactly the slack of the Burgers entropy inequality',()=>{
  for(const t of [.2,1,2,3,5]){
    const front=pulse(t);
    for(let i=-17;i<43;i++){
      const x=i/13,z=.23;
      const a=pulseChoice(x,t,front.position),b=pulseChoice(x+z,t,front.position);
      assert.ok(b.y>=a.y);
      near(z/t-(b.value-a.value),(b.y-a.y)/t);
    }
    assert.equal(demoProfile('pulse',t,[-3,8],front).filter(p=>p===null).length,1);
  }
});

test('terminal profiles obey the exact expansion factor and maximum derivative',()=>{
  for(const k of [-.65,0,.75])for(const t of [0,1,2]){
    const T=2,s=Math.exp(k*(T-t)),x=.35/s;
    const f=terminalProfile(x,t,T,k);
    near(f.width*s,2);
    near(f.y,.35);
    near(f.value,(1-.35**2)**2);
    const p=1/(s*Math.sqrt(3)),h=1e-6;
    const y=v=>terminalProfile(v,t,T,k).value;
    near((y(p-h)-y(p+h))/(2*h),f.slopeBound,2e-9);
  }
});

test('noncrossing order leaves all partition heights and variations invariant',()=>{
  for(const alpha of [.4,1,4])for(const [name,shape] of Object.entries(mountains)){
    const state=partitionVariation(shape,alpha);
    near(state.width*alpha,2);
    const base=partitionVariation(shape,1);
    near(state.slope,alpha*base.slope);
    near(state.total,base.total);
    near(state.up,state.down);
    if(name==='single')near(state.total,2);
    else assert.ok(state.total>2);
    for(let i=1;i<state.mapped.length;i++)
      assert.ok(state.mapped[i][0]>state.mapped[i-1][0]);
  }
});

test('terminal integration respects the terminal data, source support and sign',()=>{
  const setup={x:0,t:.4,T:3,speed:.3,center:.4,time:1.5,bump};
  const approximation=terminalSample(setup);
  const reference=terminalSample({...setup,panels:1536});
  assert.ok(approximation<0);
  near(approximation,reference,1e-5);
  near(terminalSample({...setup,t:3}),0);
  near(terminalSample({...setup,x:-4}),0);
});
