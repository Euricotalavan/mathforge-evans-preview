import test from 'node:test';
import assert from 'node:assert/strict';
import {migrateStudy} from './study.js';

test('legacy whole-question completion and hint depth become history without copying individual steps',()=>{
  const old={status:{5:'done',17:'review'},steps:{5:4,17:2},last:{topic:'problems-laplace',id:'q5'}};
  const initial=migrateStudy(old,['5','17']);
  assert.equal(initial.schema,2);
  assert.deepEqual(initial.legacyParts,{5:{status:'done',steps:4},17:{status:'review',steps:2}});
  assert.deepEqual(initial.status,old.status);
  assert.deepEqual(initial.steps,old.steps);
  initial.status['q5-c']='review';
  initial.steps['q5-c']=2;
  initial.status[5]='thinking';
  const reload=migrateStudy(JSON.parse(JSON.stringify(initial)),['5','17']);
  assert.equal(reload.legacyParts[5].status,'done');
  assert.equal(reload.status['q5-c'],'review');
  assert.equal(reload.steps['q5-c'],2);
  assert.equal(reload.steps['q5-d'],undefined);
  assert.deepEqual(reload.last,old.last);
});

test('a new history has no invented status and other state keeps its keys',()=>{
  const current={status:{'q5-c':'done'},steps:{'q5-c':1},last:null,tag:'preserved'};
  assert.deepEqual(migrateStudy(current,[]),{...current,legacyParts:{}});
  assert.deepEqual(migrateStudy(null,['5']).legacyParts,{5:{status:'',steps:0}});
});
