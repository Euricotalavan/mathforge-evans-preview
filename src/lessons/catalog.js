(() => {
  const catalog = __MATHFORGE_CATALOG__;
  const init = () => {
    const body = document.body;
    const slug = body.dataset.lesson;
    const preview = body.dataset.layout === 'preview';
    const isHome = !slug;
    const base = preview || isHome ? './' : '../';
    const href = id => base + (preview ? id + '.html' : id + '/index.html');
    const groups = catalog.flatMap(chapter => chapter.groups);
    const entry = groups.flatMap(group => group.entries).find(item => item.slug === slug);
    const make = (tag, label, attrs = {}) => {
      const node = document.createElement(tag);
      if (label) node.textContent = label;
      for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
      return node;
    };
    const anchor = (link, text, current) => make('a', text, current ?
      {href:link,'aria-current':current} : {href:link});
    const norm = value => value.normalize('NFKC').toLowerCase().replace(/[‐‑–—−]/g,'-');
    const heading = make('h2','Evans 目錄',{id:'mf-catalog-title'});
    const button = make('button','目錄',{type:'button',class:'mf-menu','aria-controls':'mf-catalog','aria-expanded':'false'});
    const masthead = document.querySelector('.masthead');
    const oldContents = masthead?.querySelector('.contents-link');
    if(oldContents) oldContents.replaceWith(button);
    else if(masthead) masthead.append(button);
    else body.prepend(button);

    const dialog = make('dialog','',{id:'mf-catalog','aria-labelledby':heading.id});
    const close = make('button','關閉',{type:'button',class:'mf-close'});
    const bar = make('div','',{class:'mf-bar'});
    bar.append(heading,close);
    const modeBar = make('div','',{class:'mf-modes','aria-label':'目錄範圍'});
    const book = make('button','全書目錄',{type:'button','aria-pressed':'true'});
    const page = make('button','本篇目錄',{type:'button','aria-pressed':'false'});
    modeBar.append(book);
    if(entry) modeBar.append(page);
    const bookArea = make('div');
    const searchLabel=make('label','搜尋教材或題號',{class:'mf-search'});
    const search=make('input','',{type:'search',placeholder:'Harnack、3.3.2、Hopf–Lax、第 3 題'});
    searchLabel.append(search);
    const results=make('nav','',{'aria-label':'全書目錄'});
    const local=make('nav','',{'aria-label':'本篇目錄',hidden:''});
    bookArea.append(searchLabel,results);
    dialog.append(bar,modeBar,bookArea,local);
    body.append(dialog);
    let mode='book';
    const setMode = next => {
      mode = next;
      book.setAttribute('aria-pressed',String(next==='book'));
      page.setAttribute('aria-pressed',String(next==='page'));
      bookArea.hidden=next!=='book';
      local.hidden=next!=='page';
      if(next==='page') syncSection();
    };
    book.addEventListener('click',()=>setMode('book'));
    page.addEventListener('click',()=>setMode('page'));

    function renderBook(container, query='', expanded=false) {
      container.replaceChildren();
      if(!isHome) container.append(anchor('./index.html','全書入口'));
      let matches=0;
      for(const chapter of catalog) {
        const node=make('details','',{class:'mf-chapter'});
        node.open=true;
        node.append(make('summary','Chapter '+chapter.chapter+' · '+chapter.title));
        let hits=0;
        for(const group of chapter.groups){
          const info=group.entries.map(item=>{
            const qualified=query.match(/^(?:chapter\s*([23])\s*problem\s*|第\s*([二三23])\s*章\s*第\s*)(\d+)(?:\s*\(?([a-c])\)?)?\s*題?$/);
            const chapterNumber=qualified?.[1]??({二:'2',三:'3'})[qualified?.[2]]??qualified?.[2];
            const targets=query?item.targets.filter(t=>{
              if(qualified)return chapter.chapter===chapterNumber&&t.question===qualified[3]&&(!qualified[4]||t.part===qualified[4]);
              const n=t.question??'';
              const part=t.part?'('+t.part+')':'';
              return norm(t.title+' '+(t.keywords??'')).includes(query)||
                (n&&['第'+n+part+'題','第 '+n+part+' 題','q'+n+part,n+part].includes(query));
            }):[];
            const include=norm([item.title,item.intro,item.keywords,group.section,group.title].join(' ')).includes(query)||
              (item.slug.startsWith('problems-')&&'習題題目'.includes(query));
            return {item,targets,include};
          }).filter(x=>x.include||x.targets.length);
          if(query&&!info.length)continue;
          const subsection=make('details','',{class:'mf-subsection'});
          subsection.open=expanded||!!query||group.entries.includes(entry);
          subsection.append(make('summary','§'+group.section+' · '+group.title+(group.entries.length?'':' · 待完成')));
          if(!group.entries.length)subsection.append(make('p','待完成'));
          const list=make('ul');
          for(const {item,targets} of info){
            const li=make('li');
            const link=anchor(href(item.slug),item.title,item===entry?'page':undefined);
            li.append(link);
            if(item.intro)li.append(make('small',item.intro));
            for(const target of query?targets:item.targets.filter(target=>target.featured))
              li.append(anchor(href(item.slug)+'#'+target.id,target.question?
                '第'+({'2':'二','3':'三'})[chapter.chapter]+'章 · '+target.title:target.title));
            list.append(li);
          }
          if(info.length)subsection.append(list);
          node.append(subsection);
          hits+=info.length;
        }
        if(!query||hits)container.append(node);
        matches+=hits;
      }
      if(query&&!matches)container.append(make('p','找不到符合的教材。',{role:'status'}));
    }

    renderBook(results);
    search.addEventListener('input',()=>renderBook(results,norm(search.value.trim())));
    const landing=document.querySelector('[data-catalog-landing]');
    if(landing)renderBook(landing,'',true);

    const localLinks=[];
    const list=make('ul');
    for(const t of entry?.targets??[]){
      const li=make('li','',{class:t.level>2?'mf-indent':''});
      const link=anchor('#'+t.id,t.title);
      li.append(link);
      list.append(li);
      localLinks.push([link,document.getElementById(t.id)]);
    }
    if(localLinks.length)local.append(list);
    else local.append(make('p','本篇只有一個主題。'));
    function syncSection(){
      let current;
      for(const [link,target] of localLinks)
        if(target?.getBoundingClientRect().top<=104)current=link;
      for(const [link] of localLinks)
        if(link===current)link.setAttribute('aria-current','location');
        else link.removeAttribute('aria-current');
    }

    const media=matchMedia('(max-width: 767px)');
    const open=()=>{
      if(dialog.open){dialog.close();return;}
      if(media.matches)dialog.showModal();
      else dialog.show();
      button.setAttribute('aria-expanded','true');
      (mode==='page'?page:book).focus();
      syncSection();
    };
    button.addEventListener('click',open);
    close.addEventListener('click',()=>dialog.close());
    dialog.addEventListener('close',()=>{
      button.setAttribute('aria-expanded','false');
      if(document.activeElement===body || dialog.contains(document.activeElement))button.focus({preventScroll:true});
    });
    dialog.addEventListener('keydown',event=>{
      if(event.key==='Escape'&&dialog.open){event.preventDefault();dialog.close();}
    });
    media.addEventListener('change',()=>{if(dialog.open)dialog.close();});

    const positionKey='mathforge:reading:'+slug;
    const save=()=>{if(slug)try{sessionStorage.setItem(positionKey,String(scrollY));}catch{}};
    window.addEventListener('pagehide',save);
    function reveal(target, focus=false){
      if(!target||target.closest('[hidden]'))return;
      for(let panel=target.closest('details');panel;panel=panel.parentElement?.closest('details'))panel.open=true;
      target.scrollIntoView({block:'start'});
      if(focus){
        if(!target.hasAttribute('tabindex'))target.setAttribute('tabindex','-1');
        target.focus({preventScroll:true});
      }
      syncSection();
    }
    const targetOf = hash=>{
      try { return document.getElementById(decodeURIComponent(hash.slice(1))); }
      catch { return null; }
    };
    dialog.addEventListener('click',event=>{
      const link=event.target.closest('a');
      if(!link||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
      const dest=new URL(link.href,location.href);
      if(dest.pathname===location.pathname){
        event.preventDefault();
        dialog.close();
        if(dest.hash){
          if(location.hash!==dest.hash)history.pushState(null,'',dest.hash);
          reveal(targetOf(dest.hash),true);
        }
      }else{save();dialog.close();}
    });
    let frame=0;
    addEventListener('scroll',()=>{
      if(!frame&&dialog.open&&mode==='page')frame=requestAnimationFrame(()=>{frame=0;syncSection();});
    },{passive:true});
    const initial=()=>{
      if(location.hash){reveal(targetOf(location.hash));return;}
      if(slug&&performance.getEntriesByType('navigation')[0]?.type!=='back_forward'){
        try{const saved=sessionStorage.getItem(positionKey);if(saved!=null)scrollTo(0,Number(saved));}catch{}
      }
    };
    if(document.readyState==='complete')initial();
    else addEventListener('load',initial,{once:true});
    addEventListener('hashchange',()=>{if(slug&&location.hash)reveal(targetOf(location.hash));});
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
