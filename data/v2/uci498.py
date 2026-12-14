"""Rebuild a restricted-column extract from UCI 498, CC BY 4.0.
Amaral, Fantinato & Peres (2018). https://doi.org/10.24432/C57S4H
"""
import argparse, csv, io, json, hashlib, re, urllib.request, zipfile
from datetime import datetime
from collections import Counter
from pathlib import Path
from functools import lru_cache

URL = 'https://archive.ics.uci.edu/static/public/498/incident+management+process+enriched+event+log.zip'
@lru_cache(maxsize=300000)
def parse(s):
    for fmt in ('%d/%m/%Y %H:%M','%d/%m/%Y %H:%M:%S','%Y-%m-%d %H:%M:%S','%Y-%m-%d %H:%M'):
        try:
            return datetime.strptime(s,fmt)
        except ValueError:
            pass
    return None

def extract(raw, out):
    with zipfile.ZipFile(io.BytesIO(raw)) as z:
        info, = [i for i in z.infolist() if i.filename.split('/')[-1]=='incident_event_log.csv']
        if info.file_size>60000000: raise ValueError('Unexpected file size')
        payload=z.read(info)
    if hashlib.sha256(payload).hexdigest()!='fd184bbfd62329cfe093e99da2ea7071905f2ead91900b448eb2635870821bef':
        raise ValueError('Source has changed. Review and version it before use.')
    rows=csv.DictReader(io.StringIO(payload.decode('utf-8-sig')))
    print(rows.fieldnames)
    incidents={}
    for events,row in enumerate(rows,1):
        key=row['number']
        if not re.fullmatch('INC[0-9]+',key): raise ValueError('Unknown incident format')
        item=incidents.setdefault(key,dict(first=None,closed=set(),opened=set()))
        for col in ['opened','closed']:
            value=parse(row[col+'_at'])
            if value:item[col].add(value)
        updated=parse(row['sys_updated_at'])
        if updated:
            seq=int(row['sys_mod_count']) if row['sys_mod_count'].isdigit() else 10**9
            if item['first'] is None or (updated,seq)<item['first'][:2]:
                item['first']=(updated,seq,row['category'],row['priority'])
    counts=Counter()
    data=[]
    for key,item in incidents.items():
        if len(item['opened'])!=1 or len(item['closed'])!=1 or not item['first']:
            counts['missing_or_conflicting_times']+=1
            continue
        start,finish=next(iter(item['opened'])),next(iter(item['closed']))
        first,_,category,priority=item['first']
        if not start<=first<finish:
            counts['chronology']+=1
            continue
        if not re.fullmatch('Category [0-9]+',category) or not re.match('^[1-4] ',priority):
            counts['missing_or_unsupported_attributes']+=1
            continue
        data.append((first.date().isoformat(),key,category.replace('Category ','C'),'P'+priority[0],
                     int((finish-first).total_seconds()/60),finish.date().isoformat()))
    print(events,len(incidents),len(data),counts)
    print('By month',sorted(Counter(x[0][:7] for x in data).items()))
    if events!=141712 or len(incidents)!=24918 or len(data)<1000:raise ValueError('Unexpected source')
    out.mkdir(parents=True,exist_ok=True)
    with (out/'public.csv').open('w',encoding='utf8',newline='') as f:
        writer=csv.writer(f,lineterminator='\n')
        writer.writerow(['opened','id','category','priority','minutes','closed_day'])
        for i,(day,_,cat,pri,duration,closed) in enumerate(sorted(data),1):
            writer.writerow([day,'U%05d'%i,cat,pri,duration,closed])
    report=dict(doi='10.24432/C57S4H',license='CC BY 4.0',source_sha256=hashlib.sha256(payload).hexdigest(),
                events=events,incidents=len(incidents),excluded=dict(counts),retained=len(data),
                public_sha256=hashlib.sha256((out/'public.csv').read_bytes()).hexdigest())
    (out/'ATTRIBUTION.txt').write_text(__doc__+'\nIncident management process enriched event log. UCI Machine Learning Repository. https://creativecommons.org/licenses/by/4.0/\nGrouped by incident, recoded IDs, restricted fields, durations from first update.\n', encoding='utf8')
    (out/'source.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf8')
    print(report)
if __name__=='__main__':
    cli=argparse.ArgumentParser()
    group=cli.add_mutually_exclusive_group(required=True)
    group.add_argument('--fetch',action='store_true')
    group.add_argument('--source',type=Path)
    cli.add_argument('--out',type=Path,default=Path('derived'))
    args=cli.parse_args()
    if args.fetch:
        with urllib.request.urlopen(URL,timeout=60) as f:raw=f.read(10000000)
    else:raw=args.source.read_bytes()
    extract(raw,args.out)
