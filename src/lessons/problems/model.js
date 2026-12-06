const clamp=(x,lo,hi)=>Math.max(lo,Math.min(x,hi));

export function rightAngleProbe(height) {
  const quotient=(Math.log1p(1/(height*height))+2*Math.atan(height)/height)/Math.PI;
  return {quotient,value:height*quotient};
}

// Composite Simpson on [z,z+9]. The Gaussian fourth derivative is bounded
// by 40, giving error below 1.9e-6 on [0,9]; the discarded tail is smaller than 5e-37.
export function erfc(z) {
  if(z<0)return 2-erfc(-z);
  if(z===0)return 1;
  if(z>=9)return 0;
  const panels=300, step=9/panels;
  const sample=i=>Math.exp(-((z+i*step)**2));
  let sum=sample(0)+sample(panels);
  for(let i=1;i<panels;i++)sum+=(i%2?4:2)*sample(i);
  return Math.min(1,sum*2*step/(3*Math.sqrt(Math.PI)));
}
export function stepHeat(x,t) {
  if(t===0)return x===0?.5:Number(x>0);
  return erfc(-x/(2*Math.sqrt(t)))/2;
}
export function wallTemperature(x,t,on,off,amplitude) {
  const response=s=>x===0?Number(t>=s):t>s?erfc(x/(2*Math.sqrt(t-s))):0;
  const power=amplitude*response(on), remove=amplitude*response(off);
  return {power,remove,value:Math.max(0,power-remove)};
}

export function diamond(x,t) {
  const right=clamp(x+t,1,3), upper=clamp(t-x,1,3);
  const length=right-1, pos=clamp(upper-1,0,1),neg=clamp(upper-2,0,1);
  return {right,upper,positive:length*pos/2,negative:length*neg/2,value:length*(pos-neg)/4};
}

export function telegraphTrails(rate, seed, count=14, final=5) {
  let state=(Math.imul(seed,48271)+12820163)>>>0;
  const random=()=>{
    state=(Math.imul(state,1664525)+1013904223)>>>0;
    return (state+.5)/4294967296;
  };
  return Array.from({length:count},()=>{
    let sign=random()<.5?-1:1, t=0,x=0;
    const points=[[t,x]];
    while(t<final) {
      const next=Math.min(final,t-Math.log(random())/rate);
      x+=sign*(next-t);
      t=next;
      points.push([t,x]);
      sign=-sign;
    }
    return points;
  });
}

export const energyPacket=z=>Math.abs(z)<1?(1-z*z)**2:0;
const nodes=[-.906179845938664,-.5384693101056831,0,.5384693101056831,.906179845938664];
const weights=[.2369268850561891,.4786286704993665,.5688888888888889,.4786286704993665,.2369268850561891];
export function energySplit(t,amplitude) {
  const overlap=Math.max(0,1-t);
  const total=(1+amplitude**2)*256/315;
  // The overlap product is a polynomial of degree eight on this interval.
  const cross=overlap*amplitude*weights.reduce((sum,w,i)=>{
    const x=overlap*nodes[i];
    return sum+w*energyPacket(x+t)*energyPacket(x-t);
  },0);
  return {total,cross,kinetic:Math.max(0,total/2-cross),potential:Math.max(0,total/2+cross)};
}
