export type Probe={r:number;angle:number;order:number};
export const defaults:Probe={r:.5,angle:0,order:2};
const finite=(n:number)=>{if(!Number.isFinite(n))throw new RangeError('Finite coordinate required.');return n;};
export const setR=(r:number)=>Math.min(.9,Math.max(0,Math.round(finite(r)*100)/100));
export const setAngle=(deg:number)=>((Math.round(finite(deg))%360)+360)%360;
export const setOrder=(n:number)=>Math.min(20,Math.max(0,Math.round(finite(n))));
export function fromCartesian(x:number,y:number,previousAngle:number) {
  finite(x);finite(y);const r=setR(Math.hypot(x,y));
  return {r,angle:r===0?setAngle(previousAngle):setAngle(Math.atan2(y,x)*180/Math.PI)};
}
/** Use exact elementary cosines for integer multiples of 60°/90° (especially
 * the real-part cancellation example); do not round away other small remainders. */
function cosDeg(a:number){
  const d=((a%360)+360)%360;
  if(d%60===0)return [1,.5,-.5,-1,-.5,.5][d/60];
  if(d===90||d===270)return 0;
  return Math.cos(d*Math.PI/180);
}
export function taylor({r,angle,order}:Probe) {
  if(!Number.isFinite(r)||r<0||r>.9||!Number.isInteger(angle)||angle<0||angle>=360||
      !Number.isInteger(order)||order<0||order>20)throw new RangeError('Invalid probe or Taylor order.');
  const c=cosDeg(angle),den=(1-r)**2+2*r*(1-c),exact=(1-r*c)/den;
  let approx=0,comp=0;
  for(let j=0;j<=order;j++){
    const term=r**j*cosDeg(j*angle)-comp,next=approx+term;
    comp=(next-approx)-term;approx=next;
  }
  // Real part of the exact complex remainder, rather than subtracting nearly
  // equal rounded display values. den=|1-z|² stays positive throughout.
  const pow=r**(order+1);
  const signed=pow*(cosDeg((order+1)*angle)-r*cosDeg(order*angle))/den;
  return {x:r*c,y:r*cosDeg(90-angle),exact,approx,error:Math.abs(signed),bound:pow/Math.sqrt(den)};
}
