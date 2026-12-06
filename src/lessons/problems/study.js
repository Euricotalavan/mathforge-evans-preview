export function migrateStudy(saved, splitQuestions) {
  const source=saved && typeof saved==='object'?saved:{};
  const state={...source,status:{...source.status},steps:{...source.steps},
    legacyParts:{...source.legacyParts},last:source.last??null};
  for(const key of splitQuestions){
    if(!Object.hasOwn(state.legacyParts,key)){
      state.legacyParts[key]={status:state.status[key]??'',steps:state.steps[key]??0};
    }
  }
  if(splitQuestions.length)state.schema=2;
  return state;
}

export function installStudy({storageKey, topics, questions, advance, legacy=false, progress}) {
  const read=()=>{
    try {
      const saved=JSON.parse(localStorage.getItem(storageKey));
      return migrateStudy(saved,splitQuestions);
    } catch { return migrateStudy(null,splitQuestions); }
  };
  const change=update=>{
    const state=read();
    update(state);
    try { localStorage.setItem(storageKey,JSON.stringify(state)); } catch {}
    return state;
  };
  const articles=[...document.querySelectorAll('[data-question]')];
  const splitQuestions=legacy?articles.filter(q=>q.querySelector('[data-part-summary]')).map(q=>q.dataset.question):[];
  const ids=articles.flatMap(q=>[q,...q.querySelectorAll('[data-part]')]);
  const resume=document.querySelector('[data-resume]');
  const topic=document.body.dataset.lesson;
  const announce=document.querySelector('[data-announcement]');
  const mark=(state,id)=>{if(topic)state.last={topic,id};};
  const refresh=()=>{
    const {last,status,legacyParts}=read();
    if(last&&topics.includes(last.topic)&&/^q[1-9][0-9]?(?:-[a-d])?$/.test(last.id)){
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
    for(const q of articles){
      const summary=q.querySelector('[data-part-summary]');
      if(!summary)continue;
      const parts=[...q.querySelectorAll('[data-part]')];
      const completed=parts.filter(part=>status[part.id]==='done').length;
      const history=legacyParts[q.dataset.question];
      summary.textContent='小題已完成 '+completed+'／'+parts.length+'。'+
        (history?.status==='done'?'舊版整題曾標為完成，各小題的學習紀錄由這版開始。':'');
    }
  };
  const stagesOf=q=>[...q.querySelectorAll('[data-stage]')].filter(stage=>stage.closest('[data-part],[data-question]')===q);
  const partAdvance=['先自己想想','看方向提示','看關鍵觀察','看證明骨架','看完整解答'];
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
    if(!next.hidden)next.textContent=(legacy&&q.matches('[data-part]')?partAdvance:advance)[reached];
    return stages[reached-1];
  }
  const keyOf=q=>legacy&&q.matches('[data-question]')?q.dataset.question:q.id;
  const initial=splitQuestions.length?change(()=>{}):read();
  for(const q of ids){
    const id=keyOf(q);
    const control=[...q.querySelectorAll('[data-status]')].find(input=>input.closest('[data-part],[data-question]')===q);
    control.value=initial.status[id]??'';
    control.addEventListener('change',()=>{
      change(state=>{state.status[id]=control.value;mark(state,q.id);});
      refresh();
    });
  }
  const ladders=ids.filter(q=>stagesOf(q).length);
  for(const q of ladders){
    const id=keyOf(q), total=stagesOf(q).length;
    updateSteps(q,initial.steps[id],{open:legacy&&q.matches('[data-question]')});
    q.querySelector('[data-next]').addEventListener('click',()=>{
      const state=change(s=>{
        s.steps[id]=Math.min(total,(Number(s.steps[id])||0)+1);
        mark(s,q.id);
      });
      updateSteps(q,state.steps[id],{open:true})?.querySelector('summary').focus({preventScroll:true});
      refresh();
    });
    q.querySelector('[data-reveal]')?.addEventListener('click',()=>{
      const full=legacy&&q.matches('[data-part]')?total:total-1;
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
      for(const id of Object.keys(s.steps)){
        if(legacy&&/^\d+$/.test(id)&&s.legacyParts[id])continue;
        const limit=legacy&&id.includes('-')?4:cap;
        s.steps[id]=Math.min(limit,s.steps[id]);
      }
    });
    for(const q of ladders)updateSteps(q,state.steps[keyOf(q)],{close:!legacy||q.matches('[data-part]')});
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
