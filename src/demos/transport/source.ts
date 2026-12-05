export type End={x:number;t:number};
export const initialEnd:End={x:1.5,t:1};
export const clamp=(v:number,lo:number,hi:number)=>Math.min(hi,Math.max(lo,v));
export function place(x:number,t:number):End{
  if(!Number.isFinite(x)||!Number.isFinite(t))throw new RangeError('Finite endpoint required');
  return {x:clamp(x,-1,2),t:clamp(t,0,2)};
}
export function rate(z:number,on=true){
  return on&&z>0&&z<1?16*(z*(1-z))**2:0;
}
/** Antiderivative H: 16(v³/3−v⁴/2+v⁵/5), v=clamp(z,0,1).
 * Evaluate H(hi)−H(lo) without subtracting nearly equal doubles. On the
 * clipped interval the integrand is quartic: three-node Gauss is exact. */
function addedOn(lo:number,hi:number){
  if(hi<=lo)return 0;
  const m=(lo+hi)/2,w=(hi-lo)/2,k=w*Math.sqrt(3/5);
  return w*(5*rate(m-k)+8*rate(m)+5*rate(m+k))/9;
}
export function readSource(end:End,on:boolean){
  const {x,t}=end;if(!Number.isFinite(x)||!Number.isFinite(t)||t<0)throw new RangeError('Nonnegative time required');
  const a=x-t,initial=Math.exp(-a*a),enter=clamp(-a,0,t),leave=clamp(1-a,0,t);
  const added=on?addedOn(Math.max(a,0),Math.min(x,1)):0;
  return {a,x,t,enter,leave,initial,added,total:initial+added,currentRate:rate(x,on)};
}
/** Step at fixed characteristic label; stop at the plot's draggable endpoint limits. */
export function walk(end:End,dt:number):End{
  if(!Number.isFinite(dt))throw new RangeError('Finite time step required');
  const a=end.x-end.t,t=clamp(end.t+dt,Math.max(0,-1-a),Math.min(2,2-a));
  return {x:clamp(a+t,-1,2),t};
}
