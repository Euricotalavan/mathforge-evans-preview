export function riemann(left,right,{flux,velocity,inverse}) {
  const a=velocity(left),b=velocity(right);
  const speed=left===right?a:(flux(left)-flux(right))/(left-right);
  const kind=left>right?'shock':left<right?'fan':'constant';
  const state=v=>kind==='shock'?(v<=speed?left:right):v<=a?left:v>=b?right:inverse(v);
  return {a,b,speed,kind,state};
}

export function candidates(x,t,left,right,law) {
  const part=(u,y)=>{
    const speed=(x-y)/t,p=law.inverse(speed);
    return {y,p,cost:t*(speed*p-law.flux(p))+u*y};
  };
  const l=part(left,Math.min(0,x-t*law.velocity(left)));
  const r=part(right,Math.max(0,x-t*law.velocity(right)));
  return {l,r,best:l.cost<=r.cost?l:r};
}

export function pulseScale(t,drift=0) {
  const width=Math.sqrt(2*t);
  return {width,peak:width/t,mass:1,center:drift*t,edge:drift*t+width};
}

export const profiles = [
  [[-2,-1,-1],[0,1,1.5]],
  [[-2.75,-.75,-.5],[-.5,.3,.625],[1,2,1]],
];

export function primitive(lobes) {
  const cuts=[...new Set(lobes.flatMap(([l,r])=>[l,r]))].sort((a,b)=>a-b);
  let mass=0,low=0,high=0;
  const pieces=[{left:-Infinity,right:cuts[0],slope:0,offset:0}];
  const points=[[cuts[0],0]];
  for(let j=1;j<cuts.length;j++){
    const left=cuts[j-1],right=cuts[j],mid=(left+right)/2;
    const slope=lobes.reduce((sum,[a,b,u])=>sum+(a<mid&&mid<b?u:0),0);
    pieces.push({left,right,slope,offset:mass-slope*left});
    mass+=slope*(right-left);
    low=Math.min(low,mass);
    high=Math.max(high,mass);
    points.push([right,mass]);
  }
  pieces.push({left:cuts.at(-1),right:Infinity,slope:0,offset:mass});
  return {pieces,points,p:-2*low,q:2*(mass-low),mass,low,high,
    support:[cuts[0],cuts.at(-1)],amplitude:Math.max(...pieces.map(p=>Math.abs(p.slope)))};
}

export function nWave(x,t,p,q,d=1) {
  const l=-Math.sqrt(p*d*t),r=Math.sqrt(q*d*t);
  return l<x&&x<r?x/(d*t):0;
}

export function proofBands(t,R,p,q,d,A) {
  const eps=A/Math.sqrt(t),l=Math.sqrt(p*d*t),r=Math.sqrt(q*d*t);
  const inside=[R-l*Math.sqrt(Math.max(0,1-eps)), -R+r*Math.sqrt(Math.max(0,1-eps))];
  const outside=[-R-l*Math.sqrt(1+eps),R+r*Math.sqrt(1+eps)];
  return {eps,ideal:[-l,r],inside,outside,certified:A>0&&eps<1&&inside[0]<=0&&inside[1]>=0&&inside[0]<inside[1]&&p>0&&q>0};
}

function quadratic(piece,x,t) {
  const {left,right,slope,offset}=piece;
  const free=x-t*slope;
  if(left<=free&&free<=right)return [0,slope,slope*x+offset-t*slope*slope/2];
  const y=free<left?left:right;
  const u=(x-y)/t;
  return [1/(2*t),u,(x-y)*u/2+slope*y+offset];
}

function realRoots(a,b,c) {
  if(a===0)return b===0?[]:[-c/b];
  const disc=b*b-4*a*c;
  if(disc<0)return [];
  const q=-(b+(b>=0?1:-1)*Math.sqrt(disc))/2;
  return q===0?[0]:[q/a,c/q];
}

function absoluteAffine(a,b,width) {
  if(a*b>=0)return width*(Math.abs(a)+Math.abs(b))/2;
  return width*(a*a+b*b)/(2*(Math.abs(a)+Math.abs(b)));
}

// Split at every clamp change and pairwise quadratic intersection. On each resulting
// interval the minimizing branch and its affine derivative are fixed.
export function burgersEvolution(data,t) {
  const {pieces,p,q,low,high,support}=data;
  const reach=Math.sqrt(2*(high-low)*t);
  const ends=[support[0]-reach,support[1]+reach];
  const nEnds=[-Math.sqrt(p*t),Math.sqrt(q*t)];
  const all=[Math.min(ends[0],nEnds[0]),Math.max(ends[1],nEnds[1])];
  const breaks=[...new Set([...all,...nEnds,...pieces.flatMap(({left,right,slope})=>
    [left+t*slope,right+t*slope]).filter(x=>all[0]<x&&x<all[1])])].sort((a,b)=>a-b);
  const intervals=[];
  let error=0,mass=0;
  for(let j=1;j<breaks.length;j++){
    const l=breaks[j-1],r=breaks[j],mid=(l+r)/2;
    const triples=pieces.map(piece=>quadratic(piece,mid,t));
    const cuts=[l-mid,r-mid];
    for(let i=0;i<triples.length;i++)for(let k=i+1;k<triples.length;k++){
      const [a,b,c]=triples[i], [d,e,f]=triples[k];
      for(const s of realRoots(a-d,b-e,c-f))if(l-mid<s&&s<r-mid)cuts.push(s);
    }
    cuts.sort((a,b)=>a-b);
    for(let i=1;i<cuts.length;i++){
      const lo=cuts[i-1],hi=cuts[i];
      if(hi-lo<=Number.EPSILON*Math.max(1,Math.abs(mid))*16)continue;
      const m=(lo+hi)/2;
      const cost=([a,b,c])=>(a*m+b)*m+c;
      const [a,b]=triples.reduce((best,current)=>cost(current)<cost(best)?current:best);
      const uL=2*a*lo+b,uR=2*a*hi+b;
      const inN=nEnds[0]<mid+m&&mid+m<nEnds[1];
      const nL=inN?(mid+lo)/t:0,nR=inN?(mid+hi)/t:0;
      intervals.push([mid+lo,uL,mid+hi,uR]);
      mass+=(hi-lo)*(uL+uR)/2;
      error+=absoluteAffine(uL-nL,uR-nR,hi-lo);
    }
  }
  return {intervals,error,mass,bounds:all};
}
