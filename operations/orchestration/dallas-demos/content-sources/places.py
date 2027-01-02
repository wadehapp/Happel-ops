import json, os, sys, urllib.request, datetime
KEY=os.environ['GOOGLE_PLACES_API_KEY']
sites=[
 ('bishop-barbers','Bishop Barbers 514 Jefferson Blvd Dallas TX 75208'),
 ('dallas-auto-body-repair','Dallas Auto Body Repair 11055 Harry Hines Blvd Dallas TX 75229'),
 ('miguel-barber','Miguel Barber 1011 S Pearl Expy Dallas TX 75201'),
 ('jmajor-cutz','JMajor Cutz & Mobile Barber 4100 Commerce St Dallas TX 75226'),
 ('martinez-taqueria','Martinez Taqueria 6666 Skillman St Dallas TX 75231'),
 ('milk-cream','Milk Cream 1929 Greenville Ave Dallas TX 75206'),
 ('blade-21-barbershop','Blade 21 Barbershop + Salon 12101 Greenville Ave Dallas TX 75243'),
 ('taqueria-pedrito','Taqueria Pedrito 321 E Jefferson Blvd Dallas TX 75203'),
 ('gbg-auto-repair','GBG Auto Repair & Inspection 110 N Peak St Dallas TX 75226'),
 ('suave-elite-barbershop','Suave Elite Barbershop 4540 Ross Ave Dallas TX 75204'),
 ('saquic-taco','Saquic Taco 4817 Ross Ave Dallas TX 75204'),
 ('del-norte-bakery','Del Norte Bakery 5507 Lindsley Ave Dallas TX 75223'),
 ('la-roca-bakery','La Roca Bakery 3812 W Clarendon Dr Dallas TX 75211'),
 ('atlas-plumbing','Atlas Plumbing & Heating Co 11311 Harry Hines Blvd Dallas TX 75229'),
 ('abuelas-taqueria','Abuela\'s Taqueria 2503 S Beckley Ave Dallas TX 75224'),
]
only=sys.argv[1:]
def req(url, mask, body=None):
    data=json.dumps(body).encode() if body is not None else None
    r=urllib.request.Request(url, data=data, method='POST' if body is not None else 'GET')
    r.add_header('X-Goog-Api-Key', KEY); r.add_header('X-Goog-FieldMask', mask)
    if body is not None: r.add_header('Content-Type','application/json')
    try:
        with urllib.request.urlopen(r, timeout=30) as resp:
            return resp.status, json.loads(resp.read())
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read() or b'{}')
MASK='id,displayName,formattedAddress,regularOpeningHours,currentOpeningHours,reviews,editorialSummary,rating,userRatingCount,websiteUri,googleMapsUri,paymentOptions,parkingOptions,delivery,takeout,dineIn,reservable,servesBreakfast,servesLunch,servesDinner,servesBrunch,curbsidePickup,accessibilityOptions,primaryTypeDisplayName,nationalPhoneNumber,businessStatus'
for slug,q in sites:
    if only and slug not in only: continue
    out={'slug':slug,'query':q}
    st,s=req('https://places.googleapis.com/v1/places:searchText','places.id,places.displayName,places.formattedAddress',{'textQuery':q,'maxResultCount':3})
    out['search_status']=st; out['search']=s
    out['search_fetched_at']=datetime.datetime.now().astimezone().isoformat(timespec='seconds')
    places=s.get('places',[])
    if places:
        pid=places[0]['id']
        st2,d=req(f'https://places.googleapis.com/v1/places/{pid}',MASK)
        out['details_status']=st2; out['details']=d
        out['details_fetched_at']=datetime.datetime.now().astimezone().isoformat(timespec='seconds')
    txt=json.dumps(out,indent=1,ensure_ascii=False).replace(KEY,'[REDACTED]')
    open(f'{slug}.json','w').write(txt)
    p=places[0] if places else {}
    d=out.get('details',{})
    print(slug, st, out.get('details_status'), p.get('id'), (p.get('displayName') or {}).get('text'), '|', p.get('formattedAddress'), '| cands:', len(places), '| reviews:', len(d.get('reviews',[])), '| hours:', bool(d.get('regularOpeningHours')))
