"""Export only the aggregate results used in the interactive article."""
import csv
import json
import sys
from pathlib import Path
from zipfile import ZipFile

root = Path(__file__).resolve().parents[1]
with ZipFile(sys.argv[1]) as archive:
    def read(name):
        return json.loads(archive.read(f'analysis/{name}.json'))
    beams = read('beam_comparison')
    exact = read('breadth')['matched']['exact']
    size = read('size_effect')
    controls = read('controls')
    support = read('support')['all']
    swap = read('list_test')

fields = ['requests', 'joint', 'matched', 'terminal', 'surviving']
cohorts = {}
for key in ['all','larger','fits']:
    r = size[key]
    cohorts[key] = dict(requests=r['requests'], joint=r['joint'],
                        matched=r['preserved_target_random_expected'],
                        terminal=r['terminal'], surviving=r['l3'])
cohorts['neutral'] = {k:controls['neutral']['all'][k] for k in fields}
for k in fields:
    assert abs(cohorts['all'][k]-cohorts['larger'][k]-cohorts['fits'][k]) < 1e-6
assert sum(r[2] for r in support)==cohorts['all']['joint']==417
assert sum(r[1] for r in support)==cohorts['all']['surviving']==3275
for m in beams.values():
    for w in m.values():
        for r in w.values():
            assert r['requests']==3321
            assert abs((r['matched']-r['joint'])/(r['terminal']-r['joint'])-r['fraction'])<1e-8
beams['fet']['exact']={k:{f:v[f] for f in fields+['fraction']} for k,v in exact.items()}
pair = {}
for key,v in swap.items():
    pair[key]=dict(requests=v['rows'], own=v['real'][1], expected=v['expected'][1],
                   ci_pp=[x*100 for x in v['bounds']['fixed']['interval_95']],
                   draws=[a[1] for a in v['replicated']])
    assert len(pair[key]['draws'])==200
data = dict(cohorts=cohorts, support=[dict(zip(['requests','surviving','joint','terminal','prefix','both'],r)) for r in support],
            beams=beams, pairing=pair, slots=controls['routing'])
(root/'data/results.js').write_text('const RESULTS = '+json.dumps(data,indent=2)+';\n')
with (root/'data/competition.csv').open('w',newline='') as f:
    writer=csv.writer(f)
    writer.writerow(['dataset','sample','model','width','k']+fields+['matched_share'])
    for name,r in cohorts.items():
        writer.writerow(['KuaiRec',name,'FET',50,20]+[r[k] for k in fields]+[(r['matched']-r['joint'])/(r['terminal']-r['joint'])])
    for name,model in beams.items():
        for width,s in model.items():
            for k,r in s.items():
                writer.writerow(['KuaiRec','paired',name,width,k]+[r[j] for j in fields]+[r['fraction']])
