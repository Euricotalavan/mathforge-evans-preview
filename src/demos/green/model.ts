export type Point={x:number;y:number};
export const initX:Point={x:.5,y:0},initY:Point={x:-.5,y:0},maxRadius=.8;
const pi=Math.PI;
export const deg=(a:number)=>((Math.round(a)%360)+360)%360;
export function placed(x:number,y:number):Point {
  if(!Number.isFinite(x)||!Number.isFinite(y))throw new RangeError('Finite point required.');
  const r=Math.hypot(x,y);return r>maxRadius?{x:maxRadius*x/r,y:maxRadius*y/r}:{x,y};
}
function interior(q:Point){if(!Number.isFinite(q.x)||!Number.isFinite(q.y)||q.x*q.x+q.y*q.y>=1)throw new RangeError('Interior point required.');}
/** Unit circle arclength is dθ (θ in radians). */
export function wall(q:Point,theta:number){
  interior(q);if(!Number.isFinite(theta))throw new RangeError('Finite boundary angle required.');
  const c=Math.cos(theta),s=Math.sin(theta),d=(c-q.x)**2+(s-q.y)**2;
  return {g:c,P:(1-q.x*q.x-q.y*q.y)/(2*pi*d)};
}
/** Continuous boundary phase of (e^{it}−q)/(1−conj(q)e^{it}), without
 * wrapping around ±π. Its derivative is exactly 2πP(q,e^{it}). */
function phase(q:Point,t:number){
  const c=Math.cos(t),s=Math.sin(t);
  return t+2*Math.atan2(q.x*s-q.y*c,1-q.x*c-q.y*s);
}
export function arcMass(q:Point,theta:number,width=pi/3){
  interior(q);if(!Number.isFinite(theta)||!Number.isFinite(width)||width<0||width>2*pi)throw new RangeError('Arc width must be in [0,2π].');
  return (phase(q,theta+width/2)-phase(q,theta-width/2))/(2*pi);
}
export function representation(q:Point,F:number){
  interior(q);if(!Number.isFinite(F))throw new RangeError('Finite source required.');
  const boundary=q.x,source=F*(1-q.x*q.x-q.y*q.y)/4;
  return {boundary,source,total:boundary+source};
}
/** Symmetric and numerically stable equivalent of log(|1−conj(x)y|/|x−y|)/(2π).
 * The diagonal is a genuine pole, never regularized or assigned a finite value.
 */
export function diskGreen(x:Point,y:Point):number|null{
  interior(x);interior(y);
  const d=Math.hypot(x.x-y.x,x.y-y.y);
  if(d===0)return null;
  const f=(1-x.x*x.x-x.y*x.y)*(1-y.x*y.x-y.y*y.y);
  // log-sum-exp form also works when a tiny nonzero separation squares to zero.
  const l=Math.log(f)-2*Math.log(d);
  return (Math.max(l,0)+Math.log1p(Math.exp(-Math.abs(l))))/(4*pi);
}
