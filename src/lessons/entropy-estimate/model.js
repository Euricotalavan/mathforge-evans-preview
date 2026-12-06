export function secantBound(value,x,z,t,c,onePlus=false) {
  const left=value(x),right=value(x+z);
  const ceiling=c*(Number(onePlus)+1/t);
  const slope=(right-left)/z;
  return {left,right,slope,ceiling,margin:ceiling-slope};
}

export function terminalProfile(x,t,T,k) {
  const scale=Math.exp(k*(T-t));
  const y=scale*x;
  return {y,value:Math.abs(y)<1?(1-y*y)**2:0, width:2/scale,
    slopeBound:scale*8/(3*Math.sqrt(3))};
}

export const mountains={
  single:[[-1,0],[0,1],[1,0]],
  multiple:[[-1,0],[-.65,1],[-.25,.15],[.2,.82],[.55,-.28],[1,0]],
};

export function partitionVariation(points,alpha) {
  let up=0,down=0,slope=0;
  for (let i=1;i<points.length;i++){
    const delta=points[i][1]-points[i-1][1];
    up+=Math.max(delta,0);
    down+=Math.max(-delta,0);
    slope=Math.max(slope,alpha*Math.abs(delta)/(points[i][0]-points[i-1][0]));
  }
  return {up,down,total:up+down,slope,mapped:points.map(([x,u])=>[x/alpha,u]),
    width:(points.at(-1)[0]-points[0][0])/alpha};
}

export function demoProfile(mode,t,domain,front) {
  const [lo,hi]=domain;
  if(mode==='fan')return [[lo,0],[0,0],[t,1],[hi,1]];
  if(mode==='pulse')return [[lo,0],[0,0],[front.fanEnd,front.left],
    [front.position,front.left],null,[front.position,0],[hi,0]];
  const down=mode==='down',s=down?0:t/2,l=down?1:0,r=down?-1:1;
  return [[lo,l],[s,l],null,[s,r],[hi,r]];
}

export function terminalSample({x,t,T,speed,center,time,bump,panels=192}) {
  const dt=(T-t)/panels;
  let value=0;
  for(let i=0;i<panels;i++){
    const s=t+(i+.5)*dt;
    const X=x+speed*(s-t);
    value-=dt*bump((X-center)/.55)*bump((s-time)/.38);
  }
  return value;
}
