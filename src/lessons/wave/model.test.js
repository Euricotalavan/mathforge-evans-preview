import assert from 'node:assert/strict';
import {test} from 'node:test';
import {gaussian,gaussianHeat,bump,profile,dalembert,packets,dependenceEdit,stringForces,reflectingValue,outsideHeatBounds,compactHeatSample,compactWave} from './model.js';

const close=(a,b,tol=1e-10)=>assert.ok(Math.abs(a-b)<=tol*Math.max(1,Math.abs(a),Math.abs(b)),a+' versus '+b);
const g={value:Math.cos}, h={value:Math.sin, primitive:x=>-Math.cos(x)};
const second=(f,x,step=.0001)=>(f(x+step)-2*f(x)+f(x-step))/step**2;
const midpoint=(f,a,b,n)=>Array.from({length:n},(_,i)=>f(a+(b-a)*(i+.5)/n)).reduce((a,b)=>a+b,0)*(b-a)/n;

test('d’Alembert satisfies the PDE and recovers both initial data at multiple speeds',()=>{
  for(const c of [.45,1,2.75]) for(const x of [-1.62,0,.23,2.3]){
    const u=(x,t)=>dalembert(x,t,g.value,h,c).value;
    const v=(x,t)=>dalembert(x,t,g.value,{primitive:z=>h.primitive(z)/c}).value;
    close(u(x,0),g.value(x));
    close((u(x,.00001)-u(x,-.00001))/.00002,h.value(x),1e-9);
    for(const t of [.02,.65,1.2]){
      close(second(s=>u(x,s),t),c*c*second(y=>u(y,t),x),4e-7);
      close(u(x,t),v(x,c*t));
    }
  }
});
test('Gaussian heat and wave models solve their respective equations',()=>{
  for(const x of [-2.3,0,.6,2.1]){
    close(gaussianHeat(x,0),gaussian(x));
    close(dalembert(x,0,gaussian).value,gaussian(x));
    for(const t of [.018,.23,1.55]){
      const s=.00001;
      const dt=(gaussianHeat(x,t+s)-gaussianHeat(x,t-s))/(2*s);
      close(dt,second(y=>gaussianHeat(y,t),x),1e-7);
      close(second(z=>dalembert(x,z,gaussian).value,t),second(y=>dalembert(y,t,gaussian).value,x),1e-7);
    }
  }
});
test('Travelling packets keep their shapes and retain velocity at complete cancellation',()=>{
  const f=profile(1,1.6,.85), opposite=profile(-1,-1.6,.85);
  for(const x of [-.61,-.3,0,.31,.62]){
    close(packets(x,1.6,f,opposite).value,0);
    close(packets(x,1.6,f,opposite).velocity,2*f.slope(x+1.6));
    assert.ok(x===0||Math.abs(packets(x,1.6,f,opposite).velocity)>.1);
    const w=(x,t)=>packets(x,t,f,opposite).value;
    close(second(s=>w(x,s),1.6),second(y=>w(y,1.6),x),1e-7);
  }
});
test('Exact primitive, distinct domains of dependence and compact propagation',()=>{
  for(const c of [.45,1,3]) for(const t of [.01,.3,.8,2.8]){
    const edge=1+c*t;
    assert.equal(compactWave(edge,t,c),0);
    assert.equal(compactWave(-edge-.1,t,c),0);
    assert.ok(compactWave(edge-.01,t,c)>0);
    for(const x of [-3,-.9,0,.4,2.2]) close(compactWave(x,t,c),dalembert(x,t,bump,undefined,c).value);
  }
  for(const x of [-2,.3,2.8]) for(const t of [.18,.6,2.4]){
    for(const kind of ['inside-g','end-g','inside-h','outside']){
      const edit=dependenceEdit(kind,.62,x,t), state=dalembert(x,t,edit.g.value,edit.h);
      if(kind==='inside-h'){
        assert.ok(state.kick>0);
        close(state.integral,midpoint(edit.h.value,state.left,state.right,1500));
      }else if(kind==='end-g') close(state.value,.31);
      else assert.equal(state.value,0);
    }
  }
});
test('Log-domain heat probes enclose independent integration and survive extreme decay',()=>{
  for(const t of [.008,.04,.15,1,3]) for(const x of [1.1,1.5,3.5,10]){
    const result=outsideHeatBounds(x,t),d=x-1,q=Math.max(1,d/(2*t),1/(2*Math.sqrt(t)));
    const ref=midpoint(s=>s**3*(2-s/q)**3*Math.exp(-(d*s/(2*t*q)+s*s/(4*t*q*q))),0,Math.min(2*q,70),16000);
    const logRef=Math.log(ref)-d*d/(4*t)-Math.log(4*Math.PI*t)/2-4*Math.log(q);
    assert.ok(result.logLower<=logRef && logRef<=result.logUpper, x+','+t);
    assert.ok(result.error>0&&result.error<.02);
    if(logRef>-35) close(compactHeatSample(x,t)/Math.exp(logRef),1,.0004);
  }
  assert.equal(outsideHeatBounds(10,0).logValue,-Infinity);
  const logValue=outsideHeatBounds(10,.005).logValue;
  assert.ok(Number.isFinite(logValue)&&logValue<-4050);
  assert.equal(Math.exp(logValue),0);
});
test('String endpoint tensions have the specified magnitudes and opposite pulls',()=>{
  for(const shape of ['ripple','cos']) for(const x of [-2.8,-1,0,1,2.8]){
    const f=stringForces(shape,x,2.1,.63);
    close(Math.hypot(...f.left),2.1);
    close(Math.hypot(...f.right),2.1);
    close(f.net[1],f.left[1]+f.right[1]);
    close(f.acceleration,f.net[1]/(.63*(f.b-f.a)));
    close(f.speed**2,2.1/.63);
  }
});
test('Odd reflection and its two half-line branches agree with the full-line solution',()=>{
  const g=profile(1,2.2,.73), h=profile(-.72,1,.66);
  const oddG=x=>x<0?-g.value(-x):g.value(x);
  const oddH={primitive:x=>h.primitive(Math.abs(x))};
  for(const t of [0,.77,1.3,2.5,4.3]){
    close(reflectingValue(0,t,g.value,h),0);
    for(const x of [0,.25,.72,t,t+.2,5]){
      close(reflectingValue(x,t,g.value,h),dalembert(x,t,oddG,oddH).value);
    }
  }
  const x=.5,t=2.7;
  assert.ok(reflectingValue(x,t,g.value)<0);
});
