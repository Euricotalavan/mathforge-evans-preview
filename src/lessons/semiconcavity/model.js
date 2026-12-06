
export function valley(x,t,delay=0){
  const a=Math.max(0,t-delay), inside=Math.abs(x)<a, value=Math.min(0,Math.abs(x)-a);
  if(t===0||(t===delay&&x===0)||(a>0&&(x===0||Math.abs(x)===a)))return {value,ux:null,ut:null,residual:null};
  const ux=inside?Math.sign(x):0, ut=inside?-1:0;
  return {value,ux,ut,residual:ut+ux*ux};
}

export const profiles={up:Math.abs,down:x=>-Math.abs(x),square:x=>x*x,sine:Math.sin};

export function chord(f,x,h){
  const left=f(x-h),right=f(x+h),middle=f(x),average=(left+right)/2;
  const difference=2*(average-middle);
  return {left,right,middle,average,difference,ratio:difference/(h*h)};
}

export function quarticLine(p,q){
  const average=(p+q)*(p*p+q*q)/4;
  const difference=(p-q)*average;
  return {average,difference,wTime:-difference};
}

export function smoothedField(a,c,eps,x){
  const maxDiv=(a+c)/2, length=Math.hypot(x,eps);
  return {b:maxDiv*x-x/length, div:maxDiv-eps*eps/(length**3), maxDiv};
}

export function coneSlice(x0,t0,part,R,ratio,side){
  const t=t0*part, radius=R*(t0-t), b=R*ratio, outward=side==='right'?1:-1;
  const boundary=x0+outward*radius, boundaryVelocity=-R*outward;
  const flux=-(outward*b+R);
  return {t,radius,b,outward,boundary,boundaryVelocity,flux};
}

export function cutoffData(delta,M,C,end){
  const threshold=delta*M, exponent=C*(end-delta+Math.log(end/delta));
  return {threshold,exponent};
}

export function phi(z,threshold,scale=1){
  const excess=z*z-threshold*threshold;
  return excess<=0?0:Math.exp(-scale/excess);
}
