
export function plotTools({graph,seq,show,stroke,path,dashed,line,dot,arrow}) {
  function chart({heading,domain,series=[],marks=[],include=[],ylim,xticks,yticks,decorate}) {
    const values = [...series.flatMap(({points})=>points.map(point=>point?.[1]).filter(Number.isFinite)),
      ...marks.map(mark=>mark[1]), ...include];
    let bottom = Math.min(0,...values), top = Math.max(0,...values);
    if (ylim) [bottom,top] = ylim;
    const span = Math.max(.01, top-bottom);
    const low = bottom-.1*span, high = top+.1*span;
    const dx = domain[1]-domain[0];
    const step = niceStep(span/3);
    const ticks = [];
    for(let j=Math.ceil(bottom/step); j<=Math.floor(top/step);j++) ticks.push(j*step);
    return graph({heading,xDomain:domain,yDomain:[low,high],
      xticks:(xticks ?? [domain[0],domain[0]+dx/2,domain[1]]).map(x=>[x,number(x)]),
      yticks:yticks??ticks,formatY:number,curves:[],
      extras:(X,Y,topPixel,bottomPixel)=>{
        const viewport = {X,Y,topPixel,bottomPixel,low,high};
        const decoration = decorate?.(viewport)??{};
        return (decoration.behind??'') +
          series.map(({points,color,ghost})=>drawSeries(points,X,Y,ghost?dashed(color):stroke(color,2.5))).join('') +
          marks.filter(([x])=>x>=domain[0]&&x<=domain[1]).map(([x,y,color,hollow])=>dot(X(x),Y(y),4.6,
            hollow?'fill="var(--chart)" '+stroke(color,2):'fill="'+color+'" stroke="var(--chart)" stroke-width="1.3"')).join('') +
          (decoration.front??'');
      }});
  }

  function drawSeries(points,X,Y,attrs) {
    const segments=[[]];
    for(const point of points) {
      if (point === null) segments.push([]);
      else segments.at(-1).push([X(point[0]),Y(point[1])]);
    }
    return segments.filter(points=>points.length>1).map(points=>path(points,attrs)).join('');
  }

  function number(x) {
    return Math.abs(x)>=100 ? show(x,0) : Math.abs(x)>=10 ? show(x,1) : show(x,2);
  }

  function niceStep(x) {
    const place=10**Math.floor(Math.log10(x));
    return ([1,2,5,10].find(n=>n*place>=x)??10)*place;
  }

  const curve = (domain,fn,color,ghost=false,n=100) => ({color,ghost,points:seq(...domain,n).map(x=>[x,fn(x)])});
  const cursor = (x,{X,topPixel,bottomPixel},color) => line(X(x),topPixel,X(x),bottomPixel,dashed(color));
  const handle = (at,key,color) => dot(...at,14,'data-handle="'+key+'" class="hj-handle" fill="transparent"') +
    dot(...at,6.5,'fill="'+color+'" pointer-events="none"');

  function set(plate,values) {
    for(const [key,value] of Object.entries(values)) plate.control(key).value=String(value);
    plate.control(Object.keys(values).at(-1)).dispatchEvent(new Event('input'));
  }

  function dragPosition(plate, positionFromFraction) {
    const drawing=plate.el('drawing');
    let active=null;
    drawing.addEventListener('pointerdown',event=>{
      const grip=event.target.closest('[data-handle]');
      if(!grip||active||event.button!==0) return;
      active={key:grip.dataset.handle,pointer:event.pointerId};
      drawing.setPointerCapture(event.pointerId);
    });
    drawing.addEventListener('pointermove',event=>{
      if(active?.pointer!==event.pointerId) return;
      const svg=drawing.querySelector('svg');
      const point=new DOMPoint(event.clientX,event.clientY).matrixTransform(svg.getScreenCTM().inverse());
      const input=plate.control(active.key);
      const y=Math.max(Number(input.min),Math.min(Number(input.max),positionFromFraction((205-point.y)/160)));
      set(plate,{[active.key]:Math.round(y*1000)/1000});
    });
    drawing.addEventListener('lostpointercapture',event=>{
      if(active?.pointer===event.pointerId) active=null;
    });
  }

  return {chart,curve,cursor,handle,arrow,set,dragPosition};
}
