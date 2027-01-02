#!/usr/bin/env python3
"""Link preview QA for demo sites. Usage: link_preview_check.py URL [URL...]"""
import sys, io, re, json, urllib.request
from html.parser import HTMLParser
from urllib.parse import urlparse, urljoin
from PIL import Image
UA="facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)"
class P(HTMLParser):
    def __init__(s):
        super().__init__(); s.t=[]; s.it=False; s.m={}; s.cnt={}; s.inh=True; s.after=[]
    def handle_starttag(s,tag,a):
        a=dict(a)
        if tag=='title': s.it=True
        if tag=='meta':
            k=(a.get('property') or a.get('name') or '').lower()
            if k:
                s.cnt[k]=s.cnt.get(k,0)+1; s.m.setdefault(k,a.get('content') or '')
                if not s.inh and k.startswith('og:'): s.after.append(k)
    def handle_endtag(s,tag):
        if tag=='title': s.it=False
        if tag=='head': s.inh=False
    def handle_data(s,d):
        if s.it: s.t.append(d)
def get(u):
    r=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':UA}),timeout=30)
    return r.geturl(),r.headers.get('Content-Type',''),r.read()
def chk(u):
    h=urlparse(u).hostname; I=[]
    try:
        fin,ct,b=get(u); html=b.decode('utf-8','replace'); p=P(); p.feed(html); m=p.m
        if urlparse(fin).hostname!=h: I.append('redirect to '+fin)
        if re.search(r'sign in|log in to continue|private', ''.join(p.t), re.I): I.append('looks private: '+''.join(p.t))
        if not ''.join(p.t).strip(): I.append('no title')
        for k in ['description','og:title','og:type','og:url','og:image','og:description','twitter:card']:
            if not m.get(k): I.append('missing '+k)
        for k,c in p.cnt.items():
            if k.startswith('og:') and c>1: I.append(f'dup {k} x{c}')
        if p.after: I.append('og tags outside head')
        if m.get('og:url') and urlparse(m['og:url']).hostname!=h: I.append('og:url points to '+m['og:url'])
        for v in [m.get('og:description',''),m.get('og:title',''),m.get('description',''),''.join(p.t)]:
            if '\u2014' in v or '\u2013' in v: I.append('dash in preview text')
            if re.search(r'lorem|placeholder|create next app|\bAI\b', v, re.I): I.append('placeholder or AI wording: '+v[:60])
        if m.get('og:image'):
            iu=urljoin(fin,m['og:image'])
            if not m['og:image'].startswith('https://'): I.append('og:image not absolute')
            _,c2,d=get(iu); w,hh=Image.open(io.BytesIO(d)).size
            if not c2.startswith('image/') or w<1200 or hh<630: I.append(f'image {c2} {w}x{hh}')
    except Exception as e: I.append(f'error {e}')
    return {'url':u,'pass':not I,'issues':I}
if __name__=='__main__':
    for u in sys.argv[1:]: print(json.dumps(chk(u)))
