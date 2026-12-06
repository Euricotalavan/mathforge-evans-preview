import {createHash} from 'node:crypto';

const sections = [
  ['2', 'Four Important Linear PDE', [
    ['2.1','Transport Equation',['river']],
    ['2.2','Laplace Equation',['laplace','mean-value','rigidity:Harnack Liouville estimates','green-function:Green Poisson','energy-methods']],
    ['2.3','Heat Equation',['heat','heat-ball','heat-maximum','heat-cauchy','heat-regularity','heat-energy']],
    ['2.4','Wave Equation',['wave','wave-spheres','wave-descent','wave-dimensions','wave-duhamel','wave-energy','chapter-two']],
    ['2.5','Problems',['problems-transport','problems-laplace','problems-heat','problems-wave']],
  ]],
  ['3', 'Nonlinear First-Order PDE', [
    ['3.1','Complete Integrals, Envelopes',['complete-integrals','envelopes']],
    ['3.2','Characteristics',['characteristic-collision:Burgers','characteristic-odes','characteristic-boundary','characteristic-local']],
    ['3.3','Hamilton–Jacobi Equations',[
      'path-action:3.3.1 Euler–Lagrange','hamilton-ode:3.3.1','legendre-transform:3.3.2 Legendre',
      'hopf-lax:3.3.2 Hopf–Lax','hopf-lax-dynamic:3.3.2 Hopf–Lax','hopf-lax-solution:3.3.2 Hopf–Lax',
      'semiconcavity:3.3.3','hj-weak-solutions:3.3.3','hj-uniqueness:3.3.3',
    ]],
    ['3.4','Conservation Laws',[
      'conservation-integral:3.4.1','rankine-hugoniot:3.4.1 Rankine–Hugoniot','shock-entropy:3.4.1 Rarefaction',
      'lax-oleinik:3.4.2 Lax–Oleinik','lax-oleinik-integral:3.4.2 Lax–Oleinik',
      'entropy-estimate:3.4.3 Lemma Entropy condition','entropy-duality:3.4.3 Theorem 3 adjoint',
      'entropy-uniqueness:3.4.3 Theorem 3 Total variation',
      "riemann-problem:3.4.4 Riemann Theorem 4 shock rarefaction",
      "decay-sup:3.4.5 Long time behavior Theorem 5 L infinity",
      "n-wave:3.4.5 Long time behavior Theorem 6 N-wave 正文覆蓋審計 習題覆蓋審計 2.6 3.6 References",
    ]],
    ['3.5','Problems',[
      'problems-geometry:Chapter 3 Problems Complete integrals Envelopes implicit PDE',
      'problems-characteristics:Chapter 3 Problems characteristics flow Jacobian',
      'problems-variational:Chapter 3 Problems Legendre transform Hopf–Lax semiconcavity',
      'problems-conservation:Chapter 3 Problems entropy Burgers N-wave',
    ]],
  ]],
];

const attribute = (source, name) => source.match(new RegExp('\\b'+name+'="([^"]*)"'))?.[1];
const plain = value => value.replace(/<[^>]+>/g,'').replace(/\\\(([^\n]*?)\\\)/g,'$1')
  .replace(/&(?:amp|lt|gt|quot|nbsp);/g,s=>({'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&nbsp;':' '})[s]).trim();

function indexPage(slug, source) {
  const isExercise=slug.startsWith('problems-');
  const title=plain((isExercise?source.match(/<title>([\s\S]+?)｜/):source.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/))[1]);
  const intro=plain(source.match(/<p class="reference">([\s\S]*?)<\/p>/)?.[1]??'');
  const ids=new Set([...source.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]));
  const targets=[];
  const html=source.replace(/<main\b[\s\S]*?<\/main>/, main=>{
    if(isExercise){
      for(const m of main.matchAll(/<article\b([^>]*\bdata-question="(\d+)"[^>]*)>([\s\S]*?)<\/article>/g)){
        const question=m[2],title=plain(m[3].match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/)[1]);
        targets.push({id:attribute(m[1],'id'),title,question,keywords:attribute(m[1],'data-keywords')});
        for(const [,attrs,part] of m[3].matchAll(/<section\b([^>]*\bdata-part="([a-d])"[^>]*)>/g))
          targets.push({id:attribute(attrs,'id'),title:'第 '+question+'('+part+') 題',question,part,level:3});
      }
      return main;
    }
    let latest='';
    return main.replace(/<h([2-4])\b([^>]*)>([\s\S]*?)<\/h\1>|<figure\b([^>]*)>/g,(whole,level,attrs,label,figure)=>{
      if(figure!==undefined){
        const id=attribute(figure,'id');
        if(id&&/\bexperiment\b/.test(attribute(figure,'class')??''))
          targets.push({id,title:latest?'互動 · '+latest:'互動實驗',level:3});
        return whole;
      }
      const name=plain(label);
      if(!name||/^(本篇路線|下一篇|本篇目錄)$/.test(name))return whole;
      let id=attribute(attrs,'id');
      if(!id){
        const base='toc-'+createHash('sha256').update(name).digest('hex').slice(0,10);
        id=base;
        for(let n=2;ids.has(id);n++)id=base+'-'+n;
        ids.add(id);
      }
      targets.push({id,title:name,level:Number(level),...(attrs.includes('data-catalog-feature')?{featured:true}:{})});
      if(level==='2') latest=name;
      return attribute(attrs,'id')?whole:whole.replace(/^<h[2-4]/,'$& id="'+id+'"');
    });
  });
  return {title,intro,targets,html};
}

export async function makeCatalog(read, registered) {
  const ids=sections.flatMap(([, , groups])=>groups.flatMap(([, , entries])=>entries.map(s=>s.split(':')[0])));
  if(new Set(ids).size!==ids.length||ids.length!==registered.length||registered.some(id=>!ids.includes(id)))
    throw Error('The book catalog and lesson registry disagree');
  const pages=Object.fromEntries(await Promise.all(ids.map(async id=>[id,indexPage(id,await read('src/lessons/'+id+'/index.html'))])));
  const catalog=sections.map(([chapter,title,groups])=>({chapter,title,groups:groups.map(([section,title,entries])=>({
    section,title,entries:entries.map(entry=>{
      const [slug,keywords='']=entry.split(':');
      const {html,...meta}=pages[slug];
      return {slug,keywords,...meta};
    }),
  }))}));
  return {catalog,pages};
}
