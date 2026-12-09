# Checks every link, anchor and image in dist/. Fails on broken ones; lists placeholder links (#top) as warnings.
import re,os,glob,html
import sys
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','dist')+'/'
ids={};pages={}
for f in [x for x in glob.glob(D+'*.html') if not x.endswith('404.html')]:
    s=open(f).read(); b=s.split('<div id="dc-root">',1)[1].split('<script type="application/json"',1)[0]
    pages[os.path.basename(f)]=b; ids[os.path.basename(f)]=set(re.findall(r'\sid="([^"]+)"',b))
bad={}
for p,b in pages.items():
    for m in re.finditer(r'<a\b[^>]*href="([^"]*)"[^>]*>(.*?)</a>',b,re.S):
        h=m.group(1); t=re.sub(r'<[^>]+>|\s+',' ',m.group(2)).strip()[:50]
        if h.startswith(('http','mailto:','tel:')): continue
        f,_,a=h.partition('#')
        tgt=f or p
        f = ('index.html' if f in ('./','/') else (f if '.' in f else f+'.html')) if f else f
        tgt=f or p
        if f and not os.path.exists(D+f): bad.setdefault(p,[]).append((h,t,'missing file'))
        elif a and a!='top' and tgt in ids and a not in ids[tgt]: bad.setdefault(p,[]).append((h,t,'missing anchor'))
        elif a=='top' and not f and t.replace(' ', '') not in ('moarbes.',): bad.setdefault(p,[]).append((h,t,'placeholder'))
    for m in re.finditer(r'src="([^"]+)"',b):
        if not m.group(1).startswith(('http','data:')) and not os.path.exists(D+m.group(1)): bad.setdefault(p,[]).append((m.group(1),'img','missing image'))
for p,v in sorted(bad.items()):
    print(p); seen=set()
    for x in v:
        if x not in seen: seen.add(x); print('   ',x)

errors=[x for v in bad.values() for x in v if x[2]!='placeholder']
warn=[x for v in bad.values() for x in v if x[2]=='placeholder']
print('%d broken link(s), %d placeholder link(s) still to fill' % (len(errors), len(warn)))
sys.exit(1 if errors else 0)
