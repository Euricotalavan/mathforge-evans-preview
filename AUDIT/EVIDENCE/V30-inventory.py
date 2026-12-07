#!/usr/bin/env python3
"""Repeat the exact OID-backed source inventory and join independently captured tests."""
import csv, json, re, hashlib, subprocess
from collections import Counter
from pathlib import Path
from lxml import html

WORK = Path(__file__).resolve().parents[2]
AUDIT = WORK / 'AUDIT'
E = AUDIT / 'EVIDENCE'
PIN = {'v25':'0bf2c6a09f58bc85ad9ca11836f21c29f05fe035','v27':'5f310b2b18bd34fb873e334db3be0bc5c9124ae0',
       'v28':'99c6476cbb2ed72fa46bab87e8185283acbf96d3','v29':'78e1b47b766ff0cfba4fded54cdcc919fe29a2c8'}
def rows(p, sep=','):
    with p.open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f, delimiter=sep))
def table(p, data):
    with p.open('w',encoding='utf-8',newline='') as f:
        w=csv.DictWriter(f, fieldnames=list(data[0]), lineterminator='\n')
        w.writeheader()
        w.writerows(data)
def show(v, path):
    return subprocess.check_output(['git','show',PIN[v]+':'+path],cwd=WORK,stderr=subprocess.DEVNULL)
def text(el):
    return ' '.join(' '.join(el.itertext()).split()) if el is not None else ''
def ident(el):
    return el.get('id','') if el is not None else ''
def ids(n, css):
    return [ident(s) for s in n.xpath(css)]
def class_xpath(name):
    return 'contains(concat(" ", normalize-space(@class), " "), " '+name+' ")'
def dx(doc, id):
    return doc.xpath('//*[@id=$id]',id=id)
def answer(node):
    return node.xpath('.//details[@data-stage][summary[contains(normalize-space(.),"完整解答") or contains(normalize-space(.),"完整詳解")]]')
def edigest(b):
    return hashlib.sha256(b).hexdigest()[:12]
def labels(xs):
    return ' | '.join(xs)
def describe_node(n):
    return str(n.sourceline)
def source_at(n,id):
    el=dx(n,id)
    if not el:
        cand=n.xpath('//*[@data-discovery=$id]',id=id)
        el=cand
    return describe_node(el[0]) if el else ''
B=json.loads((E/'V30-browser.json').read_text())
J=json.loads((E/'V30-journeys.json').read_text())
pages = {}
srcinfo={}
for info in B['catalog']:
    s=info['slug']; path='src/lessons/'+s+'/index.html'
    blobs={v:show(v,path) for v in PIN}
    docs={v:html.fromstring(b.decode('utf-8')) for v,b in blobs.items()}
    pages[s]=docs
    srcinfo[s]=(path,blobs)
versions=['v25','v27','v28','v29']
summary=[]; quest=[]; discovery=[]
source_q=0
for info in B['catalog']:
    s=info['slug']; chapter=info['chapter'];path,blobs=srcinfo[s]; docs=pages[s]; now=docs['v29']; old=docs['v25']
    seq={}
    for v,b in blobs.items():
        tags=re.findall(r'\\tag\s*\{([^{}]*)\}',b.decode('utf-8'))
        seq[v]=Counter(tags)
    heads = now.xpath('//main//h2|//main//h3')
    bIDs=set(ids(old,'//main//*[@id]'))-{''}
    nIDs=set(ids(now,'//main//*[@id]'))-{''}
    lost=bIDs-nIDs
    oldq={q.get('data-question'):q for q in old.xpath('//article[@data-question]')}
    newq={q.get('data-question'):q for q in now.xpath('//article[@data-question]')}
    assert oldq.keys()==newq.keys()
    for key,q in newq.items():
        source_q+=1; qo=oldq[key]
        a0=answer(qo); a1=answer(q)
        parts0=ids(qo,'.//section[@data-part]'); parts1=ids(q,'.//section[@data-part]')
        n0=len(parts0) if parts0 else len([z for z in qo.get('data-parts','').split(',') if z])
        assert n0==len(parts1),(s,key,n0,parts1)
        part_details=[]
        for pn in q.xpath('.//section[@data-part]'):
            a=answer(pn)
            part_details.append(f"{pn.get('data-part')}:{pn.sourceline}, tips={len(pn.xpath('.//details[@data-stage]'))}, proof={','.join(describe_node(x) for x in a) or 'in whole-question ladder'}")
        original_solutions=[text(x).replace('完整詳解','',1).replace('完整解答','',1) for x in a0]
        student_proof=[text(x).replace('完整詳解','',1).replace('完整解答','',1) for x in a1]
        equal=original_solutions==student_proof
        quest.append(dict(chapter=chapter,question=key,slug=s,anchor=ident(q),v25_line=qo.sourceline,v29_line=q.sourceline,
          title=text(next(iter(q.xpath('./h2')),None)),v25_number_parts=n0,v29_number_parts=len(parts1),
          v25_explicit_part_ids=labels(parts0) or ('no HTML ids' if n0 else ''),v29_explicit_part_ids=labels(parts1),
          v29_independent_status_count=len(q.xpath('.//*[@data-status]')),v25_solution_blocks=len(a0),v29_solution_blocks=len(a1),
          v29_proof_lines=labels([describe_node(x) for x in a1]),v25_v29_solution_text_same=equal,
          v29_part_ladders=labels(part_details), evidence_level='onsite task/source existence; mathematical checkpoints separately'))
    lostTags=seq['v25']-seq['v29']
    for x in B['discoveries'][s]:
        d=x['id']
        p29=source_at(now,d)
        p28=source_at(docs['v28'],d)
        d25=source_at(old,d)
        cur=now.xpath('//*[@data-discovery=$id]',id=d)[0]
        previous=docs['v28'].xpath('//*[@data-discovery=$id]',id=d)
        answer_at=cur.xpath('.//*[@data-check]')[0]
        discovery.append(dict(lesson=s,activity=d,v25_line=d25,v28_line=p28,v29_line=p29,
           v28_v29_inner_text_same=bool(previous) and text(previous[0])==text(cur),
           v29_answer_line=answer_at.sourceline, recorded_source_excerpt=text(next(iter(cur.xpath('./p[not(@data-feedback)]|./ol')),None))[:230],
           browser_reveal=x['revealAvailable'],starts_closed=x['startsClosed'],fixed_choice=x['withChoice'],free_text=x['withFreeText'],
           manual_judgment='V30-DISCOVERIES.md'))
    pcount=len(B['panels'][s]); dcount=len(B['discoveries'][s])
    summary.append(dict(slug=s,chapter=chapter,evans_catalog_section=info['section'],location=path,
        v25_sha12=edigest(blobs['v25']),v27_sha12=edigest(blobs['v27']),v28_sha12=edigest(blobs['v28']),v29_sha12=edigest(blobs['v29']),
        v25_to_v29_exact_page=blobs['v25']==blobs['v29'],topical_v29_headings=labels([f'{h.sourceline}:{text(h)[:65]}' for h in heads]),
        headings_v25=len(old.xpath('//main//h2|//main//h3')),headings_v29=len(heads),panels_v29=pcount,
        activities_v29=dcount,v29_questions=len(newq),v29_parts=len(now.xpath('//section[@data-part]')),
        v25_body_ids_missing_in_v29=labels(sorted(lost)),v25_tags_fewer_in_v29=labels([f'{k} ({n})' for k,n in sorted(lostTags.items())]),
        scope='source comparison, no exhaustive primary-book conclusion'))
assert len(summary)==53 and source_q==44 and sum(x['v29_number_parts'] for x in quest)==36 and len(discovery)==42
table(E/'V30-source-coverage.csv',summary)
table(E/'V30-question-inventory.csv',quest)
table(E/'V30-discovery-inventory.csv',discovery)

# Preserve predecessor decisions verbatim as separate fields, never use them as V30 acceptance.
origin={x['id']:x for x in rows(AUDIT/'ISSUES.csv')}
v27={x['id']:x for x in rows(AUDIT/'V27-ISSUE-STATUS.csv')}
v28={x['id']:x for x in rows(AUDIT/'V28-ISSUE-STATUS.csv')}
v29={x['id']:x for x in rows(AUDIT/'V29-ISSUE-STATUS.csv')}
read={r['id']:r for r in rows(E/'V30-issue-judgments.tsv','\t')}
issue=[]
for k,x in v29.items():
    old=origin.get(k,{})
    s=x['lesson']; anchor=x['original_anchor']; new=x['changed_location']
    d=pages.get(s)
    location=''
    if d:
        location='; '.join(a+':'+b for a in [anchor,*[y.strip() for y in new.split(';') if y]] if (b:=source_at(d['v29'],a)))
    jr=read[k]
    oldline=source_at(d['v25'],anchor) if d else ''
    issue.append(dict(id=k,origin='V26' if k in origin else k.split('-')[0],severity=x['severity'],lesson=s,prior_anchor=anchor,
      original_issue=old.get('description',x['original_problem']),prior_V27=v27.get(k,{}).get('status','未列'),
      prior_V28=v28.get(k,{}).get('status','未列'),prior_V29=x['status'],v25_anchor_line=oldline,v29_source_lines=location,
      reproduced_or_method=jr['reproduction'],evidence_level=jr['stage'],v30_status=jr['status'],
      v30_evidence=jr['evidence'],remaining=jr['residual']))
assert len(origin)==65 and len(issue)==67 and set(origin)<=set(read)
assert set(x['id'] for x in issue)==set(read)
table(AUDIT/'V30-ISSUE-RECHECK.csv',issue)

paneldata={(a['lesson'],a['panel']):a for a in rows(AUDIT/'V29-INTERACTION-INVENTORY.csv')}
edit={x['key']:x for x in rows(E/'V30-panel-judgments.tsv','\t')}
rest={x['key']:x for x in rows(E/'V30-panel-remaining.tsv','\t')}
panels=[]
for s,rs in B['panels'].items():
    for x in rs:
        a=paneldata[s,x['id']]
        key=s+'/'+x['id']
        decision=edit.get(key) or rest.get(key)
        p=x.get('probe',{})
        assert x['on']==int(a['default_controls'])
        panels.append(dict(lesson=s,panel=x['id'],ordinal=x['ordinal'],original_intent=a['original_teaching_task'],
          original_recommendation=a['V26_recommendation'],v29_treatment=a['V29_disposition'],
          default_controls=x['on'],all_initial_DOM_controls=x['fields'],first_stage_closed=x['insideClosed'],
          first_control=p.get('control','')[:105],from_value=p.get('from',''),to_value=p.get('to',''),
          actual_render_changed=p.get('outputChanged',False),original_visible_caption=x['caption'],
          v30_action=decision['decision'] if decision else 'N/A',
          independent_editorial_finding=decision['note'] if decision else 'V29 瀏覽器樣本、面板原任務可定位；仍不對原細部學習意圖作合成評分',
          stage='dense-priority-or-previous-major' if key in edit else 'focused-primary-task-and-one-control'))
assert len(panels)==188 and sum(x['default_controls']>=5 for x in panels)==62 and len(edit)==74 and len(rest)==114 and not set(edit)&set(rest)
assert {(x['lesson']+'/'+x['panel']) for x in panels if x['default_controls']>=5 or x['original_recommendation'] in ['合併','重大改造']}==set(edit)
assert {x['v30_action'] for x in panels} <= {'保留','微調','重大改造','合併','移除'}
table(AUDIT/'V30-INTERACTION-REVIEW.csv',panels)
print('53 pinned lessons; 44 questions/36 parts; 42 discoveries; 67 old issues; 188 panels, priority 74')
print('explicit-tag count reductions:',[(x['slug'],x['v25_tags_fewer_in_v29']) for x in summary if x['v25_tags_fewer_in_v29']])
print('panel judgments:',Counter(x['v30_action'] for x in panels))
print('issue judgements:',Counter(x['v30_status'] for x in issue))
