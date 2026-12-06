import assert from 'node:assert/strict';
import {test} from 'node:test';
import {roadData,eikonalRoots,transportFrame,characteristic,inverseCharacteristic,scalarError,inflow} from './model.js';

const close=(a,b,tol=1e-8)=>assert.ok(Math.abs(a-b)<tol,a+' differs from '+b);
const diff=(fn,x,h=1e-5)=>(fn(x+h)-fn(x-h))/(2*h);
const dot=(a,b)=>a.reduce((sum,x,i)=>sum+x*b[i],0);
const determinant=(a,b)=>a[0]*b[1]-a[1]*b[0];

test('boundary data differentiates in the tangent direction independently of normal slope',()=>{
  for(const shape of ['line','wave','zero']) for(const a of [-1,.2,1.4]){
    const [z,tangent]=roadData(a,shape);
    for(const q of [-1,0,.4]){
      const u=(x,y)=>roadData(x,shape)[0]+q*y;
      close(u(a,0),z);
      close(diff(x=>u(x,0),a),tangent);
      close(diff(y=>u(a,y),0),q);
    }
  }
});

test('Eikonal branches satisfy the same boundary value, with noncharacteristic derivative equal to p2',()=>{
  for(const a of [-.99,0,.3,1-Number.EPSILON]){
    const candidates=eikonalRoots(a);
    assert.equal(candidates.length,2);
    for(const q of candidates){
      const F=r=>(a*a+r*r-1)/2;
      close(F(q),0);
      close(diff(F,q),q);
      assert.notEqual(q,0);
    }
  }
  assert.deepEqual(eikonalRoots(-1),[0]);assert.deepEqual(eikonalRoots(1),[0]);
  assert.deepEqual(eikonalRoots(-1.01),[]);assert.deepEqual(eikonalRoots(1.01),[]);
});

test('transport Jacobian is the normal speed, including parallel degeneracy and compatibility',()=>{
  for(const [road,flow] of [[10,60],[-46,157],[90,90],[0,180],[0,90],[-90,0]]){
    const q=transportFrame(road,flow,'line',.6);
    close(determinant(q.tangent,q.b),q.across);
    close(dot(q.normal,q.b),q.across);
    if(q.across!==0)close(q.tangentialSlope*q.along+q.normalSlope*q.across,0);
    else assert.equal(q.compatible,false);
  }
  const flat=transportFrame(41,41,'zero',.6);
  assert.ok(flat.compatible);
  assert.equal(flat.normalSlope,null);
  assert.deepEqual(flat.point(0,1),flat.point(1,0));
});

test('analytic nonlinear characteristic satisfies all ODEs, initial compatibility and conserved F',()=>{
  for(const c of [-.25,0,1e-12,.6,1.5])for(const a of [-1.12,0,.68])for(const s of [0,.22,.94]){
    const get=(label,ss)=>characteristic('nonlinear',label,ss,c);
    const u=get(a,s), initial=get(a,0);
    close(initial.x,a);close(initial.y,0);close(initial.z,.65*Math.cos(a));
    close(initial.p[0],-.65*Math.sin(a));
    close(u.p[1]+u.p[0]**2/2+c*u.z,0);
    close(diff(t=>get(a,t).x,s),u.p[0]);close(diff(t=>get(a,t).y,s),1);
    close(diff(t=>get(a,t).z,s),u.p[0]**2+u.p[1]);
    for(let j=0;j<2;j++)close(diff(t=>get(a,t).p[j],s),-c*u.p[j]);
  }
});

test('nonlinear Jacobian and initial-label compatibility agree with independent finite differences',()=>{
  for(const c of [-.25,0,.65])for(const a of [-.87,.05,.72])for(const s of [0,.33,.97]){
    const get=(label,t)=>characteristic('nonlinear',label,t,c);
    const u=get(a,s);
    const da=['x','y'].map(k=>diff(ab=>get(ab,s)[k],a));
    const ds=['x','y'].map(k=>diff(t=>get(a,t)[k],s));
    close(determinant(da,ds),u.jac);
    close(diff(ab=>get(ab,s).z,a),dot(u.p,da));
    close(diff(t=>get(a,t).z,s),dot(u.p,ds));
  }
});

test('inverse map recovers the initial label and Du for both noncharacteristic models',()=>{
  for(const [kind,bend] of [['linear',30],['linear',90],['nonlinear',0],['nonlinear',.91]]){
    const z=(x,y)=>{
      const {a,s}=inverseCharacteristic(kind,x,y,bend);
      return characteristic(kind,a,s,bend).z;
    };
    for(const a of [-1.04,.27,.92])for(const s of [.15,.5,.96]){
      const here=characteristic(kind,a,s,bend);
      const r=inverseCharacteristic(kind,here.x,here.y,bend);
      close(r.a,a);close(r.s,s);
      close(diff(x=>z(x,here.y),here.x),here.p[0]);
      close(diff(y=>z(here.x,y),here.y),here.p[1]);
    }
  }
  assert.equal(inverseCharacteristic('linear',1,0,0),null);
  assert.equal(inverseCharacteristic('nonlinear',0,2,0),null);
});

test('standalone compatibility error follows its scalar ODE, including the zero solution',()=>{
  for(const c of [-.25,0,.8])for(const q of [-.3,0,.4]){
    close(scalarError(q,c,0),q);
    close(diff(s=>scalarError(q,c,s),.6),-c*scalarError(q,c,.6));
    assert.equal(Math.sign(scalarError(q,c,1)),Math.sign(q));
  }
});

test('attraction and grazing give distinct one-sided values, while crossing follows a single inflow',()=>{
  assert.equal(inflow('attract',0,0).value,null);
  assert.equal(inflow('attract',.002,0).value,1);
  assert.equal(inflow('attract',-.002,0).value,-1);
  for(const y of [-.55,.1,.52]){
    const q=inflow('across',.67,y);
    close(Math.hypot(...q.point),1);
    close(q.value,y);
  }
  for(const y of [-.419,.419]){
    const q=inflow('split',.67,y);
    close(Math.hypot(...q.point),.42);
    assert.equal(q.value,1);
  }
  assert.equal(inflow('split',.67,.421).value,0);
  assert.equal(inflow('split',.67,.42).source,'tangent');
});
