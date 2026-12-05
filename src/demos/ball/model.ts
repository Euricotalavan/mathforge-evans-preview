/** Exact 2-D disk example. The observation point is constrained to the positive real radius. */
export const initialBall={R:1,q:.5,degrees:90};
export const surfaceScales=[.5,1,2] as const;
export const wallAngle=(deg:number)=>((deg%360)+360)%360;
export function inversion(R:number,q:number,degrees:number){
 if(!Number.isFinite(R)||R<=0||!Number.isFinite(q)||q<0||q>=1||!Number.isFinite(degrees))throw new RangeError('Positive radius, interior normalized point and finite wall angle required');
 const theta=wallAngle(degrees)*Math.PI/180,c=Math.cos(theta),s=Math.sin(theta),r=q*R;
 const d=R*Math.hypot(c-q,s), scaled=R*Math.hypot(q*c-1,q*s);
 const image=q===0?null:R/q,raw=q===0?null:Math.hypot(R*c-(image as number),R*s);
 const angular=(1-q*q)/(2*Math.PI*((c-q)**2+s*s)),density=angular/R;
 return {R,q,theta,r,c,s,d,scaled,image,raw,density,angular,datum:Math.cos(2*theta),value:q*q};
}
export function angleFrom(dx:number,dy:number,old:number){
 return Math.hypot(dx,dy)<1e-6?old:wallAngle(Math.round(Math.atan2(dy,dx)*180/Math.PI));
}
export function dial(q:number){return Math.max(0,Math.min(.90,Math.round(q*100)/100));}
