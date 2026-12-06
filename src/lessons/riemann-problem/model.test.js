import {test} from 'node:test';
import assert from 'node:assert/strict';
import {dualState} from '../lax-oleinik/model.js';
import {riemann,candidates,pulseScale,profiles,primitive,nWave,proofBands,burgersEvolution} from './model.js';

const close=(a,b,e=1e-10)=>assert.ok(Math.abs(a-b)<=e,a+' versus '+b);
const laws=[
 {flux:u=>u*u/2,velocity:u=>u,inverse:u=>u},
 {flux:u=>u*u/2+u**4/4,velocity:u=>u+u**3,inverse:v=>dualState(v,'quartic').p},
 {flux:u=>.375*u*u-.4*u,velocity:u=>.75*u-.4,inverse:v=>(v+.4)/.75},
];
test('Riemann direct and Lax–Oleinik agree for shock, fan and equal states for each law',()=>{
 for(const law of laws)for(const [l,r] of [[1.3,-.55],[-.55,1.3],[.6,.6]]){
  const answer=riemann(l,r,law);
  for(const t of [.3,1.27,5]) for(let i=-50;i<=50;i++){
   const x=i*.097;
   if(Math.abs(x/t-answer.speed)<1e-12&&l>r)continue;
   close(answer.state(x/t),candidates(x,t,l,r,law).best.p);
  }
  if(l>r){
   assert.ok(answer.b<answer.speed&&answer.speed<answer.a);
   const {l:L,r:R}=candidates(answer.speed*1.2,1.2,l,r,law);
   close(L.cost,R.cost);
   assert.ok(L.y<0&&R.y>0);
  }
  if(l<r){
   const {a,b}=answer, {l:L,r:R}=candidates((a+b)/2,1,l,r,law);
   close(L.y,0);close(R.y,0);
   for(const [x,z] of [[a-.4,b-a+.7],[a-.4,.5],[b-.02,.8]])
    assert.ok(answer.state(x+z)-answer.state(x)<=z/(law===laws[2]?.75:1)+1e-10);
  }
 }
});
test('the quartic inverse covers the slider speeds to numerical precision',()=>{
 const law=laws[1];
 for(let i=-40;i<=40;i++)close(law.velocity(law.inverse(i/10)),i/10,1e-13);
});
test('pulse norm and width stay exact across decades and drifting coordinates',()=>{
 for(const t of [2,7,32,1024,4096]){
  const w=pulseScale(t,-.4);
  close(w.width*w.peak/2,1);
  close(w.peak*Math.sqrt(t),Math.sqrt(2));
  close(w.edge-w.center,w.width);
  close(nWave(w.width*.7,t,0,2),.7*w.peak);
 }
});
test('the interval model agrees with explicit candidate enumeration, including sign changes',()=>{
 for(const data of [...profiles,[[0,1,1]],[[0,1,0]],[[-2,1,1],[0,2,-1.2]]].map(primitive)){
  for(const t of [1,2,9,256,4096]){
   const result=burgersEvolution(data,t);
   close(result.mass,data.mass,1e-8);
   for(const [x,u,z,v] of result.intervals){
    if(z-x<1e-8)continue;
    const mid=(x+z)/2;
    const point=data.pieces.map(({left,right,slope,offset})=>{
     const y=Math.max(left,Math.min(mid-t*slope,right));
     return {state:(mid-y)/t,cost:(mid-y)**2/(2*t)+slope*y+offset};
    }).sort((a,b)=>a.cost-b.cost)[0];
    close(point.state,(u+v)/2,1e-8);
   }
   if(data.p===0&&data.q===2&&data.mass===1&&t>=2)close(result.error,0,1e-8);
  }
 }
});
test('exact affine L1 distance agrees with refined independent composite midpoint integration',()=>{
 for(const data of profiles.map(primitive)){
  close(data.p,2);close(data.q,3);close(data.mass,.5);
  for(const t of [2,16,256]){
   const {error,bounds}=burgersEvolution(data,t);
   const h=(bounds[1]-bounds[0])/36000;
   let total=0;
   for(let i=0;i<36000;i++){
    const x=bounds[0]+(i+.5)*h;
    const states=data.pieces.map(({left,right,slope,offset})=>{
     const y=Math.max(left,Math.min(x-t*slope,right));
     return {state:(x-y)/t,cost:(x-y)**2/(2*t)+slope*y+offset};
    });
    total+=Math.abs(states.reduce((p,s)=>s.cost<p.cost?s:p).state-nWave(x,t,data.p,data.q))*h;
   }
   close(error,total,5*h);
  }
  assert.ok(burgersEvolution(data,4096).error<burgersEvolution(data,4).error);
 }
});
test('certified quadratic proof bands lie on either side of ideal edges',()=>{
 assert.ok(!proofBands(1,2,2,3,1,3).certified);
 assert.ok(!proofBands(3,2,1,100,1,1).certified);
 for(const t of [100,10000,1e8]){
  const v=proofBands(t,1.5,2,3,1,1.5);
  assert.ok(v.certified);
  assert.ok(v.outside[0]<v.ideal[0]&&v.ideal[0]<v.inside[0]&&v.inside[1]<v.ideal[1]&&v.ideal[1]<v.outside[1]);
  assert.ok(v.inside[0]-v.outside[0]<7&&v.outside[1]-v.inside[1]<7);
 }
});
