export function ballVolume(n) {
  if (n === 0) return 1;
  if (n === 1) return 2;
  return 2 * Math.PI * ballVolume(n - 2) / n;
}
export function wavePolynomial(n, shape, x, r, t) {
  const a = shape === 'axis' ? 2 : 1;
  const b = shape === 'axis' ? .25 : 1;
  const l = shape === 'axis' ? .7 : 0;
  const trace = a + b * (n - 1);
  const at = (y, z) => a*y*y + b*z*z + l*y + trace*t*t;
  const center = at(x, 0);
  return {
    at, center, trace, average: center + trace*r*r/n,
    radial: 2*trace*r/n, radial2: 2*trace/n, geometric: 2*trace*(n-1)/n,
    area: n*ballVolume(n)*r**(n-1),
  };
}

export function projection(t, radiusRatio) {
  const heightRatio = Math.sqrt((1-radiusRatio)*(1+radiusRatio));
  return {radius: t*radiusRatio, z: t*heightRatio,
    slope: radiusRatio/heightRatio, jacobian: 1/heightRatio,
    mass: radiusRatio**2/(1+heightRatio)};
}

export function doubleFactorial(n) {
  let value=1;
  for(let j=n;j>1;j-=2) value*=j;
  return value;
}

export function operatorStage(n, j, r, t) {
  let p=n-2, a=1, b=1;
  for(let i=0;i<j;i++) {
    a*=p;
    b*=p+2;
    p-=2;
  }
  return {p,a,b, value:a*(1+n*t*t)*r**p+b*r**(p+2),
    dt2:2*n*a*r**p,
    dr2:(p>=2 ? a*(1+n*t*t)*p*(p-1)*r**(p-2) : 0)+b*(p+2)*(p+1)*r**p};
}

export function logBump(q, R) {
  const u = q / (R * R);
  return u >= 1 ? -Infinity : -u / (1-u);
}
const empty = () => ({positive:false, log:-Infinity, logLower:-Infinity, logUpper:-Infinity});
const withScale = (lo, hi, scale, approx=(lo+hi)/2) => ({
  positive:true, log:scale+Math.log(approx), logLower:scale+Math.log(lo), logUpper:scale+Math.log(hi),
});

export function sphereSignal(d, R, c, t, count=320) {
  const radius=c*t;
  if (t===0 || Math.abs(d-radius)>=R) return empty();
  const left=(d-radius)**2, right=Math.min(R*R,(d+radius)**2);
  const step=(right-left)/count, shift=logBump(left,R);
  let lo=0, hi=0, previous=1;
  for(let i=1;i<=count;i++){
    const next=Math.exp(logBump(left+i*step,R)-shift);
    lo+=next;
    hi+=previous;
    previous=next;
  }
  return withScale(lo,hi,shift+Math.log(step/(4*c*d)));
}

export function sphereDisplacement(d,R,tau){
  if(tau===0) return Math.exp(logBump(d*d,R));
  return ((d+tau)*Math.exp(logBump((d+tau)**2,R))+
          (d-tau)*Math.exp(logBump((d-tau)**2,R)))/(2*d);
}

export function projectedDistanceSquared(d, radius, v, cosSquared) {
  return (d+radius*v)**2 + radius*radius*(1-v*v)*cosSquared;
}

function chartIntegral(d,R,c,t,count,certified){
  const rad=c*t;
  if(t===0 || rad<=d-R) return empty();
  const v0=Math.max(-1,(-R-d)/rad), v1=Math.min(1,(R-d)/rad);
  if(v0>=v1) return empty();
  const shift=logBump(Math.max(0,d-rad)**2,R);
  const step=(v1-v0)/count;
  // Below angleStart the transverse distance alone exceeds R throughout this strip.
  const sq=rad*rad;
  const farV=Math.max(Math.abs(v0),Math.abs(v1));
  const transverseMin=sq*(1-farV)*(1+farV);
  const angleStart=transverseMin>R*R ? Math.acos(R/Math.sqrt(transverseMin)) : 0;
  const angleStep=(Math.PI/2-angleStart)/count;
  const cosines=Array.from({length:2*count+1},(_,i)=>Math.cos(angleStart+i*angleStep/2)**2);
  const bump=q=>Math.exp(logBump(q,R)-shift);
  let mid=0, lo=0, hi=0;
  for(let i=0;i<count;i++){
    const a=v0+i*step,b=a+step;
    for(let j=0;j<count;j++){
      if(!certified) {
        mid+=bump(projectedDistanceSquared(d,rad,(a+b)/2,cosines[2*j+1]));
      } else {
        const angleLo=cosines[2*j], angleHi=cosines[2*j+2];
        const curv=sq*(1-angleHi);
        const vertex=curv===0 ? a : Math.min(b,Math.max(a,-d*rad/curv));
        const qmin=projectedDistanceSquared(d,rad,vertex,angleHi);
        const qmax=Math.max(projectedDistanceSquared(d,rad,a,angleLo),projectedDistanceSquared(d,rad,b,angleLo));
        hi+=bump(qmin);
        lo+=bump(qmax);
      }
    }
  }
  return withScale(lo,hi,shift+Math.log(t*step*angleStep/Math.PI),certified?(lo+hi)/2:mid);
}

export const diskSignal = (d,R,c,t,count=120) => chartIntegral(d,R,c,t,count,true);
export const diskSample = (d,R,c,t,count=36) => chartIntegral(d,R,c,t,count,false);
