import re,json,sys,datetime
for n in sys.argv[1:]:
    t=open(f'{n}_fb_ozill.html',encoding='utf-8',errors='replace').read()
    photos={}
    for m in re.finditer(r'"viewer_image":\{"height":(\d+),"width":(\d+)(?:,"uri":"([^"]+)")?\}',t):
        h,w,uri=m.groups()
        seg=t[m.end():m.end()+1500]
        idm=re.search(r'"id":"(\d+)"',seg)
        own=re.search(r'"owner":\{"__typename":"\w+","id":"(\d+)"',seg)
        if not idm: 
            idm=re.search(r'media_id=(\d+)',seg)
        pid=idm.group(1) if idm else None
        if not pid: continue
        # post text: search backwards for nearest "text":" before
        back=t[max(0,m.start()-20000):m.start()]
        texts=re.findall(r'"text":"((?:[^"\\]|\\.){3,800})"',back)
        txt=''
        for x in reversed(texts):
            try: x=json.loads('"'+x+'"')
            except: pass
            if x.startswith('Commenting') or x.startswith('See more'): continue
            txt=x; break
        ct=re.findall(r'"creation_time":(\d+)',back)
        ts=datetime.datetime.fromtimestamp(int(ct[-1])).date().isoformat() if ct else ''
        actors=re.findall(r'"owning_profile":\{[^}]*"name":"([^"]+)"',back)
        actor=actors[-1] if actors else ''
        if pid not in photos or int(w)>photos[pid]['w']:
            photos[pid]={'id':pid,'w':int(w),'h':int(h),'owner':own.group(1) if own else '', 'actor':actor,'date':ts,'text':txt.replace('\n',' ')[:220]}
    out=sorted(photos.values(), key=lambda p:p['date'], reverse=True)
    json.dump(out,open(f'{n}_fb_photos.json','w'),indent=1,ensure_ascii=False)
    print('=====',n,len(out))
    for p in out:
        print(f"  {p['id']} {p['w']}x{p['h']} owner={p['owner']} actor={p['actor']} {p['date']} | {p['text'][:140]}")
