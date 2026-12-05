export type Mode='free'|'early'|'collar';
export const tMin=.0005,tMax=.05,earlyAge=.01,collarD=.45,dMax=.8;
export const clamp=(z:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,z));
export function select(mode:Mode,d:number,t:number){if(!Number.isFinite(d)||!Number.isFinite(t))throw new RangeError('Finite distance and age required');
  return {d:clamp(d,mode==='collar'?collarD:0,dMax),t:mode==='early'?clamp(t,earlyAge,tMax):t<=tMin/2?0:clamp(t,tMin,tMax)};}
export function sample(d:number,t:number){
  if(!Number.isFinite(d)||!Number.isFinite(t)||d<0||d>dMax||t!==0&&(t<tMin||t>tMax))throw new RangeError('Point outside lab');
  if(t===0)return d===0?{kind:'pole' as const,phi:null,dxx:null,logabs:null,sign:null}:{kind:'extension' as const,phi:0,dxx:0,logabs:null,sign:0};
  const z=d*d/(4*t),lp=-.5*Math.log(4*Math.PI*t)-z,phi=Math.exp(lp),diff=d-Math.sqrt(2*t);
  // Factor the curvature so the representable crossover d=√(2τ) is exactly zero.
  if(diff===0)return {kind:'regular' as const,phi,dxx:0,logabs:null,sign:0};
  const ln=lp+Math.log(Math.abs(diff))+Math.log(d+Math.sqrt(2*t))-Math.log(4)-2*Math.log(t);
  const sign=diff<0?-1:1;return {kind:'regular' as const,phi,dxx:sign*Math.exp(ln),logabs:ln/Math.LN10,sign};
}
export const fmt=(v:number|null)=>v===null?'奇異':v===0?'0':Math.abs(v)<.001||Math.abs(v)>=1e4?v.toExponential(6):v.toPrecision(7);
