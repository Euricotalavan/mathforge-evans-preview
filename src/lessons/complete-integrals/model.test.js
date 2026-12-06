import assert from 'node:assert/strict';
import {test} from 'node:test';
import {gradientMix,transportMix,familyPlane,lineEnvelope,coneJet,offset,branchJet,branches,branchSlice} from './model.js';

const near=(a,b,epsilon=1e-8)=>assert.ok(Math.abs(a-b)<=epsilon,a+' != '+b);
const diff=(f,x,h=1e-5)=>(f(x+h)-f(x-h))/(2*h);

test('linear transport superposition and the nonlinear gradient constraint',()=>{
  for(const [a,b] of [[.6,.8],[1,1],[-1,0],[0,.23],[-.7,-1.2]]){
    const z=transportMix(.48,.92,a,b);
    near(diff(x=>transportMix(x,.92,a,b).value,.48),z.dx);
    near(diff(t=>transportMix(.48,t,a,b).value,.92),z.dt);
    assert.equal(z.dx+z.dt,0);
    const eik=gradientMix(a,b);
    near(eik.length**2-1,eik.residual);
  }
  assert.equal(gradientMix(1,1).residual,1);
  assert.equal(gradientMix(.6,.8).residual,0);
});

test('Evans matrices have the expected rows, minors, and ranks',()=>{
  for(const mode of [false,true]){
    for(const theta of [-Math.PI,-.64,0,.8,Math.PI]){
      const w=familyPlane(theta,.4,mode);
      const jet=(a,b)=>{const p=familyPlane(a,b,mode);return [p.value(.5,-.25),...p.gradient];};
      for(let i=0;i<3;i++){
        near(diff(a=>jet(a,.4)[i],theta),w.matrix[0][i]);
        near(diff(b=>jet(theta,b)[i],.4),w.matrix[1][i]);
      }
      near(gradientMix(...w.gradient).residual,0);
      const [r,s]=w.matrix;
      const minors=[r[0]*s[1]-r[1]*s[0],r[0]*s[2]-r[2]*s[0],r[1]*s[2]-r[2]*s[1]];
      near(Math.hypot(...minors),mode?0:1);
      assert.equal(w.rank,mode?1:2);
    }
  }
});

test('neighbor line intersections approach the tangency point',()=>{
  for(const a of [-1.5,0,.2,1.5]){
    const equation=(x,k)=>2*k*x-k*k;
    for(const h of [-1,-.3,1e-7,1.1]){
      const {intersection:[x,y],tangent:[u,v]}=lineEnvelope(a,h);
      near(equation(x,a),y);
      near(equation(x,a+h),y);
      near(equation(u,a),v);
      near(diff(x=>x*x,u),2*a);
    }
    assert.equal(lineEnvelope(a,0).intersection,null);
  }
});

test('both cone branches have the selected tangent plane away from the apex',()=>{
  for(const [x,y] of [[1,.2],[-.9,.7],[1e-14,1e-14],[-1e-200,1e-200]]){
    for(const side of [-1,1]){
      const j=coneJet(x,y,side),w=branchJet(x,y,j.angle,'zero',0);
      near(j.value,w.value);
      near(j.gradient[0],w.gradient[0]);
      near(j.gradient[1],w.gradient[1]);
      near(w.residual,0);
      near(j.hessian,-j.value);
    }
  }
  assert.equal(coneJet(0,0,1).gradient,null);
  assert.notDeepEqual(coneJet(.001,0,1).gradient,coneJet(0,.001,1).gradient);
});

test('the shifted-distance subfamily and all-angle degeneracy have exact branches',()=>{
  const e=.35,x=-.31,y=.27;
  const state=branches(x,y,'shift',e);
  assert.equal(state.roots.length,2);
  for(const [i,j] of state.roots.toSorted((a,b)=>a.value-b.value).entries()){
    near(j.value,(2*i-1)*Math.hypot(x+e,y-e/2));
    near(j.residual,0);
    near(j.hessian,-j.value);
    assert.ok(j.regular);
  }
  assert.equal(branches(-e,e/2,'shift',e).all,true);
  assert.equal(branches(0,0,'constant',.4).all,true);
});

test('fold subfamilies include axis roots and degenerate contacts',()=>{
  const e=.25;
  const center=branches(0,0,'fold',e);
  assert.equal(center.roots.length,4);
  assert.ok(center.roots.every(j=>j.regular));
  assert.equal(branches(1.01,0,'fold',e).roots.length,2);
  assert.equal(branches(.9999,0,'fold',e).roots.length,4);
  const edge=branches(1,0,'fold',e);
  assert.equal(edge.roots.length,2);
  assert.equal(edge.roots.filter(j=>!j.regular).length,1);
  assert.equal(branches(0,1,'fold',e).roots.filter(j=>!j.regular).length,1);
  assert.equal(branches(0,0,'fold',0).all,true);
});

test('simple stationary branches satisfy the first-order envelope chain rule',()=>{
  const grid=[[-1.3,.2],[-.2,.37],[0,0],[.27,-.22],[.6,.51]];
  for(const [x,y] of grid){
    const all=branches(x,y,'fold',.35).roots;
    assert.ok(all.length>=2);
    for(const j of all){
      const dist=(a,b)=>Math.hypot(a.gradient[0]-b.gradient[0],a.gradient[1]-b.gradient[1]);
      const height=(x,y)=>branches(x,y,'fold',.35).roots.sort((a,b)=>dist(a,j)-dist(b,j))[0].value;
      assert.ok(j.regular);
      near(j.residual,0);
      near(diff(a=>height(a,y),x),j.gradient[0],1e-7);
      near(diff(b=>height(x,b),y),j.gradient[1],1e-7);
      near(gradientMix(...j.gradient).residual,0);
      near(diff(a=>offset('fold',.35,a)[1],j.angle),offset('fold',.35,j.angle)[2]);
    }
  }
});

test('the book examples satisfy the equations, including both spherical cap signs',()=>{
  for(const sign of [-1,1]){
    const x=.47,a=.25,w=(x,a)=>sign*Math.sqrt(1-(x-a)**2);
    const dx=diff(t=>w(t,a),x),da=diff(t=>w(x,t),a);
    near(w(x,a)**2*(1+dx*dx),1);
    near(da,-dx);
    near(da,sign*(x-a)/Math.sqrt(1-(x-a)**2));
    near(w(x,x),sign);
  }
  const v=(x,t)=>x*x/(4*t);
  const x=.6,t=.85,a=x/(2*t);
  near(x*a-t*a*a,v(x,t));
  near(diff(k=>v(x,k),t)+diff(k=>v(k,t),x)**2,0);
  near(x*diff(k=>k*k/2,x)-diff(k=>k*k/2,x)**2/2,x*x/2);
});

test('sampled cross-sections keep the same nondegenerate stationary branch',()=>{
  const x=.34,y=.22,e=.3;
  for(const j of branches(x,y,'fold',e).roots){
    const slice=branchSlice(x,y,'fold',e,j);
    assert.ok(slice);
    for(const dx of [-slice.width,0,slice.width]){
      const p=slice.at(dx);
      near(p.residual,0);
      assert.equal(Math.sign(p.hessian),Math.sign(j.hessian));
    }
    near(diff(dx=>slice.at(dx).value,0),j.gradient[0]);
  }
  const fold=branches(1,0,'fold',.25).roots.find(p=>!p.regular);
  assert.equal(branchSlice(1,0,'fold',.25,fold),null);
});
