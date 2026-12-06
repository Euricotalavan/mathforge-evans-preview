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
assert.ok(data.some(chapter=>chapter.groups.some(group=>group.section==='3.5'&&group.entries.length===0)));
const integrity='sha256-'+createHash('sha256').update(preview).digest('base64');
let anchors=0,questions=0;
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
    for(const target of entry.targets)assert.ok(ids.has(target.id),entry.slug+' missing #'+target.id);
  }
  anchors+=entry.targets.length;
  questions+=entry.targets.filter(target=>target.question).length;
  assert.equal(new Set(entry.targets.map(target=>target.id)).size,entry.targets.length);
}
const [start,home]=await Promise.all([file('preview','index.html'),file('dist','index.html')]);
assert.ok(start.includes('data-catalog-landing'));
assert.ok(home.includes('integrity="'+integrity+'"'));
console.log(entries.length+' lessons · '+anchors+' catalog anchors · '+questions+' exercise anchors · same catalog in both builds');
