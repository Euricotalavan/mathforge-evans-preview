import assert from 'node:assert/strict';import {test} from 'node:test';
import {kernel,enclosed,diffusionFront} from './model';
test('four times older doubles width and halves amplitude, and preserves similarity density',()=>{
 for(const x of [-2,-.321,0,1.23,9])assert.ok(Math.abs(2*kernel(2*x,2)-kernel(x,.5))<1e-14);
 assert.equal(diffusionFront(2),2*diffusionFront(.5));
 assert.ok(kernel(4,.25)>0);
});
test('mass integral bounds include independently known standard normal central masses',()=>{
 for(const t of [.25,.5,1,3.5]){
  const r=diffusionFront(t);
  for(const [k,v] of [[1,.6826894921370859],[2,.9544997361036416]]){
   const a=enclosed(t,k*r);assert.ok(Math.abs(a.mass-v)<=a.error);
  }
  const a=enclosed(t,0);assert.equal(a.mass,0);assert.equal(a.error,0);
 }
});
