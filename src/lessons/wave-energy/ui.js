export function playback(f, speed) {
  const time=f.control('t'),play=f.el('play'),pause=f.el('pause'),reset=f.el('reset'), max=Number(time.max);
  const step=Number(time.step);
  let running=false,frame=0,position,previous,lastDraw;
  const write=value=>{
    time.value=String(Math.min(max,Math.max(0,Math.round(value/step)*step)));
    time.dispatchEvent(new Event('input'));
  };
  function stop() {
    running=false;
    cancelAnimationFrame(frame);
    play.disabled=false;
    pause.disabled=true;
  }
  function update(now) {
    if(previous!==undefined)position+=Math.min(.11,(now-previous)/1000)*speed;
    previous=now;
    if(lastDraw===undefined||now-lastDraw>36||position>=max){
      write(position);
      lastDraw=now;
    }
    if(position>=max)stop();
    else if(running)frame=requestAnimationFrame(update);
  }
  function start() {
    if(running)return;
    if(Number(time.value)>=max)write(0);
    position=Number(time.value);
    previous=lastDraw=undefined;
    running=true;
    play.disabled=true;
    pause.disabled=false;
    frame=requestAnimationFrame(update);
  }
  stop();
  play.addEventListener('click',start);
  pause.addEventListener('click',stop);
  reset.addEventListener('click',()=>{stop();write(0);start();});
  time.addEventListener('pointerdown',stop);
  time.addEventListener('keydown',stop);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)stop();}).observe(play.closest('figure'));
  return {stop,write};
}

export function dragDiagram(root, update) {
  const diagram=()=>root.querySelector('svg');
  const move=event=>{
    const matrix=diagram()?.getScreenCTM();
    if(matrix) update(new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse()));
  };
  root.addEventListener('pointerdown',event=>{
    if(event.button!==0||event.target.closest('svg')!==diagram())return;
    root.setPointerCapture(event.pointerId);
    move(event);
  });
  root.addEventListener('pointermove',event=>{if(root.hasPointerCapture(event.pointerId))move(event);});
}
export function setRange(input,value) {
  input.value=String(Math.round(value/Number(input.step))*Number(input.step));
}
export function errorText(value) {
  if(value===0)return '0';
  const order=Math.floor(Math.log10(value));
  const leading=Math.ceil(value/10**order*1000)/1000;
  return leading+'\\times10^{'+order+'}';
}
