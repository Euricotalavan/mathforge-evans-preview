import test from 'node:test';import assert from 'node:assert/strict';
import {contribution,curvature,field,height,initialS1,initialS2,origin,rod} from './model';
const near=(x:number,y:number,t=1e-9)=>assert.ok(Math.abs(x-y)<t,`${x} vs ${y}`);
test('steady interpolation attains both endpoints, flux is signed and independent of the probe',()=>{
  for(const [L,R] of [[1,0],[0,1],[.7,.7],[.14,.83]]){
    near(rod(L,R,0).T,L);near(rod(L,R,1).T,R);for(const x of [.1,.37,.58,.91]){const h=.01;
      const slope=(rod(L,R,x+h).T-rod(L,R,x-h).T)/(2*h);near(rod(L,R,x).flux,-slope);
      near((rod(L,R,x+h).T+rod(L,R,x-h).T-2*rod(L,R,x).T)/(h*h),0);}
  }
});
test('orthogonal curvatures, not visual flatness, control the Laplacian',()=>{
  for(const a of [-2,-1,-.37,0,.38,1,2])for(const [x,y] of [[0,0],[.4,-.6]]){const h=.005,c=curvature(a),u=height(x,y,a);
    near((height(x+h,y,a)+height(x-h,y,a)-2*u)/(h*h),c.dxx);
    near((height(x,y+h,a)+height(x,y-h,a)-2*u)/(h*h),c.dyy);near(c.lap,c.dxx+c.dyy);}
  assert.equal(curvature(-1).lap,0);near(height(1,0,-1),1);near(height(0,1,-1),-1);
});
test('3D inverse distance on a plane; opposite and equal source cases; separate the two terms',()=>{
  const f=field(initialS1,initialS2,origin);near(f.first!,1/(4*Math.PI));near(f.second!,-1/(4*Math.PI));assert.equal(f.sum,0);
  near(contribution({...origin,q:2},{x:.6,y:.8})!,2/(4*Math.PI));near(contribution({...origin,q:2},{x:1.2,y:1.6})!,1/(4*Math.PI));
  assert.equal(field(initialS1,initialS2,initialS1).sum,null);assert.equal(contribution({...initialS1,q:0},initialS1),0);
  assert.equal(field(initialS1,{...initialS1,q:-1},initialS1).removable,true);
  assert.equal(field(initialS1,{...initialS1,q:-.5},initialS1).removable,false);
  near(field({...initialS1,q:0},initialS2,initialS1).sum!,-1/(8*Math.PI));
  assert.ok(contribution(initialS1,{x:-1+1e-8,y:0})!>1000000);
});
