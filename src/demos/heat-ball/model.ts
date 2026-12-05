export const initialRatio=Math.exp(-1),clamp=(v:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,v));
export function depth(r:number){if(!Number.isFinite(r)||r<=0)throw new RangeError('Positive radius required');return r*r/(4*Math.PI);}
export function section(r:number,t:number,l:number){
  const T=depth(r);if(!Number.isFinite(t)||!Number.isFinite(l)||l<0||l>1)throw new RangeError('Invalid slice');
  const age=T*l,b=l===0||l===1?0:Math.sqrt(2*T*l*(-Math.log(l)));
  return {T,age,time:t-age,b,valid:b>0,
    plainSlice:b>0?b*b/3+2*(t-age):null,weightedSlice:b>0?3*b*b/5+2*(t-age):null};
}
/** Weight relative to the interior limit at the boundary of this ONE noncollapsed slice. */
export function relativeWeight(y:number,b:number){
  if(!Number.isFinite(y)||!Number.isFinite(b)||b<=0||Math.abs(y)>b)return null;
  return (y/b)**2;
}
/** Closed moments of u(y,s)=y²+2s over the one-dimensional backward heat ball. */
export function averages(r:number,t:number){
  if(!Number.isFinite(t))throw new RangeError('finite time required');
  const T=depth(r),target=2*t,deficit=(8/5)*T*(3/5)**1.5;
  return {T,target,mass:1,weighted:target,plain:target-deficit,deficit};
}
