import assert from 'node:assert/strict';
import {test} from 'node:test';
import {ballVolume,boundaryTerms,bump,domainOfDependence,harmonicAt,impulse,localEnergy,movingBall,packet,packetSlope,pulseWidth,sourceCone,spaceWidth,standing,timeWidth} from './model.js';

function close(actual, expected, tolerance=1e-8) {
  assert.ok(Math.abs(actual-expected)<=tolerance, actual+' differs from '+expected);
}

function integrate(f, a, b, n=400) {
  const h=(b-a)/n;
  let total=f(a)+f(b);
  for(let i=1;i<n;i++)total+=(i%2?4:2)*f(a+i*h);
  return total*h/3;
}

const second=(f,x,h=1e-4)=>(f(x+h)-2*f(x)+f(x-h))/(h*h);

test('an impulse has zero displacement and the prescribed velocity at its start',()=>{
  const event={at:1.25,center:.2,strength:-1.5};
  for(const c of [.5,1,2.2]){
    close(impulse(.1,1.2,event,c),0);
    close(impulse(.1,event.at,event,c),0);
    close(impulse(.1,event.at+1e-6,event,c)/1e-6,event.strength*packet((.1-event.center)/pulseWidth),1e-8);
    const x=.25,t=1.52;
    close(second(s=>impulse(x,s,event,c),t),c*c*second(y=>impulse(y,t,event,c),x),1e-6);
    assert.equal(impulse(event.center+pulseWidth+c*(t-event.at)+.1,t,event,c),0);
  }
});

test('smooth forcing is bounded by monotone sections of the backward cone',()=>{
  const source={q:1.7,y:.9,s:.85};
  for(const [x,t] of [[0,.7],[0,1.23],[.9,1.85],[2.5,2.1]]){
    const estimate=sourceCone(x,t,source);
    const exact=integrate(s=>{
      const a=Math.max(source.y-spaceWidth,x-t+s);
      const b=Math.min(source.y+spaceWidth,x+t-s);
      if(b<=a)return 0;
      return source.q*bump((s-source.s)/timeWidth)*integrate(y=>bump((y-source.y)/spaceWidth),a,b,160)/2;
    },0,t,600);
    assert.equal(estimate.positive,true);
    assert.ok(estimate.lo<=exact+1e-13&&exact<=estimate.hi+1e-13);
    assert.ok(Math.abs(exact-estimate.value)<=estimate.error+1e-13);
  }
  for(const [x,t,q] of [[-4,1.3,1],[.9,0,1],[.9,2,0]]){
    assert.deepEqual(sourceCone(x,t,{...source,q}),{value:0,error:0,lo:0,hi:0,positive:false});
  }
  const tiny=sourceCone(1.7,2.00001,{q:1,y:0,s:1.42});
  assert.equal(tiny.positive,true);
  assert.equal(tiny.hi,0);
});

test('polynomial forcing verifies both Duhamel examples, the equation and both traces',()=>{
  const t=1.2, x=.7;
  const solution=(y,s)=>y*y*(s*s/2+s**3/6)+s**4/12+s**5/60;
  const oneD=integrate(s=>integrate(y=>y*y*(1+s),x-t+s,x+t-s,20)/2,0,t);
  const threeD=integrate(s=>(t-s)*(1+s),0,t);
  close(oneD,solution(x,t));
  close(threeD,t*t/2+t**3/6);
  close(second(s=>solution(x,s),t)-second(y=>solution(y,t),x),x*x*(1+t),1e-7);
  close(solution(x,0),0);
  close(solution(x,1e-8)/1e-8,0);
});

test('standing-wave energies match the squared derivatives and exchange exactly',()=>{
  for(const k of [1,3,8]){
    for(const phase of [0,.23,.5,1,1.6,2]){
      const a=1.2,w=standing(a,k,phase);
      close(w.K, integrate(x=>w.ut(x)**2/2,0,Math.PI));
      close(w.P, integrate(x=>w.ux(x)**2/2,0,Math.PI));
      close(w.K+w.P,w.E);
      close(w.E,Math.PI*(a*k)**2/4);
      close(w.time,Math.PI*phase/k);
    }
    const flat=standing(1,k,.5);
    assert.equal(flat.u(.2),0);
    assert.notEqual(flat.ut(.2),0);
    assert.equal(flat.K,flat.E);
  }
});

test('fixed interval reports inward left and outward right travelling energy',()=>{
  const a=.8,b=2.7;
  for(const t of [0,.33,1.5,2.35,3.8]){
    const e=localEnergy(a,b,t);
    close(e.energy,integrate(x=>packetSlope(x-t)**2,a,b,1200),1e-8);
    close(e.rate,(localEnergy(a,b,t+1e-5).energy-localEnergy(a,b,t-1e-5).energy)/2e-5,1e-8);
  }
  assert.ok(localEnergy(a,b,1.2).rate>0);
  assert.ok(localEnergy(a,b,3).rate<0);
});

test('the moving shell accounts for energy loss at characteristic speed',()=>{
  close(ballVolume(2),Math.PI);
  close(ballVolume(3),4*Math.PI/3);
  close(ballVolume(5),8*Math.PI**2/15);
  for(const n of [1,2,3,5]){
    for(const s of [0,.7,1.65]){
      const x=.42,t=1.8, e=movingBall(n,x,t,s),dt=1e-6;
      assert.ok(e.rate<=0);
      close(e.rate,(movingBall(n,x,t,s+dt).energy-movingBall(n,x,t,s-dt).energy)/(2*dt),5e-8);
      close(e.area,(movingBall(n,x,t+dt,s).volume-movingBall(n,x,t-dt,s).volume)/(2*dt),5e-8);
    }
    close(movingBall(n,.42,1.8,1.8).energy,0);
  }
});

test('boundary energy is nonincreasing, including equality and near equality',()=>{
  for(const v of [-2,-.01,0,1,2.5])for(const n of [-2,0,1,2.5])for(const tau of [0,.2,2]){
    const e=boundaryTerms(v,n,tau);
    assert.ok(e.rate<=0);
    close(e.flow-e.removed,e.rate);
  }
  assert.equal(boundaryTerms(1,1,0).rate,0);
  assert.ok(boundaryTerms(1,1+1e-10,0).rate<0);
});

test('dependency balls decide disjoint and tangent support without a solver',()=>{
  assert.equal(domainOfDependence(0,1,2.01,1).reaches,false);
  assert.equal(domainOfDependence(0,1,2,1).reaches,false);
  assert.equal(domainOfDependence(0,1,1.9,1).reaches,true);
  assert.equal(domainOfDependence(2,1,0,1).margin,0);
});

test('chapter comparison uses the normalized half-plane Poisson kernel',()=>{
  close(harmonicAt(.25,0),packet(.25));
  close(harmonicAt(.2,.4,192),harmonicAt(.2,.4,2000),1e-9);
  close(harmonicAt(.4,.2),harmonicAt(-.4,.2),1e-14);
  const h=.7;
  close((Math.atan(1e8/h)-Math.atan(-1e8/h))/Math.PI,1);
  assert.ok(harmonicAt(3,.4)>0);
});
