import assert from 'node:assert/strict';
import {test} from 'node:test';
import {diamond,energyPacket,energySplit,erfc,rightAngleProbe,stepHeat,telegraphTrails,wallTemperature} from './model.js';

function close(a,b,tolerance=1e-8) {
  assert.ok(Math.abs(a-b)<=tolerance,'expected '+a+' to be within '+tolerance+' of '+b);
}

function simpson(f,a,b,n=2000) {
  const h=(b-a)/n;
  let sum=f(a)+f(b);
  for(let i=1;i<n;i++) sum+=(i%2?4:2)*f(a+i*h);
  return sum*h/3;
}

test('the half-plane boundary slope has the claimed logarithmic coefficient',()=>{
  for(const h of [1,.31,.01]){
    const near=simpson(y=>y/(y*y+h*h),0,1,10000);
    const far=simpson(q=>1/(1+h*h*q*q),0,1);
    close(rightAngleProbe(h).quotient,2*(near+far)/Math.PI,1e-8);
  }
  const h=1e-10;
  const a=rightAngleProbe(h),b=rightAngleProbe(h*h);
  close((b.quotient-a.quotient)/Math.log(1/h),2/Math.PI);
  assert.ok(a.value<1e-8);
});

test('the self-similar step has a normalized Gaussian derivative',()=>{
  for(const [z,value] of [[0,1],[.5,.4795001221869535],[1,.1572992070502851],[2,.004677734981047266],[4,1.541725790028002e-8]]){
    close(erfc(z),value,1.9e-6);
    close(erfc(-z),2-erfc(z));
  }
  for(const t of [.01,.25,4]) {
    assert.equal(stepHeat(0,t),.5);
    for(const x of [-.7,.32,1.33]){
      const d=1e-4, derivative=(stepHeat(x+d,t)-stepHeat(x-d,t))/(2*d);
      close(derivative,Math.exp(-x*x/(4*t))/Math.sqrt(4*Math.PI*t),9e-7);
    }
    close(simpson(x=>Math.exp(-x*x/(4*t))/Math.sqrt(4*Math.PI*t),-14*Math.sqrt(t),14*Math.sqrt(t)),1);
  }
});

test('the half-line history agrees with the time integral of the boundary heat kernel',()=>{
  for(const [x,t,on,off,a] of [[.4,1,.2,3,1],[.6,2,.4,1,2],[1.7,3,.5,1.25,.3],[.2,1,.4,Infinity,2]]){
    const kernel=s=>s>=t?0:x*Math.exp(-x*x/(4*(t-s)))/(Math.sqrt(4*Math.PI)*(t-s)**1.5);
    const expected=a*simpson(kernel,on,Math.min(t,off),8000);
    close(wallTemperature(x,t,on,off,a).value,expected,4e-6);
  }
  assert.equal(wallTemperature(.6,0,0,1,1).value,0);
  assert.equal(wallTemperature(0,.7,.3,1,1).value,1);
  assert.equal(wallTemperature(0,1,.3,1,1).value,0);
  close(wallTemperature(1e-4,.7,.3,2,1).value,1,2e-4);
});

function clip(poly,normal,value) {
  const val=p=>p[0]*normal[0]+p[1]*normal[1]-value;
  const clipped=[];
  for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length],u=val(a),v=val(b);
    if(u<=0)clipped.push(a);
    if((u>0)!==(v>0)){
      const s=u/(u-v);
      clipped.push([a[0]+s*(b[0]-a[0]),a[1]+s*(b[1]-a[1])]);
    }
  }
  return clipped;
}
function area(poly){
  return Math.abs(poly.reduce((sum,a,i)=>{
    const b=poly[(i+1)%poly.length];
    return sum+a[0]*b[1]-a[1]*b[0];
  },0))/2;
}

test('characteristic rectangles equal physical polygon areas and give the outgoing tent',()=>{
  const square=[[0,1],[1,2],[0,3],[-1,2]];
  const pos=clip(square,[-1,1],2),neg=clip(square,[1,-1],-2);
  const intersection=(shape,x,t)=>area(clip(clip(shape,[1,1],x+t),[-1,1],t-x));
  for(let t=.2;t<=6;t+=.137) for(let x=-4;x<=6;x+=.163){
    const {positive,negative,value}=diamond(x,t);
    close(positive,intersection(pos,x,t));
    close(negative,intersection(neg,x,t));
    close(value,(positive-negative)/2);
    if(t>3)close(value,Math.max(0,1-Math.abs(x-t+2))/2);
  }
  for(const t of [3.001,4,6]){
    close(diamond(t-3,t).value,0);
    close(diamond(t-2,t).value,.5);
    close(diamond(t-1,t).value,0);
  }
});

test('telegraph samples flip unit speed at exponential waiting times',()=>{
  const trails=telegraphTrails(.8,7,4000,5);
  assert.deepEqual(trails.slice(0,5),telegraphTrails(.8,7,5,5));
  let sameDirection=0;
  for(const trail of trails){
    if(trail[1][0]>.9)sameDirection++;
    let old=0;
    for(let i=1;i<trail.length;i++){
      const [s0,x0]=trail[i-1],[s1,x1]=trail[i],v=Math.sign(x1-x0);
      close(Math.abs(x1-x0),s1-s0);
      assert.ok(v===-old||old===0);
      old=v;
    }
    assert.equal(trail.at(-1)[0],5);
  }
  close(sameDirection/trails.length,Math.exp(-.8*.9),.024);
});

test('compact derivative packets conserve energy and equipartition after finite time',()=>{
  for(const a of [-1,0,.7,1.6])for(const t of [0,.2,.77,.99,1,2.5]){
    const A=x=>energyPacket(x+t),B=x=>a*energyPacket(x-t);
    const {total,kinetic,potential}=energySplit(t,a);
    close(kinetic,simpson(x=>(A(x)-B(x))**2/2,-4,4,8000));
    close(potential,simpson(x=>(A(x)+B(x))**2/2,-4,4,8000));
    close(total,kinetic+potential);
    if(t>=1)assert.equal(kinetic,potential);
  }
  close(energySplit(0,1).kinetic,0);
});
