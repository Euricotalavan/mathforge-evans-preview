export const heatStart=.25, heatEnd=3.5, heatExtent=4;
export function kernel(x:number,t:number){return Math.exp(-x*x/(4*t))/Math.sqrt(4*Math.PI*t);}
export function diffusionFront(t:number){return Math.sqrt(2*t);}
/** Symmetric composite midpoint quadrature on [-r,r]. For t>0, |K''|<=K(0,t)/(2t):
 * |(y-1)e^(-y/2)|<=1 for y=x²/(2t)>=0. Thus the generic midpoint error bound is rigorous. */
export function enclosed(t:number,r:number,n=512){
 const step=2*r/n;
 let sum=0;
 for(let i=0;i<n;i++)sum+=kernel(-r+(i+.5)*step,t);
 return {mass:sum*step,error:(2*r)*step*step*kernel(0,t)/(48*t)};
}
