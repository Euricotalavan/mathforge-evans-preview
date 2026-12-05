export type Family='fixed'|'shift';
export const startingAmplitude=.25,referenceEnergy=-1/6;
const pi=Math.PI;
function finite(n:number){if(!Number.isFinite(n))throw new RangeError('Finite value required');}
export function amplitude(s:number){finite(s);return Math.max(-.5,Math.min(.5,s));}
function domain(x:number){finite(x);if(x<0||x>1)throw new RangeError('x must belong to [0,1]');}
export function equilibrium(x:number){domain(x);return x*(1-x);}
export function trial(mode:Family,x:number,s:number){
  const u=equilibrium(x);finite(s);
  // The trace at the endpoints is exactly zero; sin(Math.PI) ≠ 0 numerically.
  return u+s*(mode==='shift'?1:x===0||x===1?0:Math.sin(pi*x));
}
export function slope(mode:Family,x:number,s:number){
  domain(x);finite(s);return 1-2*x+(mode==='fixed'?s*pi*Math.cos(pi*x):0);
}
export function measurement(mode:Family,s:number){
  finite(s);const gap=mode==='fixed'?(pi*s)**2/4:-2*s;
  return {energy:referenceEnergy+gap,gap,admissible:mode==='fixed'||s===0,
    left:trial(mode,0,s),mid:trial(mode,.5,s),right:trial(mode,1,s)};
}
