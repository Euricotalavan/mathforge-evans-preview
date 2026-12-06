const pi = Math.PI;
export const pulseWidth = .72;
export const spaceWidth = .7;
export const timeWidth = .42;

const unitClamp = x => Math.max(-1, Math.min(1, x));
export const packet = x => Math.abs(x) < 1 ? (1-x*x)**3 : 0;
export const packetSlope = x => Math.abs(x) < 1 ? -6*x*(1-x*x)**2 : 0;
function packetPrimitive(x) {
  const z=unitClamp(x), z2=z*z;
  return z*(1+z2*(-1+z2*(.6-z2/7)));
}
export function impulse(x,t,{at,center,strength},c) {
  const age=t-at;
  if(age<=0) return 0;
  const a=(x-c*age-center)/pulseWidth,b=(x+c*age-center)/pulseWidth;
  const integral=packetPrimitive(b)-packetPrimitive(a);
  return integral===0 || strength===0 ? 0 : strength*pulseWidth*integral/(2*c);
}

export function bump(z) {
  const q=z*z;
  return q < 1 ? Math.exp(-q/(1-q)) : 0;
}

export function spatialBounds(a,b,count=80) {
  const left=Math.max(-1,a),right=Math.min(1,b);
  if(right<=left) return [0,0];
  let lo=0,hi=0;
  function rectangles(l,r) {
    const dt=(r-l)/count;
    let prev=bump(l);
    for(let j=1;j<=count;j++){
      const next=bump(l+dt*j);
      lo+=Math.min(prev,next)*dt;
      hi+=Math.max(prev,next)*dt;
      prev=next;
    }
  }
  if(left<0 && right>0){rectangles(left,0);rectangles(0,right);}
  else rectangles(left,right);
  return [lo,hi];
}

export function sliceBounds(x,t,s,source,count=80) {
  if(s<0 || s>t) return [0,0];
  const age=t-s, theta=bump((s-source.s)/timeWidth);
  const a=(x-age-source.y)/spaceWidth,b=(x+age-source.y)/spaceWidth;
  const area=spatialBounds(a,b,count);
  const scale=source.q*theta*spaceWidth/2;
  return area.map(i=>i*scale);
}

export function sourceCone(x,t,source,count=150) {
  const low=Math.max(0,source.s-timeWidth);
  const stop=t-Math.max(0,Math.abs(x-source.y)-spaceWidth);
  const high=Math.min(t,source.s+timeWidth,stop);
  if(high<=low || source.q===0) return {lo:0,hi:0,value:0,error:0,positive:false};
  const ds=(high-low)/count;
  let lo=0,hi=0;
  const space=s=>{
    const age=t-s;
    return spatialBounds((x-age-source.y)/spaceWidth,(x+age-source.y)/spaceWidth,64);
  };
  let left=space(low);
  for(let j=0;j<count;j++){
    const s=low+j*ds, end=s+ds, right=space(end);
    const u=bump((s-source.s)/timeWidth),v=bump((end-source.s)/timeWidth);
    const max=s<=source.s&&source.s<=end ? 1 : Math.max(u,v);
    // The spatial section decreases with s, regardless of its intersection with the source.
    lo+=right[0]*Math.min(u,v);
    hi+=left[1]*max;
    left=right;
  }
  const scale=source.q*ds*spaceWidth/2;
  return {lo:lo*scale,hi:hi*scale,value:(lo+hi)*scale/2,error:(hi-lo)*scale/2,positive:true};
}

export function standing(A,k,phase) {
  const time=pi*phase/k;
  const quadrant=2*phase;
  const cos=Number.isInteger(quadrant)?[1,0,-1,0][quadrant%4]:Math.cos(pi*phase);
  const sin=Number.isInteger(quadrant)?[0,1,0,-1][quadrant%4]:Math.sin(pi*phase);
  const E=pi*(A*k)**2/4;
  return {
    time,K:E*sin*sin,P:E*cos*cos,E,heatRatio:Math.exp(-2*k*k*time),
    u:x=>A*Math.sin(k*x)*cos, ut:x=>-A*k*Math.sin(k*x)*sin, ux:x=>A*k*Math.cos(k*x)*cos,
  };
}

function energyPrimitive(x) {
  const z=unitClamp(x), b=z*z;
  return 36*z*b*(1/3+b*(-4/5+b*(6/7+b*(-4/9+b/11))));
}
export function localEnergy(a,b,t){
  const inLeft=packetSlope(a-t)**2, outRight=packetSlope(b-t)**2;
  return {energy:Math.max(0,energyPrimitive(b-t)-energyPrimitive(a-t)),inLeft,outRight,rate:inLeft-outRight};
}

export function ballVolume(n) {
  if(n===0)return 1;
  if(n===1)return 2;
  return 2*pi*ballVolume(n-2)/n;
}
export function movingBall(n,x0,t0,s) {
  const r=Math.max(0,t0-s), alpha=ballVolume(n);
  const volume=alpha*r**n, area=n*alpha*r**(n-1);
  const a=x0*x0+(s+1)**2;
  const energy=volume*(a+r*r/(n+2))/2;
  const flow=volume*(s+1);
  const removed=area*(a+r*r/n)/2;
  return {r,volume,area,energy,flow,removed,rate:flow-removed};
}

export function boundaryTerms(v,n,tau){
  const flow=v*n, removed=(v*v+n*n+tau*tau)/2;
  const loss=((v-n)**2+tau*tau)/2;
  return {flow,removed,rate:0-loss};
}

export function domainOfDependence(x0,t0,center,radius){
  const distance=Math.abs(x0-center);
  return {distance, reaches:distance<t0+radius, margin:distance-t0-radius};
}

export function harmonicAt(x,height,count=192){
  if(height===0) return packet(x);
  const dx=2/count;
  const f=y=>packet(y)*height/(pi*((x-y)**2+height*height));
  let total=0;
  for(let j=1;j<count;j++)total+=(j%2?4:2)*f(-1+j*dx);
  return total*dx/3;
}
