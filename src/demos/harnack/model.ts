export const defaultA=.6;
export const u=(x:number)=>1+x;
export function setDomain(a:number){
  if(!Number.isFinite(a))throw new RangeError('Finite domain control required.');
  return Math.round(20*Math.min(.8,Math.max(.3,a)))/20;
}
export function chain(a:number) {
  if(!Number.isFinite(a)||a<.3||a>.8||Math.abs(a*20-Math.round(a*20))>1e-10)
    throw new RangeError('Choose a=0.30…0.80 in increments of 0.05.');
  const twentieths=Math.round(20*a), m=Math.ceil(4*twentieths/(20-twentieths));
  const r=(1-a)/4,P=-a/2,Q=a/2,d=a/m,nodes=Array.from({length:m+1},(_,i)=>P+i*d);
  return {a,r,P,Q,d,m,nodes,pointRatio:u(Q)/u(P),chainBound:4**m,regionRatio:(1+a)/(1-a)};
}
export function shot(a:number,t:number){
  const c=chain(a);if(!Number.isFinite(t))throw new RangeError('Finite scene position required.');
  const time=Math.min(c.m,Math.max(0,t)),j=Math.min(time,c.m-1),whole=time===c.m;
  const x=c.P+c.d*j,y=x+c.d,blend=Math.max(0,time-(c.m-1));
  // Smooth camera ease-in/out. The algebraic disks ALWAYS retain their true
  // physical radii, including non-integer transitions between proof frames.
  const mix=blend*blend*(3-2*blend),camera=(x+y)/2*(1-mix),scale=30/c.r*(1-mix)+103*mix;
  const bigArea=Math.PI*(2*c.r)**2,smallArea=Math.PI*c.r*c.r;
  return {...c,t:time,x,y,blend,camera,scale,whole,stepIndex:Math.min(c.m-1,Math.floor(time)),
    ux:u(x),uy:u(y),pairRatio:u(y)/u(x),bigIntegral:bigArea*u(x),smallIntegral:smallArea*u(y),
    margin:c.r-c.d};
}
