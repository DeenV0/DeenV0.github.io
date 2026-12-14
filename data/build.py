"""Create deterministic Kai Vo test fixtures. Python 3.10+, standard library."""
import csv, io, json, hashlib, argparse, zipfile, random
from pathlib import Path
from datetime import date, timedelta

ROOT = Path(__file__).resolve().parent
VERSION = '1.0.0'
files = {}

def emit(name, content):
    files[name] = content.encode('utf-8')

def compact(x):
    return json.dumps(x, ensure_ascii=False, separators=(',', ':'))

def obj(name, value):
    emit(name, json.dumps(value, ensure_ascii=False, indent=2) + '\n')

def table(name, headers, rows):
    buf = io.StringIO(newline='')
    writer = csv.writer(buf, lineterminator='\n')
    writer.writerow(headers)
    writer.writerows(rows)
    emit(name, buf.getvalue())

def tickets():
    header = 'id category status minutes priority age_minutes opened agent description'.split()
    rows = []
    for level, limit in enumerate([60,240,480,1440],1):
        for i in range(40):
            minutes = [0,limit//2,limit-1,limit,limit+1][i%5]
            rows.append([f'S{level}-{i+1:02}', ['Access','Network','Email','Hardware'][i%4],
                         'closed',minutes,'P'+str(level),'',str(date(2025,2,1)+timedelta(days=i)),
                         f'Team {i%3+1}', ['Ổ đĩa đầy','VPN, unstable','Mail delayed','Máy in lỗi'][i%4]])
    for i,(priority,age) in enumerate([('P1',59),('P1',60),('P1',61),('P2',120),
                                         ('P3',479),('P4',1500),('P2',''),('',80)]):
        rows.append([f'O-{i+1}','Network','open','',priority,age,'2025-03-13','Team 1','Kiểm tra mạng'])
    table('ticketlens/snapshot.csv',header,rows)
    table('reject/ticket-duplicate.csv',header,[rows[0],rows[0]])
    table('reject/ticket-negative.csv',header,[rows[0][:3]+[-1]+rows[0][4:]])
    table('reject/ticket-open-duration.csv',header,[rows[-1][:3]+[15]+rows[-1][4:]])

def quality():
    headers=['id','team','minutes','opened','note']
    rows=[[f'Q{i:02}', ['Hỗ trợ','IT','Kho'][i%3],20+i%5,f'2024-02-{i:02}','Mẫu'] for i in range(1,21)]
    rows[0][-1]='Dấu phẩy, "nháy"'
    rows[1][-1]='Dòng một\nDòng hai'
    rows[2][1]=''
    rows[3][2]=0
    rows[4][2]=185
    rows[5][3]='2024-02-29'
    rows[6][3]='2025-02-29'
    rows[7][2]=''
    rows[8][2]=-1
    rows[9][-1]='Mã 00017'
    rows[10][1]=' IT '
    rows.extend([rows[0].copy(),rows[2].copy()])
    table('datacheck/audit.csv',headers,rows)
    obj('datacheck/audit.json',[dict(zip(headers,r)) for r in rows])
    rules=[('id','unique',''),('team','required',''),('minutes','required',''),
           ('minutes','min','0'),('minutes','max','120'),('opened','date','')]
    obj('datacheck/rules.json',[dict(column=k,kind=r,arg=v) for k,r,v in rules])
    table('reject/malformed.csv',headers,[rows[0][:-1]])
    table('reject/duplicate-header.csv',['id','id'],[['01','02']])

def inventory():
    a=[['001','HN',10,'12.00'],['001','HCM',7,'12.00'],['002','HN',0,'8.00'],
       ['003','ĐN',4,'5.00'],['004','HN',12,'6.00'],['005','HCM',1,'9.00']]
    b=[['004','HN',12,'6.00'],['003','ĐN',5,'5.20'],['001','HCM',7,'12.05'],
       ['001','HN',9,'12.00'],['005','HCM',1,'9.01'],['006','HN',3,'4.00']]
    table('sheetdiff/before.csv',['SKU','site','qty','price'],a)
    table('sheetdiff/after.csv',['site','price','SKU','qty'],[[s,p,k,q] for k,s,q,p in b])
    table('reject/duplicate-key.csv',['SKU','site','qty','price'],a+[a[0]])

def shifts():
    raw=[('2024-02-29','08:00','12:00',0),('2024-02-29','13:00','19:00',0),
         ('2024-03-01','21:00','03:00',30),('2024-04-01','08:00','16:00',0),
         ('2024-12-31','22:00','06:00',0),('2025-01-01','06:00','08:00',0)]
    rows=[dict(id=f'00000000-0000-4000-8000-{i:012}',date=d,start=a,end=b,pause=p)
          for i,(d,a,b,p) in enumerate(raw,1)]
    months={m:dict(rate=rate,hours=8,factor=1.5,paid=paid,credited=credited)
            for m,rate,paid,credited in [('2024-02',25000,250000,10),('2024-03',30000,None,None),
            ('2024-04',25000,0,0),('2024-12',25000,210000,8),('2025-01',30000,60000,2)]}
    book=dict(rows=rows,months=months)
    obj('shiftpay/book.json',book)
    table('shiftpay/shifts.csv',list(rows[0]),[r.values() for r in rows])
    obj('reject/overlap.json',dict(months=months,rows=rows[:-1]+[dict(rows[-1],start='05:59')]))
    emit('shiftpay/demo.js','loadShiftFixture('+compact(book)+')\n')

def reviews():
    # Independent practice items. Labels below are illustrative and deliberately varied.
    items=[
     ('vi','Ba mã A, B, A. Đếm số mã khác nhau.','2','3','A','Mã A lặp lại.'),
     ('en','Translate “may restart” into Vietnamese.','Sẽ khởi động lại','Có thể khởi động lại','B','May expresses uncertainty.'),
     ('vi','Tính 2 giờ 30 phút theo phút.','150','150 phút','tie','Cả hai đúng đơn vị yêu cầu.'),
     ('en','Give the next leap year after 2024.','2025','2026','neither','2028 is the next leap year.'),
     ('mixed','Dịch “Save draft” sang tiếng Việt.','Lưu bản nháp','Xóa bản nháp','A','Save means lưu.'),
     ('vi','Nêu tên cột thứ hai trong id,team,age.','age','team','B','team đứng thứ hai.'),
     ('en','Give 75% as a decimal.','0.75','.75','tie','Both represent three quarters.'),
     ('vi','Từ 23:00 đến 02:00 hôm sau là bao lâu?','1 giờ','2 giờ','neither','Tổng cộng ba giờ.'),
     ('en','How many values in [0, 2, 3] are strictly positive?','2','3','A','Zero is excluded.'),
     ('vi','Dữ liệu chưa có ngày đóng. Có đủ thông tin để tính thời gian xử lý không?','Có, bằng 0','Chưa đủ','B','Thiếu thời điểm đóng.'),
     ('mixed','Translate “File not found” into Vietnamese.','Không tìm thấy tệp','Không tìm thấy tập tin','tie','Hai cách dịch tương đương.'),
     ('en','Which is the median of 1, 2 and 9?','4','9','neither','The middle value is 2.')]
    custom=[]; raters=[[],[]]
    for i,(lang,q,a,b,label,note) in enumerate(items,1):
        key=f'MY-{7000+i}'
        custom.append(dict(id=key,category='custom',prompt=q,A=a,B=b))
        for j,out in enumerate(raters):
            choice={9:'B',10:'A'}.get(i,label) if j else label
            bad={'A':['B'],'B':['A'],'tie':[],'neither':['A','B']}[choice]
            score={s:[2 if s in bad else 5]*7 for s in 'AB'}
            r=dict(scores=score,errors={s:['fact'] if s in bad else [] for s in 'AB'},
                   critical={s:choice=='neither' for s in 'AB'},language=lang,done=True,
                   rationale=note if label==choice else 'Deliberately conflicting test label.',
                   preference=choice,correction='',updated=f'2025-03-{i:02}T12:00:00.000Z')
            out.append(dict(id=key,category='custom',prompt=q,answers=dict(A=a,B=b),review=r,
                     A=20*score['A'][0],B=20*score['B'][0],preference=choice,updated=r['updated'],rubric_version='1.0'))
    for label,rows in zip(['a','b'],raters):
        emit('evallab/reviewer-'+label+'.jsonl',''.join(compact(r)+'\n' for r in rows))
    emit('reject/repeated-review.jsonl',(compact(raters[0][0])+'\n')*2)
    emit('evallab/demo.js','loadReviewFixture('+compact(raters[0])+')\n')

def stress(folder,n,seed):
    # Separate load-only distribution. Never use these rows as a validation set.
    rng=random.Random(seed)
    if not 1<=n<=20000: raise ValueError('Use 1 to 20000 rows')
    folder.mkdir(parents=True,exist_ok=True)
    with (folder/f'load-{seed}-{n}.csv').open('x',newline='',encoding='utf8') as f:
        w=csv.writer(f)
        w.writerow(['id','category','status','minutes','priority','age_minutes'])
        for i in range(n):
            limit=rng.choice([60,240,480,1440])
            opened=rng.random()<0.17
            duration=rng.randrange(2*limit)
            w.writerow([f'L-{i:06}',rng.choice(['VPN','Email','Storage']),'open' if opened else 'closed',
                        '' if opened else duration,'P'+str([60,240,480,1440].index(limit)+1),duration if opened else ''])

def build():
    tickets(); quality(); inventory(); shifts(); reviews()
    for f in ['expected.json','README.md','build.py','verify.py']:
        emit(f,(ROOT/f).read_text(encoding='utf8'))
    obj('manifest.json',dict(version=VERSION,origin='synthetic',sha256={
        k:hashlib.sha256(v).hexdigest() for k,v in sorted(files.items())}))
    buf=io.BytesIO()
    with zipfile.ZipFile(buf,'w') as z:
        for k,v in sorted(files.items()):
            info=zipfile.ZipInfo(k,(2025,1,1,0,0,0))
            info.create_system=3
            z.writestr(info,v,compress_type=zipfile.ZIP_DEFLATED)
    files['kai-test-data.zip']=buf.getvalue()

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--load',type=int)
    parser.add_argument('--seed',type=int,default=2026)
    parser.add_argument('--output',type=Path,default=Path('generated'))
    parser.add_argument('--check',action='store_true')
    args=parser.parse_args()
    if args.load is not None:
        stress(args.output,args.load,args.seed)
    else:
        build()
        for name,payload in files.items():
            path=ROOT/name
            if args.check:
                if name.endswith('.zip'):
                    if not path.exists(): continue
                    with zipfile.ZipFile(path) as z:
                        assert sorted(z.namelist())==sorted(set(files)-{name})
                        assert all(z.read(k)==files[k] for k in z.namelist())
                elif path.read_bytes()!=payload: raise ValueError(name)
            else:
                path.parent.mkdir(parents=True,exist_ok=True)
                path.write_bytes(payload)
