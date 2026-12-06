export function oleinikPlots(figures, plots, waves) {
  const {teal,blue,warm,gray,seq,stroke,line,dot,dashed}=figures;
  const {chart,curve,cursor}=plots;
  const {series,jumpMarks,profile}=waves;
  const domain=[-1,4.6];
  const at=(x,viewport)=>({behind:cursor(x,viewport,gray)});
  const initialPulse=[[domain[0],0],[0,0],null,[0,1],[1,1],null,[1,0],[domain[1],0]];
  const accumulated=[[domain[0],0],[0,0],[1,1],[domain[1],1]];

  function pulseCharts({front,x,state,heightAt}) {
    const s=front.position,c=front.fanEnd;
    const middle=c<s?[[c,1],[s,front.left]]:[[s,front.left]];
    const statePath=[[domain[0],0],[0,0],...middle,null,[s,0],[domain[1],0]];
    return [
      profile({heading:'初始狀態 g',domain,points:initialPulse,at:x}),
      profile({heading:'累積初值 h',domain,points:accumulated,at:x}),
      profile({heading:'Hopf–Lax 最佳值 w',domain,
        points:[...seq(domain[0],s,85).map(y=>[y,heightAt(y)]),[domain[1],1]],
        marks:[[x,state.height,warm]],at:x}),
      profile({heading:'Lax–Oleinik 狀態 u',domain,points:statePath,at:x,
        jumps:jumpMarks(s,front.left,0),marks:[[x,state.value,warm]]}),
    ];
  }

  function pairingPlot(routes,heading,interactive) {
    const routesDomain=[-2.15,2.15];
    return chart({heading,domain:routesDomain,ylim:[0,1],yticks:[],xticks:[-2,0,2],
      decorate:({X,Y})=>{
        const bars=line(X(-2.1),Y(0),X(2.1),Y(0),dashed(gray))+
          line(X(-2.1),Y(1),X(2.1),Y(1),dashed(gray));
        const paths=routes.map(({x,y},i)=>{
          const color=i===0?teal:blue;
          const names=i===0?['x1',y<routes[1].y?'y0':'y1']:['x2',y>routes[0].y?'y1':'y0'];
          const marked=([a,k])=>dot(X(a),Y(k),5,'fill="'+color+'" pointer-events="none"');
          const hit=([a,k],key)=>interactive?
            dot(X(a),Y(k),14,'data-grip="'+key+'" class="hj-handle" fill="transparent"'):'';
          return line(X(y),Y(0),X(x),Y(1),stroke(color,2.5))+
            marked([x,1])+marked([y,0])+hit([x,1],names[0])+hit([y,0],names[1]);
        }).join('');
        return {front:bars+paths};
      },
    });
  }

  function draggablePair(f,set) {
    const drawing=f.el('drawing');
    let active;
    drawing.addEventListener('pointerdown',event=>{
      const grip=event.target.closest('[data-grip]');
      if(!grip||event.button!==0||active) return;
      active={key:grip.dataset.grip,pointer:event.pointerId};
      drawing.setPointerCapture(event.pointerId);
    });
    drawing.addEventListener('pointermove',event=>{
      if(active?.pointer!==event.pointerId)return;
      const plot=drawing.querySelector('svg');
      const point=new DOMPoint(event.clientX,event.clientY).matrixTransform(plot.getScreenCTM().inverse());
      const x=-2.15+4.3*(point.x-48)/(339-48);
      set(f,{[active.key]:Math.max(-2,Math.min(2,Math.round(x*20)/20))});
    });
    drawing.addEventListener('lostpointercapture',event=>{
      if(active?.pointer===event.pointerId)active=undefined;
    });
  }

  return {domain,at,curve,chart,series,pulseCharts,pairingPlot,draggablePair};
}
