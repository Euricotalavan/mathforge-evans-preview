import assert from 'node:assert/strict';
import {test} from 'node:test';
import {burgers,meeting,transport,characteristicRhs,stateAt,rotate,texture,normalState,bookState} from './model.js';

const close=(x,y,tol=1e-8)=>assert.ok(Math.abs(x-y)<=tol,x+' differs from '+y);
const diff=(fn,x,h=1e-5)=>(fn(x+h)-fn(x-h))/(2*h);
const dot=(a,b)=>a.reduce((sum,x,i)=>sum+x*b[i],0);

test('same initials follow the fixed-speed and Burgers characteristics',()=>{
  for(const kind of ['sine','tanh'])for(const a of [-1.4,0,.7]){
    const g=burgers(a,0,1,kind).u;
    close(transport(a,.8,.75,kind).x,a+.6);
    close(transport(a,.8,.75,kind).u,g);
    const s=burgers(a,.66,1,kind);
    close(s.x,a+.66*g);
    close(s.u,g);
    close(diff(x=>burgers(x,.66,1,kind).x,a),s.jac);
    close(diff(t=>burgers(a,t,1,kind).x,.66),g);
  }
});
test('inverting the Burgers map recovers the classical PDE and spatial derivative',()=>{
  const A=1.4,t=.3;
  const solution=(x,t)=>{
    let l=-4,r=4;
    for(let i=0;i<54;i++){
      const a=(l+r)/2;
      if(burgers(a,t,A).x<x)l=a;else r=a;
    }
    return burgers((l+r)/2,t,A).u;
  };
  for(const a of [-1.4,0,.2,1.7]){
    const q=burgers(a,t,A);
    close(solution(q.x,t),q.u);
    close(diff(x=>solution(x,t),q.x),q.slope,1e-7);
    close(diff(s=>solution(q.x,s),t)+q.u*diff(x=>solution(x,t),q.x),0,1e-7);
  }
});
test('first Burgers singular time, cubic map, and two separated lifted states',()=>{
  for(const A of [.3,.8,1,1.25,2]){
    const time=1/A;
    close(burgers(0,time,A).jac,0);
    assert.ok(burgers(1e-8,time,A).x>0);
    close(burgers(2e-6,time,A).x/(2e-6)**3,1/6,1e-9);
    assert.ok(burgers(0,time*(1-1e-8),A).slope<-1e7);
    assert.ok(burgers(0,time*1.001,A).jac<0);
    const d=.7,m=meeting(A,d);
    const l=burgers(-d,m.t,A),r=burgers(d,m.t,A);
    assert.ok(m.t>time);
    close(l.x,r.x);
    assert.ok(l.u>0&&r.u<0);
    close(l.u,m.height);
    close(r.u,-m.height);
  }
});
test('linear, quasilinear and fully nonlinear trajectories satisfy all three ODEs and preserve F',()=>{
  for(const kind of ['linear','quasi','full'])
    for(const v of [.55,1,1.55])for(const delta of [-.23,0,.21])for(const s of [0,.4,1.35]){
      const a=stateAt(kind,v,delta,s);
      const model=(x,z,p)=>characteristicRhs(kind,x,z,p).F;
      const Fp=diff(p=>model(a.x,a.z,p),a.p),Fz=diff(z=>model(a.x,z,a.p),a.z),Fx=diff(x=>model(x,a.z,a.p),a.x);
      close(diff(t=>stateAt(kind,v,delta,t).x,s),Fp);
      close(diff(t=>stateAt(kind,v,delta,t).z,s),Fp*a.p);
      close(diff(t=>stateAt(kind,v,delta,t).p,s),-Fx-Fz*a.p);
      close(a.F,delta);
    }
});
test('the round-trip rotation preserves radius, texture, and the vector field',()=>{
  const x=.67,y=-.31,s=.44,w=-1.4;
  const out=rotate(x,y,w*s),orig=rotate(...out,-w*s);
  close(orig[0],x);close(orig[1],y);
  close(Math.hypot(...out),Math.hypot(x,y));
  close(diff(t=>rotate(x,y,w*t)[0],s),-w*out[1]);
  close(diff(t=>rotate(x,y,w*t)[1],s),w*out[0]);
  for(const k of ['spot','ribbon'])close(texture(...orig,k),texture(x,y,k));
});
test('Eikonal normals give unit slopes and the reported tangential Jacobian',()=>{
  for(const kind of ['circle','line','ellipse','wave'])for(const side of [-1,1])for(const a of [-1.4,.2,1.15]){
    const s=.63,q=normalState(kind,a,side,s);
    const ds=q.point.map((_,i)=>diff(t=>normalState(kind,a,side,t).point[i],s));
    const initial=q.base.map((_,i)=>diff(t=>normalState(kind,t,side,0).base[i],a));
    const da=q.point.map((_,i)=>diff(t=>normalState(kind,t,side,s).point[i],a));
    close(Math.hypot(...q.p),1);
    close(dot(q.p,ds),1);
    close(dot(q.p,da),0);
    close(dot(initial,da)/dot(initial,initial),q.jac);
  }
  for(const a of [-2,0,1.6]){
    const q=normalState('circle',a,-1,1);
    close(Math.hypot(...q.point),0);
    assert.equal(q.jac,0);
  }
});
test('Evans Example 1 satisfies the angular equation and the full state ODE',()=>{
  const a=.95,q=.71,s=q*Math.PI/3.2;
  const z=bookState('1',a,q),sol=(x,y)=>(1+Math.hypot(x,y)/3)*Math.exp(Math.atan2(y,x));
  close(z.z,(1+a/3)*Math.exp(s));
  close(sol(z.x,z.y),z.z);close(z.F,0);
  const px=diff(x=>sol(x,z.y),z.x),py=diff(y=>sol(z.x,y),z.y);
  close(px,z.p[0]);close(py,z.p[1]);
  close(-z.y*px+z.x*py,z.z);
  close(diff(q=>bookState('1',a,q).p[0],q)*3.2/Math.PI,z.p[0]-z.p[1]);
  close(bookState('1',a,0).z,1+a/3);
});
test('Evans Example 2 matches both spatial derivatives and stops at the pole',()=>{
  const sol=(x,y)=>(x-y)/(1-y*(x-y));
  for(const a of [-.6,0,.9]){
    const z=bookState('2',a,.67);
    const px=diff(x=>sol(x,z.y),z.x),py=diff(y=>sol(z.x,y),z.y);
    close(z.z,sol(z.x,z.y));
    close(px,z.p[0],1e-7);close(py,z.p[1],1e-7);close(px+py,z.z**2,1e-7);
    close(bookState('2',a,0).z,a);
  }
  assert.equal(bookState('2',1,1).z,null);
  assert.equal(bookState('2',1,1.45).z,null);
});
test('Evans Example 3 has two boundary wedges and a global polynomial extension',()=>{
  for(const a of [-1.1,.3,1.1]){
    const s=.7,v=bookState('3',a,s),Q=v.x+4*v.y;
    assert.ok(v.x>0&&Math.abs(v.y)>v.x/4);
    close(v.y-v.x/4,a);
    close((v.y+v.x/4)/(v.y-v.x/4),Math.exp(v.s));
    close(v.z,Q*Q/16);
    close(v.p[0],Q/8);close(v.p[1],Q/2);
    close(v.p[0]*v.p[1],v.z);
    close(bookState('3',a,0).z,a*a);
  }
  assert.equal(Math.abs(bookState('3',0,1.3).x),0);
  for(const [x,y] of [[2,0],[2,-.5],[2,.5],[2,1.6]]){
    const u=(x,y)=>(x+4*y)**2/16;
    close(diff(a=>u(a,y),x)*diff(b=>u(x,b),y),u(x,y));
  }
});
