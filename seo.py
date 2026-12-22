"""Run python seo.py after editing one of the seven original pages."""
from html import escape, unescape
from pathlib import Path
import re, json, sys
BASE='https://kaivo.info.vn'
DATA={
 'home':('Kai Vo','Kai Vo | IT Infrastructure, Software & AI',
 'Kai Vo (Võ Quốc Điền) | Hạ tầng IT, phần mềm và AI',
 'Kai Vo’s IT portfolio covering hardware, software, networks, servers, Python automation and applied AI.',
 'Hồ sơ Võ Quốc Điền về phần cứng, phần mềm, mạng, máy chủ, tự động hóa với Python và ứng dụng AI.'),
 'lab':('EvalLab','EvalLab | Compare Vietnamese AI responses – Kai Vo',
 'EvalLab | Đánh giá câu trả lời AI tiếng Việt – Kai Vo',
 'Compare AI answers in a blind review, record sources and export JSONL. Check reviewer agreement across 100 Vietnamese practice pairs or custom cases.',
 'Chấm ẩn câu trả lời AI, ghi nguồn và xuất JSONL. Đo độ đồng thuận trên 100 bài tiếng Việt hoặc các cặp tự nhập.'),
 'datacheck':('DataCheck','DataCheck | Check and clean CSV and Excel files – Kai Vo',
 'DataCheck | Kiểm tra và làm sạch tệp CSV, Excel – Kai Vo',
 'Check CSV and Excel files for duplicates and missing values. Reuse validation rules across files and export row-level violations.',
 'Kiểm tra trùng lặp, ô trống và giá trị không hợp lệ trong CSV và Excel. Dùng lại quy tắc kiểm tra và tải CSV các dòng vi phạm.'),
 'ticketlens':('TicketLens','TicketLens | IT help desk analytics and SLA dashboard – Kai Vo',
 'TicketLens | Phân tích ticket hỗ trợ IT và SLA – Kai Vo',
 'Estimate SLA risk, review 5,000 simulated tickets and export a deadline queue to Excel. Import anonymized CSV files or explore ML triage.',
 'Ước tính nguy cơ trễ SLA, xem 5.000 ticket mô phỏng và xuất danh sách theo hạn ra Excel. Nhập CSV đã ẩn danh hoặc thử phân loại bằng học máy.'),
 'sheetdiff':('SheetDiff','SheetDiff | Compare two Excel or CSV files by ID – Kai Vo',
 'SheetDiff | So sánh hai tệp Excel hoặc CSV theo mã – Kai Vo',
 'Match Excel and CSV rows on one or two columns. Set a numeric tolerance, search changes and export filtered results.',
 'Đối chiếu Excel và CSV theo một hoặc hai cột khóa. Đặt ngưỡng sai số, tìm thay đổi và xuất kết quả đã lọc.'),
 'shiftpay':('ShiftPay','ShiftPay | Track hours, overtime and pay in VND – Kai Vo',
 'ShiftPay | Chấm công, tính tăng ca và đối soát lương – Kai Vo',
 'Track overnight and split shifts. Compare pay by month or year, check overtime and export timesheets and annual Excel reports.',
 'Chấm công ca đêm và ca gãy. Đối soát lương theo tháng hoặc năm, kiểm tra giờ tăng ca và xuất báo cáo Excel.'),
 'privacy':('Privacy','Privacy and encrypted backups | Kai Vo',
 'Quyền riêng tư và sao lưu dữ liệu mã hóa | Kai Vo',
 'Manage local records for ShiftPay and EvalLab. Create a password-protected backup, restore saved work or delete selected data from your browser.',
 'Quản lý dữ liệu ShiftPay và EvalLab trên trình duyệt. Tạo bản sao lưu có mật khẩu, khôi phục hoặc xóa dữ liệu của từng ứng dụng.')}
RELATED={'lab':['datacheck','ticketlens'],'datacheck':['sheetdiff','ticketlens'],'ticketlens':['datacheck','lab'],'sheetdiff':['datacheck','shiftpay'],'shiftpay':['sheetdiff','datacheck']}
def default(k):return 'vi' if k in ('shiftpay','privacy') else 'en'
def path(k,lang):
 return '/'+('' if default(k)==lang else lang+'/')+('' if k=='home' else k+'/')
def url(k,l):return BASE+path(k,l)
def file(k,l):return Path(path(k,l)[1:]+'index.html')
def meta(k,l):
 v=l=='vi'
 name,title,desc=DATA[k][0],DATA[k][1+v],DATA[k][3+v]
 other='en' if v else 'vi'
 u=url(k,l)
 img=BASE+'/social/'+k+'.png'
 person={'@type':'Person','@id':BASE+'/#kai','name':'Võ Quốc Điền','alternateName':'Kai Vo','url':BASE+'/','sameAs':['https://github.com/DeenV0','https://www.linkedin.com/in/kai-vo-1603uyd/'],'knowsAbout':['Python','IT support','Vietnamese AI evaluation','Data quality']}
 if k=='home':person['knowsAbout'][:0]=['IT infrastructure','Software','Applied AI','Workflow automation']
 site={'@type':'WebSite','@id':BASE+'/#site','name':'Kai Vo','url':BASE+'/','inLanguage':['en','vi'],'author':{'@id':person['@id']}}
 page={'@type':'ProfilePage' if k=='home' else 'WebPage','@id':u+'#page','name':title,'url':u,'inLanguage':l,'description':desc,'image':img,'isPartOf':{'@id':site['@id']}}
 if k=='home':page['mainEntity']={'@id':person['@id']}
 elif k in RELATED:
  page['mainEntity']={'@type':'WebApplication','name':name,'inLanguage':l,'url':u,'description':desc,'image':img,'operatingSystem':'Web browser','applicationCategory':{'lab':'EducationalApplication','shiftpay':'FinanceApplication'}.get(k,'BusinessApplication'),'author':{'@id':person['@id']},'offers':{'@type':'Offer','price':0,'priceCurrency':'VND'}}
 schema=json.dumps({'@context':'https://schema.org','@graph':[site,person,page]},ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
 lines=[f'<title>{escape(title)}</title>',f'<meta name="description" content="{escape(desc)}">',f'<link rel="canonical" href="{u}">']
 for a in ['en','vi','x-default']:
  lines.append(f'<link rel="alternate" hreflang="{a}" href="{url(k,default(k) if a=="x-default" else a)}">')
 lines.extend(['<link rel="icon" href="/favicon.svg" type="image/svg+xml">','<link rel="apple-touch-icon" href="/social/apple-touch-icon.png">'])
 loc={'en':'en_US','vi':'vi_VN'}
 for key,value in {'og:type':'website','og:site_name':'Kai Vo','og:locale':loc[l],'og:locale:alternate':loc[other],'og:title':title,'og:description':desc,'og:url':u,'og:image':img,'og:image:width':'1200','og:image:height':'630','og:image:type':'image/png','og:image:alt':title,'twitter:card':'summary_large_image','twitter:title':title,'twitter:description':desc,'twitter:image':img,'twitter:image:alt':title}.items():
  attr='property' if key.startswith('og:') else 'name'
  lines.append(f'<meta {attr}="{key}" content="{escape(value)}">')
 lines.append(f'<script type="application/ld+json">{schema}</script>')
 return '\n'.join(lines)
def related(k,l):
 links=''.join(f'<a data-tool="{a}" href="{path(a,l)}">{DATA[a][0]}</a>' for a in RELATED[k])
 return f"""<div class="privacy-link" style="margin:22px auto;padding:16px 4%;max-width:820px;text-align:center;font:15px/1.55 system-ui">
<p id="purpose" style="margin:0 auto 12px;color:inherit">{escape(DATA[k][3+(l=='vi')])}</p>
<div style="display:flex;justify-content:center;gap:0 20px;flex-wrap:wrap">{links}<a data-tool="privacy" href="{path('privacy',l)}?app={dict(lab='lab',shiftpay='shift').get(k,'prefs')}">Privacy · Sao lưu</a></div></div>"""
def build(k,src,l):
 if k=='home':
  # Both languages use the same asset revision, including on CRLF checkouts.
  import hashlib
  def revision(m):
   asset=Path(m[1]).read_text(encoding='utf8').encode()
   return '/'+m[1]+'?v='+hashlib.sha256(asset).hexdigest()[:12]
  src=re.sub(r'(?<=")/(main\.js|art\.js|sky\.js|cinema\.css|home-locale\.js)(?:\?v=[a-f0-9]+)?(?=")',revision,src)
 s=re.sub(r'<!-- SEO -->.*?<!-- END SEO -->',lambda m:'<!-- SEO -->\n'+meta(k,l)+'\n<!-- END SEO -->',src,flags=re.S)
 s=re.sub(r'<!-- RELATED -->.*?<!-- END RELATED -->',lambda m:'<!-- RELATED -->'+related(k,l)+'<!-- END RELATED -->',s,flags=re.S)
 s=re.sub(r'<html lang="[^"]+"[^>]*>',f'<html lang="{l}" data-release="seo-1" data-seo-page="{k}">',s)
 s=re.sub(r'data-tool="(\w+)" href="[^"]*"',lambda m:m[0] if '?app=' in m[0] else f'data-tool="{m[1]}" href="{path(m[1],l)}"',s)
 if k in RELATED and '.privacy-link a{' not in s:
  s=s.replace('</head>','<style>.privacy-link a{color:inherit;min-height:44px;display:inline-flex;align-items:center;text-decoration:underline;text-underline-offset:4px}@media print{.privacy-link{display:none}}</style></head>')
 if l!=default(k):
  source,target={'home':('v','e'),'sheetdiff':('vi','en')}.get(k,('en','vi'))
  s=re.sub(fr' data-{source}="([^"]*)"([^>]*)>([^<]*)<',lambda m:f' data-{source}="{m[1]}" data-{target}="{escape(unescape(m[3]))}"{m[2]}>{m[1]}<',s)
  s=re.sub(r'(<button id="lang"[^>]*>)[^<]*',lambda m:m[1]+('EN' if l=='vi' else 'VI'),s)
 return s
def generate():
 catalog={k:[path(k,'en'),path(k,'vi'),*v[1:]] for k,v in DATA.items()}
 # The landing page only needs translated paths for the demo links.
 home={k:v if k=='home' else v[:2] for k,v in catalog.items()}
 for name,data in [('locale.js',catalog),('home-locale.js',home)]:
  yield Path(name),'// Generated by seo.py\n;(()=>{\nconst pages='+json.dumps(data,ensure_ascii=False,indent=1 if name=='locale.js' else None)+'\n'+Path('locale-source.js').read_text()+'\n})()\n'
 for k in DATA:
  src=file(k,default(k)).read_text()
  for l in ('en','vi'):yield file(k,l),build(k,src,l)
 yield Path('sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join('  <url><loc>'+url(k,l)+'</loc></url>\n' for k in DATA for l in ('en','vi'))+'<url><loc>https://kaivo.info.vn/case-studies/</loc></url>\n  <url><loc>https://kaivo.info.vn/data/</loc></url>\n  <url><loc>https://kaivo.info.vn/data/v2/</loc></url><url><loc>https://kaivo.info.vn/exam/</loc></url>\n  <url><loc>https://kaivo.info.vn/data/review/</loc></url>\n</urlset>\n'
if __name__=='__main__':
 for p,html in generate():
  if '--check' in sys.argv:assert p.read_text()==html,str(p)
  else:
   p.parent.mkdir(exist_ok=True,parents=True)
   p.write_text(html)
