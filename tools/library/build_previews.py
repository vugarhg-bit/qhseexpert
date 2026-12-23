import json,re,os,io,subprocess,unicodedata
from pypdf import PdfReader,PdfWriter
from reportlab.pdfgen import canvas
from reportlab.lib.colors import Color,HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
FONT='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; FONTB='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
pdfmetrics.registerFont(TTFont('DV',FONT)); pdfmetrics.registerFont(TTFont('DVB',FONTB))
ORG=HexColor('#FF5B1F'); INK=HexColor('#0B0C0E')
from reportlab.lib.utils import ImageReader
BRAND=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','assets','brand')
_img={}
def _logo(name,px):
    """Brand PNG downsized once so every preview stays small."""
    from PIL import Image as I
    if (name,px) not in _img:
        im=I.open(os.path.join(BRAND,name)).convert('RGBA'); im.thumbnail((px,px),I.LANCZOS); _img[name,px]=(ImageReader(im),im.width/im.height)
    return _img[name,px]
def brand_page(c,w,h):
    """Company logo on a preview page: pale logo in the centre, emblem in the bottom bar."""
    r,a=_logo('qhse-expert-logo.png',420); lw=min(w,h)*0.5
    c.saveState(); c.setFillAlpha(0.09); c.drawImage(r,(w-lw)/2,(h-lw/a)/2,lw,lw/a,mask='auto'); c.restoreState()
    r,a=_logo('qhse-expert-icon.png',72)
    c.setFillColor(HexColor('#ffffff')); c.roundRect(5,1,16,16,3,fill=1,stroke=0); c.drawImage(r,6.5,2.5,13,13,mask='auto')
def brand_end(c,w,h):
    """Company logo on a white plate, top right of the closing page."""
    r,a=_logo('qhse-expert-logo.png',420); lh=112; lw=lh*a; x=w-56-lw-20; y=h-52-lh-20
    c.setFillColor(HexColor('#ffffff')); c.roundRect(x,y,lw+20,lh+20,10,fill=1,stroke=0); c.drawImage(r,x+10,y+10,lw,lh,mask='auto')
def wm(w,h,code,cover=0.0,soon=False):
    b=io.BytesIO(); c=canvas.Canvas(b,pagesize=(w,h))
    c.saveState(); c.setFillColor(Color(1,0.36,0.12,alpha=0.10)); c.setFont('DVB',30)
    for y in range(-200,int(h)+200,150):
        for x in range(-200,int(w)+200,330):
            c.saveState(); c.translate(x,y); c.rotate(30); c.drawString(0,0,'PREVIEW · qhseexpert.com'); c.restoreState()
    c.restoreState()
    if cover>0:
        top=h*(1-cover)
        c.setFillColor(Color(1,1,1,alpha=0.97)); c.rect(0,0,w,top,fill=1,stroke=0)
        c.setFillColor(INK); c.roundRect(w/2-170,top/2-38,340,76,10,fill=1,stroke=0)
        c.setFillColor(ORG); c.setFont('DVB',13); c.drawCentredString(w/2,top/2+8,'Full form in the paid version')
        c.setFillColor(HexColor('#ffffff')); c.setFont('DV',9.5); c.drawCentredString(w/2,top/2-12,f'{code} · editable file · qhseexpert.com')
    c.setFillColor(INK); c.rect(0,0,w,18,fill=1,stroke=0)
    c.setFillColor(HexColor('#ffffff')); c.setFont('DV',7.5)
    c.drawCentredString(w/2,6,(f'{code}  |  Preview by QHSE Expert — HSE, Quality & Compliance Solutions  |  Full editable version: coming soon at qhseexpert.com' if soon else f'{code}  |  Preview by QHSE Expert — HSE, Quality & Compliance Solutions  |  Full editable version: qhseexpert.com  |  WhatsApp +994 50 628 77 31'))
    brand_page(c,w,h)
    c.save(); b.seek(0); return PdfReader(b).pages[0]
def endpage(w,h,title,code,shown,total,fmt,soon=False):
    b=io.BytesIO(); c=canvas.Canvas(b,pagesize=(w,h))
    c.setFillColor(INK); c.rect(0,0,w,h,fill=1,stroke=0)
    c.setFillColor(ORG); c.rect(56,h-150,64,6,fill=1,stroke=0)
    c.setFillColor(HexColor('#ffffff')); c.setFont('DVB',24); c.drawString(56,h-195,'End of the free preview')
    c.setFont('DV',12); y=h-235
    lines=[title[:80],f'{code}  ·  you have seen {shown} of {total} page(s)','',
     'The full version includes:',f'  •  the complete editable {fmt} file,','  •  all sections, tables, flowcharts, registers and annexes,',
     '  •  placeholders for your company name, logo, people and sites,','  •  ready to adapt for ISO 9001 / 14001 / 45001 certification audits.','',
     'Order this document or a complete template kit (from $200 per standard):','  qhseexpert.com/#documents   ·   qhseexpert.com/#kits','  WhatsApp +994 50 628 77 31   ·   info@qhseexpert.com','',
     'QHSE Expert — HSE, Quality & Compliance Solutions','Prepared by an ISO 9001 and ISO 45001 Lead Auditor with 25+ years in Quality and HSE.']
    if soon:
        lines=lines[:9]+['The full version will be available soon:','  qhseexpert.com/#documents   ·   qhseexpert.com/#kits','','QHSE Expert — HSE, Quality & Compliance Solutions']
    for l in lines:
        if l.startswith('Order') or l.startswith('The full version will'): c.setFillColor(ORG); c.setFont('DVB',12)
        else: c.setFillColor(HexColor('#ffffff')); c.setFont('DV',12)
        c.drawString(56,y,l); y-=21
    brand_end(c,w,h)
    c.save(); b.seek(0); return PdfReader(b).pages[0]

import sys, glob, shutil
from PIL import Image
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'))
def main(masters_dir, names):
    m=json.load(open(os.path.join(masters_dir,'map.json')))
    idx=os.path.join(ROOT,'index.html'); s=open(idx,encoding='utf-8').read()
    i=s.find('const DOCS = ')+13; j=s.find(';\n',i); D=json.loads(s[i:j]); by={d['code']:d for d in D}
    if names==['--all']: names=list(m)
    tmp='/tmp/libpdf'; os.makedirs(tmp,exist_ok=True)
    for f in names:
        code=m[f]; d=by[code]
        subprocess.run(['soffice','--headless','--convert-to','pdf','--outdir',tmp,os.path.join(masters_dir,f)],check=True,capture_output=True)
        r=PdfReader(os.path.join(tmp,os.path.splitext(f)[0]+'.pdf')); n=len(r.pages)
        k=1 if n<=3 else 2 if n<=6 else 3 if n<=12 else min(8,max(4,round(n*0.2)))
        w=PdfWriter()
        for x in range(k):
            p=r.pages[x]; pw,ph=float(p.mediabox.width),float(p.mediabox.height)
            p.merge_page(wm(pw,ph,code,0.55 if n==1 else 0,d.get('soon',False))); w.add_page(p)
        pw,ph=float(r.pages[0].mediabox.width),float(r.pages[0].mediabox.height)
        w.add_page(endpage(pw,ph,d['title'],code,k if n>1 else 'part of 1',n,d.get('fmt','Word'),d.get('soon',False)))
        w.add_metadata({'/Title':f"{code} {d['title']} (preview)",'/Author':'QHSE Expert'})
        w.write(os.path.join(ROOT,d['file'].lstrip('/')))
        subprocess.run(['pdftoppm','-png','-r','28','-f','1','-l','1','-singlefile',os.path.join(ROOT,d['file'].lstrip('/')),'/tmp/libthumb'],check=True)
        im=Image.open('/tmp/libthumb.png').convert('RGB'); im.thumbnail((240,340)); im.save(os.path.join(ROOT,d['thumb'].lstrip('/')),quality=72)
        d['pages']=n; d['shown']=k if n>1 else 0
        print(code,n,k)
    s=s[:i]+json.dumps(D,ensure_ascii=False,separators=(',',':'))+s[j:]
    open(idx,'w',encoding='utf-8').write(s)
if __name__=='__main__':
    main(sys.argv[1], sys.argv[2:])
