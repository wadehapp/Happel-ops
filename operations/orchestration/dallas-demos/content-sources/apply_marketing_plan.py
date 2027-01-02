import re,json,datetime
from zoneinfo import ZoneInfo
B='/workspace/operations/orchestration/dallas-demos'
t=open('/tmp/before_marketing/content_plans.md').read()
parts=re.split(r'(?m)^(?=## \d+\. )',t)
D={'head':parts[0]}
for x in parts[1:]:D[re.match(r'## \d+\. (\S+)',x).group(1)]=x

def rep(s,a,b):
 assert a in D[s],(s,a)
 D[s]=D[s].replace(a,b,1)
def start(s,prefix,new):
 ls=D[s].split('\n')
 ix=[i for i,l in enumerate(ls) if l.startswith(prefix)]
 assert len(ix)==1,(s,prefix,ix)
 if new is None:del ls[ix[0]]
 else:ls[ix[0]]=new
 D[s]='\n'.join(ls)

D['head']=D['head'].replace('Revised after the Quality Control review of Jan 1, 2027.',
 'Revised after the Quality Control review of Jan 1, 2027 and Marketing Bot\'s owner reviews (owner_reviews.md).')
D['head']=D['head'].replace('## How sources were gathered',
'''Copy rule (Wade): Marketing Bot writes all visible site text and meta copy to copy/<slug>.md. This plan and the build briefs cover only structure, photos and sourced facts. Place text verbatim from copy/<slug>.md; if missing, stop and report. Any wording still mentioned in source notes below is a reference only and is not instructions for visible text.

Conflicts between Marketing's changes and QC decisions are listed in plan_conflicts.md. Where there is a direct conflict, the plan and brief temporarily keep the QC decision and mark the item as pending.

## How sources were gathered''')

s='bishop-barbers'
start(s,'1. Intro,','1. Intro: replace the repeated contact line with the shop\'s walk-ins statement. Sources: Bishop Barbers Facebook post 6049744538378015 and post 610973184362768 ("walk-ins available"), https://www.facebook.com/p/Bishop-Barbers-100063502752872/. The recorded actor of 6049744538378015 is Bishop Barbers; its video URL is under facebook.com/liegea.lopez/. Leave out the post\'s phone number 214-721-2432, which differs from leads.csv.')

s='dallas-auto-body-repair'
a=D[s].index('1. Services,')
b=D[s].index('   This replaces')
D[s]=D[s][:a]+'''1. Intro: add the towing service to the existing intro. Source: Facebook post 4893444044068573, "Tow services are also available." Do not add a separate Services section, because the existing intro already covers collision repairs, hail damage PDR, conventional hail repairs, minor refinishing, and work with or without insurance (Facebook intro and post 742333427893644). No prices are listed.
2. Gallery, 6 own Facebook photos in this order, in 3x2 (3 across above 420px, 1 column at 420px and under):
   - 5343392412407065, 960x960, teal BMW with hood open in the shop (May 27, 2022)
   - 742333364560317, 1440x1086, clean interior with white seats (Jun 2, 2023)
   - 659954626131525, 1440x1080, white Dodge Charger at the open bay (Feb 9, 2023)
   - 613767200750268, 1440x1794, white sedan on the shop's flatbed tow truck (Dec 17, 2022)
   - 717405623719758, 1440x1080, red Bronco with front damage in front of the shop (Apr 28, 2023)
   - 4928948597184784, 1200x1200, white Lexus with rear collision damage (Jan 10, 2022)
'''+D[s][b:]
rep(s,'- About section: the Facebook intro is already used for services.','- About section: the Facebook intro is already used in the existing intro.')

s='jmajor-cutz'
rep(s,'MAJOR HAIRCUT (Haircut Line Up Fade Razor) $55','MAJOR HAIRCUT (Haircut Line Up Fade Razor) $55')
rep(s,'Show "$25 and up".','Show "$25 to $50".')
start(s,'5. About,','5. About, in the shop\'s own words from Booksy: "Licensed Professional". Move the booking rules "PLEASE COME WITH HAIR WASHED AND DRY" and "Please call or text when booking same day" next to Book online in Visit.')
rep(s,'   Alternates:','   Alternates:') if '   Alternates:' in D[s] else None

s='martinez-taqueria'
start(s,'1. Intro:','1. Intro: remove the repeated phone and address (QC item 2). The intro text comes from copy/martinez-taqueria.md. Available sourced wording: "El mejor sabor Mexicano" and "Deliciosos Tacos, y una varied de platillos De pura delicia mexicana".')
start(s,'   - Rebecca,','   - Dai, Google review, Aug 2025: "Chilaquiles was great!"')
D[s]=D[s].replace('4. Hours (','4. Hours (')
# menu order: marketing lists 5 gallery photos plus hero
a=D[s].index('   - 122140473074305448,')
b=D[s].index('   Alternates:')
g=D[s][a:b].splitlines()
order=['122140472744305448','122140472054305448','122140472090305448','122140472744305448']
first=['122140472744305448','122140472054305448','122140472090305448','122140471424305448','122102478596305448','122140473074305448']
D[s]=D[s][:a]+'\n'.join(next(l for l in g if l.startswith('   - '+i+',')) for i in first)+'\n'+D[s][b:]
rep(s,'from the same Facebook post (','from Facebook post 122102478872305448 (') if 'from the same Facebook post (' in D[s] else None

s='milk-cream'
rep(s,'Not added: gallery','Source note: the existing intro fact that cookie butter ice cream is a best selling flavor comes from the Milk • Cream Facebook post of June 25, 2026, https://www.facebook.com/Milk-Cream-1701500420159072/. Keep that fact.\n\nNot added: gallery')

s='blade-21-barbershop'
ls=D[s].split('\n')
i=next(i for i,l in enumerate(ls) if l.startswith('   - Michael,'))
j=next(i for i,l in enumerate(ls) if l.startswith('   - James,'))
ls[i],ls[j]=ls[j],ls[i]
D[s]='\n'.join(ls)

s='saquic-taco'
a=D[s].index('2. About, Facebook intro:')
b=D[s].index('\n',a)
about=D[s][a:b].split(': ',1)[1]
D[s]=D[s][:a]+D[s][b+1:]
rep(s,'Add:\n1. Menu','Add:\n1. Intro: replace the repeated contact line with the business\'s own Facebook intro: '+about+'\n2. Menu') 
# renumber later
D[s]=D[s].replace('2. Menu','2. Menu')

s='del-norte-bakery'
start(s,'3. About, Facebook intro:','3. Intro: keep the fact that Del Norte Bakery is a family-owned bakery specializing in cakes. Source: Facebook intro, https://www.facebook.com/bakerydelnorte/. Do not add a separate About section that repeats the intro.')

s='abuelas-taqueria'
rep(s,'Add:\n1. Hours','Add:\n1. Intro: remove the sentence that describes where the dish list was found.\n2. Menu, dish names only, from the restaurant\'s cover photo (existing hero): tacos, burritos, quesadillas, tortas, gorditas, sopes, pupusas, platillos, desayunos. No prices or dine-in amenity are added.\n3. Hours')

conflicts={
'jmajor-cutz':'C1, hero image; C2, booksy_5 gallery option (resolved by using ig_6)',
'dallas-auto-body-repair':'C3, duplicate white sedan',
'martinez-taqueria':'C4, hero image',
'miguel-barber':'C5, hero presentation',
'gbg-auto-repair':'C6, inspection prices',
'la-roca-bakery':'C7, hours',
'saquic-taco':'C8, menu item name; C9, gallery count',
'blade-21-barbershop':'C10, duplicate gallery photos (resolved by the existing six-photo set)',
}
# del norte can be included
conflicts['del-norte-bakery']='C11, misidentified photos'

for s in D:
 if s=='head':continue
 # update full dates from marketing if present
 rev=open(B+'/owner_reviews.md').read()
 # renumber
 n=0;ls=D[s].splitlines()
 for i,l in enumerate(ls):
  if re.match(r'\d+\. ',l):
   n+=1;ls[i]=re.sub(r'^\d+\.',str(n)+'.',l)
 D[s]='\n'.join(ls)+'\n'
 if s in conflicts:
  ls=D[s].splitlines()
  ls[2:2]=[f'Conflict with QC: see plan_conflicts.md, {conflicts[s]}.','']
  D[s]='\n'.join(ls)+'\n'
 D[s]=D[s].rstrip()+'\n\n'

out=''.join(D.values())
out=re.sub(r'\n{3,}','\n\n',out)
open(B+'/content_plans.md','w').write(out)
