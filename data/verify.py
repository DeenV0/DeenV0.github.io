"""Independent fixture checks. Run with Python 3.10+ without -O."""
from pathlib import Path
import csv, json, hashlib, statistics
from datetime import datetime, date, timedelta
from collections import Counter

root=Path(__file__).resolve().parent
def read(p): return (root/p).read_text(encoding='utf8')
def obj(p): return json.loads(read(p))
def rows(p):
    with (root/p).open(encoding='utf8',newline='') as f:
        return list(csv.DictReader(f))

def check():
    if not __debug__: raise SystemExit('Assertions required. Run without -O.')
    manifest=obj('manifest.json')
    for path,digest in manifest['sha256'].items():
        assert hashlib.sha256((root/path).read_bytes()).hexdigest()==digest,path
    expected=obj('expected.json')
    tickets=rows('ticketlens/snapshot.csv')
    assert len(set(t['id'] for t in tickets))==len(tickets)
    limits=dict(P1=60,P2=240,P3=480,P4=1440)
    counts=Counter(total=len(tickets))
    durations=[]
    for t in tickets:
        date.fromisoformat(t['opened'])
        counts[t['status']]+=1
        limit=limits.get(t['priority'])
        if t['status']=='closed':
            n=int(t['minutes'])
            assert n>=0 and not t['age_minutes']
            durations.append(n)
            counts['met' if n<=limit else 'missed']+=1
        else:
            assert t['status']=='open' and not t['minutes']
            if limit and t['age_minutes']:
                counts['overdue' if int(t['age_minutes'])>limit else 'within']+=1
            else: counts['unknown']+=1
    assert dict(counts,median=statistics.median(durations),rate=counts['met']/counts['closed'])==expected['ticketlens']
    records=rows('datacheck/audit.csv')
    assert records==[{k:str(v) for k,v in row.items()} for row in obj('datacheck/audit.json')]
    seen=set(); invalid=[]
    for i,r in enumerate(records,1):
        for rule in obj('datacheck/rules.json'):
            field,kind,limit=rule.values()
            v=r[field].strip()
            if kind=='date':
                try: date.fromisoformat(v)
                except ValueError: invalid.append(i)
            elif kind=='unique':
                if v in seen: invalid.append(i)
                seen.add(v)
            elif kind=='required' and not v: invalid.append(i)
            elif v and ((kind=='min' and int(v)<int(limit)) or (kind=='max' and int(v)>int(limit))): invalid.append(i)
    times=[int(r['minutes']) for r in records if r['minutes']]
    a,_,b=statistics.quantiles(times,method='inclusive')
    outliers=sum(x<a-1.5*(b-a) or x>b+1.5*(b-a) for x in times)
    assert dict(total=len(records),missing=sum(not v.strip() for r in records for v in r.values()),
                duplicates=len(records)-len({tuple(r.values()) for r in records}),outliers=outliers,
                violations=len(invalid),records=sorted(set(invalid)))==expected['datacheck']
    def inventory(file):
        records=rows('sheetdiff/'+file+'.csv')
        m={(r['SKU'],r['site']):r for r in records}
        assert len(m)==len(records)
        return m
    left,right=inventory('before'),inventory('after')
    from decimal import Decimal
    for label,epsilon in [('exact','0'),('tolerance','0.05')]:
        shared=left.keys()&right.keys()
        edits=[sum(abs(Decimal(left[k][field])-Decimal(right[k][field])) >
                   (Decimal(epsilon) if field=='price' else 0) for field in ['price','qty']) for k in shared]
        same=edits.count(0)
        assert [len(right)-len(shared),len(left)-len(shared),len(shared)-same,same]==expected['sheetdiff'][label]
    assert sum(edits)==expected['sheetdiff']['cells']
    book=obj('shiftpay/book.json')
    assert rows('shiftpay/shifts.csv')==[{k:str(v) for k,v in r.items()} for r in book['rows']]
    daily=Counter(); end=None
    for r in book['rows']:
        start,stop=[datetime.fromisoformat(r['date']+'T'+r[k]) for k in ['start','end']]
        if stop<start:stop+=timedelta(days=1)
        assert end is None or start>=end
        end=stop
        minutes=int((stop-start).total_seconds()/60)-r['pause']
        assert minutes>0
        if start.year==2024: daily[r['date']]+=minutes
    extras=pay=unrecorded=0
    for day,m in daily.items():
        config=book['months'][day[:7]]
        ot=max(0,m-60*config['hours']);extras+=ot
        value=round((m-ot+ot*config['factor'])*config['rate']/60)
        pay+=value
        if config['paid'] is None: unrecorded+=value
    paid=[m['paid'] for k,m in book['months'].items() if k.startswith('2024') and m['paid'] is not None]
    assert dict(minutes=sum(daily.values()),extra=extras,expected=pay,paid=sum(paid),gap=pay-sum(paid)-unrecorded,recorded=len(paid))==expected['shiftpay']
    def reviewer(name):
        records=[json.loads(line) for line in read('evallab/reviewer-'+name+'.jsonl').splitlines()]
        assert len(records)==len({r['id'] for r in records})
        return records
    x,y=reviewer('a'),reviewer('b')
    assert len(x)==len(y)
    diff=[]
    for r,s in zip(x,y):
        assert all(r[k]==s[k] for k in ('id','prompt','answers','rubric_version'))
        if r['preference']!=s['preference']:diff.append(r['id'])
    n=len(x)
    rates=[Counter(r['preference'] for r in rs) for rs in [x,y]]
    chance=sum(rates[0][k]*rates[1][k] for k in rates[0])/n**2
    kappa=(1-len(diff)/n-chance)/(1-chance)
    assert dict(pairs=n,matches=n-len(diff),kappa=round(kappa,6),disagreements=diff)==expected['evallab']
    print('PASS',manifest['version'],len(manifest['sha256']),'hashes and five reference scenarios')

if __name__=='__main__': check()
