"""Independent data-contract checks for Kai Vo Data Hub 2.0."""
import csv, hashlib, io, json, re, unicodedata
from pathlib import Path
from collections import Counter
from datetime import date, timedelta
from statistics import median
from decimal import Decimal
from itertools import combinations

def require(ok,message):
    if not ok:raise ValueError(message)

def normalized(text):
    return ' '.join(unicodedata.normalize('NFKC',text).casefold().split())

def validate(assets):
    def table(name):
        return list(csv.DictReader(io.StringIO(assets[name].decode('utf8'))))
    def lines(name):
        return [json.loads(line) for line in assets[name].splitlines()]
    meta=json.loads(assets['manifest.json'])
    require(meta['version']=='2.0.0','Unexpected version')
    require(set(meta['sha256'])==set(assets)-{'manifest.json'},'File list')
    for name,digest in meta['sha256'].items():
        require(hashlib.sha256(assets[name]).hexdigest()==digest,name)
    records=table('incidents/public.csv')
    source=json.loads(assets['source.json'])
    require(hashlib.sha256(assets['incidents/public.csv']).hexdigest()==source['public_sha256'],'Public snapshot')
    require(len(records)==source['retained']==24865 and len(records)+sum(source['excluded'].values())==24918,'Incident accounting')
    by_id={r['id']:r for r in records}
    require(len(by_id)==len(records),'Duplicate incidents')
    for r in records:
        require(set(r)=={'id','opened','category','priority','minutes','closed_day'},'Column allowlist')
        for key,pattern in [('id','U[0-9]{5}'),('category','C[0-9]+'),('priority','P[1-4]'),('minutes','[0-9]+')]:
            require(re.fullmatch(pattern,r[key]),'Unexpected value in '+key)
        days=(date.fromisoformat(r['closed_day'])-date.fromisoformat(r['opened'])).days
        require(0<int(r['minutes']) and days in {int(r['minutes'])//1440,int(r['minutes'])//1440+1},r['id'])
    ids=set(); last=None
    for split,count,pos in [('train',12524,7523),('validation',3527,985),('test',4963,1481)]:
        features=table(f'incidents/{split}.csv')
        targets=table(f'keys/{split}-incidents.csv')
        active={r['id'] for r in features}
        require(len(features)==len(targets)==len(active)==count and not active&ids,split+' ID overlap or size')
        ids.update(active)
        dates=[date.fromisoformat(by_id[k]['opened']) for k in active]
        require(last is None or min(dates)>last+timedelta(days=7),'Insufficient gap')
        last=max(dates)
        for x,y in zip(features,targets):
            r=by_id[x['id']]
            require(x=={k:r[k] for k in ('id','category','priority')},'Forbidden feature')
            require(y==dict(id=x['id'],over_7d=str(int(int(r['minutes'])>7*24*60))),'Incorrect incident label')
        require(sum(int(x['over_7d']) for x in targets)==pos,'Target count')
    require(len(by_id.keys()-ids)==3851,'Embargo accounting')
    views=table('apps/through-april.csv')+table('apps/from-may.csv')
    require(len(views)==len(by_id) and {r['id'] for r in views}==set(by_id),'App export coverage')
    for r in views:
        require(r['status']=='closed' and all(r[k]==by_id[r['id']][k] for k in ('opened','category','minutes','priority')),'App value')
    for m in ('2016-03','2016-04'):
        freq=Counter(r['category'] for r in records if r['opened'].startswith(m))
        summary=table('apps/'+m+'.csv')
        require(len({r['category'] for r in summary})==len(summary)==57,'Summary')
        require(all(int(r['incidents'])==freq[r['category']] for r in summary),'Summary totals')
    prompts=set(); families=set(); keys=set(); templates={}
    for split,count in [('train',192),('validation',64),('test',64),('challenge',24)]:
        items=lines(f'vi/{split}.jsonl')
        labels=lines(f'keys/{split}-vi.jsonl')
        require(len(items)==len(labels)==count,'VI count')
        require(Counter(k['preference'] for k in labels)=={z:count//4 for z in ('A','B','tie','neither')},'Label balance')
        groups=Counter()
        for x,y in zip(items,labels):
            require(set(x)=={'id','prompt','A','B','domain'},'Unexpected prompt fields')
            require(x['id']==y['id'] and x['id'] not in keys,'Duplicate or misaligned ID')
            keys.add(x['id'])
            prompt=normalized(x['prompt'])
            require(prompt and prompt not in prompts and normalized(x['A'])!=normalized(x['B']),'Duplicated prompt or response')
            prompts.add(prompt)
            require(y['reason'].strip(),'Missing rationale')
            if split=='challenge': continue
            family=y['family']
            groups[family]+=1
            shape=re.sub(r'\b[a-z]?\d+\b','#',prompt)
            require(templates.setdefault(shape,split)==split,'Repeated number-masked prompt across splits')
            def value(s):
                return re.sub(r'^(?:Đáp án: |Kết quả là |Theo đề bài, đáp án là )','',s).removesuffix('.')
            hit=tuple(value(x[k])==y['answer'] for k in ('A','B'))
            expected={(True,True):'tie',(False,False):'neither',(True,False):'A',(False,True):'B'}[hit]
            require(expected==y['preference'],'Answer mismatch '+x['id'])
        if split!='challenge':
            require(not groups.keys()&families and set(groups.values())=={8},'Family leakage')
            families.update(groups)
    require(len(families)==40 and len(prompts)==344,'Coverage')
    print('PASS | 24,865 incidents | 40 disjoint families | 344 VI pairs | SHA-256 OK')

if __name__=='__main__':
    root=Path(__file__).resolve().parent
    names=json.loads((root/'manifest.json').read_bytes())['sha256']
    require(all(not Path(p).is_absolute() and '..' not in Path(p).parts for p in names),'Invalid relative path')
    validate({p:(root/p).read_bytes() for p in [*names,'manifest.json']})
