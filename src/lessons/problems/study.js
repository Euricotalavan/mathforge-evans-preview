export function installStudy({storageKey, topics, questions, advance, legacy=false, progress}) {
  const read=()=>{
    try {
      const saved=JSON.parse(localStorage.getItem(storageKey));
      return {status:saved?.status??{},steps:saved?.steps??{},last:saved?.last??null};
    } catch { return {status:{},steps:{},last:null}; }
  };
  const change=update=>{
    const state=read();
    update(state);
    try { localStorage.setItem(storageKey,JSON.stringify(state)); } catch {}
    return state;
  };
  const articles=[...document.querySelectorAll('[data-question]')];
  const ids=articles.flatMap(q=>[q,...q.querySelectorAll('[data-part]')]);
  const resume=document.querySelector('[data-resume]');
  const topic=document.body.dataset.lesson;
  const announce=document.querySelector('[data-announcement]');
  const mark=(state,id)=>{if(topic)state.last={topic,id};};
  const refresh=()=>{
    const {last,status}=read();
    if(last&&topics.includes(last.topic)&&/^q[1-9][0-9]?(?:-[a-c])?$/.test(last.id)){
      const base=document.body.dataset.layout==='preview'?'./'+last.topic+'.html':'../'+last.topic+'/index.html';
      const [number,part]=last.id.slice(1).split('-');
      resume.href=base+'#'+last.id;
      resume.textContent='回到上次閱讀 · 第 '+number+(part?'('+part+')':'')+' 題';
      resume.hidden=false;
    }
    if(progress){
      const complete=questions.filter(group=>group.every(id=>status[id]==='done')).length;
      progress.textContent='第三章已完成 '+complete+'／'+questions.length+' 題';
    }
  };
  const stagesOf=q=>[...q.querySelectorAll('[data-stage]')];
  function updateSteps(q,amount,{open=false,close=false}={}){
    const stages=stagesOf(q);
    const reached=Math.max(0,Math.min(stages.length,Number(amount)||0));
    for(const [i,stage] of stages.entries()){
      stage.hidden=i>=reached;
      if(stage.hidden||close)stage.open=false;
    }
    if(open&&reached)stages[reached-1].open=true;
    const next=q.querySelector('[data-next]');
    next.hidden=reached===stages.length;
    if(!next.hidden)next.textContent=advance[reached];
    return stages[reached-1];
  }
  const keyOf=q=>legacy?q.dataset.question:q.id;
  const initial=read();
  for(const q of ids){
    const id=keyOf(q);
    const control=[...q.querySelectorAll('[data-status]')].find(input=>input.closest('[data-part],[data-question]')===q);
    control.value=initial.status[id]??'';
    control.addEventListener('change',()=>{
      change(state=>{state.status[id]=control.value;mark(state,q.id);});
      refresh();
    });
  }
  for(const q of articles){
    const id=keyOf(q), total=stagesOf(q).length;
    updateSteps(q,initial.steps[id],{open:legacy});
    q.querySelector('[data-next]').addEventListener('click',()=>{
      const state=change(s=>{
        s.steps[id]=Math.min(total,(Number(s.steps[id])||0)+1);
        mark(s,q.id);
      });
      updateSteps(q,state.steps[id],{open:true})?.querySelector('summary').focus({preventScroll:true});
      refresh();
    });
    q.querySelector('[data-reveal]')?.addEventListener('click',()=>{
      const full=total-1;
      const state=change(s=>{s.steps[id]=Math.max(full,Number(s.steps[id])||0);mark(s,q.id);});
      updateSteps(q,state.steps[id]);
      const stage=stagesOf(q)[full-1];
      stage.open=true;
      stage.querySelector('summary').focus({preventScroll:true});
      refresh();
    });
  }
  document.querySelector('[data-hide]').addEventListener('click',()=>{
    const cap=legacy?3:4;
    const state=change(s=>{
      for(const id of Object.keys(s.steps))s.steps[id]=Math.min(cap,s.steps[id]);
    });
    for(const q of articles)updateSteps(q,state.steps[keyOf(q)],{close:!legacy});
    const spoiler=document.querySelector('[data-lab="diamond"] [data-knob="show"]');
    if(spoiler&&spoiler.value!=='hide'){
      spoiler.value='hide';
      spoiler.dispatchEvent(new Event('input'));
    }
    announce.textContent='完整解答與回顧已收起。';
  });
  let timer;
  const remember=()=>{
    const line=Math.min(270,innerHeight*.38);
    const eligible=ids.filter(q=>!q.closest('[hidden]')).findLast(q=>q.getBoundingClientRect().top<=line);
    if(!eligible||!topic)return;
    const {last}=read();
    const marked=last?.topic===topic?document.getElementById(last.id):null;
    if(marked?.matches('[data-part]')&&marked.closest('[data-question]')===eligible.closest('[data-question]')){
      const {top,bottom}=marked.getBoundingClientRect();
      if(top<innerHeight&&bottom>0)return;
    }
    if(last?.id!==eligible.id||last.topic!==topic){
      change(s=>{s.last={topic,id:eligible.id};});
      refresh();
    }
  };
  addEventListener('scroll',()=>{clearTimeout(timer);timer=setTimeout(remember,170);},{passive:true});
  addEventListener('pagehide',remember);
  refresh();
}
