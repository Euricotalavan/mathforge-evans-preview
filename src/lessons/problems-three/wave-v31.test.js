import assert from 'node:assert/strict';
import {test} from 'node:test';
import {collision,waveState,waveCandidates,waveShockMinima,waveTimeFromDecimal} from './model.js';

const e=1e-7,T=6+4*Math.sqrt(2);
const cases=[
  [1-e,'right',[e,2-e],[0]], [1,'right',[0,2],[]],
  [1+e,'right',[0,2*Math.sqrt(1+e)],[]],
  [2-e,'left',[-2+e/2,-e/2],[0]], [2,'left',[-2,0],[]],
  [2+e,'left',[-Math.sqrt(2*(2+e)),0],[]],
  [T-e,'right',[0,2*Math.sqrt(T-e)],[]],
  [T,'joined',[-2-2*Math.sqrt(2),0,4+2*Math.sqrt(2)],[]],
  [T+e,'joined',[1-(T+e)/2,1+(T+e)/2],[]],
];
const starts=rows=>rows.map(({y})=>y);
const H=y=>y<=-1?y+1:y<=0?0:y<=1?2*y:2;
const close=(a,b,tol=5e-13)=>assert.ok(Math.abs(a-b)<=tol,a+' vs '+b);
function equalStarts(rows,expected){
  assert.equal(rows.length,expected.length);
  assert.equal(new Set(starts(rows)).size,rows.length);
  starts(rows).forEach((y,i)=>close(y,expected[i]));
}

test('V31 Q20: all nine event neighborhoods have the analytically distinct locked-shock minima',()=>{
  for(const [t,id,expected,nearOnly] of cases){
    const z=waveShockMinima(t,id,{exactMerger:t===T});
    assert.ok(z,t+' '+id);
    equalStarts(z.minimizers,expected);
    equalStarts(z.nearOnly,nearOnly);
    for(const {y,cost} of z.minimizers)close(cost,H(y)+(z.front.x-y)**2/(2*t));
    for(const {cost} of z.minimizers)close(cost,z.value);
    const u=z.minimizers.map(row=>row.u);
    close(u[0],z.front.l);
    close(u.at(-1),z.front.r);
  }
  const right=waveShockMinima(1,'right'),left=waveShockMinima(2,'left');
  for(const z of [right,left]){
    assert.equal(z.candidates[1].y,0);
    assert.equal(z.candidates[2].y,0);
    assert.equal(starts(z.minimizers).filter(y=>y===0).length,1);
  }
});

test('V31 Q20: near gaps are strictly positive even when below the numerical tolerance',()=>{
  const right=waveShockMinima(1-e,'right');
  const left=waveShockMinima(2-e,'left');
  const rightGap=e**2/(2*(1-e));
  const leftGap=(e/2)**2/(2*(2-e));
  for(const [z,gap] of [[right,rightGap],[left,leftGap]]){
    assert.ok(gap>0&&gap<1e-14);
    assert.deepEqual(starts(z.nearOnly),[0]);
    assert.ok(!starts(z.minimizers).includes(0));
    assert.ok(z.candidates[1].y===0||z.candidates[2].y===0);
  }
  const x=2+2e-14,free=waveCandidates(x,1);
  assert.ok(x>2&&2*x-2>2);
  assert.ok(free.near.length>1,'numerical candidates need not truly tie');
  assert.equal('minimizers' in free,false,'no equality certificate for arbitrary coordinates');
});

test('V31 Q20: the rounded decimal and symbolic merger have different evidence',()=>{
  const typed=Number('11.65685424949238');
  assert.equal(typed,collision);
  const numeric=waveShockMinima(typed,'joined');
  assert.equal(numeric.minimizers,null);
  equalStarts(numeric.nearOnly,[-2-2*Math.sqrt(2),0,4+2*Math.sqrt(2)]);
  assert.equal(waveShockMinima(collision,'left',{exactMerger:true}),null);
  assert.equal(waveShockMinima(collision,'right',{exactMerger:true}),null);
  assert.equal(waveShockMinima(collision,'joined',{exactMerger:true}).minimizers.length,3);
  assert.equal(waveShockMinima(collision-e,'joined',{exactMerger:true}),null);
  assert.equal(waveShockMinima(collision+e,'joined',{exactMerger:true}).minimizers.length,2);
});

test('V31 Q20: both shocks before the merger and the long-time lock remain exact',()=>{
  for(const t of [1e-8,.23,1-e,1,1+e,2-e,2,2+e,8,T-e,T+e,12,40,1e9]){
    for(const f of waveState(t).fronts){
      const z=waveShockMinima(t,f.id);
      assert.deepEqual(z.front,f);
      assert.equal(z.minimizers.length,2);
      z.minimizers.forEach(({cost})=>close(cost,z.value,1e-6));
    }
  }
});

test('V31 decimal time: exactly equal input is certified independent of decimal spelling',()=>{
  for(const [i,spellings] of [
    [0,['1','1.0','0001.000','0.10e1','10e-1','.1E+01']],
    [1,['2','2.000','2e0','000.20e1','20e-1','.02E+2']],
  ]){
    for(const raw of spellings)assert.deepEqual(waveTimeFromDecimal(raw),
      {time:i+1,exactEvent:i,roundedEvent:-1});
  }
  for(const raw of ['0','0x1','Infinity','1e-9','1e10','1e','']){
    assert.equal(waveTimeFromDecimal(raw),null);
  }
});

test('V31 decimal time: neither side of a rounded entry supplies event provenance',()=>{
  const aliases=[
    ['0.99999999999999999',1,'right'],['1.00000000000000001',1,'right'],
    ['1.99999999999999999',2,'left'],['2.00000000000000001',2,'left'],
    ['11.65685424949238',T,'joined'],
  ];
  for(const [raw,time,id] of aliases){
    const event=id==='right'?0:id==='left'?1:2;
    const selection=waveTimeFromDecimal(raw);
    assert.deepEqual(selection,{time,exactEvent:-1,roundedEvent:event});
    const z=waveShockMinima(time,id,{roundedEvent:selection.roundedEvent>=0});
    assert.equal(z.minimizers,null);
    assert.equal(z.nearOnly.length,id==='joined'?3:2);
  }
  for(const raw of ['0.9999999999999999','1.0000000000000002',
      '1.9999999999999998','2.0000000000000004',String(T-1e-7),String(T+1e-7)]){
    assert.deepEqual(waveTimeFromDecimal(raw),{time:Number(raw),exactEvent:-1,roundedEvent:-1});
  }
});
