import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {waveState,waveCandidates,waveShockMinima,waveTimeFromDecimal} from '../../src/lessons/problems-three/model.js';

const v29='78e1b47b766ff0cfba4fded54cdcc919fe29a2c8';
const source='src/lessons/problems-three/model.js';
const old=await import('data:text/javascript;base64,'+
  execFileSync('git',['show',v29+':'+source]).toString('base64'));
const T=6+4*Math.sqrt(2),h=1e-7;
const labels=['T1−h','T1','T1+h','T2−h','T2','T2+h','T3−h','T3','T3+h'];
const times=[1-h,1,1+h,2-h,2,2+h,T-h,T,T+h];
const lock=['right','right','right','left','left','left','right','joined','joined'];
const expectations=[[h,2-h],[0,2],[0,2*Math.sqrt(1+h)],
  [-2+h/2,-h/2],[-2,0],[-Math.sqrt(2*(2+h)),0],
  [0,2*Math.sqrt(T-h)],[-2-2*Math.sqrt(2),0,4+2*Math.sqrt(2)],
  [1-(T+h)/2,1+(T+h)/2]];
const starts=entries=>entries.map(({y})=>y);
const close=(a,b,tolerance=1e-12)=>assert.ok(Math.abs(a-b)<=tolerance,a+' vs '+b);
const rows=times.map((t,i)=>{
  const current=waveShockMinima(t,lock[i],{exactMerger:i===7});
  const historic=old.waveState(t);
  assert.deepEqual(historic.fronts,waveState(t).fronts);
  assert.deepEqual(historic.edges,waveState(t).edges);
  assert.equal(historic.stage,waveState(t).stage);
  for(const x of [-2,0,1,2,8])assert.equal(historic.state(x),waveState(t).state(x));
  const x=historic.fronts.find(f=>f.id===lock[i]).x;
  const before=starts(old.waveCandidates(x,t).active);
  const after=starts(current.minimizers),near=starts(current.nearOnly);
  assert.equal(after.length,expectations[i].length);
  after.forEach((y,j)=>close(y,expectations[i][j]));
  assert.deepEqual(near,i===0||i===3?[0]:[]);
  return {case:labels[i],t,lock:lock[i],x,v29Unqualified:before,v31Analytic:after,
    v31NearOnly:near,projections:current.candidates,analyticNonminimumGap:
      i===0?h*h/(2*t):i===3?(h/2)**2/(2*t):null};
});
assert.deepEqual(rows[0].v29Unqualified.slice(0,1),[0]);
assert.deepEqual(rows[3].v29Unqualified.slice(-1),[0]);
const rounded=waveShockMinima(Number('11.65685424949238'),'joined');
assert.equal(rounded.minimizers,null);
const unlocked=waveCandidates(2+2e-14,1);
assert.ok(unlocked.near.length>1&&!('minimizers' in unlocked));

// Exact positive gaps for decimal literals more precise than their Number.
const D=10n**17n;
const inputPrecision=[
  ['0.99999999999999999','right',0,2n*D*(D-1n)],
  ['1.00000000000000001','right',0,null],
  ['1.99999999999999999','left',1,8n*D*(2n*D-1n)],
  ['2.00000000000000001','left',1,null],
].map(([raw,lock,event,denominator])=>{
  const input=waveTimeFromDecimal(raw);
  assert.deepEqual(input,{time:event+1,exactEvent:-1,roundedEvent:event});
  const outcome=waveShockMinima(input.time,lock,{roundedEvent:input.roundedEvent>=0});
  assert.equal(outcome.minimizers,null);
  return {raw,lock,...input,analyticsCertified:false,numerical:starts(outcome.nearOnly),
    exactGapForEarlierLiteral:denominator===null?null:'1/'+denominator.toString()};
});
for(const [raw,event] of [['1.0',0],['.1e1',0],['2e0',1],['0002.00',1]]){
  assert.deepEqual(waveTimeFromDecimal(raw),{time:event+1,exactEvent:event,roundedEvent:-1});
}

// Independent numerical spot checks of the half-space integrals in the text.
// B and B' are smooth flat bumps; β(t)=B(2t−1), ρ(z)=B(z)/B(0).
const B=z=>Math.abs(z)<1?Math.exp(-1/(1-z*z)):0;
const Bd=z=>Math.abs(z)<1?B(z)*(-2*z)/(1-z*z)**2:0;
const beta=t=>B(2*t-1),dbeta=t=>2*Bd(2*t-1);
const rho=z=>B(z)/B(0),drho=z=>Bd(z)/B(0);
const mid=(fn,a,b,n)=>Array.from({length:n},(_,k)=>fn(a+(k+.5)*(b-a)/n))
  .reduce((sum,v)=>sum+v,0)*(b-a)/n;
const moving=[];
for(const minus of [false,true]){
  const time=t=>beta(t-1)-(minus?beta(t-3):0);
  const dt=t=>dbeta(t-1)-(minus?dbeta(t-3):0);
  const I=mid(time,1,4,1200);
  const sx=mid(t=>mid(z=>time(t)*drho(z),-1,0,480),1,4,1200);
  const weak=mid(t=>mid(z=>dt(t)*rho(z)-time(t)*drho(z)/2,-1,0,480),1,4,1200);
  const temporal=-sx/2,flux=sx/2;
  if(minus){
    assert.ok(time(1.5)>0&&time(3.5)<0);
    [I,temporal,flux,weak].forEach(v=>close(v,0));
  }else{
    assert.ok(I>0&&temporal<0&&flux>0);
    close(temporal,-I/2,3e-7);close(flux,I/2,3e-7);close(weak,-I/2,3e-7);
  }
  moving.push({test:minus?'opposite equal shifts':'nonnegative single bump',I,temporal,flux,
    weakTemporal:weak,initial:0,weakSum:weak+flux});
}
console.log(JSON.stringify({v29,h,rows,roundedDecimal:{certified:rounded.minimizers,
  numerical:starts(rounded.nearOnly)},arbitraryCoordinate:{x:2+2e-14,numerical:starts(unlocked.near)},
  inputPrecision,moving,quadrature:'midpoint check, not an exact evaluation or a numerical proof'},null,2));
