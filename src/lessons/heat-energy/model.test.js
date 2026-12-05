import assert from 'node:assert/strict';
import {test} from 'node:test';
import {chordPoint, inverseModel, modeLogAmplitude, spectrum, trueModes} from './model.js';

const pi = Math.PI;
const close = (x, y, tol = 2e-10) => assert.ok(
  Math.abs(x-y) <= tol*Math.max(1, Math.abs(x), Math.abs(y)), [x,y].join(' versus '));
const quad = f => {
  const n = 1536;
  let sum = 0;
  for (let i=0; i<n; i++) sum += f(pi*(i+.5)/n);
  return pi*sum/n;
};

test('Fourier evolution solves the heat equation with zero side values', () => {
  const h = 3e-5;
  for (const k of [1,2,7,12]) for (const t of [.021,.082,.19]) {
    const u = (x,s) => Math.exp(modeLogAmplitude(.84,k,s))*Math.sin(k*x);
    close(u(0,t),0);
    close(u(pi,t),0);
    for (const x of [.025,.37,.82,2.54]) {
      const dt = (u(x,t+h)-u(x,t-h))/(2*h);
      const dx2 = (u(x+h,t)-2*u(x,t)+u(x-h,t))/h**2;
      close(dt,dx2,1e-5);
    }
  }
});

test('Squared energy, gradient and Laplacian are matched by spatial quadrature', () => {
  const modes = [{a:-.5,k:1},{a:1,k:3},{a:.3,k:7}];
  for (const t of [0,.02,.14,.9,1.3]) {
    const state = spectrum(modes,t);
    const u = x => modes.reduce((s,m) => s + m.a*Math.exp(-(m.k**2)*t)*Math.sin(m.k*x),0);
    const dx = x => modes.reduce((s,m) => s + m.k*m.a*Math.exp(-(m.k**2)*t)*Math.cos(m.k*x),0);
    const dx2 = x => modes.reduce((s,m) => s - m.k**2*m.a*Math.exp(-(m.k**2)*t)*Math.sin(m.k*x),0);
    close(Math.exp(state.logE),quad(x=>u(x)**2));
    close(-Math.exp(state.logSpeed),-2*quad(x=>dx(x)**2));
    close(Math.exp(state.logSecond),4*quad(x=>dx2(x)**2));
    close(Math.exp(state.logGap),Math.exp(state.logE+state.logSecond)-Math.exp(2*state.logSpeed));
  }
});

test('Log energy is convex, linear for one eigenvalue and undefined for zero energy', () => {
  const modes=[{a:.2,k:1},{a:.8,k:8}];
  const zero=spectrum([{a:0,k:1}],4);
  assert.equal(zero.logE,-Infinity);
  assert.equal(zero.rate,null);
  for (const t of [0,.01,.027,.13,1.3]) {
    const state=spectrum([{a:1,k:11}],t);
    close(state.logE,Math.log(pi/2)-242*t);
    close(state.rate,242);
    assert.equal(state.logGap,-Infinity);
    assert.ok(Number.isFinite(spectrum(modes,t).logGap));
  }
  for (const t of [.005,.015,.03]) {
    const h=.00001;
    const {logE,logCurvature}=spectrum(modes,t);
    const second=(spectrum(modes,t+h).logE-2*logE+spectrum(modes,t-h).logE)/h**2;
    close(second,Math.exp(logCurvature),2e-6);
  }
  for (const right of [.1,.6,1.3]) for (const f of [.05,.25,.5,.75,.95]) {
    const bound=chordPoint(0,right,f,spectrum(modes,0).logE,spectrum(modes,right).logE);
    assert.ok(spectrum(modes,bound.time).logE < bound.logBound);
    const nearZero=chordPoint(0,right,f,0,-1900);
    close(nearZero.logBound,-1900*f);
  }
});

test('The log-domain determinant remains positive beyond direct floating-point resolution', () => {
  const a=modeLogAmplitude(.4,32,2);
  assert.equal(Math.exp(a),0);
  assert.ok(a < -2000 && Number.isFinite(a));
  const s=spectrum([{k:1,a:1},{k:32,a:1}],2);
  close(s.logE+s.logSecond,2*s.logSpeed,1e-15);
  assert.ok(Number.isFinite(s.logGap) && s.logGap < -4000);
});

test('Truncated inversion accounts for both amplified noise and discarded signal', () => {
  for (const n of [0,1,5,6,12]) for (const k of [1,5,6,9]) {
    const t=.12, noise=3e-5;
    const result=inverseModel(t,noise,k,n);
    const trueInitial=x=>trueModes.reduce((s,m)=>s+m.a*Math.sin(m.k*x),0);
    const measuredCoefficient=j=>2/pi*quad(x=>(trueModes.reduce((s,m)=>s+m.a*Math.exp(-(m.k**2)*t)*Math.sin(m.k*x),0)+noise*Math.sin(k*x))*Math.sin(j*x));
    if(k<=n) close(Math.exp(result.logBackNoise),noise*Math.exp(k*k*t));
    else assert.equal(result.logBackNoise,-Infinity);
    const back=Array.from({length:n},(_,i)=>measuredCoefficient(i+1)*Math.exp((i+1)**2*t));
    const error=quad(x=>(back.reduce((s,c,i)=>s+c*Math.sin((i+1)*x),0)-trueInitial(x))**2);
    close(Math.exp(2*result.logError),error);
  }
});

test('Reverse amplification stays finite in log space past double overflow', () => {
  const result=inverseModel(1.4,1e-16,48,48);
  assert.equal(Math.exp(result.logAmplification),Infinity);
  assert.ok(Number.isFinite(result.logBackNoise) && result.logBackNoise > 3000);
  close(result.logBackNoise,Math.log(1e-16)+48**2*1.4);
  close(result.logError,result.logBackNoise+.5*Math.log(pi/2));
  const truncated=inverseModel(1.4,1e-16,48,6);
  assert.equal(truncated.logError,-Infinity);
});
