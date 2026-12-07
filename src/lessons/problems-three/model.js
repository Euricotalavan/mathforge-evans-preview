const clamp=(x,lo,hi)=>Math.max(lo,Math.min(x,hi));

export const collision=6+4*Math.sqrt(2);
export const interactionTimes=[1,2,collision];

export function waveState(t){
  const joined=t>=collision;
  const left=t<2?-1+t/2:t-Math.sqrt(2*t);
  const right=t<1?1+t:2*Math.sqrt(t);
  const merged=1+t/2;
  const fronts=joined?[{id:'joined',x:merged,l:1,r:0}]:[
    {id:'left',x:left,l:1,r:t<=2?0:left/t},
    {id:'right',x:right,l:t<=1?2:right/t,r:0},
  ];
  const state=x=>{
    if(joined)return Number(x<merged);
    if(x<left)return 1;
    if(x>=right||x<0)return 0;
    return Math.min(2,x/t);
  };
  const edges=joined?[merged]:[left,...(t<2?[0]:[]),...(t<1?[2*t]:[]),right];
  return {fronts,state,edges,stage:joined?4:t<1?1:t<2?2:3};
}

// Retain the decimal literal's evidence before treating its double as an event
// time. For mantissa d·10^k and f fractional digits, the exact value is
// d·10^(k+exponent−f). Only d = 1 or 2 and a zero power can be those events.
export function waveTimeFromDecimal(raw){
  const parts=/^\+?(?:(\d+)(?:\.(\d*))?|\.(\d+))(?:e([+-]?\d+))?$/i.exec(raw);
  if(!parts)return null;
  const time=Number(raw);
  if(!Number.isFinite(time)||time<1e-8||time>1e9)return null;
  const event=interactionTimes.indexOf(time);
  const fraction=parts[2]??parts[3]??'';
  const simple=/^0*([12])(0*)$/.exec((parts[1]??'')+fraction);
  const exact=event>=0&&event<2&&simple?.[1]===String(event+1)&&
    Number(parts[4]??'0')===fraction.length-simple[2].length;
  return {time,exactEvent:exact?event:-1,roundedEvent:exact?-1:event};
}

const pieces=[
  {lo:-Infinity,hi:-1,slope:1,offset:1},
  {lo:-1,hi:0,slope:0,offset:0},
  {lo:0,hi:1,slope:2,offset:0},
  {lo:1,hi:Infinity,slope:0,offset:2},
];
const distinctStarts=candidates=>candidates.filter(({y},i)=>
  !candidates.slice(0,i).some(other=>other.y===y));

// Coordinate-only cost enumeration is independent of waveState. Its tolerance
// collects numerically nearby candidates; it cannot establish equality.
export function waveCandidates(x,t){
  const candidates=pieces.map(({lo,hi,slope,offset})=>{
    const y=clamp(x-t*slope,lo,hi);
    const u=(x-y)/t;
    return {y,u,cost:u*(x-y)/2+slope*y+offset};
  });
  const value=Math.min(...candidates.map(({cost})=>cost));
  const tolerance=128*Number.EPSILON*Math.max(1,Math.abs(value),Math.abs(x),t);
  const near=distinctStarts(candidates.filter(({cost})=>Math.abs(cost-value)<=tolerance));
  return {candidates,near,value};
}

// On a named shock, Route B of Q20 identifies the minimizing segments without
// a tolerance. Segment indices 1 and 2 share the same starting point whenever
// the middle branch is at 0. A manual decimal that only rounds to an event
// supplies no certificate at that coordinate; an irrational merger requires
// the exact event control, never a literal decimal of its double.
export function waveShockMinima(t,id,{exactMerger=false,roundedEvent=false}={}){
  const front=waveState(t).fronts.find(({id:frontId})=>id===frontId);
  if(!front)return null;
  const {candidates,near,value}=waveCandidates(front.x,t);
  if(roundedEvent||(t===collision&&!exactMerger))return {front,candidates,minimizers:null,nearOnly:near,value};
  const indices=id==='left'?[0,1]:id==='right'?[t<1?2:1,3]:
    t===collision?[0,1,3]:[0,3];
  const minimizers=distinctStarts(indices.map(i=>candidates[i]));
  const nearOnly=near.filter(({y})=>!minimizers.some(p=>p.y===y));
  return {front,candidates,minimizers,nearOnly,value};
}

export const unboundedShock=t=>-t*t/4;
export const unboundedState=(x,t)=>x<unboundedShock(t)?0:-2*(t+Math.sqrt(3*x+t*t))/3;

export function characteristic(kind,a,s){
  switch(kind){
    case 'a': return {x:a*Math.exp(s), y:Math.exp(s), jacobian:Math.exp(2*s)};
    case 'b': return {x:a*Math.exp(s), y:Math.exp(2*s), jacobian:Math.exp(3*s)};
    default: return {x:a+a*s/2+s*s/2,y:a+s,jacobian:1-(a+s)/2};
  }
}

export function characteristicProbe(x,y){
  if(y===2)return {preimages:x===2?Infinity:0};
  const boundary=1.5+(y-1)**2/2;
  const a=2+(x-boundary)/(1-y/2);
  const domain=x<boundary?'regular':x>boundary?'crosses':'singular-start';
  return {preimages:1,a,s:y-a,domain};
}

export function linearDensity(alpha,beta,t){
  const x=Math.exp(alpha*t),y=Math.exp(beta*t),area=x*y;
  const divergence=alpha+beta,backward=Math.exp(-divergence*t),initialDensity=1;
  const density=initialDensity*backward;
  return {x,y,area,backward,initialDensity,density,divergence};
}

const sets={
  point:[[0,0,0]],
  pair:[[-1,0,0],[1,.3,0]],
  disk:[[0,0,.8]],
  nonconvex:[[-1,0,.6],[1,.2,.5]],
};
export function distanceProbe(kind,x,y){
  const components=sets[kind];
  const solutions=components.map(([a,b,r])=>{
    const norm=Math.hypot(x-a,y-b);
    if(norm<=r)return {d:0,x,y};
    return {d:norm-r,x:a+(x-a)*r/norm,y:b+(y-b)*r/norm};
  });
  const distance=Math.min(...solutions.map(p=>p.d));
  return {distance,components,nearest:solutions.filter(p=>Math.abs(p.d-distance)<1e-12)};
}

export function cosineMinimum(x,t,delta){
  let lo=x-t*delta,hi=x+t*delta;
  // The derivative numerator y-x-tδ sin(y) is strictly increasing on the control domain.
  for(let i=0;i<52;i++){
    const y=(lo+hi)/2;
    if(y-x-t*delta*Math.sin(y)>0)hi=y;
    else lo=y;
  }
  const y=(lo+hi)/2;
  return {y,value:(x-y)**2/(2*t)+delta*Math.cos(y)};
}
