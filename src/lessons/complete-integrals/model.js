const turn=2*Math.PI;
const roundoff=64*Number.EPSILON;

export function gradientMix(a,b){
  return {gradient:[a,b],length:Math.hypot(a,b),residual:a*a+b*b-1};
}
export function transportMix(x,t,a,b){
  const phase=x-t, slope=a*Math.cos(phase)-b*Math.sin(phase);
  return {value:a*Math.sin(phase)+b*Math.cos(phase),dx:slope,dt:-slope,residual:0};
}
export function familyPlane(a,b,redundant=false){
  const cx=Math.cos(a),cy=Math.sin(a);
  if(redundant)return {
    gradient:[1,0],height:a+b,rank:1,
    matrix:[[1,0,0],[1,0,0]],value:(x)=>x+a+b,
  };
  return {
    gradient:[cx,cy],height:b,rank:2,
    matrix:[[(-cx/4-cy/2),-cy,cx],[1,0,0]],
    value:(x,y)=>cx*x+cy*y+b,
  };
}

export function lineEnvelope(a,delta){
  return {
    intersection:delta===0?null:[a+delta/2,a*a+a*delta],
    tangent:[a,a*a],
  };
}
export function coneJet(x,y,sign){
  const r=Math.hypot(x,y);
  if(r===0)return {r,value:0,gradient:null,angle:null,hessian:0};
  return {
    r,value:sign*r,gradient:[sign*x/r,sign*y/r],
    angle:Math.atan2(sign*y,sign*x),hessian:-sign*r,
  };
}

export function offset(kind,e,theta){
  if(kind==='constant')return [e,0,0];
  if(kind==='shift'){
    const c=Math.cos(theta),s=Math.sin(theta);
    return [e*(c-s/2),e*(-s-c/2),e*(-c+s/2)];
  }
  if(kind==='fold'){
    const c=Math.cos(2*theta);
    return [e*c,-2*e*Math.sin(2*theta),-4*e*c];
  }
  return [0,0,0];
}
export function branchJet(x,y,theta,kind,e){
  const c=Math.cos(theta),s=Math.sin(theta);
  const [height,first,second]=offset(kind,e,theta);
  return {
    angle:(theta+turn)%turn,gradient:[c,s],value:x*c+y*s+height,
    residual:-x*s+y*c+first,hessian:-x*c-y*s+second,
  };
}
function intervalRoots(coefficients){
  const scale=Math.max(...coefficients.map(Math.abs));
  if(!scale)return [];
  const a=coefficients.map(c=>c/scale);
  while(a.length>1&&Math.abs(a[a.length-1])<roundoff)a.pop();
  if(a.length===1)return [];
  const f=x=>a.reduceRight((v,c)=>v*x+c,0);
  const critical=intervalRoots(a.slice(1).map((c,i)=>(i+1)*c)).filter(x=>x>-1&&x<1);
  const knots=[-1,...critical,1];
  const onRoot=x=>Math.abs(f(x))<=roundoff;
  const roots=knots.filter(onRoot);
  for(let i=1;i<knots.length;i++){
    let lo=knots[i-1],hi=knots[i],fl=f(lo);
    if(onRoot(lo)||onRoot(hi)||fl*f(hi)>0)continue;
    // Split at derivative roots, so this open interval has at most one root.
    for(let j=0;j<54;j++){
      const mid=(lo+hi)/2,fm=f(mid);
      if(fm===0){lo=hi=mid;break;}
      if(Math.sign(fm)===Math.sign(fl)){lo=mid;fl=fm;}
      else hi=mid;
    }
    roots.push((lo+hi)/2);
  }
  return roots.sort((l,r)=>l-r);
}
export function branches(x,y,kind,e){
  const X=kind==='shift'?x+e:x,Y=kind==='shift'?y-e/2:y;
  const epsilon=kind==='fold'?e:0;
  if(X===0&&Y===0&&epsilon===0)return {all:true,roots:[]};
  let candidates;
  if(epsilon===0){
    const theta=Math.atan2(Y,X);
    candidates=[theta,theta+Math.PI];
  }else{
    // z=tan((theta-phase)/2) is restricted to [-1,1] in each chart.
    candidates=[0,Math.PI].flatMap((phase,index)=>{
      const sign=index?-1:1;
      return intervalRoots([sign*Y,-2*sign*X-8*epsilon,0,-2*sign*X+8*epsilon,-sign*Y])
        .map(z=>phase+2*Math.atan(z));
    });
  }
  const jets=candidates.map(theta=>branchJet(x,y,theta,kind,e)).sort((a,b)=>a.angle-b.angle);
  const roots=[];
  const scale=Math.max(1,Math.abs(x),Math.abs(y),Math.abs(e));
  for(const jet of jets){
    if(Math.abs(jet.residual)>1e-10*scale)continue;
    if(roots.some(prior=>Math.hypot(jet.gradient[0]-prior.gradient[0],jet.gradient[1]-prior.gradient[1])<1e-10))continue;
    roots.push({...jet,regular:Math.abs(jet.hessian)>1e-7*scale});
  }
  return {all:false,roots};
}

export function branchSlice(x,y,kind,e,root){
  if(!root?.regular)return null;
  const theta=root.angle,H=Math.abs(root.hessian);
  const thirdBound=1+Math.abs(x)+Math.abs(y)+8*Math.abs(e);
  const angularWidth=Math.min(.35,H/(4*thirdBound));
  const width=Math.min(.35,H*angularWidth/4);
  if(width<1e-6||Math.abs(root.residual)>width/2)return null;
  // The Hessian has constant sign on this bracket and the ends keep opposite
  // residual signs for |dx| <= width. Only sample that single implicit branch.
  const at=dx=>{
    let left=theta-angularWidth,right=theta+angularWidth;
    for(let i=0;i<48;i++){
      const middle=(left+right)/2;
      const f=branchJet(x+dx,y,middle,kind,e).residual;
      if((f>0)===(root.hessian>0))right=middle;
      else left=middle;
    }
    return branchJet(x+dx,y,(left+right)/2,kind,e);
  };
  return {width,at};
}
