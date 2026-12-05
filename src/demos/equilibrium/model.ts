export type Point={x:number;y:number};
export type Source=Point&{q:number};
export const initialS1:Source={x:-1,y:0,q:1},initialS2:Source={x:1,y:0,q:-1},origin:Point={x:0,y:0};
export function bound(v:number,lo:number,hi:number){if(!Number.isFinite(v))throw new RangeError('finite value required');return Math.max(lo,Math.min(hi,v));}
export function rod(L:number,R:number,x:number){if(![L,R,x].every(Number.isFinite)||x<0||x>1)throw new RangeError('invalid rod point');
  return {T:(1-x)*L+x*R,flux:L-R};}
export function height(x:number,y:number,a:number){return x*x+a*y*y;}
export function curvature(a:number){if(!Number.isFinite(a))throw new RangeError('finite curvature required');return {dxx:2,dyy:2*a,lap:2+2*a};}
/** A plane sample of a genuinely 3D Newton potential: all z=0. */
export function contribution(s:Source,p:Point){
  if(![s.x,s.y,s.q,p.x,p.y].every(Number.isFinite))throw new RangeError('finite coordinates/strength required');
  if(s.q===0)return 0;
  const d=Math.hypot(p.x-s.x,p.y-s.y);return d===0?null:s.q/(4*Math.PI*d);
}
export function field(one:Source,two:Source,p:Point){
  const first=contribution(one,p),second=contribution(two,p);
  // Only after combining coincident opposite sources does the field have a removable extension.
  return {first,second,sum:first===null||second===null?null:first+second,
    removable:first===null&&second===null&&one.q+two.q===0};
}
