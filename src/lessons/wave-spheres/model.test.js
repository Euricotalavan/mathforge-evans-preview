import assert from 'node:assert/strict';
import {test} from 'node:test';
import {ballVolume,wavePolynomial,projection,operatorStage,doubleFactorial,logBump,sphereSignal,sphereDisplacement,projectedDistanceSquared,diskSignal,diskSample} from './model.js';

const close=(a,b,t=1e-10)=>assert.ok(Math.abs(a-b)<=t*Math.max(1,Math.abs(a),Math.abs(b)),a+' versus '+b);
const integral=(fn,a,b,n)=>{
  let total=0;
  for(let i=0;i<n;i++)total+=fn(a+(b-a)*(i+.5)/n);
  return total*(b-a)/n;
};

test('Spherical means satisfy the EPD identity, including the origin limit',()=>{
  for(const n of [2,3,5,7]) for(const shape of ['round','axis']) for(const t of [0,.37,1.5]){
    const x=.65;
    for(const r of [0,1e-12,.3,1.6]){
      const p=wavePolynomial(n,shape,x,r,t);
      close(p.radial2+p.geometric,2*p.trace);
      close(p.average-p.center,p.trace*r*r/n);
      close(p.area,n*ballVolume(n)*r**(n-1));
      if(r>0)close(p.radial/r,p.radial2);
      if(r===0)assert.equal(p.radial,0);
    }
    // Average independently on the circle, or use the coordinate moments for higher n.
    const r=.93;
    const p=wavePolynomial(n,shape,x,r,t);
    if(n===2)close(p.average,integral(a=>p.at(x+r*Math.cos(a),r*Math.sin(a)),0,2*Math.PI,512)/(2*Math.PI));
    else {
      const samples=Array.from({length:2*n},(_,i)=>p.at(x+(i<2?(-1)**i*r:0),i>=2&&i<4?r:0));
      if(shape==='round')close(p.average,p.center+r*r);
      else close(p.average,samples.reduce((s,v)=>s+v,0)/(2*n)+(n-2)*.25*r*r/n);
    }
  }
});

test('Three-dimensional multiplication and each odd radial stage satisfy the polynomial identities',()=>{
  for(const n of [3,5,7,9]) for(const r of [-1.2,-.00001,0,.3,1.4]){
    const k=(n-1)/2,t=.63,p=n-2,steps=k-1;
    let prev=operatorStage(n,0,r,t);
    assert.equal(prev.p,p);
    for(let j=1;j<=steps;j++){
      const next=operatorStage(n,j,r,t);
      close(next.a,prev.a*prev.p);
      close(next.b,prev.b*(prev.p+2));
      assert.equal(next.p,prev.p-2);
      prev=next;
    }
    assert.equal(prev.a,doubleFactorial(n-2));
    close(prev.dt2,prev.dr2);
    close(operatorStage(n,steps,r,t).value,-operatorStage(n,steps,-r,t).value);
    close(operatorStage(n,steps,0,t).value,0);
  }
  close(operatorStage(3,0,.72,.43).value,.5*((.72+.43)+(.72+.43)**3+(.72-.43)+(.72-.43)**3));
});

test('Projection Jacobian and mass agree with hemisphere geometry without edge sampling',()=>{
  for(const t of [.5,1.5,3])for(const q of [0,.3,.8,.994,1-Number.EPSILON]){
    const p=projection(t,q);
    close(p.radius**2+p.z**2,t*t);
    close(p.jacobian,Math.hypot(1,p.slope));
    assert.ok(Number.isFinite(p.jacobian) && p.mass>=0 && p.mass<=1);
    if(q<.995)close(integral(a=>Math.sin(a),0,Math.asin(q),12000),p.mass,1e-8);
  }
  close(integral(a=>Math.sin(a),0,Math.PI/2,12000),1,1e-8);
});

test('Odd and even formula constants and derivatives agree with polynomial wave solutions',()=>{
  for(const n of [2,3,4,5,6,7,8,9,10]){
    const even=n%2===0, dimension=even?n+1:n, j=(dimension-3)/2;
    const gamma=doubleFactorial(dimension-2);
    const projectedGamma=gamma*(n+1)*ballVolume(n+1)/(2*ballVolume(n));
    if(even)close(projectedGamma,doubleFactorial(n));
    for(const m of [0,1,2,3]){
      let angular=1;
      if(even)for(let a=0;a<m;a++)angular*=(n+2*a)/(n+1+2*a);
      let exponent=dimension-2+2*m, coefficient=angular/gamma;
      for(let a=0;a<j;a++){coefficient*=exponent;exponent-=2;}
      assert.equal(exponent,2*m+1);
      let exact=1;
      for(let a=1;a<=m;a++)exact*=2*a*(2*a+n-2);
      for(let a=1;a<=2*m+1;a++)exact/=a;
      close(coefficient,exact);
      // At m=0 both the initial velocity coefficient and the differentiated displacement coefficient are one.
      if(m===0)close(coefficient,1);
      else if(n===3)close(coefficient,1);
      else if(n===2)close(coefficient,integral(theta=>Math.sin(theta)**(2*m+1),0,Math.PI/2,12000),1e-8);
    }
  }
});

test('Kirchhoff monopulse agrees with a separate angular average and displacement derivative',()=>{
  const d=2.8,R=1.12,c=1.3;
  for(const t of [.32,1.53,2,2.53,3.6,5]){
    const tau=c*t, q=sphereSignal(d,R,c,t,650), f=s=>Math.exp(logBump(s,R));
    const direct=t*integral(v=>f(d*d+tau*tau+2*d*tau*v),-1,1,25000)/2;
    if(q.positive){assert.ok(direct>=Math.exp(q.logLower)&&direct<=Math.exp(q.logUpper));}
    else assert.equal(direct,0);
    const step=1e-4;
    const K=r=>r*integral(v=>f(d*d+r*r+2*d*r*v),-1,1,10000)/2;
    close(sphereDisplacement(d,R,tau),(K(tau+step)-K(tau-step))/(2*step),4e-6);
  }
});
test('Projected signal encloses an independent nonsingular Poisson disk quadrature',()=>{
  const d=3,R=1.05,c=1;
  for(const t of [2.2,2.95,3.65,4.8,8]){
    // The independent coordinates are centered at the observer, with rho=t sin(theta).
    const accurate=t/(2*Math.PI)*integral(theta=>{
      const r=t*Math.sin(theta), tmp=Math.sin(theta);
      return tmp*integral(phi=>Math.exp(logBump(d*d+r*r+2*d*r*Math.cos(phi),R)),0,2*Math.PI,560);
    },0,Math.PI/2,340);
    const q=diskSignal(d,R,c,t);
    assert.ok(q.positive && Math.exp(q.logLower)<=accurate && accurate<=Math.exp(q.logUpper),String(t));
    close(Math.exp(diskSample(d,R,c,t,70).log),accurate,.001);
    assert.ok(projectedDistanceSquared(d,t,-.5,0) <= projectedDistanceSquared(d,t,-.5,1));
  }
});
test('Compact support separates first arrival and Huygens, with stable tiny positive signals',()=>{
  for(const c of [.55,1,1.7]) for(const d of [2.2,4,5.4]) for(const R of [.55,1.6]){
    const first=(d-R)/c, last=(d+R)/c;
    const ahead=first-1e-8, shortly=first+1e-9, after=last+.01;
    for(const probe of [diskSignal,sphereSignal]){
      assert.equal(probe(d,R,c,0).positive,false);
      assert.equal(probe(d,R,c,ahead).positive,false);
      const q=probe(d,R,c,shortly);
      assert.ok(q.positive && Number.isFinite(q.log));
    }
    assert.equal(sphereSignal(d,R,c,after).log,-Infinity);
    assert.ok(Number.isFinite(diskSignal(d,R,c,after).log));
  }
});

test('In the far tail the 2D amplitude scales as 1/t',()=>{
  const d=3,R=1.05,c=1;
  const a=diskSignal(d,R,c,18,180), b=diskSignal(d,R,c,36,180);
  close(Math.exp(b.log-a.log),.5,.02);
});
