import test from 'node:test';
import assert from 'node:assert/strict';
import {initial,kernel,place,solution,tent,windowWeights} from './model';
const near=(x:number,y:number,t=2e-10)=>assert.ok(Math.abs(x-y)<t,`${x} vs ${y}`);
const pi=Math.PI;
function simpson(f:(s:number)=>number,l:number,r:number,N=2048){
  const step=(r-l)/N;let sum=f(l)+f(r);for(let i=1;i<N;i++)sum+=(i%2?4:2)*f(l+step*i);return sum*step/3;
}
test('origin example, bounded peak, nonunit density',()=>{
  near(solution(initial),.5-Math.log(2)/pi);near(kernel(0,initial),1/pi);
  near(kernel(1.5,{a:1.5,h:.125}),8/pi);near(windowWeights(1,.5).inside,2*Math.atan(.5)/pi);
});
test('moving and enlarging a fixed physical window: measured weight and entire omitted tail',()=>{
  for(const h of [.125,.3,1,1.5])for(const a of [-1.5,-.6,0,.3,1.5])for(const d of [.125,.5,1.5]){
    const w=windowWeights(h,d),x={a,h};near(w.inside,simpson(s=>kernel(s,x),a-d,a+d));
    near(w.inside+w.outside,1);assert.ok(w.inside<windowWeights(h,2*d).inside);
    assert.ok(w.inside>windowWeights(2*h,d).inside);near(kernel(a+d,x),kernel(a-d,x));
  }
});
test('tent integral independently from 2 piecewise Simpson quadratures',()=>{
  for(const h of [.125,.47,1,1.5])for(const a of [-1.5,-1,-.5,0,.5,1,1.5]){
    const x={a,h},f=(s:number)=>tent(s)*kernel(s,x),u=solution(x);
    near(u,simpson(f,-1,0)+simpson(f,0,1));assert.ok(u>0&&u<1);near(u,solution({a:-a,h}));
  }
});
test('harmonicity independently via a 5-point Laplacian and exact boundary trace',()=>{
  for(const [a,h] of [[0,1],[-.8,.4],[.65,.6],[1.4,.8]]){const k=.0002;
    const lap=(solution({a:a+k,h})+solution({a:a-k,h})+solution({a,h:h+k})+solution({a,h:h-k})-4*solution({a,h}))/(k*k);near(lap,0,5e-7);
  }
  for(const a of [-1.5,-1,-.5,0,.3,1,1.5]){near(solution({a,h:0}),tent(a));
    assert.ok(Math.abs(solution({a:a+1e-5,h:.00001})-tent(a))<.0002);}
  assert.throws(()=>kernel(1,{a:0,h:0}));assert.throws(()=>windowWeights(0,.5));assert.throws(()=>solution({a:1,h:-1}));
});
test('UI domain handles boundary mode and finite graph minimum height separately',()=>{
  assert.deepEqual(place(-2,-1),{a:-1.5,h:0});assert.deepEqual(place(4,2),{a:1.5,h:1.5});
  assert.equal(place(0,.060).h,0);assert.equal(place(0,.07).h,.125);assert.throws(()=>place(NaN,1));
});
