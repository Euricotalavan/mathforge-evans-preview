import assert from 'node:assert/strict';
import {test} from 'node:test';
import {pulseChoice,pulseCost} from '../lax-oleinik/model.js';
import {burgersEvolution,nWave,primitive} from '../riemann-problem/model.js';
import {collision,interactionTimes,unboundedShock,unboundedState,waveCandidates,waveState} from './model.js';

function close(actual,expected,tolerance=1e-9){
  assert.ok(Math.abs(actual-expected)<=tolerance,`${actual} differs from ${expected}`);
}

test('the square pulse has two endpoint representatives and zero L1 N-wave error',()=>{
  const t=4,x=Math.sqrt(8),left=pulseChoice(x,t,x),pulse=primitive([[0,1,1]]);
  assert.deepEqual(left.minimizers,[0,x]);
  assert.equal(left.y,0);
  for(const y of left.minimizers)close(pulseCost(x,y,t),1);
  close(left.value,1/Math.sqrt(2));
  close(pulseChoice(x-1e-6,t,x).value,(x-1e-6)/t);
  assert.equal(pulseChoice(x+1e-6,t,x).value,0);
  assert.equal(nWave(x,t,0,2),0);
  for(const time of [2,4,20])close(burgersEvolution(pulse,time).error,0);
});

test('the Q17 analytic profile and both shock traces fit the full fixed plot window',()=>{
  const xMin=-7.5,xMax=7.5,tMax=5,minimum=-2*(5+Math.sqrt(47.5))/3;
  const yMin=Math.floor(minimum)-.5;
  assert.ok(minimum<-7,'the V25 lower plotting bound cuts off the branch');
  close(unboundedState(xMax,tMax),minimum);
  for(let i=0;i<=245;i++){
    const t=.1+.02*i,s=unboundedShock(t);
    assert.ok(xMin<s&&s<xMax);
    assert.equal(unboundedState(s-1e-6,t),0);
    close(unboundedState(s,t),-t);
    assert.ok(unboundedState(s+1e-6,t)<-t);
    close((unboundedShock(t+1e-5)-unboundedShock(t-1e-5))/2e-5,-t/2);
    for(let j=0;j<=30;j++){
      const x=xMin+(xMax-xMin)*j/30,u=unboundedState(x,t);
      assert.ok(u>=yMin&&u<=0);
      if(x>s)close(t*u+3*u*u/4,x);
    }
  }
});

test('Q20 event profiles and all coincident optimizer costs agree before, at, and after all three events',()=>{
  const h=1e-5;
  const initialPrimitive=y=>y<=-1?y+1:y<=0?0:y<=1?2*y:2;
  const fronts=[['right','right','right'],['left','left','left'],['right','joined','joined']];
  const stages=[[1,2,2],[2,3,3],[3,4,4]];
  for(const [i,event] of interactionTimes.entries()){
    for(const [j,t] of [event-h,event,event+h].entries()){
      const wave=waveState(t),front=wave.fronts.find(f=>f.id===fronts[i][j]);
      assert.equal(wave.stage,stages[i][j]);
      assert.ok(front);
      for(const x of wave.edges.slice(1).map((end,k)=>(wave.edges[k]+end)/2)){
        for(const {u} of waveCandidates(x,t).near)close(u,wave.state(x));
      }
      for(const {x,l,r} of wave.fronts){
        assert.ok(l>r);
        const {near:active,value}=waveCandidates(x,t);
        assert.equal(active.length,(i===2&&j===1)?3:2);
        assert.ok(active.some(({u})=>Math.abs(u-l)<1e-9));
        assert.ok(active.some(({u})=>Math.abs(u-r)<1e-9));
        for(const {y,cost} of active){
          close(cost,initialPrimitive(y)+(x-y)**2/(2*t));
          close(cost,value);
        }
      }
    }
  }
  const first=waveState(1).fronts.find(f=>f.id==='right');
  assert.deepEqual(first,{id:'right',x:2,l:2,r:0});
  const second=waveState(2).fronts.find(f=>f.id==='left');
  assert.deepEqual(second,{id:'left',x:0,l:1,r:0});
  const merger=waveState(collision).fronts[0];
  close(merger.x,4+2*Math.sqrt(2));
  close((merger.l+merger.r)/2,.5);
  const {near:active}=waveCandidates(merger.x,collision);
  for(const [i,y] of [merger.x-collision,0,merger.x].entries())close(active[i].y,y);
  assert.equal(waveState(collision+h).fronts.length,1);
  close(waveState(collision+h).fronts[0].x,merger.x+h/2);
});
