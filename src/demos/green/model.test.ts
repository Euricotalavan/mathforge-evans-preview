import test from 'node:test';
import assert from 'node:assert/strict';
import {arcMass,diskGreen,initX,initY,placed,representation,wall} from './model';
const pi=Math.PI;
const near=(a:number,b:number,t=1e-11)=>assert.ok(Math.abs(a-b)<=t*Math.max(1,Math.abs(b)),`${a} ≠ ${b}`);
test('initial example and signed data vs strictly positive density',()=>{
  assert.deepEqual(representation(initX,4),{boundary:.5,source:.75,total:1.25});
  near(wall(initX,0).P,3/(2*pi));near(wall({x:.8,y:0},0).P,9/(2*pi));
  near(wall({x:-.8,y:0},0).P,1/(18*pi));near(wall(initX,pi).g,-1);assert.ok(wall(initX,pi).P>0);
  assert.equal(representation(initX,0).source,0);assert.equal(representation(initX,0).boundary,.5);
});
test('full circle quadrature of P and gP gives one and the actual boundary term x₁',()=>{
  for(const q of [initX,initY,{x:0,y:0},{x:0,y:.8},{x:.61,y:-.48}]){
    let value=0,mass=0;const N=2048;
    for(let i=0;i<N;i++){const {P,g}=wall(q,2*pi*(i+.5)/N);mass+=P*2*pi/N;value+=P*g*2*pi/N;}
    near(mass,1);near(value,q.x);near(arcMass(q,.7,2*pi),1);
  }
});
test('selected 60° arc masses agree with direct integration, including wraparound and broad Möbius images',()=>{
  for(const q of [{x:.8,y:0},{x:-.8,y:0},{x:0,y:0},{x:.4,y:-.5}])for(const angle of [0,.4,pi,2*pi-.01]){
    let raw=0;const N=8192,w=pi/3;
    for(let i=0;i<N;i++)raw+=wall(q,angle-w/2+w*(i+.5)/N).P*w/N;
    near(arcMass(q,angle),raw,2e-8);near(arcMass(q,angle+2*pi),arcMass(q,angle));
    if(q.x===0&&q.y===0)near(raw,1/6);
  }
  assert.ok(arcMass({x:.8,y:0},0)>.5);assert.equal(arcMass(initX,0,0),0);
});
test('source part solves −Δu=F and vanishes towards the boundary',()=>{
  const h=.01;for(const F of [0,4])for(const q of [initX,{x:-.15,y:.26}]){
    const u=(x:number,y:number)=>representation({x,y},F).total;
    const lap=(u(q.x+h,q.y)+u(q.x-h,q.y)+u(q.x,q.y-h)+u(q.x,q.y+h)-4*u(q.x,q.y))/(h*h);
    near(-lap,F,2e-11);
  }
  near(representation({x:1-1e-12,y:0},4).source,0,3e-12);
});
test('disk Green agrees with direct complex modulus formula, reciprocal under exchange, divergent not NaN on approach',()=>{
  for(const x of [initX,{x:0,y:0},{x:.42,y:.53}])for(const y of [initY,{x:.15,y:.26},{x:.6,y:-.4}]){
    const real=1-x.x*y.x-x.y*y.y,imag=x.y*y.x-x.x*y.y;
    const exact=Math.log(Math.hypot(real,imag)/Math.hypot(x.x-y.x,x.y-y.y))/(2*pi);
    near(diskGreen(x,y)!,exact);assert.equal(diskGreen(x,y),diskGreen(y,x));
  }
  near(diskGreen(initX,initY)!,Math.log(1.25)/(2*pi));
  assert.equal(diskGreen(initX,initX),null);const origin={x:0,y:0};
  assert.ok(diskGreen(origin,{x:1e-200,y:0})!>diskGreen(origin,{x:1e-8,y:0})!);
  assert.ok(Number.isFinite(diskGreen(origin,{x:1e-200,y:0})));
});
test('plot clamp protects the interior; algebra does not evaluate an interior pole on the wall',()=>{
  const q=placed(3,4);near(Math.hypot(q.x,q.y),.8);assert.throws(()=>wall({x:1,y:0},0));
  assert.throws(()=>placed(NaN,1));assert.throws(()=>arcMass(initX,0,7));
});
