const radians = degrees => degrees * Math.PI / 180;

export function direction(degrees) {
  const angle = (degrees % 360 + 360) % 360;
  if (angle === 0) return [1, 0];
  if (angle === 90) return [0, 1];
  if (angle === 180) return [-1, 0];
  if (angle === 270) return [0, -1];
  return [Math.cos(radians(degrees)), Math.sin(radians(degrees))];
}

export function roadData(a, shape) {
  if (shape === 'zero') return [0, 0];
  return shape === 'wave'
    ? [.5 * Math.sin(1.55 * a), .775 * Math.cos(1.55 * a)]
    : [.31 * a, .31];
}

export function eikonalRoots(a) {
  if (Math.abs(a) > 1) return [];
  if (Math.abs(a) === 1) return [0];
  const q = Math.sqrt((1 - a) * (1 + a));
  return [q, -q];
}

export function transportFrame(road, flow, shape, a) {
  const tangent = direction(road), normal = [-tangent[1], tangent[0]];
  const b = direction(flow), [along, across] = direction(flow - road);
  const [z, tangentialSlope] = roadData(a, shape);
  const normalSlope = across === 0 ? null : -along * tangentialSlope / across;
  return {
    tangent, normal, b, along, across, z, tangentialSlope,
    normalSlope,
    compatible: across !== 0 || tangentialSlope === 0,
    point: (label, s) => tangent.map((component, i) => label * component + s * b[i]),
  };
}

export function characteristic(kind, a, s, bend) {
  if (kind === 'linear') {
    const [b1, b2] = direction(bend);
    const q = .35;
    const py = b2 === 0 ? null : -b1 * q / b2;
    return {x: a + s*b1, y: s*b2, z: q*a, p: py === null ? null : [q, py],
      da: [1, 0], ds: [b1, b2], jac: b2, za: q, zs: 0};
  }
  const c = bend;
  const e = Math.exp(-c*s), B = c === 0 ? s : -Math.expm1(-c*s)/c;
  const g = .65*Math.cos(a), q = -.65*Math.sin(a);
  const jac = 1 - g*B;
  const p = [q*e, (-q*q/2-c*g)*e];
  return {
    x: a + q*B, y: s, p,
    z: e*(g + q*q*B/2), da: [jac, 0], ds: [p[0], 1], jac,
    za: p[0]*jac, zs: p[0]**2+p[1],
  };
}

export function inverseCharacteristic(kind, x, y, bend) {
  if (kind === 'linear') {
    const [b1,b2] = direction(bend);
    if (b2 === 0) return null;
    const s = y/b2;
    return {a: x - s*b1, s};
  }
  const B = bend === 0 ? y : -Math.expm1(-bend*y)/bend;
  if (.65*Math.abs(B) >= 1) return null;
  const width = .65*Math.abs(B)+1;
  let lo = x-width, hi = x+width;
  for (let i = 0; i < 52; i++) {
    const mid = (lo+hi)/2;
    if (mid-.65*Math.sin(mid)*B < x) lo=mid;
    else hi=mid;
  }
  return {a: (lo+hi)/2, s:y};
}

export function scalarError(q0, c, s) {
  return q0*Math.exp(-c*s);
}

export function inflow(kind, x, y) {
  if (kind === 'attract') {
    const r = Math.hypot(x,y);
    return r === 0
      ? {point:null, value:null, source:'origin'}
      : {point:[x/r,y/r], value:x/r, source:'outer'};
  }
  if (kind === 'split' && x > 0 && Math.abs(y) <= .42) {
    return {point:[Math.sqrt(Math.max(0,.42**2-y*y)),y], value:1, source:Math.abs(y)===.42?'tangent':'inner'};
  }
  return {point:[-Math.sqrt(Math.max(0,1-y*y)), y], value:kind==='split'?0:y, source:'outer'};
}
