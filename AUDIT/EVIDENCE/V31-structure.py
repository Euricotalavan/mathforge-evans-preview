"""Check the V29 and V31 source census and unaffected generated pages (requires lxml)."""
from pathlib import Path
from subprocess import check_output
import json
from lxml import html

root = Path('.')
pin = '78e1b47b766ff0cfba4fded54cdcc919fe29a2c8'
lessons = sorted(p for p in root.glob('src/lessons/*/index.html'))
previous = set(check_output(['git','ls-tree','-r','--name-only',pin], text=True).splitlines())
assert set(map(str,lessons)) == {p for p in previous if
    p.startswith('src/lessons/') and p.endswith('/index.html') and p.count('/') == 3}
assert len(lessons) == 53

def old(path):
    return check_output(['git','show',f'{pin}:{path}'])

def features(doc):
    return {
        'problems': len(doc.xpath('//article[@data-question]')),
        'subparts': len(doc.xpath('//section[@data-part]')),
        'interactions': len(doc.xpath('//figure[contains(concat(" ",normalize-space(@class)," ")," experiment ")]')),
        'discovery': len(doc.xpath('//*[@data-discovery]'))
    }

totals = dict(lessons=len(lessons), problems=0, subparts=0, interactions=0, discovery=0)
changed = []
for path in lessons:
    before, after = old(path), path.read_bytes()
    if before != after:
        changed.append(path.parent.name)
    baseline, current = html.fromstring(before), html.fromstring(after)
    counts = features(current)
    assert features(baseline) == counts, path
    for k,v in counts.items():
        totals[k] += v
    if path.parent.name == 'problems-conservation':
        proof = '//article[@id="q20"]//*[@data-stage="5"]'
        assert html.tostring(baseline.xpath(proof)[0]) == html.tostring(current.xpath(proof)[0])
    if path.parent.name == 'lax-oleinik-integral':
        for anchor in ['theorem2','test-functions','test-proof-lab']:
            xpath = f'//*[@id="{anchor}"]'
            assert html.tostring(baseline.xpath(xpath)[0]) == html.tostring(current.xpath(xpath)[0])
assert totals == dict(lessons=53,problems=44,subparts=36,interactions=188,discovery=42)
assert changed == ['lax-oleinik-integral','problems-conservation']
model = Path('src/lessons/problems-three/model.js')
def wave_state(data):
    # Compare the literal waveState body, not the adjacent decimal input helper.
    return data.split(b'export function waveState(t){',1)[1].split(b'\n}\n',1)[0]
assert wave_state(old(model)) == wave_state(model.read_bytes())
generated = []
for slug in ['problems-characteristics','problems-geometry','problems-variational']:
    file = Path(f'preview/{slug}.html')
    before, after = old(file), file.read_bytes()
    assert before != after
    def without_bundle(data):
        doc=html.fromstring(data)
        for tag in doc.xpath('//script|//meta[@http-equiv="Content-Security-Policy"]'):
            tag.drop_tree()
        return html.tostring(doc)
    assert without_bundle(before)==without_bundle(after), file
    generated.append(slug)
print(json.dumps(dict(v29=pin,totals=totals,changedLessonSources=changed,
    generatedSharedBundle=generated,q20ProofUnchanged=True,waveStateByteIdentical=True,
    laxMainProofAndStationaryLabUnchanged=True), indent=2))
