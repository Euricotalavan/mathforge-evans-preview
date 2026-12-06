import {strict as assert} from 'node:assert';
import {readFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';

const file=(dir,name)=>readFile(new URL('../'+dir+'/'+name,import.meta.url),'utf8');
const [preview,dist]=await Promise.all([file('preview','catalog.js'),file('dist','catalog.js')]);
assert.equal(preview,dist,'Shared catalog and interaction data');
const data=JSON.parse(preview.match(/const catalog = (.*);/)[1]);
const entries=data.flatMap(chapter=>chapter.groups.flatMap(group=>group.entries));
const names=await readdir(new URL('../preview/',import.meta.url));
const expected=names.filter(name=>name.endsWith('.html')&&name!=='index.html').map(name=>name.slice(0,-5)).sort();
assert.deepEqual(entries.map(item=>item.slug).sort(),expected,'All standalone lessons registered');
const exercises=section=>data.flatMap(chapter=>chapter.groups).find(group=>group.section===section).entries;
const targets=entries=>entries.flatMap(entry=>entry.targets);
assert.equal(exercises('3.5').length,4);
const numbered=targets(exercises('3.5')).filter(target=>target.question&&!target.part);
assert.deepEqual(numbered.map(target=>Number(target.question)),Array.from({length:20},(_,i)=>i+1));
assert.deepEqual(targets(exercises('3.5')).filter(target=>target.part).map(target=>target.id),
  ['q3-a','q3-b','q4-a','q4-b','q5-a','q5-b','q5-c','q6-a','q6-b','q9-a','q9-b','q9-c','q10-a','q10-b']);
assert.equal(targets(exercises('2.5')).filter(target=>target.question&&!target.part).length,24);
assert.equal(targets(exercises('2.5')).filter(target=>target.part).length,22);
const integrity='sha256-'+createHash('sha256').update(preview).digest('base64');
let anchors=0,questions=0,links=0;
const routes=new Map();
for(const entry of entries){
  const [source,site]=await Promise.all([
    file('preview',entry.slug+'.html'),
    file('dist',entry.slug+'/index.html'),
  ]);
  assert.ok(entry.targets.length,entry.slug+' empty local catalog');
  for(const [page,layout,root] of [[source,'preview','.'],[site,'react','..']]){
    assert.ok(page.includes('data-layout="'+layout+'" data-lesson="'+entry.slug+'"'));
    assert.ok(page.includes('src="'+root+'/catalog.js" integrity="'+integrity+'"'),entry.slug+' catalog script');
    const ids=new Set([...page.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]));
    const route=layout+':'+entry.slug;
    const hrefs=[...page.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)].map(m=>m[1]);
    routes.set(route,{ids,hrefs});
    for(const target of entry.targets)assert.ok(ids.has(target.id),entry.slug+' missing #'+target.id);
    if(exercises('3.5').includes(entry)){
      const articles=[...page.matchAll(/<article\b[^>]*data-question="(\d+)"[^>]*>([\s\S]*?)<\/article>/g)];
      for(const [,question,article] of articles){
        const stages=[...article.matchAll(/<details\b[^>]*data-stage="(\d+)"[^>]*\bhidden\b/g)].map(match=>Number(match[1]));
        assert.deepEqual(stages,[1,2,3,4,5,6],entry.slug+' default stages for '+question);
        assert.equal((article.match(/class="ex-part-answer"/g)??[]).length,
          (article.match(/\bdata-part="/g)??[]).length,entry.slug+' independent subpart solutions '+question);
      }
    }
  }
  anchors+=entry.targets.length;
  questions+=entry.targets.filter(target=>target.question).length;
  assert.equal(new Set(entry.targets.map(target=>target.id)).size,entry.targets.length);
}
for(const [route,{hrefs}] of routes)for(const href of hrefs){
  const layout=route.split(':')[0];
  const external=/^[a-z]+:/i.test(href);
  if(external)continue;
  const [path,anchor]=href.split('#');
  const slug=path.match(/^(?:\.\/|\.\.\/)([\w-]+)(?:\.html|\/index\.html)$/)?.[1];
  if(path&&!slug)throw new Error(route+' unexpected relative link '+href);
  const target=slug?routes.get(layout+':'+slug):routes.get(route);
  assert.ok(target&&(!anchor||target.ids.has(decodeURIComponent(anchor))),route+' invalid '+href);
  links++;
}
assert.ok(entries.find(entry=>entry.slug==='n-wave').targets.some(target=>target.id==='audit-heading'&&target.featured));
for(const id of ['exercise-audit','references'])
  assert.ok(entries.find(entry=>entry.slug==='n-wave').targets.some(target=>target.id===id&&target.featured));
const [start,home]=await Promise.all([file('preview','index.html'),file('dist','index.html')]);
assert.ok(start.includes('data-catalog-landing'));
assert.ok(home.includes('integrity="'+integrity+'"'));
console.log(entries.length+' lessons · '+anchors+' catalog anchors · '+questions+' exercise anchors · '+links+' lesson links · same catalog in both builds');
