/** Dirichlet modes on (0,1). The energy is the full squared L² norm (not half of it). */
export type Modes='one'|'two';
export type WaveNumber=1|2;
export const endTime=.3, epsilon=1e-5, lambda=Math.PI**2;
export const clampTime=(t:number)=>Math.min(endTime,Math.max(0,t));
function time(t:number){if(!Number.isFinite(t)||t<0||t>endTime)throw new RangeError('Time outside the experiment');}
export function field(x:number,t:number,mode:Modes){
  time(t);return Math.exp(-lambda*t)*Math.sin(Math.PI*x)+(mode==='two'?.7*Math.exp(-4*lambda*t)*Math.sin(2*Math.PI*x):0);
}
export function energy(t:number,mode:Modes){
  time(t);
  const a=.5*Math.exp(-2*lambda*t), b=mode==='two'?.245*Math.exp(-8*lambda*t):0,E=a+b;
  return {E,slope:-2*lambda*(a+4*b),second:4*lambda**2*(a+16*b),log:Math.log(E),
    // Variance of the two log slopes, avoids subtracting almost equal large numbers.
    curvature:36*lambda**2*(a/E)*(b/E)};
}
export function chord(t:number,mode:Modes){
  time(t);const s=t/endTime;
  return (1-s)*energy(0,mode).log+s*energy(endTime,mode).log;
}
export function noise(t:number,k:WaveNumber){
  time(t);const gain=Math.exp(lambda*k*k*t);return {gain,initial:epsilon*gain,terminal:epsilon};
}
export const fmt=(x:number)=>x===0?'0':Number(x.toPrecision(9)).toString();
