export const bound = (x, lo, hi) => Math.max(lo, Math.min(x, hi));

function primitive(x, {a,b,left,inner,right}) {
  return left * Math.min(x-a,0) + inner * bound(x-a,0,b-a) + right * Math.max(x-b,0);
}

export function initialData(x, state) {
  const {a,b,left,inner,right} = state;
  const isCorner = (x===a && left!==inner) || (x===b && inner!==right);
  const value = x<a ? left : x<b ? inner : right;
  return {value, height:primitive(x,state)-primitive(0,state), slope:isCorner?null:value};
}

export function fluxLaw(kind, coefficient=1) {
  if(kind==='quartic') {
    return {theta:1, flux:p=>p*p/2+p**4/4, velocity:p=>p+p**3};
  }
  const a=kind==='scaled'?coefficient:1;
  return {theta:a, flux:p=>a*p*p/2, velocity:p=>a*p};
}

export function dualState(v, kind, coefficient=1) {
  const law=fluxLaw(kind,coefficient);
  let p;
  if(kind==='quartic' && v!==0) {
    let lower=Math.min(0,v), upper=Math.max(0,v);
    for(let i=0;i<56;i++){
      const midpoint=(lower+upper)/2;
      if(midpoint===lower || midpoint===upper) break;
      if(law.velocity(midpoint)<v) lower=midpoint;
      else upper=midpoint;
    }
    p=(lower+upper)/2;
  }else{
    p=v/law.theta;
  }
  const flux=law.flux(p);
  const residual=law.velocity(p)-v;
  return {p, flux, conjugate:v*p-flux, residual};
}

export function routePair(x1,x2,y0,y1,t) {
  const route=(y,x)=>{
    const displacement=x-y;
    return {y,x,displacement,speed:displacement/t,action:displacement**2/(2*t)};
  };
  const crossed=[route(y1,x1),route(y0,x2)];
  const ordered=[route(y0,x1),route(y1,x2)];
  const sum=routes=>routes[0].action+routes[1].action;
  return {crossed,ordered,crossedCost:sum(crossed),orderedCost:sum(ordered),
    difference:(x2-x1)*(y1-y0)/t};
}

export const stationaryCost=(x,y,t)=>-Math.abs(y)+(x-y)**2/(2*t);
export const stationaryHeight=(x,t)=>-Math.abs(x)-t/2;
export function stationaryChoice(x,t) {
  const left=Math.min(x-t,0),right=Math.max(x+t,0);
  const minimizers=x===0?[left,right]:[x<0?left:right];
  return {left,right,minimizers,y:minimizers[0],height:stationaryHeight(x,t),value:x<=0?1:-1};
}

export const pulsePrimitive=x=>bound(x,0,1);
export const pulseCost=(x,y,t)=>pulsePrimitive(y)+(x-y)**2/(2*t);

// The front position comes from the analytic crossing of the cost with the level 1.
export function pulseChoice(x,t,front) {
  const early=Math.min(x,0);
  const middle=bound(x-t,0,1);
  const late=Math.max(x,1);
  const branches=[early,middle,late].map(y=>({y,cost:pulseCost(x,y,t)}));
  const first=x<=t?early:middle;
  const minimizers=x<front?[first]:x>front?[late]:[first,late];
  const y=minimizers[0];
  const height=x>=front?1:pulseCost(x,y,t);
  const value=x>front||x<=0?0:x<=t?x/t:1;
  return {branches,minimizers,y,height,value};
}

export function initialTestTerm(offset,center,spaceRadius,timeRadius,bump,integrateBump) {
  const split=bound(-offset/spaceRadius,-1,1);
  const left=integrateBump(-1,split);
  const right=integrateBump(split,1);
  const scale=spaceRadius*bump(-center/timeRadius);
  return {initial:scale*(left.value-right.value), error:scale*(left.error+right.error)};
}
