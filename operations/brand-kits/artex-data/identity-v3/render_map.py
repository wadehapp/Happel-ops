import json, math, sys
SRC='/workspace/operations/brand-kits/artex-data/identity-v3/source-data/'
P=json.load(open(SRC+'dcad-parcels-dallas-wide.geojson'))
O=json.load(open(SRC+'osm-downtown-dallas.json'))

def rings(geom):
    if geom['type']=='Polygon': return geom['coordinates']
    if geom['type']=='MultiPolygon': return [r for p in geom['coordinates'] for r in p]
    return []

def render(bbox, W, H, style, pad=0):
    lon0,lat0,lon1,lat1=bbox
    kx=math.cos(math.radians((lat0+lat1)/2))
    sx=(W-2*pad)/((lon1-lon0)*kx); sy=(H-2*pad)/((lat1-lat0))
    s=min(sx,sy)
    ox=pad+((W-2*pad)-(lon1-lon0)*kx*s)/2; oy=pad+((H-2*pad)-(lat1-lat0)*s)/2
    def xy(lon,lat):
        return (ox+(lon-lon0)*kx*s, oy+(lat1-lat)*s)
    def simp(pts, tol=0.6):
        out=[pts[0]]
        for p in pts[1:]:
            if abs(p[0]-out[-1][0])+abs(p[1]-out[-1][1])>=tol: out.append(p)
        if len(out)<len(pts) and out[-1]!=pts[-1]: out.append(pts[-1])
        return out
    def inb(lon,lat,m=0.01):
        return lon0-m<=lon<=lon1+m and lat0-m<=lat<=lat1+m
    out=[]
    # parcels
    pp=[]
    for f in P['features']:
        for r in rings(f['geometry']):
            if not any(inb(x,y) for x,y in r): continue
            pts=simp([xy(x,y) for x,y in r])
            if len(pts)<3: continue
            pp.append('M'+'L'.join(f'{a:.1f} {b:.1f}' for a,b in pts)+'Z')
    out.append(f'<path d="{"".join(pp)}" fill="{style["parcel_fill"]}" stroke="{style["parcel"]}" stroke-width="{style["pw"]}" stroke-linejoin="round"/>')
    # roads
    classes={'motorway':3.2,'motorway_link':1.6,'primary':2.4,'secondary':1.8,'tertiary':1.3,'residential':0.9,'unclassified':0.9}
    for e in O['elements']:
        t=e.get('tags',{}); h=t.get('highway')
        if h not in classes or 'geometry' not in e: continue
        g=e['geometry']
        if not any(inb(p['lon'],p['lat']) for p in g): continue
        pts=simp([xy(p['lon'],p['lat']) for p in g],0.8)
        w=classes[h]*style['rw']
        out.append(f'<path d="M'+'L'.join(f'{a:.1f} {b:.1f}' for a,b in pts)+f'" fill="none" stroke="{style["road"]}" stroke-width="{w:.2f}" stroke-linecap="round" stroke-linejoin="round"/>')
    # trinity river
    for e in O['elements']:
        t=e.get('tags',{})
        if t.get('name')=='Trinity River' and 'geometry' in e:
            pts=[xy(p['lon'],p['lat']) for p in e['geometry']]
            out.append(f'<path d="M'+'L'.join(f'{a:.1f} {b:.1f}' for a,b in pts)+f'" fill="none" stroke="{style["river"]}" stroke-width="{style["rivw"]}" stroke-linecap="round"/>')
    return '\n'.join(out)

if __name__=='__main__':
    style=dict(parcel_fill='none', parcel='#3A4352', pw=0.7, road='#8C97A8', rw=1.0, river='#6E8AA8', rivw=7)
    bbox=tuple(float(x) for x in sys.argv[1].split(','))
    W,H=int(sys.argv[2]),int(sys.argv[3])
    body=render(bbox,W,H,style)
    open(sys.argv[4],'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}"><rect width="{W}" height="{H}" fill="#0B0D12"/>{body}</svg>')
