const oneMinusCos=a=>2*Math.sin(a/2)**2;
function aMinusSin(a){
  if(Math.abs(a)>=.015)return a-Math.sin(a);
  const a2=a*a;
  return a*a2*(1/6+a2*(-1/120+a2*(1/5040-a2/362880)));
}

export function burgers(a,t,A=1,kind='sine'){
  const elapsed=A*t;
  const tau=Math.abs(elapsed-1)<=Number.EPSILON?1:elapsed;
  const sine=kind==='sine';
  const shape=sine?Math.sin(a):Math.tanh(a);
  const g=-A*shape;
  const gp=-A*(sine?Math.cos(a):1-shape*shape);
  const jac=1-tau+tau*(sine?oneMinusCos(a):shape*shape);
  const x=sine?(1-tau)*a+tau*aMinusSin(a):a-tau*shape;
  return {x,u:g,jac,slope:jac===0?null:gp/jac};
}

export function meeting(A,d){
  const tau=d/Math.sin(d);
  return {t:tau/A,tau,height:A*Math.sin(d)};
}

export function transport(a,t,b,kind){
  return {x:a+b*t,u:burgers(a,0,1,kind).u};
}

export function characteristicRhs(kind,x,z,p){
  if(kind==='linear')return {x:1,z:p,p:1-p,F:p+z-x};
  if(kind==='quasi')return {x:z,z:z*p,p:-p*p,F:z*p-1};
  return {x:p,z:p*p,p:1-p,F:p*p/2+z-x};
}

export function stateAt(kind,v,delta,s){
  const x0=1.3;
  let x,z,p;
  if(kind==='quasi'){
    const k=1+delta;
    const p0=k/v;
    x=x0+v*s+k*s*s/2;
    z=v+k*s;
    p=p0/(1+s*p0);
  }else{
    const linear=kind==='linear';
    const z0=linear?v:x0-v*v/2+delta;
    const p0=linear?x0-v+delta:v;
    const b=p0-1;
    const l=-Math.expm1(-s);
    p=1+b*Math.exp(-s);
    x=x0+s+(linear?0:b*l);
    z=z0+s+b*l*(linear?1:2)+(linear?0:b*b*(-Math.expm1(-2*s))/2);
  }
  const flow=characteristicRhs(kind,x,z,p);
  return {x,z,p,F:flow.F,flow};
}

export function rotate(x,y,angle){
  const c=Math.cos(angle),s=Math.sin(angle);
  return [c*x-s*y,s*x+c*y];
}

export function texture(x,y,kind){
  if(kind==='ribbon')return Math.exp(-((x-y-.4)**2*3+(x+y)**2*.7));
  return Math.exp(-((x-.65)**2+(y+.23)**2)*3.6);
}

export function normalState(kind,a,side,s){
  let x,y,nx,ny,k;
  if(kind==='circle'||kind==='ellipse'){
    const r=kind==='circle'?1:1.45,b=kind==='circle'?1:.8;
    const c=Math.cos(a),w=Math.sin(a);
    x=r*c;y=b*w;
    const v=Math.hypot(b*c,r*w);
    nx=b*c/v;ny=r*w/v;
    k=kind==='circle'?1:r*b/(v**3);
  }else{
    x=.52*a;
    const wave=kind==='wave';
    const dy=wave?.48*Math.cos(a):0;
    const v=Math.hypot(.52,dy);
    y=wave?.48*Math.sin(a):.15;
    nx=-dy/v;ny=.52/v;
    k=wave?.52*.48*Math.sin(a)/(v**3):0;
  }
  nx*=side;ny*=side;
  const jac=1+s*side*k;
  return {base:[x,y],point:[x+s*nx,y+s*ny],p:[nx,ny],z:s,jac,rate:side*k};
}

export function bookState(kind,a,progress){
  if(kind==='1'){
    const s=progress*Math.PI/(2*1.6),g=1+a/3,z=g*Math.exp(s);
    const [x,y]=rotate(a,0,s),p=rotate(Math.exp(s)/3,z/a,s);
    return {x,y,s,p,z,g,F:-y*p[0]+x*p[1]-z};
  }
  if(kind==='2'){
    const s=progress,d=1-s*a, x=a+s,y=s;
    if(d<=1e-12)return {x,y,s,p:null,z:null,g:a,F:null};
    const z=a/d,p=[1/(d*d),(a*a-1)/(d*d)];
    return {x,y,s,z,p,g:a,F:p[0]+p[1]-z*z};
  }
  const s=Math.sign(a)*progress, b=a*Math.exp(s),x=2*a*Math.expm1(s),y=(a+b)/2;
  return {x,y,s,z:b*b,p:[b/2,2*b],g:a*a,F:0};
}
