#!/usr/bin/env python3
"""Build /preview/index.html: the live home page with the 2027 redesign applied.
Run after any change to index.html:  python3 tools/build-preview.py
To make the redesign live later, the same transform can write to index.html."""
import re, sys, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
src = (root / "index.html").read_text(encoding="utf-8")
css = (root / "tools" / "redesign.css").read_text(encoding="utf-8")
live = "--live" in sys.argv
h = src

def sub(old, new, count=1):
    global h
    assert old in h, "missing: " + old[:60]
    h = h.replace(old, new, count)

# fonts
h = re.sub(r'<link href="https://fonts.googleapis.com/css2\?[^"]+" rel="stylesheet">',
           '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
           '<link href="https://fonts.googleapis.com/css2?family=Unbounded:wght@500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet">', h)
# new styles after the old ones
sub("</style>\n</head>", "</style>\n<style>\n" + css + "</style>\n</head>")
if not live:
    sub('<meta charset="utf-8">', '<meta charset="utf-8">\n<meta name="robots" content="noindex">')
    sub('href="thumb.png"', 'href="/thumb.png"')
    h = h.replace('"file": "samples/', '"file": "/samples/')

# hero: kicker, abstract shapes
sub('<header class="band hero" id="top" data-pg="home"><div class="wrap">',
    '<header class="band hero" id="top" data-pg="home">'
    '<div class="grain"></div><div class="shapes" aria-hidden="true">'
    '<i class="s s1" data-d="0.04"></i><i class="s s2" data-d="0.08"></i><i class="s s3" data-d="0.18"></i>'
    '<i class="s s4" data-d="0.3"></i><i class="s s5" data-d="0.12"></i></div><div class="wrap">')
sub('<h1 data-i="heroT">', '<span class="kicker">QHSE · ISO 9001 · 14001 · 45001</span>\n    <h1 data-i="heroT">')
# moving band after hero
band = " ".join(f"<span>{t}</span>" for t in
                ["ISO 45001", "ISO 9001", "ISO 14001", "HSE management systems", "QAQC · ITP",
                 "Risk assessment", "Permit to work", "SafeToon films", "HSE training"])
sub("</div></header>", '</div></header>\n<div class="marquee" data-pg="home" aria-hidden="true"><div>'
    + band + band + "</div></div>")

js = r"""
<div id="prog"></div>
""" + ("" if live else '<a class="pv" href="/">Test design · back to current site</a>') + r"""
<script>
(function(){
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // section numbers 01, 02 ... for the visible page
  function number(){
    var n = 0;
    document.querySelectorAll('.band').forEach(function(s){
      var h = s.querySelector('h2'); if(!h) return;
      if(s.hidden || getComputedStyle(s).display==='none') return;
      n++; h.setAttribute('data-n', (n<10?'0':'')+n);
    });
  }
  // reveal on scroll
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
  },{rootMargin:'0px 0px -8% 0px'}) : null;
  function mark(){
    if(!io || reduce) return;
    document.querySelectorAll('.band:not(.hero) h2, .band .lead, .card, .ncard, .doc, .kit, .steps li, .about li, .lib details, form, .screen, .eps, .direct').forEach(function(el,i){
      if(el.classList.contains('rv')) return;
      el.classList.add('rv'); el.style.transitionDelay = (i%4)*70+'ms'; io.observe(el);
    });
  }
  function refresh(){ setTimeout(function(){ number(); mark(); }, 60); }
  refresh(); addEventListener('hashchange', refresh);
  new MutationObserver(function(){ clearTimeout(window.__rvT); window.__rvT=setTimeout(mark,120); })
    .observe(document.body,{childList:true,subtree:true});
  // parallax shapes + progress bar
  var shapes = document.querySelectorAll('.shapes .s'), prog = document.getElementById('prog'), mx=0, my=0;
  function frame(){
    var y = scrollY, H = document.documentElement.scrollHeight - innerHeight;
    prog.style.width = (H>0 ? y/H*100 : 0) + '%';
    if(!reduce) shapes.forEach(function(s){
      var d = +s.dataset.d; s.style.transform = 'translate3d('+(mx*d*60)+'px,'+(y*d*-1.2+my*d*60)+'px,0)';
    });
  }
  addEventListener('scroll', function(){ requestAnimationFrame(frame); }, {passive:true});
  addEventListener('pointermove', function(e){ mx = e.clientX/innerWidth-.5; my = e.clientY/innerHeight-.5; requestAnimationFrame(frame); }, {passive:true});
  frame();
  // hero entrance
  if(!reduce) ['.hero .kicker','.hero h1','.hero p','.hero .cta','.hero .facts'].forEach(function(q,i){
    var el = document.querySelector(q); if(!el) return;
    el.animate([{opacity:0,transform:'translateY(28px)'},{opacity:1,transform:'none'}],{duration:900,delay:120+i*110,easing:'cubic-bezier(.2,.7,.2,1)',fill:'backwards'});
  });
})();
</script>
"""
sub("</body>", js + "</body>")
out = root / ("index.html" if live else "preview/index.html")
out.parent.mkdir(exist_ok=True)
out.write_text(h, encoding="utf-8")
print("wrote", out, len(h))
