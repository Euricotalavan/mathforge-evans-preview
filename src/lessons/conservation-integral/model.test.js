
import {strict as assert} from 'node:assert';
import {test} from 'node:test';
import {burgers,traffic,jump,compressionInitial,compression,compressionShock,smoothInitial,smoothMap,
  smoothBreak,fan,fanProbe,pulse,pulseShock,pulseValue,bump,bumpDerivative,bumpIntegral,weakProbe} from './model.js';

const near = (a, b, epsilon = 1e-11) => assert.ok(Math.abs(a-b) <= epsilon, a+' ≉ '+b);

test('traffic vehicles can both move forward while the conserved front moves backwards', () => {
  near(traffic.vehicle(.2), .8);
  near(traffic.vehicle(.9), .1);
  const front = jump(traffic,.2,.9);
  near(front.a,.6);
  near(front.b,-.8);
  near(front.speed,-.1);
  near(front.residual,0);
  assert.ok(front.compressive);
  assert.ok(!jump(traffic,.9,.2).compressive);
});

test('Burgers secants give the same speed under reversal and opposite characteristic geometry', () => {
  for (const [l,r] of [[1,0],[0,1],[-.7,1.3],[1.3,-.7]]) {
    const j = jump(burgers,l,r);
    near(j.speed,(l+r)/2);
    near(j.residual,0);
    assert.equal(j.compressive,l>r);
  }
  for (const model of [burgers,traffic]) {
    const j=jump(model,.3,.3);
    assert.equal(j.hasJump,false);
    assert.equal(j.compressive,false);
    near(j.speed,model.characteristic(.3));
    near(j.residual,0);
  }
});

test('the bump derivative vanishes at the boundary and midpoint errors are bounded', () => {
  near(bump(0),Math.exp(-1));
  near(bumpDerivative(0),0);
  for (const x of [-2,-1,1,2]) {
    near(bump(x),0);
    near(bumpDerivative(x),0);
  }
  for (const x of [-.9,-.3,.4,.82]) {
    const h=1e-5;
    near(bumpDerivative(x),(bump(x+h)-bump(x-h))/(2*h),2e-7);
  }
  for (const [a,b] of [[-Infinity,Infinity],[-1,.27],[.12,.86],[-2,-.93],[1,2]]) {
    const computed=bumpIntegral(a,b), finer=bumpIntegral(a,b,65536);
    assert.ok(Math.abs(computed.value-finer.value)<=computed.error+finer.error);
  }
});

test('weak probe resolves initial trace, detects incorrect shock speed, and ignores disjoint support', () => {
  for (const offset of [-1,-.3,0,.4,1]) {
    for (const center of [0,.12,.9,1.48]) {
      for (const speed of [.27,.5]) {
        const v=weakProbe({offset,center,speed});
        near(v.initial+v.time+v.flux,v.residual);
        near(v.residual,(.5-speed)*v.interfaceWeight);
        assert.equal(v.initial>0,center<.45&&offset<.65);
        assert.equal(v.residual>0,speed<.5&&Math.abs(offset)<.65);
        assert.ok(v.error>=0&&v.termsError>=v.error);
      }
    }
  }
});

test('probe components agree with an independent space-time quadrature', () => {
  const offset=-.25, center=.12, speed=.27, a=.65, b=.45;
  const result=weakProbe({offset,center,speed});
  const n=480;
  let time=0, flux=0, initial=0;
  const dz=(a-offset)/n; // integrate over negative z with z=x-speed*t
  const dt=(center+b)/n;
  for(let i=0;i<n;i++){
    const z=-a+offset+(i+.5)*dz;
    const bx=bump((z-offset)/a), dx=bumpDerivative((z-offset)/a)/a;
    initial+=bx*bump(-center/b)*dz;
    for(let j=0;j<n;j++){
      const t=(j+.5)*dt;
      flux+=.5*dx*bump((t-center)/b)*dz*dt;
      time+=(bx*bumpDerivative((t-center)/b)/b-speed*dx*bump((t-center)/b))*dz*dt;
    }
  }
  near(result.initial,initial,1e-5);
  near(result.flux,flux,1e-5);
  near(result.time,time,1e-5);
});

test('all pre-crossing ramp characteristics match the exact compressive solution', () => {
  for (const t of [0,.2,.9,.9999]) {
    for (const y of [-1.2,0,.15,.64,1,1.8]) {
      const value=compressionInitial(y);
      near(compression(y+t*value,t),value);
    }
    near(compression(t,t),1);
    near(compression(1,t),0);
  }
  near(compressionShock(1),1);
  for (const t of [1,1.4,3]) {
    const s=compressionShock(t);
    near(compression(s-.001,t),1);
    near(compression(s+.001,t),0);
    near((compressionShock(t+.01)-s)/.01,.5);
  }
});

test('smooth characteristic map changes from ordered to folded at the threshold', () => {
  const h=.001;
  assert.ok(smoothMap(0,smoothBreak-.01)<smoothMap(h,smoothBreak-.01));
  assert.ok(smoothMap(0,smoothBreak+.01)>smoothMap(h,smoothBreak+.01));
  near(smoothMap(0,smoothBreak),smoothInitial(0)*smoothBreak);
});

test('fan preserves continuous traces and differentiates only off the edges', () => {
  for(const t of [.1,.8,1,2.2]){
    near(fan(0,t),0);
    near(fan(t,t),1);
    assert.equal(fanProbe(0,t).derivatives,null);
    assert.equal(fanProbe(t,t).derivatives,null);
    for(const x of [-1,.3*t,.9*t,t+1]){
      const {value, derivatives:d}=fanProbe(x,t);
      near(d.t+value*d.x,0);
    }
  }
});

test('pulse trajectory, traces, total mass, and shock speed agree across the wave interaction', () => {
  for(const t of [0,.4,1,1.99,2,2.01,3.8,7]){
    const {position,speed,left,right,mass,fanEnd}=pulse(t);
    const dt=1e-5;
    const velocity=(pulseShock(t+dt)-pulseShock(t))/dt;
    near(velocity,speed,2e-6);
    near(jump(burgers,left,right,speed).residual,0);
    assert.ok(jump(burgers,left,right,speed).compressive);
    near(mass,1);
    near(pulseValue(position+dt,t),0);
    near(pulseValue(position-dt,t),left,1e-5);
    if(t>0) near(pulseValue(fanEnd/2,t),fanEnd/(2*t));
  }
  near(pulse(2).position,2);
  near(pulse(2).speed,.5);
  near(pulse(2).left,1);
});
