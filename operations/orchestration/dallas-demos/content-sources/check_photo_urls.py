import json,subprocess,io,concurrent.futures,os,datetime,re
from PIL import Image
B='/workspace/operations/orchestration/dallas-demos'
FB={
'dallas-auto-body-repair':[
('717405623719758','Red Bronco with front-end damage'),
('4928948597184784','White Lexus with rear collision damage'),
('5343392412407065','Teal BMW with the hood open'),
('613767200750268','White sedan on a flatbed tow truck'),
('742333364560317','Car interior with white seats'),
('659954626131525','White Dodge Charger at the open bay')],
'martinez-taqueria':[
('122140473074305448','Torta with fries'),
('122140472744305448','Plate with rice, vegetables and enchiladas'),
('122140472054305448','Quesadillas'),
('122140472090305448','Quesadillas with crema'),
('122140471424305448','Pambazo'),
('122102478596305448','Sopes')],
'blade-21-barbershop':[
('173554424997975','Barber taking a photo of a haircut'),
('173337381686346','Fade haircut'),
('165899945763423','Client with a styled fade'),
('164522422567842','Two men inside the barbershop')],
'gbg-auto-repair':[
('476178602894149','Open engine bay'),
('476178629560813','Engine compartment'),
('983797782132226','Mechanic working under an open hood'),
('927164151128923','Mechanic working on an engine')],
'suave-elite-barbershop':[
('106459988528391','Barber and client in the shop'),
('106459681861755','Finished haircut'),
('106459245195132','Haircut in the barber chair')],
'saquic-taco':[
('500058675995739','Pepperoni pizza slice'),
('339013372100271','Pepperoni and vegetable pizza'),
('317607710907504','Tacos')],
'del-norte-bakery':[
('1668617338600220','Two tier white birthday cake'),
('1772414148220538','Cake with an American flag')],
}
PAGE={
'dallas-auto-body-repair':'https://www.facebook.com/DallasAutoBodyRepair',
'martinez-taqueria':'https://www.facebook.com/p/Taqueria-Martinez-61559163455191/',
'blade-21-barbershop':'https://www.facebook.com/p/Blade-21-Barbershop-100071528840134/',
'gbg-auto-repair':'https://www.facebook.com/gbgautorepair',
'suave-elite-barbershop':'https://www.facebook.com/suaveelitebarbershop',
'saquic-taco':'https://www.facebook.com/p/Saquic-Taco-100079748317594/',
'del-norte-bakery':'https://www.facebook.com/bakerydelnorte/',
'milk-cream':'https://www.facebook.com/Milk-Cream-1701500420159072/',
'bishop-barbers':'https://www.facebook.com/p/Bishop-Barbers-100063502752872/',
'taqueria-pedrito':'https://www.facebook.com/taquerias.pedritos',
'la-roca-bakery':'https://www.facebook.com/pastelerialaroca/',
'atlas-plumbing':'https://www.facebook.com/atlasplumbingcompany',
'abuelas-taqueria':'https://www.facebook.com/100090234818358/',
}
items=[]
for s,l in FB.items():
 for pid,cap in l:
  items.append(dict(slug=s,id=pid,caption=cap,kind='facebook',local=f'{B}/photo-candidates/{s}/{pid}.jpg',page=f'https://www.facebook.com/photo/?fbid={pid}',url=f'https://lookaside.fbsbx.com/lookaside/crawler/media/?media_id={pid}'))
for i,cap in [(2,'Miguel cutting a client\'s hair in the barbershop')]:
 o=json.load(open(f'{B}/content-sources/own/ig_pintorelbarber_images.json'))[i]
 items.append(dict(slug='miguel-barber',id=f'ig_{i}',caption="Miguel cutting a client's hair in the barbershop",kind='instagram',local=f'{B}/photo-candidates/miguel-barber/ig_{i}.jpg',page='https://www.instagram.com/pintorelbarber/',url=o['url']))
items.append(dict(slug='jmajor-cutz',id='booksy_11',hero=True,caption="Barber chair and mirrors inside JMajor Cutz",kind='booksy',local=f'{B}/photo-candidates/jmajor-cutz/booksy_11.jpg',page='https://booksy.com/en-us/650483_jmajorcutz_barber-shop_134786_dallas',url='https://d2zdpiztbgorvt.cloudfront.net/region1/us/650483/biz_photo/ebda3188f6ef4badaeabb2010fc133-majors-cutz-biz-photo-59bce2a442aa405b82609bb3e1c4be-booksy.jpeg'))
o=json.load(open(f'{B}/content-sources/own/ig_Jmajorcutz_images.json'))[6]
items.append(dict(slug='jmajor-cutz',id='ig_6',caption='Checking a fade haircut in the barbershop',kind='instagram',local=f'{B}/photo-candidates/jmajor-cutz/ig_6.jpg',page='https://www.instagram.com/Jmajorcutz/',url=o['url']))

def fetch(url,ua=None):
 cmd=['curl','-sL','--max-time','40','-w','\n%{http_code} %{content_type} %{url_effective}']
 if ua: cmd+=['-A',ua]
 cmd.append(url)
 p=subprocess.run(cmd,capture_output=True)
 body,_,tail=p.stdout.rpartition(b'\n')
 try:
  parts=tail.decode().split(' ',2)
 except: parts=[]
 status=parts[0] if parts else ''
 ct=parts[1] if len(parts)>1 else ''
 final=parts[2] if len(parts)>2 else ''
 try:
  im=Image.open(io.BytesIO(body));size=f'{im.size[0]}x{im.size[1]}';fmt=im.format
 except Exception:size=None;fmt=None
 return dict(status=status,content_type=ct,size=size,format=fmt,final=final)

def check(it):
 im=Image.open(it['local']);it['native']=f'{im.size[0]}x{im.size[1]}'
 it['browser']=fetch(it['url'],'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36')
 if it['kind']=='facebook':
  c=fetch(it['url'],'facebookexternalhit/1.1')
  it['crawler']=c
 return it

if __name__=='__main__':
 with concurrent.futures.ThreadPoolExecutor(8) as ex: out=list(ex.map(check,items))
 json.dump(out,open(f'{B}/content-sources/photo_url_reachability.json','w'),indent=1)
 for it in out:
  b=it['browser'];c=it.get('crawler',{})
  print(it['slug'],it['id'],it['native'],'browser',b['status'],b['content_type'],b['size'],'crawler',c.get('status'),c.get('size'),c.get('final','')[:100])
