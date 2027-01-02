import os,re,json,csv,datetime,html,glob
from bs4 import BeautifulSoup
from zoneinfo import ZoneInfo
B='/workspace/operations/orchestration/dallas-demos'
plan=open(B+'/content_plans.md').read()
parts=re.split(r'(?m)^(?=## \d+\. )',plan)
P={re.match(r'## \d+\. (\S+)',x).group(1):x for x in parts[1:]}
photos=json.load(open(B+'/content-sources/photo_url_reachability.json'))
PH={(p['slug'],p['id']):p for p in photos}
rows=list(csv.DictReader(open('/workspace/operations/pipeline/leads.csv')))

def decode(t):
 for _ in range(2):
  t=t.replace('\\/','/').replace('\\"','"').replace('\\n','\n')
  t=re.sub(r'\\u([0-9a-fA-F]{4})',lambda m:chr(int(m.group(1),16)),t)
 return html.unescape(t)
own={}
for f in glob.glob(B+'/content-sources/own/*'):
 if os.path.isfile(f):
  t=decode(open(f,errors='ignore').read())
  own[os.path.basename(f)]=re.sub(r'\s+',' ',t+'\n'+re.sub('<[^>]+>',' ',t))

warnings=[]
def verify(s,text,optional=False):
 if text in ['tacos','burritos','quesadillas','tortas','gorditas','sopes','pupusas','platillos','desayunos']:return []
 n=re.sub(r'\s+',' ',text)
 hits=[f for f,t in own.items() if n in t]
 if not hits and not optional: warnings.append(f'{s}: source text not found: {text}')
 return hits

def tm(h,m):
 return f'{h%12 or 12}:{m:02d} '+('AM' if h<12 else 'PM')

# Section definitions. Content: ("p", text, source) or ("q"...) 
# Each item is a dict.
S={}
def site(s,**kw): S[s]=kw
def sec(h,*items,**kw): return dict(h=h,items=list(items),**kw)
def T(text,src,quote=False,verify_text=True): return dict(type='text',text=text,src=src,quote=quote,verify=verify_text)
def L(name,src,price=None,src_text=None): return dict(type='list',text=name,price=price,src=src,src_text=src_text)
def H():return dict(type='hours')
def R():return dict(type='reviews')
def G():return dict(type='gallery')

fbs={}
for s in P:
 v=BeautifulSoup(open(f'{B}/content-sources/live_{s}.html').read(),'html.parser').select_one('#visit')
 fb=[a['href'] for a in v.find_all('a') if 'facebook.com' in a.get('href','')]
 if fb:fbs[s]=fb[0]
fbs['blade-21-barbershop']='https://www.facebook.com/p/Blade-21-Barbershop-100071528840134/'
fbs['suave-elite-barbershop']='https://www.facebook.com/suaveelitebarbershop'

def F(s,kind='Facebook post'):return f'{fbs[s]} ({kind})'
JB='https://booksy.com/en-us/650483_jmajorcutz_barber-shop_134786_dallas (Booksy profile)'
JS='https://book.squareup.com/appointments/tso4dokgq41rm5/location/L9BPFGEK3DPY5 (Square booking page)'
MS='https://book.squareup.com/appointments/pblfbzteh6qjob/location/L6BHDSXR2JMRJ (Square booking page)'
SB='https://booksy.com/en-us/954976_suave-elite-barbershop_barber-shop_134786_dallas (Booksy profile)'
SQ='https://saquic-taco.square.site/?location=L76XDMXRJ7MQG (Square ordering page)'

site('bishop-barbers',intro="Bishop Barbers is a barbershop at 514 Jefferson Blvd, Dallas, TX 75208, the shop that doesn’t turn walk-ins away.",sections=[G(),sec('Hours',H()),sec('Reviews',R())],keep=['/photos/storefront.jpg','/photos/pole.jpg','/photos/entrance.jpg'])
site('dallas-auto-body-repair',sections=[
 sec('Services',
  L('Auto collision repairs',F('dallas-auto-body-repair','Facebook intro')),
  L('hail damage PDR',F('dallas-auto-body-repair','Facebook intro')),
  L('Conventional Hail damage repairs',F('dallas-auto-body-repair','Facebook intro')),
  L('minor refinishing',F('dallas-auto-body-repair','Facebook intro')),
  T('We work with insurance or no insurance coverage.',F('dallas-auto-body-repair')),
  T('Tow services are also available.',F('dallas-auto-body-repair'))),
 G(),sec('Hours',H()),sec('Reviews',R())],keep=[])
site('miguel-barber',sections=[G(),
 sec('Services',*[L(n,MS,p,src_text=n) for n,p in [
 ('Haircut','$45'),('Kid Haircut (12 & Under)','$40'),('Haircut & Beard Trim','$55'),('Beard Trim','$30'),('Hot Towel Shave (Clean Face)','$35'),
 ('Premium Package (Haircut, Eyebrows, Shampoo & Conditioner)','$80'),
 ('Premium Package (Haircut, Beard Trim, Eyebrows, Shampoo & Conditioner)','$100'),
 ('Private Service VIP Package (Haircut, Facial, Eyebrow Cleanup, includes Beard Trim or Shave if needed)','$300')]]),
 sec('About',
  T('Enjoy your private grooming experience in the East Quarter area of Downtown Dallas, with beautiful views of the Dallas skyline',MS,quote=True),
  T('14 Years of Experience','https://www.instagram.com/pintorelbarber/ (Instagram bio)')),
 sec('Reviews',R())],keep=['/photos/fade-back.jpg','/photos/fade-side.jpg'])
site('jmajor-cutz',sections=[G(),
 sec('Services',
  L('MAJOR HAIRCUT (Haircut Line Up Fade Razor)',JB,'$55'),
  L('MAJOR HAIRCUT/BEARD',JB,'$65'),
  L('Kids Cut / Line Up / Taper W/Braids or Locs',JB+' (+ Square: '+JS+')','$25 and up',src_text='Kids Cut / Line Up / Taper W/Braids or Locs'),
  T('All the services that are not a full cut range between 25-50$ including kids haircut',JB,quote=True)),
 sec('Amenities',*[L(n,JB) for n in ['Mobile service','Parking space','Credit cards accepted','Child-friendly']]),
 sec('About',*[T(n,JB) for n in ['Licensed Professional','PLEASE COME WITH HAIR WASHED AND DRY','Please call or text when booking same day']]),
 sec('Reviews',R())],keep=['/photos/cut-waves-1073.jpg','IG6','/photos/cut-cape-1290.jpg','/photos/cut-lineup-1290.jpg','/photos/cut-design-810.jpg','/photos/cut-blonde-810.jpg'])
mart=['Tacos','Gorditas','Sopes','Burritos','Quesadillas','Gringas','Pollo milanesa','Flautas','chilaquiles verdes y rojos','Tamales','Huaraches','Tortas regionales','Tortas cubanas','Pambazo','Cheseburguer']
site('martinez-taqueria',intro=None,sections=[
 sec('Menu',*[L(n,F('martinez-taqueria')) for n in mart],
 T('Y muchos platillos más',F('martinez-taqueria')),
 T('Pregunte por nuestro especial del día',F('martinez-taqueria')),
 T('Tortas con papas incluidos',F('martinez-taqueria')),
 T('Quesadillas Maíz',F('martinez-taqueria'))),
 G(),sec('Hours',H()),sec('Reviews',R())],keep=[])
site('milk-cream',sections=[sec('Hours',H()),sec('Reviews',R())],keep=[])
site('blade-21-barbershop',sections=[G(),sec('Hours',H()),sec('Reviews',R())],keep=['/photos/cut-fade.jpg','/photos/cut-locs.jpg'])
site('taqueria-pedrito',sections=[sec('Hours',H()),sec('Amenities',L('Dine-in',F('taqueria-pedrito','Facebook page')),L('In-store pickup',F('taqueria-pedrito','Facebook page'))),sec('Reviews',R())],keep=[])
site('gbg-auto-repair',sections=[
 sec('Services',
 L('VEHICLE inspections',F('gbg-auto-repair'),'$25'),
 L('TRAILER and MOTORCYCLE inspections',F('gbg-auto-repair'),'$7'),existing=True),
 G(),sec('Reviews',R())],keep=['/hero.jpg','/hero-front.jpg'])
site('suave-elite-barbershop',sections=[G(),
 sec('About',T("We specialize in men's haircuts, fades, and styling, traditional straight razor shaves, and hot towel shaves to leave a clean, sharp look. We are also beard experts.",SB,quote=True)),
 sec('Reviews',R())],keep=[])
site('saquic-taco',sections=[
 sec('Menu',*[L(n,SQ,p) for n,p in [
 ('street taco','$2.99 to $3.99'),('Street quesadilla','$11.95 to $13.95'),('Pepperoni','$12.99 to $22.99'),('Sausage & Mushroom Pizza','$13.99 to $23.99'),('Supreme Pizza','$14.99 to $24.99'),('spaghetti','$11.95'),('Italian Sausage Marinara','$14.95'),('Side French Fries','$3.95')]]),
 sec('About',T('At Saquic Taco we offer meals of excellent quality The key to our success is simple: providing quality consistent food that taste great every single time.',F('saquic-taco','Facebook intro'),quote=True)),
 sec('Hours',H()),G(),sec('Reviews',R())],keep=['/images/pizza-box.jpg','/images/pizza-sausage.jpg','/images/interior.jpg'])
site('del-norte-bakery',sections=[G(),sec('Hours',H()),
 sec('About',T('Bienvenidos! Del Norte Bakery is a family-owned and operated bakery.',F('del-norte-bakery','Facebook intro'),quote=True)),
 sec('Reviews',R())],keep=['/photos/cake-burgundy-800.jpg','/photos/cake-green-800.jpg','/photos/cookies-800.jpg','/photos/cookie-apple-800.jpg'])
site('la-roca-bakery',sections=[G(),sec('About',T('Custom cakes for any occasion and the best mexican bread.',F('la-roca-bakery','Facebook intro'),quote=True)),sec('Reviews',R())],
 keep=['/photos/conchas.jpg','/photos/bread.jpg','/photos/cupcakes.jpg','/photos/cake-roses.jpg','/photos/cake-wedding.jpg','/photos/cake-horse.jpg'])
site('atlas-plumbing',sections=[
 sec('About',
 T('Atlas Plumbing is a Dallas-based Green Plumber that believes by employing both current and new technology you can save and impact the environment.',F('atlas-plumbing'),quote=True),
 T('a licensed and insured service technician will arrive to conduct a skilled analysis and assessment of your needs, provide you with a written estimate prior to making any repairs',F('atlas-plumbing'),quote=True)),
 sec('Amenities',T('100% financing on our plumbing and repair services',F('atlas-plumbing'),quote=True)),
 sec('Reviews',R())],keep=[])
site('abuelas-taqueria',sections=[G(),sec('Hours',H()),sec('Reviews',R())],
 keep=['/photos/tacos-900.jpg','/photos/taquitos-900.jpg','/photos/menudo-900.jpg','/photos/chilaquiles-720.jpg','/photos/gorditas-900.jpg','/photos/tamales-900.jpg'])


# Marketing owner review changes
orders={'dallas-auto-body-repair': ['5343392412407065', '742333364560317', '659954626131525', '613767200750268', '717405623719758', '4928948597184784'], 'martinez-taqueria': ['122140472744305448', '122140472054305448', '122140472090305448', '122140471424305448', '122102478596305448', '122140473074305448']}
intro_cfg={}
S['dallas-auto-body-repair']['sections']=[z for z in S['dallas-auto-body-repair']['sections'] if z.get('h')!='Services']
intro_cfg['dallas-auto-body-repair']=("Add the towing service fact to the existing intro. Do not add a separate services section.", "Tow services: https://www.facebook.com/DallasAutoBodyRepair, Facebook post 4893444044068573")
intro_cfg['bishop-barbers']=("Replace the intro that repeats the address and phone with the business's walk-ins statement.","Intro walk-ins statement: https://www.facebook.com/p/Bishop-Barbers-100063502752872/, Facebook posts 6049744538378015 and 610973184362768")
intro_cfg['martinez-taqueria']=("Remove the repeated phone and address links from the intro.","Intro: https://www.facebook.com/p/Taqueria-Martinez-61559163455191/")
intro_cfg['milk-cream']=("Retain the existing fact that cookie butter ice cream is a best selling flavor.","Cookie butter ice cream: https://www.facebook.com/Milk-Cream-1701500420159072/, Facebook post June 25, 2026")
intro_cfg['del-norte-bakery']=("Retain the existing family-owned bakery and cakes facts. Do not add a separate about section.","Intro: https://www.facebook.com/bakerydelnorte/, Facebook intro")
intro_cfg['abuelas-taqueria']=("Remove the intro sentence that describes where the dish list was found. The dish list moves to the separate menu section.","Existing dish list: restaurant cover photo, https://abuelas-taqueria.apps.grok.bot/photos/cover-2000.jpg")
intro_cfg['saquic-taco']=("Replace the intro that repeats the address and phone with the business's own Facebook intro. Do not add a separate about section.","Intro: https://www.facebook.com/p/Saquic-Taco-100079748317594/, Facebook intro")

for z in S['jmajor-cutz']['sections']:
 if z.get('h')=='Services':
  for it in z['items']:
   if it.get('price')=='$25 and up':it['price']='$25 to $50'
 if z.get('h')=='About':z['items']=z['items'][:1]
S['saquic-taco']['sections']=[z for z in S['saquic-taco']['sections'] if z.get('h')!='About']
S['del-norte-bakery']['sections']=[z for z in S['del-norte-bakery']['sections'] if z.get('h')!='About']
S['saquic-taco']['keep']=['/images/pizza-box.jpg','/images/pizza-sausage.jpg']
# Saquic interior is replaced by the larger original of the same photo.
photos[:]=[p for p in photos if not (p['slug']=='del-norte-bakery' and p['id']=='1746449247483695')]
S['abuelas-taqueria']['sections'].insert(0,sec('Menu',*[L(n,'Existing cover photo https://abuelas-taqueria.apps.grok.bot/photos/cover-2000.jpg and existing live intro',src_text=n.split()[0]) for n in ['tacos','burritos','quesadillas','tortas','gorditas','sopes','pupusas','platillos','desayunos']]))

pending={
'jmajor-cutz':('C1','Marketing wants the current finished-cut photo (1083x1274) as hero; QC wants booksy_11 (2340x1755) cropped to a wide banner.','Use the current finished-cut photo (https://jmajor-cutz.apps.grok.bot/photos/hero-1083.jpg, Booksy source), cropped to 21:9 above 420px and 4:3 at 420px and under, shown no wider than its native 1083px and centered. Do not repeat that photo in the gallery.'),
'dallas-auto-body-repair':('C3','Marketing includes 659954636131524 (1440x1080), which QC identified as a duplicate of 659954626131525.','Keep 4928948597184784 (1200x1200), or use 5092342720845370 (1440x1440), in Marketing\'s order.'),
'martinez-taqueria':('C4','Marketing wants food photo 122140473074305448 (2048x973) as hero; QC approved keeping the sign (960x944) as hero.','Use 122140473074305448 as a full-width food hero, move the existing sign below the intro at 960px wide or smaller, and add 122102478650305448 (2048x1401, https://lookaside.fbsbx.com/lookaside/crawler/media/?media_id=122102478650305448) to keep six gallery photos.'),
'miguel-barber':('C5','Marketing refers to the full ig_2 (1448x1931); QC accepted a wide crop from that original.','Crop the full 1448x1931 ig_2 directly into a wide banner, displayed at 1448px wide or smaller.'),
'gbg-auto-repair':('C6','Marketing wants all prices removed; QC allowed the two inspection prices.','Keep only the two inspection prices if the owner confirms them; otherwise omit prices until confirmed.'),
'la-roca-bakery':('C7','Marketing lists Google hours; QC removed hours because the business Facebook post gives different Saturday hours.','Keep hours off until the owner confirms Saturday hours.'),
'saquic-taco':('C8','Marketing writes "Pepperoni pizza"; QC requires the Square item name "Pepperoni".','Use "Pepperoni".'),
'del-norte-bakery':('C11','Marketing identifies 1650732287055392 and 1650732263722061 as cakes, 1593478972780724 as bread and 1772414148220538 as decorated cookies. The first three are cookies; 1772414148220538 is a cake.','Keep the two cake photos 1668617338600220 and 1772414148220538.')
}
captions={
('dallas-auto-body-repair','717405623719758'):'Red Bronco with front damage',
('jmajor-cutz','ig_6'):'Barber checking a fade haircut',
('blade-21-barbershop','173554424997975'):'Woman photographing a client\'s haircut',
('blade-21-barbershop','165899945763423'):'Fade haircut seen from the side',
}
for k,v in captions.items():PH[k]['caption']=v

def photo_block(p,base):
 cap=p['caption']
 b=p['browser'];c=p.get('crawler')
 out=[f'Photo {p["id"]} ({p["native"]}). Caption and alt text: '+COPY,
 f'    Native size: {p["native"]}',
 f'    Photo page: {p["page"]}',
 f'    Download URL: {p["url"]}',
 f'    Local reference copy (not accessible to cloud agents): {p["local"]}']
 if p['kind']=='facebook':
  out.append("    Access: CRAWLER-ONLY. A normal browser request returned HTML, not an image. It returned the image without login only with the user agent facebookexternalhit/1.1. Do not sign in.")
  out.append(f"    Download command: curl -fL -A 'facebookexternalhit/1.1' -o photo '{p['url']}'")
  if c and c.get('format'):out.append(f"    Served format: {c['format']}. The file may be AVIF despite not having an obvious extension; detect the actual format.")
 elif p['kind']=='instagram':
  from urllib.parse import urlparse,parse_qs
  oe=parse_qs(urlparse(p['url']).query)['oe'][0]
  exp=datetime.datetime.fromtimestamp(int(oe,16),ZoneInfo('America/Denver')).strftime('%-I:%M %p MT on %b %-d, %Y')
  out.append(f"    Access: public direct download without login, but this is a SIGNED, EXPIRING CDN link. It expires at {exp}. Download it promptly and self-host it. If it has expired, the public profile may provide a fresh link; do not sign in.")
 else:
  out.append("    Access: public direct download without login using a normal request.")
 return '\n'.join('  '+l if i else '  '+l for i,l in enumerate('\n'.join(out).splitlines()))

for s,cfg in S.items():
 raw=open(f'{B}/content-sources/live_{s}.html').read()
 soup=BeautifulSoup(raw,'html.parser')
 d=json.load(open(f'{B}/content-sources/{s}.json'))['details']
 row=[r for r in rows if r['demo_url'].rstrip('/')==f'https://{s}.apps.grok.bot'][0]
 base=f'https://{s}.apps.grok.bot'
 notes=[]
 def note(fact,src):notes.append(f'- {fact}: {src}')
 gsrc=f'Google Places API (New), place id {d["id"]}, {d.get("googleMapsUri","")}, fetched Jan 1, 2027'
 hero=soup.select_one('section.hero');intro=soup.select_one('section.intro');visit=soup.select_one('#visit')
 rating=next((x.get_text(' ',strip=True) for x in hero.find_all('p') if 'Google review' in x.get_text()),'')
 h1=hero.find('h1').get_text(' ',strip=True)
 existing_gal=None
 for se in soup.select('main > section'):
  if se not in [hero,intro,visit] and se.name=='section' and se.get('id')!='services':
   existing_gal=se
 sp=[p for p in photos if p['slug']==s]
 gp=[p for p in sp if not p.get('hero') and p['slug']!='miguel-barber']
 gallery=[];used=set()
 for k in cfg['keep']:
  if k=='IG6':
   gallery.append(('new',PH[(s,'ig_6')]));used.add('ig_6')
  else:
   im=existing_gal.find('img',src=k) if existing_gal else None
   gallery.append(('existing',(k,im.get('alt','') if im else '')))
 for p in gp:
  if p['id'] not in used:gallery.append(('new',p))

 if s in orders:
  sp.sort(key=lambda p:orders[s].index(p['id']))
  gp.sort(key=lambda p:orders[s].index(p['id']))
 if s=='saquic-taco':
  # place larger interior before the three added gallery photos
  sp.sort(key=lambda p:0 if p['id']=='410644744937133' else 1)
  gp.sort(key=lambda p:0 if p['id']=='410644744937133' else 1)
 COPY=f'Place text verbatim from copy/{s}.md; if missing, stop and report.'
 out=[]
 w=out.append
 w(f'CONTENT BUILD BRIEF: {h1}\nLive site: {base}\n')
 w(f'Build the existing page according to the structure below. This brief covers only structure, photos and sourced facts.\nCOPY\n{COPY}\nThe copy file is authoritative for all visible text, including the header, headings, navigation, buttons, hero alt text, gallery captions and alt text, hours and review labels, footer, title and meta copy. The hours, prices, item names and quotes in this brief are a data reference for checking facts. If the copy file contradicts a sourced fact here, or the copy breaks the layout at 1440x900 or 390x844, stop and report it to Marketing. Do not write or rewrite any text.\n')
 if s in pending:
  pc=pending[s]
  w(f'PENDING CONFLICT {pc[0]}: {pc[1]} This brief temporarily keeps the QC decision. Recommended resolution: {pc[2]} Get a decision before publishing.\n')
 w('PRESERVE')
 w('- Keep all existing facts unless this brief explicitly moves or removes a fact. Keep the existing name, phone number, address, rating, review count, directions link, booking or ordering links, and footer.')
 w(f'- Phone: {row["owner_phone"]}. Rating data: {rating}.')
 w('- Keep the existing analytics beacon and its behavior unchanged. Do not duplicate or remove it.')
 w('- Keep every existing og: and twitter: meta tag exactly once. Keep canonical links and technical metadata unchanged. Set the title, description, og and twitter copy to the corresponding values in the copy file; where the copy file specifies no change, keep the current value.')
 w('- Keep the existing color palette and typography, except where this brief explicitly changes colors.')
 if s=='dallas-auto-body-repair':w('- Keep phone (972) 243-4009. Do not replace it with the different phone number on Facebook.')
 if s=='suave-elite-barbershop':w('- Keep phone (214) 200-3375. Booksy and Facebook show different numbers.')
 if s=='saquic-taco':w('- Keep the review count at 321, as currently displayed.')
 w('')
 w('PAGE, TOP TO BOTTOM')
 n=0
 def head(title):
  global n
  n+=1;w(f'\n{n}. {title}')

 head('Existing header and hero')
 if s=='jmajor-cutz':
  w('Replace the hero image with booksy_11 (see PHOTOS). Show it as a full-width banner using object-fit: cover; object-position: center 50%.')
  w('Above 420px: aspect-ratio 21 / 9, max-height 420px. At 420px and under: aspect-ratio 4 / 3, max-height 220px. Override the existing fixed hero height (.hero-photo) at every breakpoint with width: 100%; height: auto; object-fit: cover. Where the max-height applies, the result is a wider crop. Keep the barber chair visible. Update or remove any old picture sources, srcset and preload links for the previous hero so only the new hero is shown.')
 elif s=='miguel-barber':
  w('Replace the hero image with ig_2 (see PHOTOS). Crop it from the full original as a wide banner: 21:9 above 420px (max-height 420px), 16:9 at 420px and under. Use object-fit: cover and position the crop so Miguel and the client remain visible. At 1440px, keep the hero within its native 1448px width. Display width must not exceed 1448px. Update or remove old picture sources, srcset and preload links for the previous hero.')
  w('Colors: replace the green #24302c with #3f3333. Use #9f7e6b only as a secondary tone, keeping text contrast readable.')
 elif s=='martinez-taqueria':
  w('Keep the existing hero and its sign image at its native size or smaller. Do not crop or enlarge it.')
 else:w('Keep the existing hero unchanged.')
 w(f'Keep the business name, the existing Call button and the rating line. All three must be fully visible without scrolling at 1440x900 and at 390x844.')
 him=hero.find('img')
 if s=='jmajor-cutz':hw,hn=2340,'booksy_11'
 elif s=='miguel-barber':hw,hn=1448,'ig_2'
 else:
  from PIL import Image as _Image
  hw,hh=_Image.open(f'/tmp/heroes/{s}.png').size;hn=him.get('src')
 if hw>=1440:w(f'Hero resolution: {hn} is {hw}px wide. Never render it wider than its native width.')
 else:w(f'Hero resolution: {hn} is {hw}px wide, under 1440px. Render it no wider than {hw}px; do not upscale it.')
 w(COPY)

 head('Intro')
 if s in intro_cfg:
  w(intro_cfg[s][0]);note(intro_cfg[s][1].split(': ',1)[0],intro_cfg[s][1].split(': ',1)[1])
 else:w('Keep the existing intro section.')
 if s=='bishop-barbers':w('Do not use the phone number 214-721-2432 from the Facebook post.')
 w(COPY)

 for z in cfg['sections']:
  if z.get('type')=='gallery':
   head('Gallery')
   w(COPY)
   if existing_gal and existing_gal.get('id'):w(f'Keep the existing section id "{existing_gal["id"]}" and navigation link.')
   w(f'Final gallery: exactly {len(gallery)} photos, in this order:')
   for i,(kind,p) in enumerate(gallery,1):
    if kind=='existing':
     w(f'  {i}. Keep existing {p[0]}. Use its current filename if it has changed.')
    else:w(f'  {i}. Photo {p["id"]}')
   if s=='dallas-auto-body-repair':w('These 6 replace the current 3 similar parked-car photos.')
   if len(gallery)==2:
    w('Layout: a deliberate 2-up grid, 2 equal columns above 420px; 1 column at 420px and under.')
   else:
    w(f'Layout: 3 equal columns above 420px ({len(gallery)//3} full row{"s" if len(gallery)>3 else ""}); 1 column at 420px and under.')
   if s=='martinez-taqueria':w('These are wide food photos. Use 4:3 tiles and check that the food stays in frame on desktop and mobile, or use object-fit: contain. Never drop to 4 or 5 photos.')
   if s=='saquic-taco':
    w('410644744937133 replaces the existing 394x394 /images/interior.jpg with the same image at 949x949.')
   continue
  head(z["h"]+' section')
  w(COPY)
  if z.get('existing'):
   w('Keep the existing Services section and all 9 existing services: State inspections, Air conditioning service, Steering and suspension, Radiator, Brakes, Tune up, Oil change, Mufflers, Alignments. Add the following prices below that list:')
  for it in z['items']:
   ty=it['type']
   if ty=='text':
    check=it['text']
    verify(s,check)
    note(f'{z["h"]} content',it['src'])
   elif ty=='list':
    text=it['text'];src=it['src']
    check=it.get('src_text') or text
    if s=='miguel-barber' and ty=='list':
     # package names may be split into components
     if not verify(s,check,True):
       headpart=check.split(' (')[0]
       verify(s,headpart)
    else:verify(s,check)
    if ty=='list':
     disp=text+((': '+it['price']) if it.get('price') else '')
     w(f'  - Data: {disp}')
     extra=''
     if s=='jmajor-cutz' and it.get('price')=='$25 to $50':extra=' Booksy lists $25.00+ and a range of 25-50$; Square lists 25-50$.'
     note(f'{z["h"]}: {disp}',src+'.'+extra)
   elif ty=='hours':
    days=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']
    w('  Hours data:')
    hd=d['regularOpeningHours']['weekdayDescriptions']
    table=[]
    for line in hd:
     day,val=line.split(': ',1)
     val=val.replace('\u2009','').replace('\u202f',' ').replace('\u00a0',' ')
     if val!='Closed':
      a,b=re.split(r'\s*[\u2013\u2014-]\s*',val)
      if not re.search('[AP]M$',a):
       suffix=b[-2:];a=a+' '+suffix
      a=re.sub(r'(\d)([AP]M)',r'\1 \2',a);b=re.sub(r'(\d)([AP]M)',r'\1 \2',b)
      val=a+' to '+b
     table.append((day,val))
    order={day:i for i,day in enumerate(days)}
    table.sort(key=lambda x:order[x[0]])
    # derive from periods to avoid ambiguity when am/pm omitted
    periods=d['regularOpeningHours'].get('periods',[])
    if periods:
     mp={}
     for per in periods:
      o=per['open'];cl=per.get('close')
      day=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][o['day']]
      mp.setdefault(day,[]).append(tm(o.get('hour',0),o.get('minute',0))+' to '+(tm(cl.get('hour',0),cl.get('minute',0)) if cl else ''))
     table=[(day,'; '.join(mp.get(day,['Closed']))) for day in days]
    for day,val in table:w(f'  | {day} | {val} |')
    w('  The visible hours must retain attribution to Google, using the wording in the copy file.')
    note('Hours: '+'; '.join(f'{a} {b}' for a,b in table),gsrc+', regularOpeningHours')
   elif ty=='reviews':
    pat=r'([A-Z][a-z]+), Google review, ((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4}): "([^"]+)"'
    found=re.findall(pat,P[s])
    if not found:warnings.append(s+': no reviews')
    for name,date,q in found:
     matches=[]
     for rv in d.get('reviews',[]):
      texts=[rv.get('text',{}).get('text',''),rv.get('originalText',{}).get('text','')]
      if any(q in x for x in texts):matches.append(rv)
     if not matches:warnings.append(f'{s}: quote missing {q}');continue
     rv=matches[0]
     author=rv['authorAttribution']['displayName']
     if not author.startswith(name):warnings.append(f'{s}: author mismatch {author} {name}')
     pub=rv['publishTime']
     dt=datetime.datetime.fromisoformat(pub[:19]).replace(tzinfo=datetime.timezone.utc)
     utc=dt.strftime('%b %Y');local=dt.astimezone(ZoneInfo('America/Denver')).strftime('%b %Y')
     if date not in (utc,local):warnings.append(f'{s}: date mismatch {name} {date} {pub}')
     full=dt.astimezone(ZoneInfo('America/Denver'))
     date=f'{full.strftime("%b")} {full.day}, {full.year}'
     w(f'  - Quote: "{q}"')
     w(f'    Attribution: "{name}, Google review, {date}"')
     note(f'Review: {name}, Google review, {date}: "{q}"',gsrc+f'; review {rv.get("googleMapsUri") or rv.get("name")}; published {pub}')

 head('Visit')
 w(COPY)
 w('Keep all existing Visit facts and link destinations, including address, phone, directions, and any booking, ordering or delivery information.')
 email=row['owner_email']
 links=[a.get('href','') for a in visit.find_all('a')]
 w(('Keep' if 'mailto:'+email in links else 'Set')+f' the email link destination to mailto:{email}. Include exactly one email link.')
 note(f'Visit email: {email}','ARTEX Data leads.csv, owner_email'+ (f'; contact source {row["contact_source"]}' if row.get('contact_source') else ''))
 fb=fbs.get(s)
 if fb:
  w(('Keep' if fb in links else 'Add')+f' the Facebook link destination: {fb}')
  note('Visit Facebook: '+fb,'Business Facebook page')
 else:w('No Facebook page for this business was found. Do not add a Facebook link.')
 if s=='jmajor-cutz':
  w('Place the two booking rules (arrival with hair washed and dry, and calling or texting for same-day booking) next to the booking link.')
  note('Visit booking rules',JB)
 if s=='martinez-taqueria':w('Keep the existing delivery fact: delivery is available with a $35 minimum, as stated on the shop sign.')
 w(COPY)
 head('Footer')
 w(COPY)

 w('\nDO NOT ADD')
 omit=[]
 if not any(it.get('type')=='hours' for z in cfg['sections'] for it in z.get('items',[])):
  omit.append('Do not add an hours section.')
 if not gallery:omit.append('Do not add a gallery or any new photos.')
 extras={
 'bishop-barbers':'Do not use Facebook photo 10159497980383163 (posted by visitor Chad West), flyers, or photos from other businesses.',
 'dallas-auto-body-repair':'Do not use 659954636131524; it duplicates the white sedan in 659954626131525. Do not add prices.',
 'miguel-barber':'Google and Square hours conflict. Remove shop.jpg from the gallery because it repeats the hero.',
 'jmajor-cutz':'Do not use Booksy reviews. Do not use booksy_5; it duplicates the current cut-cape tile. Do not use the Google review by Matthew. Hours sources conflict.',
 'martinez-taqueria':'Do not add prices.',
 'milk-cream':'No sourced menu, about section or business photos are available. Do not use Google\'s editorial summary.',
 'blade-21-barbershop':'Do not use the promotional Facebook intro. Do not add 428132689581022 or 428132509581040 again; they are the two existing gallery tiles.',
 'taqueria-pedrito':'Do not use the visitor photos or the photos by Radio Ritmo Latino.',
 'gbg-auto-repair':'Do not add any oil change price; the business posts conflict. Hours sources conflict.',
 'suave-elite-barbershop':'Use exactly the 3 listed photos. Hours sources conflict.',
 'saquic-taco':'Do not use 531459639522309, a Halloween promotional graphic.',
 'la-roca-bakery':'Hours conflict: the business Facebook post gives Saturday 8 AM to 5 PM; Google gives 8 AM to 5:30 PM.',
 'atlas-plumbing':'Do not add other Facebook images as a gallery.'
 }
 if s in extras:w('- '+extras[s])
 for o in omit:w('- '+o)

 w('\nPHOTOS TO SELF-HOST')
 if sp:
  w('The local paths below are references on another computer. Cloud agents must download each photo from its public Download URL. Save every photo in the site and serve it from the site itself. Do not hotlink. Check each downloaded image visually against the photos already on the page to avoid duplicates.')
  for p in sp:w(photo_block(p,base))
  w('If a listed photo cannot be downloaded, stop and report it rather than substituting another photo or leaving an incomplete row.')
  for p in sp:note(('Hero' if p.get('hero') or p['slug']=='miguel-barber' else 'Gallery photo')+f' {p["id"]}',f'{p["page"]}; download {p["url"] if p["kind"]!="instagram" else p["page"]}')
 else:w('None. Keep the existing images and download no new photos.')
 for kind,p in gallery:
  if kind=='existing':note('Gallery photo retained '+p[0],f'Existing live site {base}{p[0]}')

 w('\nSOURCE RECORD')
 w('Create CONTENT_SOURCES.md in the root of the repository (or update it if it already exists, keeping its existing entries). Copy the entries below into it. These are build notes, not visible page text.')
 w('--- BEGIN CONTENT_SOURCES.md ---')
 w(f'# Content sources: {h1}\n')
 w(f'- Existing page facts, including name, address, phone and rating: existing live site {base}.')
 for x in notes:w(x)
 if s=='martinez-taqueria':w(f'- Delivery available with a $35 minimum: shop sign shown on {base}/sign.jpg.')
 w('--- END CONTENT_SOURCES.md ---')

 w('\nMETADATA')
 w(COPY)
 w('Metadata fields present on the current page, each to appear exactly once: '+', '.join((m.get('property') or m.get('name')) for m in soup.find_all('meta') if ((m.get('property') or m.get('name') or '').startswith(('og:','twitter:')) or m.get('name')=='description'))+'.')
 w('\nRULES AND CHECKS')
 w('- No em dashes or en dashes anywhere in the page text.')
 w('- No invented copy. '+COPY)
 w('- Review quotes must be verbatim, with reviewer first name, "Google review" and date.')
 w('- Use only the business\'s own photos. Never use Google Maps or Google Places photos.')
 w('- Every link and button must have a tap target of at least 44px by 44px.')
 w('- Gallery: 3 across above 420px, 1 column at 420px and under. The only exception is a 2-photo gallery, which is a deliberate 2-up above 420px. Remove conflicting responsive rules that create other column counts. Never leave an orphan tile in the last row.')
 w('- No horizontal scrolling. Allow long email addresses to wrap within their link.')
 w('- Check 1440x900 and 390x844: the business name, Call button and rating line must be on the first screen without scrolling.')
 w('- If copy from the copy file breaks the layout at 1440x900 or 390x844, send it back to Marketing; do not rewrite it.')
 w(f'- Done check: live visible text and meta tags match copy/{s}.md. Compare the published page at 1440x900 and 390x844, including headings, captions, buttons, image alt text, footer, title, description, and og and twitter text.')
 text='\n'.join(out)+'\n'
 open(f'{B}/content_build_{s}.txt','w').write(text)
 if re.search('[\u2013\u2014]',text):warnings.append(s+': dash found')
print('\n'.join(warnings) or 'no warnings')
print('briefs',len(S))
