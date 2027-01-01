import sys
sys.path.insert(0,'.')
from render_map import render
import render_map as rm

def hero(bbox, W, H, style, out, marks=True):
    body = render(bbox, W, H, style)
    # compute projection same as render
    import math
    lon0,lat0,lon1,lat1=bbox
    kx=math.cos(math.radians((lat0+lat1)/2))
    s=min(W/((lon1-lon0)*kx), H/(lat1-lat0))
    ox=(W-(lon1-lon0)*kx*s)/2; oy=(H-(lat1-lat0)*s)/2
    def xy(lon,lat): return (ox+(lon-lon0)*kx*s, oy+(lat1-lat)*s)
    extra=''
    if marks:
        # downtown marker
        x,y=xy(-96.7970,32.7790)
        c=style['mark']
        extra+=f'<g stroke="{c}" fill="none" stroke-width="1.2"><circle cx="{x:.1f}" cy="{y:.1f}" r="9"/><path d="M{x-20:.1f} {y:.1f}H{x-12:.1f}M{x+12:.1f} {y:.1f}H{x+20:.1f}M{x:.1f} {y-20:.1f}V{y-12:.1f}M{x:.1f} {y+12:.1f}V{y+20:.1f}"/></g>'
        extra+=f'<text x="{x+26:.1f}" y="{y-12:.1f}" fill="{c}" font-family="JetBrains Mono, monospace" font-size="15" letter-spacing="2">DOWNTOWN DALLAS</text>'
        extra+=f'<text x="{x+26:.1f}" y="{y+8:.1f}" fill="{style["mark2"]}" font-family="JetBrains Mono, monospace" font-size="13" letter-spacing="1.5">32.779 N, 96.797 W</text>'
        # river label
        rx,ry=xy(-96.8265,32.7565)
        extra+=f'<text x="{rx:.1f}" y="{ry:.1f}" fill="{style["river"]}" font-family="JetBrains Mono, monospace" font-size="13" letter-spacing="2.5" transform="rotate(-38 {rx:.1f} {ry:.1f})">TRINITY RIVER</text>'
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}"><rect width="{W}" height="{H}" fill="{style["bg"]}"/>{body}{extra}</svg>'
    open(out,'w').write(svg)

if __name__=='__main__':
    dark=dict(bg='#0B0D12', parcel_fill='none', parcel='#343C4A', pw=0.8, road='#7E899A', rw=0.9, river='#6F8AA6', rivw=6, mark='#D9DEE7', mark2='#9AA5B5')
    bbox=tuple(float(v) for v in sys.argv[1].split(','))
    hero(bbox, int(sys.argv[2]), int(sys.argv[3]), dark, sys.argv[4])
