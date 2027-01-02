import json,sys,os,subprocess
from PIL import Image, ImageDraw
n=sys.argv[1]; src=sys.argv[2]; only_actor=sys.argv[3] if len(sys.argv)>3 else ''
os.makedirs(n,exist_ok=True)
ph=json.load(open(src))
if only_actor: ph=[p for p in ph if p['actor'].startswith(only_actor)]
res=[]
for p in ph:
    fn=f"{n}/{p['id']}.jpg"
    if not os.path.exists(fn):
        subprocess.run(['curl','-sL','-A','facebookexternalhit/1.1','--max-time','40','-o',fn,f"https://lookaside.fbsbx.com/lookaside/crawler/media/?media_id={p['id']}"])
    try:
        im=Image.open(fn); p['file_size']=im.size; p['format']=im.format
    except Exception as e:
        p['file_size']=None; p['err']=str(e)[:60]
    res.append(p)
json.dump(res,open(f'{n}/candidates.json','w'),indent=1,ensure_ascii=False)
# contact sheet
cols=6; tw=240; th=240
rows=(len(res)+cols-1)//cols
sheet=Image.new('RGB',(cols*tw,rows*(th+30)),'white'); d=ImageDraw.Draw(sheet)
for i,p in enumerate(res):
    x=(i%cols)*tw; y=(i//cols)*(th+30)
    try:
        im=Image.open(f"{n}/{p['id']}.jpg").convert('RGB'); im.thumbnail((tw-6,th-6)); sheet.paste(im,(x+3,y+3))
    except: pass
    d.text((x+3,y+th+2),f"{i}: {p['id'][-6:]} {p['file_size']} {p['date']}",fill='black')
sheet.save(f'{n}/sheet.jpg',quality=85)
for i,p in enumerate(res): print(i,p['id'],'meta',p['w'],p['h'],'file',p['file_size'],p.get('format'),p['actor'],p['date'])
