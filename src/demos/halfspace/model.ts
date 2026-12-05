export type Probe={a:number;h:number};
export const initial:Probe={a:0,h:1},initialDelta=.5,hMin=.125;
const pi=Math.PI;
export const clamp=(v:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,v));
const finite=(...v:number[])=>{if(!v.every(Number.isFinite))throw new RangeError('Expected finite parameters');};
export function place(a:number,h:number):Probe{
  finite(a,h);return {a:clamp(a,-1.5,1.5),h:h<=hMin/2?0:clamp(h,hMin,1.5)};
}
export function tent(s:number){finite(s);return Math.max(0,1-Math.abs(s));}
/** Per unit boundary length; no density function exists for the boundary limit. */
export function kernel(s:number,{a,h}:Probe){finite(a,h,s);if(h<=0)throw new RangeError('The kernel is evaluated only at positive height');
  return h/(pi*((s-a)**2+h*h));
}
export function windowWeights(h:number,delta:number){
  finite(h,delta);if(h<=0||delta<=0)throw new RangeError('Positive height and window radius required');
  return {inside:2*Math.atan(delta/h)/pi,outside:2*Math.atan(h/delta)/pi};
}
/** Integrate (m*s+c)*P over [left,right] by elementary antiderivatives. */
function segment(a:number,h:number,left:number,right:number,m:number,c:number){
  const L=left-a,R=right-a;
  return ((m*a+c)*(Math.atan(R/h)-Math.atan(L/h))+m*h*(Math.log(R*R+h*h)-Math.log(L*L+h*h))/2)/pi;
}
export function solution({a,h}:Probe){
  finite(a,h);if(h<0)throw new RangeError('Negative height is outside the domain');
  if(h===0)return tent(a);
  return segment(a,h,-1,0,1,1)+segment(a,h,0,1,-1,1);
}
