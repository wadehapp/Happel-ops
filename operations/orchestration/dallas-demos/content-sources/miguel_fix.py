import json, os, urllib.request, datetime
KEY=os.environ['GOOGLE_PLACES_API_KEY']
def req(url, mask, body=None):
    data=json.dumps(body).encode() if body is not None else None
    r=urllib.request.Request(url, data=data, method='POST' if body is not None else 'GET')
    r.add_header('X-Goog-Api-Key', KEY); r.add_header('X-Goog-FieldMask', mask)
    if body is not None: r.add_header('Content-Type','application/json')
    with urllib.request.urlopen(r, timeout=30) as resp:
        return resp.status, json.loads(resp.read())
qs=['Miguel Barber, Downtown Dallas, Texas, 1011 S Pearl Expy Ste 150','Miguel Barber Downtown Dallas Texas']
found=None
searches=[]
for q in qs:
    st,s=req('https://places.googleapis.com/v1/places:searchText','places.id,places.displayName,places.formattedAddress,places.googleMapsUri,places.userRatingCount',{'textQuery':q,'maxResultCount':5})
    searches.append({'query':q,'status':st,'result':s})
    for p in s.get('places',[]):
        print(q,'|',p['id'],p['displayName']['text'],'|',p.get('formattedAddress'),'|',p.get('googleMapsUri','').split('&')[0],'|',p.get('userRatingCount'))
        if 'cid=9910542060402143873' in p.get('googleMapsUri',''):
            found=p['id']
    if found: break
print('found',found)
if found:
    MASK='id,displayName,formattedAddress,regularOpeningHours,reviews,editorialSummary,rating,userRatingCount,websiteUri,googleMapsUri,paymentOptions,parkingOptions,reservable,accessibilityOptions,nationalPhoneNumber,businessStatus'
    st,d=req(f'https://places.googleapis.com/v1/places/{found}',MASK)
    old=json.load(open('miguel-barber.json'))
    old['note']='First search matched a different listing (cid 1168852106697395477, 25 ratings). Re-searched and matched the lead cid 9910542060402143873.'
    old['first_wrong_match']={'search':old['search'],'details':old['details']}
    old['searches_retry']=searches
    old['details']=d; old['details_status']=st
    old['details_fetched_at']=datetime.datetime.now().astimezone().isoformat(timespec='seconds')
    open('miguel-barber.json','w').write(json.dumps(old,indent=1,ensure_ascii=False).replace(KEY,'[REDACTED]'))
    print(d.get('rating'), d.get('userRatingCount'), d.get('nationalPhoneNumber'))
    print(' / '.join(d.get('regularOpeningHours',{}).get('weekdayDescriptions',[])).replace('\u202f',' ').replace('\u2013','-'))
    for k in ['paymentOptions','parkingOptions','accessibilityOptions','websiteUri']:
        print(k, d.get(k))
    for rv in d.get('reviews',[]):
        print('REV', rv.get('rating'),'|',rv['authorAttribution']['displayName'],'|',rv.get('relativePublishTimeDescription'),'|',rv.get('publishTime','')[:10],'|',(rv.get('text') or {}).get('text','').replace('\n',' '))
