import {renderDocumentMath,renderSegments,texNumber} from '../math.js';
import {teal,warm,ink,gray,seq,show,line,graph,dashed,plate} from '../figures.js';
import {packet,harmonicAt} from '../wave-energy/model.js';
import {compactHeatSample,outsideHeatBounds} from '../wave/model.js';

renderDocumentMath();
const f=plate('compare',renderSegments),domain=[-5,5], xx=seq(...domain,220);
f.watch(()=>{
  const key=f.control('kind').value,t=f.number('t'),h=f.number('h'),x=f.number('x'), harmonic=key==='laplace';
  f.control('t').disabled=harmonic;
  f.control('h').disabled=!harmonic;
  const profiles={
    transport:{title:'Transport｜沿特徵線搬運',fn:y=>packet(y-t)},
    laplace:{title:'Laplace｜半平面內的平衡切片',fn:y=>harmonicAt(y,h)},
    heat:{title:'Heat｜局部擾動向四周擴散',fn:y=>compactHeatSample(y,t)},
    wave:{title:'Wave｜同一座山分成兩半',fn:y=>(packet(y-t)+packet(y+t))/2},
  };
  const profile=profiles[key], v=profile.fn(x);
  f.draw(graph({width:542,height:250,heading:profile.title,
    xDomain:domain,yDomain:[-.045,1.13],xticks:[-4,-2,0,2,4].map(u=>[u,show(u)]),yticks:[0,.5,1],
    samples:xx,curves:[[packet,gray,true],[profile.fn,teal]],marks:[[x,v,warm]],
    extras:(X,Y,T,B)=>line(X(x),T,X(x),B,dashed(ink))}));
  f.values({t:show(t,3),h:show(h,3),x:show(x,3)});
  const what=harmonic?'離牆高度':'時間';
  const others=key==='heat'&&t>0?'此刻在任何有限位置都為正。':key==='wave'?'橫軸上的空檔可能是精確零。':'';
  if(key==='heat'&&t>0&&v===0){
    const log=outsideHeatBounds(x,t).logValue/Math.LN10;
    f.math(what,' ',[texNumber(t,4)],'。熱值極小，對數估計 ',['\\log_{10}u\\approx '+texNumber(log,3)],'。',others);
    return;
  }
  f.math(what,' ',[texNumber(harmonic?h:t,4)],'，該點位移或場值 ',
    [((harmonic||key==='heat'&&t>0)?'\\approx ':'=')+texNumber(v,5)],'。',others);
});
