#!/usr/bin/env python3
"""Apply V26's original rubric/aggregation to declared V30 editorial judgment and test observations."""
import csv,json
from collections import defaultdict
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path
A=Path(__file__).resolve().parents[1]
E=A/'EVIDENCE'
def src(p, sep=','):
    with p.open(encoding='utf-8-sig',newline='') as f:return list(csv.DictReader(f,delimiter=sep))
def dump(p, rows):
    with p.open('w',encoding='utf-8',newline='') as f:
        w=csv.DictWriter(f,fieldnames=list(rows[0]),lineterminator='\n')
        w.writeheader()
        w.writerows(rows)
def d(x):
    return Decimal(x) if x not in ('','N/A',None) else None
def rnd(n):
    return str(n.quantize(Decimal('.01'),rounding=ROUND_HALF_UP))
def mean(ns):
    return (sum(ns)/len(ns)) if ns else None
old={r['slug']:r for r in src(A/'LESSON-SCORES.csv')}
present={r['slug']:r for r in src(E/'V30-lesson-judgments.tsv','\t')}
source={r['slug']:r for r in src(E/'V30-source-coverage.csv')}
dense=defaultdict(list)
for p in src(A/'V30-INTERACTION-REVIEW.csv'):
    dense[p['lesson']].append(p)
suite=json.loads((E/'V30-browser.json').read_text())
b=[]
for item in suite['sweeps']:
    if item['slug']!='index':
        for v in item['variants']:
            b.append((item['slug'],item['width'],v))
related=defaultdict(list)
for i in src(A/'V30-ISSUES.csv'):
    related[i['lesson']].append(i['id'])
dimkeys='math completeness intuition narrative discovery motivation interaction chinese load reading'.split()
points={'保留':8,'微調':7,'重大改造':4,'合併':5,'移除':3}
lesson=[]
compare=[]
for name in old:
    n=dict(present[name]); s=source[name]; p=dense[name]
    local=[(w,v['significant']) for k,w,v in b if k==name]
    big=max(k for w,k in local)
    r=7 if big>=4 else 8
    ri='各寬主頁 0 溢出／0 KaTeX 解析錯，以 4 個以上局部橫捲降為 7' if r==7 else '各寬主頁無溢出或 KaTeX 解析錯，未達 4 區塊門檻，V26 同基準 8'
    n['reading']=str(r)
    n['interaction']=rnd(mean([Decimal(points[q['v30_action']]) for q in p]))
    score_values=[d(n[j]) for j in dimkeys]
    complete=all(x is not None for x in score_values)
    out=dict(slug=name,**{j:n[j] for j in dimkeys},score=rnd(mean(score_values)) if complete else 'N/A',
        gate='該篇評分未見未修實質 P1；不代表全書' if n['math']!='N/A' else 'N/A：全篇數學無充分同強度證據',
        evidence=n['manual_evidence'],browser_evidence=f'Chromium 4寬×3主題；局部橫捲單頁最多 {big} 區；{len(p)} 面板單控件探針',
        improvement=n['remaining'],coverage='固定版源語結構：'+s['evans_catalog_section']+'；原書逐頁判定另列',
        issue_ids=' '.join(related[name]),comparison=n['v25_v29_comparison'],run_coverage='8 個跨篇完整的編輯量表維度；數學有抽核與 N/A')
    lesson.append(out)
    for dim in dimkeys:
        prev=d(old[name][dim]); now=d(n[dim])
        public_old=n['v25_v29_comparison']
        specific_new=n['manual_evidence']
        rule={
          'math':'數學定理/反例抽核；整篇證據不夠即 N/A',
          'completeness':'只可用本輪讀到的正式證明、假設與已定位內容；題面不算推導',
          'intuition':'可看見同一變量如何影響結論，且未用陌生概念再疊一個比喻',
          'narrative':'開場問題是否一直為同一正式問題提供動機',
          'discovery':'答前是否有可否證行動；是否提供獨立遷移',
          'motivation':'把選工具的理由放在正式定理前而不偷證',
          'interaction':'V26 面板等權；保留 8、微調 7、重大改造 4、合併 5、移除 3',
          'chinese':'繁中語順、術語落位、轉折可讀',
          'load':'預設同時引入的真正新量、證明是否分層且能直達',
          'reading':ri,
        }[dim]
        if dim=='interaction':
            specific_new='；'.join(f"{q['panel']}:{q['v30_action']}" for q in p)
        if dim=='reading':
            specific_new=f'320/390/768/1280 px；同篇最多 {big} 個長公式局部捲動，見 V30-browser.json'
        compare.append(dict(slug=name,dimension=dim,v25=old[name][dim],v29=n[dim],delta=rnd(now-prev) if prev is not None and now is not None else 'N/A',
            v25_content_anchor=old[name]['evidence'],v29_anchor_and_specific_evidence=specific_new,
            actual_version_difference=public_old,scoring_basis=rule,
            reproducible_task='在固定 SHA 同錨點先關詳解，再沿指定控制、猜想或正文推導；優先走 V30-SELF-STUDY 的同題，面板逐項測例在 V30-INTERACTION-REVIEW',
            remaining=n['remaining'],causality='exact same formal HTML' if s['v25_to_v29_exact_page']=='True' else 'source changed; do not attribute change to all dimensions',
            v25_fixed_sha12=s['v25_sha12'],v29_fixed_sha12=s['v29_sha12']))
assert len(lesson)==53 and len(compare)==530
dump(A/'V30-LESSON-SCORES.csv',lesson)
dump(A/'V30-SCORE-COMPARISON.csv',compare)
stat={}
for key in dimkeys:
    matched=[(d(old[r['slug']][key]),d(r[key])) for r in lesson if d(r[key]) is not None]
    all25=mean([d(x[key]) for x in old.values()])
    stat[key]=dict(v25_full_mean=rnd(all25),v25_matched=rnd(mean([x for x,y in matched])) if matched else 'N/A',
     v29_matched=rnd(mean([y for x,y in matched])) if matched else 'N/A',v29_full=rnd(mean([y for x,y in matched])) if len(matched)==53 else 'N/A',
     paired_delta=rnd(mean([y-x for x,y in matched])) if matched else 'N/A',n=len(matched))
whole=[r for r in lesson if r['score']!='N/A']
stat['overall_unchanged_rubric']=dict(v25='7.72',v29=(rnd(mean([d(r['score']) for r in whole])) if len(whole)==53 else 'N/A'),
      v29_full_dimension_lessons=len(whole), denominator=53,
      rule='53 lessons × equal weight across the original ten dimensions; partial or changed denominator not called whole score')
for key in dimkeys:
    changes=[x for x in compare if x['dimension']==key and x['delta']!='N/A']
    stat[key]['strong_gains']=[x['slug'] for x in sorted(changes,key=lambda x:d(x['delta']),reverse=True)[:4]]
    stat[key]['low_or_regress']=[x['slug'] for x in sorted(changes,key=lambda x:d(x['delta']))[:4]]
(E/'V30-score-summary.json').write_text(json.dumps(stat,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps(stat,ensure_ascii=False,indent=2))
