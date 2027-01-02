import re,json,csv,shutil,os
from bs4 import BeautifulSoup
B='/workspace/operations/orchestration/dallas-demos'
p=B+'/content_plans.md'
backup='/tmp/content_plans_before_qc.md'
if not os.path.exists(backup): shutil.copy(p,backup)
t=open(backup).read()

def split(t):
 parts=re.split(r'(?m)^(?=## \d+\. )',t)
 d={'head':parts[0]}
 for x in parts[1:]:
  d[re.match(r'## \d+\. (\S+)',x).group(1)]=x
 return d
D=split(t)
def rep(s,a,b):
 assert a in D[s],(s,a)
 D[s]=D[s].replace(a,b,1)
def line(s,prefix,new):
 ls=D[s].split('\n')
 idx=[i for i,l in enumerate(ls) if l.startswith(prefix)]
 assert len(idx)==1,(s,prefix,idx)
 ls[idx[0]]=new
 D[s]='\n'.join(ls)

D['head']=D['head'].replace('Research only. No site was edited or republished.','Research only. No site was edited or republished. Revised after the Quality Control review of Jan 1, 2027.\n\nGallery rule for every site: 3 across above 420px, 1 column at 420px and under. A gallery of 2 photos is a deliberate 2-up above 420px and 1 column at 420px and under. Every row must be full.')

s='bishop-barbers'
line(s,'2. Gallery:','2. Gallery: keep exactly the 3 current exterior photos, shown as one full row of 3 above 420px (including 421 to 699px) and 1 column at 420px and under. Do not add any photo, including visitor photos.')

s='dallas-auto-body-repair'
line(s,'   - 659954636131524,','   - 4928948597184784, 1200x1200, white Lexus with rear collision damage (Jan 10, 2022)')
D[s]=D[s].replace('in 3x2 (1 column or 3 across from 421 to 699px)','in 3x2 (3 across above 420px, 1 column at 420px and under)')
line(s,'   Alternates:','   This replaces the current 3 gallery photos: exactly 6 own photos. The Lexus shows the rear of a damaged car, which differs from the other photos that mostly show the front or interior. Alternate: 5092342720845370 (1440x1440, silver sedan with front damage beside the shop sign). Both the chosen photo and the alternate are posted by Dallas Auto Body Repair.')

s='miguel-barber'
a=D[s].index('6. Hours (same Google source):')
b=D[s].index('7. Visit:')
D[s]=D[s][:a]+D[s][b:]
rep(s,'7. Visit:','6. Visit:')
rep(s,'the gallery stays at 2 photos in one row. Do not pad it.','the gallery stays at exactly 2 photos, shown as a deliberate 2-up row above 420px and 1 column at 420px and under. Do not pad it.')
rep(s,'Not added:\n','Not added:\n- Hours: Google and the Square booking page disagree (Square closes one day and starts at 6:00 or 9:00 AM). Leave hours off until the owner confirms.\n')

s='jmajor-cutz'
line(s,'1. Hero:','1. Hero: the shop interior photo from Booksy, booksy_11, 2340x1755, a barber chair with a cape, mirrors and product shelves. Source: https://booksy.com/en-us/650483_jmajorcutz_barber-shop_134786_dallas, file https://d2zdpiztbgorvt.cloudfront.net/region1/us/650483/biz_photo/ebda3188f6ef4badaeabb2010fc133-majors-cutz-biz-photo-59bce2a442aa405b82609bb3e1c4be-booksy.jpeg. Crop it to a wide banner with object-fit: cover: 21:9 above 420px, 4:3 at 420px and under, with the maximum height reduced further if needed so the name, Call button and rating line all fit on the first screen at 1440x900 and 390x844. Use 4:3 mobile only if those three fit; otherwise use 16:9 mobile. No exterior or sign photo was found.')
# Simplify: don't leave ambiguous options. Use a fixed crop.
line(s,'1. Hero:','1. Hero: the shop interior photo from Booksy, booksy_11, 2340x1755, a barber chair with a cape, mirrors and product shelves. Source: https://booksy.com/en-us/650483_jmajorcutz_barber-shop_134786_dallas, file https://d2zdpiztbgorvt.cloudfront.net/region1/us/650483/biz_photo/ebda3188f6ef4badaeabb2010fc133-majors-cutz-biz-photo-59bce2a442aa405b82609bb3e1c4be-booksy.jpeg. Crop it to a wide banner with object-fit: cover: 21:9 above 420px (max height 420px), 4:3 at 420px and under (max height 220px), centered on the barber chair. The name, Call button and rating line must all fit on the first screen at 1440x900 and 390x844. No exterior or sign photo was found.')
line(s,'2. Gallery:','2. Gallery: replace the duplicate cut-fade-beard tile with Instagram ig_6 from @Jmajorcutz, 1320x2347, a barber checking the fade of a client in a gray cape. Keep the other 5 tiles, including cut-cape. That gives 6 tiles in 3x2.')
D[s]='\n'.join(l for l in D[s].split('\n') if not l.startswith('   - Booksy client reviews'))

s='martinez-taqueria'
rep(s,'3x2 on desktop, 2 columns on tablet, 1 column on phones','exactly 6 photos, 3x2 above 420px, 1 column at 420px and under; keep the food in frame')
rep(s,'122140472090305448, 1912x1396, torta','122140472090305448, 1912x1396, quesadillas with crema')

s='blade-21-barbershop'
line(s,'1. Gallery:','1. Gallery: exactly 6 photos in 3x2. Keep the current 2 tiles (cut-fade.jpg, which is 428132509581040, and cut-locs.jpg, which is 428132689581022) and add these 4: 173554424997975 (1440x1467, a woman photographing a client\'s haircut), 173337381686346 (1440x1718, fade), 165899945763423 (1536x1536, fade seen from the side), 164522422567842 (1440x1795, two men inside the barbershop). The sixth photo, 164522422567842, is owned by the Blade 21 Barbershop Facebook page according to its saved photo grid. Do not add the 2 current tiles again. Source: https://www.facebook.com/p/Blade-21-Barbershop-100071528840134/.')
rep(s,'About: the Facebook intro "Experience the essence of Texas grooming with Blade 21, your premium barber service in Dallas." is marketing copy, so it is optional.','About: do not use the Facebook intro "Experience the essence of Texas grooming with Blade 21, your premium barber service in Dallas." It is marketing copy.')

s='gbg-auto-repair'
line(s,'1. Gallery:','1. Gallery: exactly 6 photos in 3x2 = current 2 shop photos (hero.jpg, hero-front.jpg) + 4 own Facebook photos of work: 476178602894149 and 476178629560813 (960x720, engine bays), 983797782132226 (1078x1440, mechanic at an open hood), 927164151128923 (1146x2048, mechanic working). Skip stock classic car shots (1072692679909402, 1072692679909402) and the brake graphic 489825438196132. Source: https://www.facebook.com/gbgautorepair.'.replace('(1072692679909402, 1072692679909402)','(1072692679909402, 1072692686576068)'))
line(s,'3. Prices','3. Prices posted by the shop on Facebook: "VEHICLE inspections $25", "TRAILER and MOTORCYCLE inspections are $7". QC accepted these inspection prices. Add them to the existing Services section. Leave out oil change prices because the shop\'s posts disagree.')

s='suave-elite-barbershop'
line(s,'1. Gallery:','1. Gallery: exactly 3 own Facebook photos from Nov 16, 2021, shown as one full row of 3 above 420px and 1 column at 420px and under: 106459988528391 (1284x1564, barber and client in the shop), 106459681861755 (1284x1313, finished haircut), 106459245195132 (1263x1259, haircut in the barber chair). Source: https://www.facebook.com/suaveelitebarbershop.')

s='saquic-taco'
rep(s,'   - Pepperoni pizza $12.99 to $22.99','   - Pepperoni $12.99 to $22.99')
line(s,'4. Gallery:','4. Gallery: exactly 6 photos in 3x2 = current 3 + 3 own Facebook food photos: 500058675995739 (736x920, pepperoni pizza slice), 339013372100271 (736x920, pepperoni and vegetable pizza), 317607710907504 (736x919, tacos). Source: https://www.facebook.com/p/Saquic-Taco-100079748317594/. Do not use 531459639522309, which is a Halloween promotional graphic, or 330102852991323 (336x400, too small). Most other posts are holiday graphics.')

s='del-norte-bakery'
line(s,'1. Gallery:','1. Gallery: exactly 6 photos in 3x2 = current 4 + 2 own Facebook photos: 1668617338600220 (1440x1440, two tier white birthday cake) and 1772414148220538 (1440x1128, cake with an American flag). Source: https://www.facebook.com/bakerydelnorte/.')

s='la-roca-bakery'
line(s,'1. Hours','1. Hours: leave off. The shop\'s own Facebook post says "Regresamos en horario normal mañana sabado. de 8 a 5p.m" (Saturday 8 AM to 5 PM), while Google (place id ChIJNX2xhvSaToYRcA_9zmJ31hM) says Saturday 8:00 AM to 5:30 PM.')

# fix numbering by rewriting carefully below

# Add review labels everywhere
for s in D:
 if s=='head':continue
 D[s]=re.sub(r'(?<![\w,])([A-Z][a-z]+), ((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4}):',r'\1, Google review, \2:',D[s])

s='la-roca-bakery'
a=D[s].index('Add:\n')
b=D[s].index('Not added: prices')
old=D[s][a:b].splitlines()
about=[l for l in old if 'About, Facebook intro' in l][0]
rev=[l for l in old if 'Reviews (Google source)' in l][0]
D[s]=D[s][:a]+'Add:\n'+re.sub(r'^\d+\.','1.',about)+'\n'+re.sub(r'^\d+\.','2.',rev)+'\n3. Gallery: keep the current 6 photos in 3x2.\n\nNot added: hours. The shop\'s own Facebook post says "Regresamos en horario normal mañana sabado. de 8 a 5p.m" (Saturday 8 AM to 5 PM), while Google (place id ChIJNX2xhvSaToYRcA_9zmJ31hM) says Saturday 8:00 AM to 5:30 PM.\n'+D[s][b:]

exec(compile(open(B+'/content-sources/check_photo_urls.py').read().split('def fetch')[0],'x','exec'))
rows=list(csv.DictReader(open('/workspace/operations/pipeline/leads.csv')))
visit={}
for s in D:
 if s=='head':continue
 row=[r for r in rows if r['demo_url'].rstrip('/')==f'https://{s}.apps.grok.bot'][0]
 email=row['owner_email'];fb=PAGE.get(s)
 soup=BeautifulSoup(open(f'{B}/content-sources/live_{s}.html').read(),'html.parser')
 v=soup.select_one('#visit')
 links=[a.get('href') for a in v.find_all('a')]
 has_e=any(l and l.lower()==('mailto:'+email).lower() for l in links)
 has_f=bool(fb and fb in links)
 visit[s]=dict(email=email,fb=fb,has_e=has_e,has_f=has_f,row=row)
 body=D[s]
 # remove existing visit items and renumber later
 lines=body.split('\n')
 body_lines=[l for l in lines if not re.match(r'\d+\. Visit:',l)]
 # find last numbered item
 last=max(i for i,l in enumerate(body_lines) if re.match(r'\d+\. ',l))
 end=last+1
 while end<len(body_lines) and body_lines[end].strip()!='' :
  end+=1
 txt=f'1. Visit: {"keep" if has_e else "add"} mailto:{email} (leads.csv)'
 if fb: txt+=f' and {"keep" if has_f else "add"} Facebook link {fb}.'
 else: txt+='. No Facebook page for this business was found, so add none.'
 # insert before following block
 prev=end
 while prev>0 and body_lines[prev-1].strip()=='':prev-=1
 body_lines[prev:prev]=['',txt,'']
 # Wait, separating numbered items with blank lines is okay. Put immediately after.
 
 # Instead rebuild: if previous content ended, blank line separation is a little inconsistent.
 n=0
 for i,l in enumerate(body_lines):
  if re.match(r'\d+\. ',l):
   n+=1;body_lines[i]=re.sub(r'^\d+\.',f'{n}.',l)
 out='\n'.join(body_lines)
 out=re.sub(r'\n\n(?=\d+\. Visit:)','\n',out)
 # add separation before next heading block if lost
 out=re.sub(r'(\d+\. Visit:[^\n]*)\n(?=[^\n\d])',r'\1\n\n',out)
 out=re.sub(r'\n{3,}','\n\n',out)
 D[s]=out

out=''.join(D.values())
open(p,'w').write(out)
print('written')
