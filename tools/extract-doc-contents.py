# Extracts the table of contents / checklist items from each sample PDF into tools/doc-contents.json.
# Run after adding new documents: python3 tools/extract-doc-contents.py, then node tools/build-pages.js
import json,re,subprocess,sys,os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src=open(ROOT+'/index.html').read()
m=re.search(r'const DOCS = (\[.*?\]);\n',src,re.S)
docs=json.loads(m.group(1))
BAD=re.compile(r'paid|preview|full version|Order this|placeholders|complete editable|template kit|tables, flowcharts|Solutions|^(Checklist|Form|Procedure) [A-Z]*-?\d|XXX-|Preview by|qhseexpert|WhatsApp|\[Company|\[QHSE|Page \d|^\W+$|Rev\.|Revision|Approved|Prepared|Signature|Date:|Doc(ument)? No|Form No',re.I)
out={}
for d in docs:
    f=os.path.join(ROOT,d['file'])
    if not os.path.exists(f): continue
    t=subprocess.run(['pdftotext','-l','4',f,'-'],capture_output=True,text=True).stdout
    lines=[re.sub(r'\s+',' ',l).strip() for l in t.splitlines()]
    toc=[]
    for l in lines:
        mm=re.match(r'^(\d+(?:\.\d+)?\.?)\s+(.+?)\.{4,}\s*\d+$',l)
        if mm and '.' not in mm.group(1).rstrip('.') : toc.append(mm.group(2).strip())
    items=[]
    if len(toc)<3:
        seen=set()
        merged=[]
        for l in lines:
            if merged and l and l[0].islower() and merged[-1] and not merged[-1].endswith(('.',':')): merged[-1]+=' '+l
            else: merged.append(l)
        for l in merged:
            l2=re.sub(r'\.{4,}.*$','',l).strip(' :-–•☐□')
            if l2[:1].isupper() and not re.search(r'[əğıöüşçƏĞİÖÜŞÇ]',l2) and 18<=len(l2)<=140 and not BAD.search(l2) and len(re.findall(r'[A-Za-z]',l2))>len(l2)*0.6 and l2.lower()!=d['title'].lower() and l2.lower() not in seen:
                if sum(1 for w in l2.split() if len(w)==1)>3: continue
                seen.add(l2.lower()); items.append(l2)
        items=items[:12]
    out[d['code']]={'toc':toc[:14],'items':items}
json.dump(out,open(os.path.join(ROOT,'tools','doc-contents.json'),'w'),ensure_ascii=False,indent=0)
n_toc=sum(1 for v in out.values() if len(v['toc'])>=3); n_it=sum(1 for v in out.values() if len(v['items'])>=4)
print(len(docs),len(out),'toc',n_toc,'items',n_it,'empty',sum(1 for v in out.values() if len(v['toc'])<3 and len(v['items'])<4))
