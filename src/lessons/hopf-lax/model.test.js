
import test from 'node:test';
import assert from 'node:assert/strict';
import {absoluteSolution,quadraticCandidate,initialCost,kinetic,segmentAction,coerciveModel,
  splitCost,shortComparison,cosineMap,cosineSolution} from './model.js';

function near(actual,expected,tolerance=1e-10){
  assert.ok(Math.abs(actual-expected)<=tolerance*Math.max(1,Math.abs(expected)),
    String(actual)+' ≠ '+String(expected));
}

test('Absolute-value solutions agree with the closed-form branches and their cost',()=>{
  for(const t of [.25,1,2.2]){
    for(const x of [-4,-t,-t/2,0,t/2,t,4]){
      for(const kind of ['up','down','zero']){
        const answer=absoluteSolution(kind,x,t);
        for(const y of answer.winners)near(quadraticCandidate(kind,x,t,y),answer.value);
        for(let i=0;i<=400;i++)assert.ok(quadraticCandidate(kind,x,t,x-4+8*i/400)>=answer.value-1e-10);
        if(kind==='down'&&x===0){
          assert.deepEqual(answer.winners,[-t,t]);
          assert.equal(answer.p,null);
        } else near(answer.ut+kinetic(answer.p),0);
      }
    }
  }
});

test('At time zero the initial data are recovered with the exact model bounds',()=>{
  for(const g of ['zero','up','down']){
    for(const x of [-5,-.02,0,.02,4]){
      near(absoluteSolution(g,x,0).value,initialCost(g,x));
      for(const t of [.001,.1,2]){
        const u=absoluteSolution(g,x,t).value;
        const moved=absoluteSolution(g,x+.031,t).value;
        const later=absoluteSolution(g,x,t+.125).value;
        assert.ok(Math.abs(u-initialCost(g,x))<=t*.5+1e-10);
        assert.ok(Math.abs(u-moved)<=.031+1e-10);
        assert.ok(Math.abs(u-later)<=.125*.5+1e-10);
      }
    }
  }
});

test('The up corner becomes C1 across the two moving interfaces',()=>{
  const t=1.3,h=1e-6;
  for(const x of [-t,t]){
    const at=absoluteSolution('up',x,t);
    const left=absoluteSolution('up',x-h,t),right=absoluteSolution('up',x+h,t);
    near((right.value-left.value)/(2*h),at.p,1e-6);
    assert.ok(Math.abs((right.p-at.p)/h-(at.p-left.p)/h)>.7);
  }
});

test('Jensen cost gap and a genuine non-strict equality example',()=>{
  for(const t of [.7,1,3]){
    const positions=[-.4,.7,-1,.62],{action,direct,speeds,mean}=segmentAction(positions,t);
    near(mean,(positions.at(-1)-positions[0])/t);
    near(action-direct,t*speeds.reduce((sum,v)=>sum+kinetic(v-mean),0)/speeds.length);
  }
  const plateau=v=>kinetic(Math.max(0,Math.abs(v)-.75));
  const out=segmentAction([-.5,-.35,.15,.5],2.4,plateau);
  assert.ok(new Set(out.speeds).size>1);
  near(out.action,0);
  near(out.direct,0);
});

test('The power-law model retains all optimizers inside its exclusion radius',()=>{
  for(const K of [0,.2,1,2]){
    for(const q of [1.5,2,2.9,4]){
      const t=1.7, model=coerciveModel(K,t,q);
      for(const y of model.winners){
        near(model.cost(y),model.value);
        assert.ok(Math.abs(y)<=model.radius);
      }
      near(model.cost(model.radius),0,2e-9);
      assert.ok(model.cost(model.radius+.05)>0);
      assert.ok(model.cost(-model.radius-.05)>0);
    }
  }
});

test('Two-stage cost always bounds the once-optimized cost and hits equality',()=>{
  for(const data of ['up','down','zero']){
    for(const x of [-2,0,.42,2]){
      const t=2.3,s=.81;
      const best=absoluteSolution(data,x,t);
      for(const y of best.winners){
        const z=y+s/t*(x-y);
        const split=splitCost(data,y,z,x,s,t);
        near(split.direct,split.action1+split.action2);
        near(split.two,best.value);
        near(split.fixed,best.value);
      }
      for(const z of [-5,-1,-.3,0,.5,5]){
        const split=splitCost(data,2,z,x,s,t);
        assert.ok(split.two>=best.value-1e-10);
        assert.ok(split.fixed>=split.two-1e-10);
      }
    }
  }
});

test('Short comparison distinguishes finite differences, Fenchel gap and missing derivative',()=>{
  for(const g of ['up','down']){
    for(const x of [-2,-.45,.2,2]){
      const t=1, h=1e-6;
      for(const direction of ['forward','backward']){
        for(const v of [-1.3,0,.36,1.1]){
          const out=shortComparison(g,direction,x,t,h,v);
          assert.ok(out.quotient<=kinetic(v)+1e-8);
          near(out.quotient,out.state.ut+v*out.state.p,3e-6);
          near(out.gap,kinetic(v)-v*out.state.p+kinetic(out.state.p));
          near(out.residual,0);
        }
      }
      const base=absoluteSolution(g,x,t);
      const optimum=shortComparison(g,'backward',x,t,.3,base.p);
      near(optimum.quotient,kinetic(base.p));
    }
  }
  const corner=shortComparison('down','backward',0,1,.25,1);
  assert.equal(corner.gap,null);
  assert.equal(corner.residual,null);
  near(corner.quotient,.5);
});

test('Cosine stationary points are complete on both sides of a fold and at tangency',()=>{
  const k=2, t=1, A=k, turn=Math.acos(1/k), touch=cosineMap(-turn,k);
  const at=x=>cosineSolution(x,t,A,true);
  assert.equal(at(touch-.0001).candidates.length,3);
  assert.equal(at(touch).candidates.length,2);
  assert.equal(at(touch+.0001).candidates.length,1);
  for(const x of [0,touch,touch-.0001,touch+.0001,-touch,.3,1.5,2.2,Math.PI,2*Math.PI]){
    for(const c of at(x).candidates){
      near(cosineMap(c.y,k),x,2e-12);
      assert.ok(Math.abs(c.y-x)<=k+2e-12);
      near(c.cost,A*Math.cos(c.y)+(x-c.y)**2/(2*t),2e-12);
    }
  }
  assert.equal(at(0).winners.length,2);
  assert.equal(at(2*Math.PI).winners.length,2);
  assert.equal(at(.0001).winners.length,1);
  near(cosineSolution(0,1,1,true).candidates[0].jacobian,0);
  const close=cosineSolution(0,1+1e-10,1,true);
  assert.equal(close.winners.length,2);
  assert.equal(close.candidates.length,3);
  assert.ok(close.winners[1]>0);
});

test('Cosine winners beat an independent dense cost scan across the support',()=>{
  for(const A of [.5,1,2]){
    for(const t of [.09,1/A,1.4,3,6]){
      for(const x of [-8,-Math.PI,-1,-.003,0,.08,.9,Math.PI,7.4,13.5]){
        const answer=cosineSolution(x,t,A,true);
        assert.equal(answer.candidates.filter(q=>q.best).length,answer.winners.length);
        for(const {cost} of answer.candidates)assert.ok(cost>=answer.value-1e-10);
        const band=A*t;
        for(let i=0;i<=600;i++){
          const y=x-band+2*band*i/600;
          assert.ok(A*Math.cos(y)+(x-y)**2/(2*t)>=answer.value-1e-10);
        }
      }
    }
  }
});

test('Cosine slope agrees with envelope differences and has two distinct one-sided limits',()=>{
  for(const [x,t,A] of [[.2,.3,1],[.32,1.4,1],[2.3,2,2],[-.76,1.6,1.2]]){
    const h=1e-6,state=cosineSolution(x,t,A);
    near((cosineSolution(x+h,t,A).value-cosineSolution(x-h,t,A).value)/(2*h),state.p,2e-8);
    near((cosineSolution(x,t+h,A).value-cosineSolution(x,t-h,A).value)/(2*h),state.ut,2e-8);
  }
  const t=1.7,h=1e-6,corner=cosineSolution(0,t,1);
  const [a,b]=corner.winners;
  assert.equal(corner.p,null);
  near((cosineSolution(h,t,1).value-corner.value)/h,-b/t,1e-6);
  near((corner.value-cosineSolution(-h,t,1).value)/h,-a/t,1e-6);
});
