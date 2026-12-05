import {test} from 'node:test';import assert from 'node:assert/strict';
import {inversion,angleFrom,dial} from './model';
const close=(x:number,y:number,tol=2e-10)=>assert.ok(Math.abs(x-y)<tol*Math.max(1,Math.abs(y)),x+' vs '+y);
test('inversion and both wall distances for three radii, including remote dual',()=>{
 for(const R of [.5,1,2])for(const q of [.01,.25,.5,.9])for(let a=0;a<360;a+=13){
  const x=inversion(R,q,a);close(x.r*x.image!,R*R);close(x.raw!*q,x.d);close(x.scaled,x.d);
 }
});
test('center has no finite inverse; correct limiting weight and distance',()=>{
 for(const R of [.5,1,2]){const x=inversion(R,0,127);assert.equal(x.image,null);assert.equal(x.raw,null);close(x.d,R);close(x.scaled,R);close(x.density,1/(2*Math.PI*R));}
});
test('the weight and the boundary data are different: normalize and reproduce the two-lobe datum by quadrature',()=>{
 for(const R of [.5,1,2])for(const q of [0,.25,.5,.8,.9]){
  let mass=0,answer=0;for(let j=0;j<1024;j++){const x=inversion(R,q,j*360/1024),ds=2*Math.PI*R/1024;assert.ok(x.density>0);mass+=x.density*ds;answer+=x.datum*x.density*ds;}
  close(mass,1);close(answer,q*q);
 }
});
test('doubling physical radius does not change angles or output; per-length density halves',()=>{
 const a=inversion(1,.5,90),b=inversion(2,.5,90);close(b.d,2*a.d);close(b.density*2,a.density);close(a.angular,b.angular);close(a.value,b.value);
});
test('excluded boundary is not a finite probe; angle anchoring and clipping',()=>{
 for(const p of [[1,1,0],[0,.5,90],[1,NaN,5]])assert.throws(()=>inversion(...p as [number,number,number]));
 assert.equal(angleFrom(0,0,27),27);assert.equal(angleFrom(0,-1,0),270);assert.equal(dial(2),.9);
});
