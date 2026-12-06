
import test from 'node:test';
import assert from 'node:assert/strict';
import {valley,profiles,chord,quarticLine,smoothedField,coneSlice,cutoffData,phi} from './model.js';
import {absoluteSolution,quadraticCandidate} from '../hopf-lax/model.js';

const near=(a,b,tol=1e-9)=>assert.ok(Math.abs(a-b)<=tol*Math.max(1,Math.abs(b)),String(a)+' != '+String(b));

test('Evans example and delayed valleys solve the correct quadratic PDE in every open region',()=>{
  for(const delay of [0,.25,2]) for(const t of [.1,.5,3]){
    const width=Math.max(0,t-delay);
    for(const x of [-10,-.4,-.05,0,.01,.3,4]){
      near(valley(x,t,delay).value,Math.min(0,Math.abs(x)-width));
      const state=valley(x,t,delay);
      if(state.ux!==null){
        near(state.residual,0);
        const h=1e-6;
        near((valley(x+h,t,delay).value-valley(x-h,t,delay).value)/(2*h),state.ux);
        near((valley(x,t+h,delay).value-valley(x,t-h,delay).value)/(2*h),state.ut);
      }
      near(valley(x,0,delay).value,0);
      assert.ok(Math.abs(valley(x,t,delay).value-valley(x+.08,t+.04,delay).value)<=.12+1e-12);
    }
    if(width>0)for(const x of [-width,0,width])assert.equal(valley(x,t,delay).residual,null);
  }
});

test('Centered differences distinguish the two corners and the parabola',()=>{
  for(const h of [.5,.1,.01,.001]){
    near(chord(profiles.up,0,h).ratio,2/h);
    near(chord(profiles.down,0,h).ratio,-2/h);
    near(chord(profiles.square,0,h).ratio,2);
    near(chord(x=>valley(x,1).value,0,h).ratio,2/h);
  }
});

test('Concavity after subtracting the limiting quadratic term',()=>{
  for(const x of [-2,-Math.PI/2,0,.3,1.6])for(const h of [.01,.08,.65]){
    assert.ok(chord(y=>Math.sin(y)-y*y/2,x,h).difference<=1e-12);
    assert.ok(chord(profiles.down,x,h).difference<=1e-12);
  }
  for(const theta of [.25,1,3])for(const h of [.15,.8,1.75]){
    near(chord(p=>theta*p*p/2,0,h).difference,theta*h*h);
    near(chord(v=>v*v/(2*theta),0,h).difference,h*h/theta);
  }
});

test('Both competitor mechanisms bound the optimized second difference',()=>{
  for(const x of [-1.2,-.05,0,.6]){
    for(const t of [.2,1.15,2.5]){
      const g='down',u=x=>absoluteSolution(g,x,t).value, y=absoluteSolution(g,x,t).winners[0];
      for(const h of [.02,.4,.8]){
        const costs=shift=>[-h,0,h].map(z=>quadraticCandidate(g,x+z,t,y+(shift?z:0)));
        for(const shift of [true,false]){
          const values=costs(shift), second=values[0]-2*values[1]+values[2];
          assert.ok(chord(u,x,h).difference<=second+1e-12);
          if(shift)assert.ok(second<=1e-12); else near(second,h*h/t);
        }
        near(chord(x=>absoluteSolution('up',x,t).value,0,Math.min(h,t/2)).ratio,1/t);
      }
    }
  }
});

test('The Hamiltonian secant equals the averaged gradient times the gradient difference',()=>{
  for(const p of [-1.4,-.2,0,.5,1.5])for(const q of [-1,-.2,0,.7,1.05]){
    const {average,difference,wTime}=quarticLine(p,q);
    near(difference,(p**4-q**4)/4);
    near(wTime+average*(p-q),0);
    if(p===q)near(average,p**3);
  }
});

test('Smoothed divergence has an upper bound despite a growing negative peak',()=>{
  for(const eps of [.04,.18,1]){
    for(const x of [-2,-.21,0,.17,2]){
      const {div,maxDiv}=smoothedField(.65,.45,eps,x);
      const h=1e-6;
      near(div,(smoothedField(.65,.45,eps,x+h).b-smoothedField(.65,.45,eps,x-h).b)/(2*h),1e-8);
      assert.ok(div<=maxDiv);
    }
    near(smoothedField(.65,.45,eps,0).div,.55-1/eps);
  }
});

test('The moving boundary term is nonpositive on either side',()=>{
  for(const R of [.3,1,2]){
    for(const [side,normal] of [['left',-1],['right',1]]){
      const now=coneSlice(.4,2,.3,R,-normal,side), later=coneSlice(.4,2,.4,R,-normal,side);
      near((later.boundary-now.boundary)/(later.t-now.t),-normal*R);
      near(now.flux,0);
      assert.ok(coneSlice(.4,2,.3,R,normal,side).flux<0);
    }
    near(coneSlice(.4,2,1,R,0,'left').radius,0);
  }
});

test('For fixed positive cutoff the integrating factor is finite and the zero plateau is exact',()=>{
  for(const delta of [.01,.13,.8])for(const M of [0,1,3]){
    const {threshold,exponent}=cutoffData(delta,M,1.5,2);
    for(const z of [-threshold,0,threshold])assert.equal(phi(z,threshold),0);
    assert.ok(phi(threshold+.1,threshold)>0);
    near(phi(threshold+.1,threshold),phi(-threshold-.1,threshold));
    near(exponent,1.5*(2-delta+Math.log(2)-Math.log(delta)));
    assert.ok(Number.isFinite(Math.exp(exponent)));
    assert.equal(0*Math.exp(exponent),0);
  }
});
