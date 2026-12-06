
import {renderDocumentMath,renderSegments,texNumber} from '../math.js';
import {teal,blue,warm,gray,seq,show,stroke,line,dot,path,dashed,arrow,plate,graph,svg,title,text,lin} from '../figures.js';
import {plotTools} from '../hopf-lax/ui.js';
import {quarticLine,smoothedField,coneSlice,cutoffData,phi} from '../semiconcavity/model.js';

renderDocumentMath();
const {chart,curve,cursor,set}=plotTools({graph,seq,show,stroke,path,dashed,line,dot,arrow});
const m=(key,value)=>[key+'='+texNumber(value,5)];

{
  const f=plate('linearize',renderSegments);
  f.watch(()=>{
    const p=f.number('p'),q=f.number('q'),{average,difference,wTime}=quarticLine(p,q),H=x=>x**4/4;
    f.draw(chart({heading:'梯度 p · H 的兩個高度',domain:[-1.65,1.65],series:[
      curve([-1.65,1.65],H,teal),{points:[[q,H(q)],[p,H(p)]],color:warm}],
      marks:[[p,H(p),warm],[q,H(q),blue]]}),
    chart({heading:'線段參數 r · DH 與平均',domain:[0,1],series:[
      curve([0,1],r=>(r*p+(1-r)*q)**3,teal),curve([0,1],()=>average,blue,true)],
      marks:[[0,q**3,blue],[1,p**3,warm]]}));
    f.values({p:show(p),q:show(q)});
    f.math(m('b',average),' · ',m('H(Du)-H(D\\tilde u)',difference),' · ',
      m('Dw',p-q),' · ',m('w_t',wTime),' ｜ ',['w_t+b\\,Dw=0']);
  });
}

{
  const f=plate('divergence',renderSegments);
  f.watch(()=>{
    const a=f.number('a'),c=f.number('c'),eps=f.number('eps'),x=f.number('x');
    const state=y=>smoothedField(a,c,eps,y),{b,div,maxDiv}=state(x),domain=[-2.15,2.15];
    f.draw(chart({heading:'空間位置 · 平均梯度 b',domain,series:[curve(domain,y=>state(y).b,teal)],
      marks:[[x,b,warm]],decorate:p=>({behind:cursor(x,p,gray)})}),
    chart({heading:'散度 · 只控制上界',domain,series:[curve(domain,y=>state(y).div,blue,false,172),
      curve(domain,()=>maxDiv,teal,true)],marks:[[x,div,warm]],decorate:p=>({behind:cursor(x,p,gray)})}));
    f.values({a:show(a),c:show(c),eps:show(eps),x:show(x)});
    f.math(m('b',b),' · ',m('b_x',div),' ｜ ',m('\\text{散度上界}',maxDiv),'。');
  });
}

{
  const f=plate('cone',renderSegments);
  const play=f.el('play');
  let frame=null,start=0,origin=0;
  function stop(){
    if(frame!==null)cancelAnimationFrame(frame);
    frame=null;
    play.textContent='播放縮小的球';
    play.setAttribute('aria-pressed','false');
  }
  f.el('match').addEventListener('click',()=>set(f,{b:f.control('side').value==='right'?-1:1}));
  function draw(){
    const x=f.number('x'),t0=f.number('t'),part=f.number('part'),R=f.number('r'),ratio=f.number('b');
    const side=f.control('side').value, out=coneSlice(x,t0,part,R,ratio,side);
    const X=lin(x-R*t0*1.22,x+R*t0*1.22,43,332),Y=lin(0,t0,194,55);
    const triangle=[[X(x-R*t0),Y(0)],[X(x),Y(t0)],[X(x+R*t0),Y(0)],[X(x-R*t0),Y(0)]];
    const cn=title(30,'反向錐與現在的時間切片')+line(33,194,337,194,'class="axis"')+
      line(43,194,43,46,'class="axis"')+path(triangle,'style="fill:var(--fill-green)" '+stroke(teal,2))+
      line(X(x-out.radius),Y(out.t),X(x+out.radius),Y(out.t),stroke(warm,4))+
      dot(X(x),Y(t0),5,'fill="'+warm+'"')+text(X(x)+12,Y(t0)-5,'未來觀察點')+
      text(31,52,'t')+text(328,213,'x');
    const xLeft=X(x-out.radius),xRight=X(x+out.radius),boundary=X(out.boundary);
    const stem=out.outward;
    const slice=title(30,'縮小區域 · 選定邊界的速度')+line(24,123,336,123,'class="axis"')+
      line(xLeft,123,xRight,123,stroke(teal,6))+dot(xLeft,123,4,'fill="'+teal+'"')+
      dot(xRight,123,4,'fill="'+teal+'"')+dot(boundary,123,7,'fill="'+warm+'"')+
      arrow([boundary,87],[boundary+stem*21,87],gray)+
      (ratio===0?dot(boundary,145,4,'fill="'+blue+'"'):arrow([boundary,145],[boundary+ratio*24,145],blue))+
      arrow([boundary,178],[boundary-stem*26,178],warm)+
      text(28,69,'外法向 ν')+text(28,151,'b')+text(28,201,'邊界朝內 · 速率 R');
    f.draw(svg(360,225,'反向錐、未來點與時間切片',cn),svg(360,225,'局部速度與移動邊界',slice));
    f.values({x:show(x),t:show(t0),part:show(part),r:show(R),b:show(ratio)});
    f.math(m('t',out.t),' · ',m('\\rho(t)',out.radius),' · ',m('b',out.b),' · ',
      m('\\nu',out.outward),' · ',m('\\text{邊界速度}',out.boundaryVelocity),' ｜ ',
      m('-(b\\nu+R)',out.flux),'。',out.radius===0?'已到錐的頂點。':out.flux===0?'向內速度達到 R，這側通量為零。':'這側的能量邊界項非正。');
  }
  function animate(now){
    if(!start)start=now;
    const next=Math.min(1,Math.round((origin+(now-start)/2400)*100)/100), slider=f.control('part');
    if(next!==f.number('part')){ slider.value=String(next); draw(); }
    if(next===1)stop();
    else frame=requestAnimationFrame(animate);
  }
  play.addEventListener('click',()=>{
    if(frame!==null){stop();return;}
    if(f.number('part')===1)f.control('part').value='0';
    origin=f.number('part'); start=0;
    play.textContent='暫停';play.setAttribute('aria-pressed','true');
    frame=requestAnimationFrame(animate);
  });
  f.watch(()=>{stop();draw();});
}

{
  const f=plate('cutoff',renderSegments);
  f.el('half').addEventListener('click',()=>set(f,{delta:Math.max(.01,Math.round(f.number('delta')*50)/100)}));
  f.watch(()=>{
    const delta=f.number('delta'),M=f.number('m'),C=f.number('c'),r=f.number('end');
    const isRepair=f.control('view').value==='repair';
    f.el('repair').hidden=!isRepair;
    f.el('half').hidden=!isRepair;
    if(!isRepair){
      f.draw(chart({heading:'e(t)=t：在零時為零，後來卻上升',domain:[0,2],ylim:[0,2.1],
        series:[curve([0,2],t=>t,teal)],marks:[[0,0,warm]]}));
      f.math('取 C=1，對 t>0 有 e′=e/t。係數 1/t 在零附近不可積，不能用普通 Gronwall 從零初值推出恆零。');
      return;
    }
    const {threshold,exponent}=cutoffData(delta,M,C,r),range=[-3.2,3.2];
    f.draw(chart({heading:'e(t)=t · 從正時間 δ 起算',domain:[0,r],series:[
      curve([0,r],x=>x,gray,true),curve([delta,r],()=>0,teal)],
      marks:[[delta,delta,blue],[delta,0,warm],[r,0,warm]],decorate:p=>({behind:cursor(delta,p,gray)})}),
    chart({heading:'差值 w · φδ 的零值區間',domain:range,ylim:[0,1],series:[curve(range,z=>phi(z,threshold,.15),teal)],marks:[[-threshold,0,warm],[threshold,0,warm]],
      decorate:({X,topPixel,bottomPixel})=>({behind:'<rect x="'+X(-threshold)+'" y="'+topPixel+
        '" width="'+(X(threshold)-X(-threshold))+'" height="'+(bottomPixel-topPixel)+'" fill="var(--fill-warm)"/>'})}));
    f.values({delta:show(delta),m:show(M),c:show(C),end:show(r)});
    f.math(m('\\delta M',threshold),' · ',m('C\\int_\\delta^r(1+1/s)\\,ds',exponent),
      ' ｜ 截斷後以 ',['e(\\delta)=0'],' 起算，所以 ',['e(r)=0'],'。');
  });
}
