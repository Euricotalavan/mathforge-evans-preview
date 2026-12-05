import test from 'node:test';
import assert from 'node:assert/strict';
import {chain,shot,setDomain,u} from './model';
const near=(x:number,y:number,t=1e-11)=>assert.ok(Math.abs(x-y)<=t*Math.max(1,Math.abs(y)),`${x} vs ${y}`);
test('default has distinct local, point-to-point, chain-bound and full-region ratios',()=>{
  const c=chain(.6),g=shot(.6,0);near(c.P,-.3);near(c.Q,.3);near(c.r,.1);near(c.d,.1);
  assert.equal(c.m,6);near(c.pointRatio,13/7);assert.equal(c.chainBound,4096);near(c.regionRatio,4);
  near(g.pairRatio,.8/.7);assert.notEqual(g.pairRatio,c.pointRatio);
});
test('positive affine field: every discrete and moving small disk stays inside the selected big disk and U',()=>{
  for(let tick=6;tick<=16;tick++){
    const a=tick/20,c=chain(a);assert.ok(c.d<=c.r+1e-15);
    for(let t=0;t<=c.m;t+=.25){
      const g=shot(a,t);near(g.y-g.x,c.d);assert.ok(Math.abs(g.x)+2*c.r<1);assert.ok(2*c.r<1);
      for(let j=0;j<48;j++){const z=2*Math.PI*j/48,x=g.y+c.r*Math.cos(z),y=c.r*Math.sin(z);
        assert.ok(Math.hypot(x-g.x,y)<=2*c.r+1e-14);assert.ok(x>-1&&x<1&&y>-1&&y<1);}
      assert.ok(g.smallIntegral<=g.bigIntegral);near(g.smallIntegral/g.bigIntegral,g.pairRatio/4);
    }
    assert.ok(c.P>-a&&c.Q<a);assert.ok(c.pointRatio<c.regionRatio);
  }
});
test('actual local ratios telescope, coarse factors multiply, open-region extremes need not be attained',()=>{
  for(let tick=6;tick<=16;tick++){
    const a=tick/20,c=chain(a);let actual=1,guarantee=1;
    for(let j=0;j<c.m;j++){const g=shot(a,j);near(g.x,c.nodes[j]);near(g.y,c.nodes[j+1]);
      assert.ok(g.pairRatio<=4);actual*=g.pairRatio;guarantee*=4;}
    near(actual,c.pointRatio);near(guarantee,c.chainBound);near(c.regionRatio,u(a)/u(-a));
    near(u(a*(1-1e-8))/u(-a*(1-1e-8)),c.regionRatio,6e-8);
  }
  assert.equal(chain(.3).m,2);assert.equal(chain(.8).m,16);
  assert.ok(chain(.55).r>chain(.55).d);
});
test('camera is continuous, final shot shows whole physical domain, and indices are bounded',()=>{
  const c=chain(.6);
  for(let j=1;j<c.m;j++){const l=shot(.6,j-1e-8),r=shot(.6,j+1e-8);near(l.x,r.x,3e-8);near(l.scale,r.scale,1e-7);near(l.camera,r.camera,3e-8);}
  assert.equal(shot(.6,100).whole,true);near(shot(.6,c.m).camera,0);near(shot(.6,c.m).scale,103);
  near(shot(.6,-1).x,c.P);assert.equal(setDomain(5),.8);assert.throws(()=>chain(.7+.01));assert.throws(()=>shot(.5,Infinity));
});
