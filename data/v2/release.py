"""Offline reproducible release builder. Python 3.10+. Run from an extracted release or the repo."""
import csv, io, json, hashlib, re, zipfile, argparse
from collections import Counter,defaultdict
from pathlib import Path
from datetime import date
from statistics import median
from vietnamese import generate, SPLITS, LABELS

ROOT=Path(__file__).resolve().parent
NAME='kai-data-v2.zip'
VERSION='2.0.0'
TEXT=['source.json','challenge.tsv','vietnamese.py','uci498.py','release.py','verify.py','score.py','README.md']
def sha(x):return hashlib.sha256(x).hexdigest()
def dump(x):return (json.dumps(x,indent=2,ensure_ascii=False,sort_keys=True)+'\n').encode()
def lines(xs):return ''.join(json.dumps(x,ensure_ascii=False,separators=(',',':'))+'\n' for x in xs).encode()
def table(rows):
    buf=io.StringIO(newline='')
    w=csv.DictWriter(buf,fieldnames=list(rows[0]),lineterminator='\n')
    w.writeheader()
    w.writerows(rows)
    return buf.getvalue().encode()
def fail(msg):raise ValueError(msg)

def cohort(day):
    if day<'2016-04-13':return 'train'
    if day<'2016-04-20':return 'gap'
    if day<'2016-05-04':return 'validation'
    if day<'2016-05-11':return 'gap'
    return 'test'

def incidents(blob,assets):
    source=json.loads(assets['source.json'])
    if sha(blob)!=source['public_sha256']:fail('Unexpected incident snapshot')
    assets['incidents/public.csv']=blob
    data=list(csv.DictReader(io.StringIO(blob.decode('utf8'))))
    groups=defaultdict(list)
    monthly=defaultdict(Counter)
    views=defaultdict(list)
    categories=sorted({r['category'] for r in data})
    for r in data:
        d=r['opened']
        groups[cohort(d)].append(r)
        monthly[d[:7]][r['category']]+=1
        view='through-april' if d<'2016-05-01' else 'from-may'
        views[view].append(dict(id=r['id'],opened=d,category=r['category'],priority=r['priority'],status='closed',minutes=r['minutes']))
    for name,rows in views.items():
        assets[f'apps/{name}.csv']=table(rows)
    for m in ['2016-03','2016-04']:
        assets['apps/'+m+'.csv']=table([dict(category=c,incidents=monthly[m][c]) for c in categories])
    assets['apps/rules.json']=dump([dict(column=col,kind=kind,arg=arg) for col,kind,arg in
        [('id','unique',''),('id','required',''),('opened','date',''),('minutes','min','0'),('minutes','required','')]])
    x,y=monthly['2016-03'],monthly['2016-04']
    stats=dict(views={k:len(v) for k,v in views.items()},categories=len(categories),
               monthly_edits=sum(x[c]!=y[c] for c in categories),gap=len(groups['gap']),splits={})
    for s in SPLITS:
        part=groups[s]
        # Keep metadata separate. An identifier is a join key only.
        features=[dict(id=r['id'],category=r['category'],priority=r['priority']) for r in part]
        labels=[dict(id=r['id'],over_7d=int(int(r['minutes'])>10080)) for r in part]
        assets[f'incidents/{s}.csv']=table(features)
        assets[f'keys/{s}-incidents.csv']=table(labels)
        n=len(labels)
        pos=sum(x['over_7d'] for x in labels)
        if s=='train':baseline=pos/n
        stats['splits'][s]=dict(n=n,positive=pos,rate=round(pos/n,5),
            first=part[0]['opened'],last=part[-1]['opened'],median_minutes=median(int(r['minutes']) for r in part),
            priority=dict(Counter(r['priority'] for r in part)),
            unseen_categories=sorted({r['category'] for r in part}-{r['category'] for r in groups['train']}),
            brier_constant_train=round(sum((x['over_7d']-baseline)**2 for x in labels)/n,6))
    return stats

def vietnamese(assets):
    sections=defaultdict(list)
    for split,item,ref in generate():
        sections[split].append((item,ref))
    for row in csv.DictReader(io.StringIO(assets['challenge.tsv'].decode()),delimiter='\t'):
        item={k:row[k] for k in ['domain','prompt','A','B']}
        item['id']='VI-'+sha(item['prompt'].encode())[:12]
        ref=dict(id=item['id'],preference=row['preference'],reason=row['reason'])
        sections['challenge'].append((item,ref))
    stats={}
    for split,items in sections.items():
        items.sort(key=lambda pair:pair[0]['id'])
        assets[f'vi/{split}.jsonl']=lines(x for x,_ in items)
        assets[f'keys/{split}-vi.jsonl']=lines(y for _,y in items)
        stats[split]=dict(n=len(items),domains=dict(Counter(x['domain'] for x,y in items)),
                          labels=dict(Counter(y['preference'] for x,y in items)))
    return stats

def demo(assets):
    rows=[]
    for item,key in zip(assets['vi/challenge.jsonl'].splitlines(),assets['keys/challenge-vi.jsonl'].splitlines()):
        x,y=json.loads(item),json.loads(key)
        rows.append(dict(id=x['id'],category=x['domain'],prompt=x['prompt'],A=x['A'],B=x['B'],
                         key=y['preference'],vi=y['reason'],en=y['reason']))
    return ('loadVietnameseChallenge('+json.dumps(rows,ensure_ascii=False,indent=1)+')\n').encode()

def build(blob):
    assets={k:(ROOT/k).read_text(encoding='utf8').encode() for k in TEXT}
    metrics=dict(version=VERSION,incidents=incidents(blob,assets),vi=vietnamese(assets))
    assets['metrics.json']=dump(metrics)
    assets['manifest.json']=dump(dict(version=VERSION,sha256={p:sha(x) for p,x in assets.items()}))
    return assets

def archive(path,assets):
    with zipfile.ZipFile(path,'w') as z:
        for k,v in sorted(assets.items()):
            info=zipfile.ZipInfo(k,(2026,12,14,0,0,0))
            info.create_system=3
            z.writestr(info,v,compress_type=zipfile.ZIP_DEFLATED,compresslevel=9)

if __name__=='__main__':
    cli=argparse.ArgumentParser()
    cli.add_argument('--snapshot',type=Path,default=ROOT/'incidents/public.csv')
    cli.add_argument('--check',action='store_true')
    cli.add_argument('--site',action='store_true',help='Also write web assets next to this script')
    args=cli.parse_args()
    from verify import validate
    if args.check:
        if (ROOT/NAME).is_file():
            with zipfile.ZipFile(ROOT/NAME) as z:
                if len(z.namelist())!=len(set(z.namelist())):fail('Duplicate ZIP paths')
                actual={p:z.read(p) for p in z.namelist()}
        else:
            actual={p:(ROOT/p).read_bytes() for p in [*json.loads((ROOT/'manifest.json').read_text())['sha256'],'manifest.json']}
        validate(actual)
        if build(actual['incidents/public.csv'])!=actual:fail('Rebuild differs from archive')
        if args.site:
            for p,b in [('challenge.js',demo(actual)),('metrics.json',actual['metrics.json']),('manifest.json',actual['manifest.json'])]:
                if (ROOT/p).read_bytes()!=b:fail(p)
            if sha((ROOT/NAME).read_bytes())!=(ROOT/'SHA256SUMS').read_text().split()[0]:fail('Archive hash')
    else:
        assets=build(args.snapshot.read_bytes())
        validate(assets)
        archive(ROOT/NAME,assets)
        if args.site:
            (ROOT/'challenge.js').write_bytes(demo(assets))
            for k in ('metrics.json','manifest.json'):(ROOT/k).write_bytes(assets[k])
            (ROOT/'SHA256SUMS').write_bytes((sha((ROOT/NAME).read_bytes())+'  '+NAME+'\n').encode())
    print('Verified',VERSION)
