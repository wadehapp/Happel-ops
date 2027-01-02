#!/usr/bin/env python3
"""Build first-touch Dallas email drafts (drafts only, never sends).
Re-run after adding live demo URLs to first_touch_dallas_demo_urls.json
({"lead_id": "https://slug.apps.grok.bot"}). Only add a URL after it is
verified live, logged-out viewable, and QA passed."""
import csv, json
from pathlib import Path

D = Path('/workspace/operations/pipeline')
SRC = D / 'leads_dallas_2027-01-01.csv'
URLS = D / 'first_touch_dallas_demo_urls.json'
HOLDS = D / 'first_touch_dallas_holds.json'  # lead_ids on do-not-send until restyle recheck passes
OUT = D / 'first_touch_dallas_2027-01-01.md'

ORDER = [
 'dfw-milk-cream','dfw-dallas-auto-body-repair','dfw-jmajor-cutz-and-mobile-barber',
 'dfw-blade-21-barbershop-salon','dfw-taqueria-pedrito','dfw-gbg-auto-repair-and-inspection',
 'dfw-suave-elite-barbershop','dfw-saquic-taco','dfw-del-norte-bakery',
 'dfw-la-roca-bakery-panaderia-y-pasteleria','dfw-miguel-barber-downtown-dallas-texas',
 'dfw-atlas-plumbing-and-heating-co','dfw-bishop-barbers','dfw-abuela-s-taqueria-dallas-beckley',
 'dfw-martinez-taqueria']
SHORT = {
 'dfw-milk-cream':'Milk • Cream','dfw-jmajor-cutz-and-mobile-barber':'JMajor Cutz',
 'dfw-blade-21-barbershop-salon':'Blade 21','dfw-gbg-auto-repair-and-inspection':'GBG Auto Repair',
 'dfw-la-roca-bakery-panaderia-y-pasteleria':'La Roca Bakery','dfw-miguel-barber-downtown-dallas-texas':'Miguel Barber',
 'dfw-atlas-plumbing-and-heating-co':'Atlas Plumbing','dfw-abuela-s-taqueria-dallas-beckley':"Abuela's Taqueria",
 'dfw-taqueria-vazquez-3':'Taqueria Vazquez','dfw-restaurant-el-colibri':'El Colibri',
 'dfw-castillo-s-muffler-and-radiator':"Castillo's Muffler & Radiator",'dfw-the-citys-barbershop-company':"The City's Barbershop",
 'dfw-e-and-m-3-barber-shop':'E&M 3 Barber Shop','dfw-saul-ramirez-heating-and-a-c':'Saul Ramirez Heating & A/C',
 'dfw-rodriguez-tire-and-auto-service':'Rodriguez Tire & Auto','dfw-suave-elite-barbershop':'Suave Elite',
}
DEMO_PLANNED = set(ORDER)

def rating(r):
    g = r['google_rating']; n = f"{int(r['review_count']):,}"
    return f"a perfect 5 stars from {n} Google reviews" if g in ('5','5.0') else f"{g} stars from {n} Google reviews"

def gap(r):
    w = r['website'].lower()
    if r['website_status'] == 'none':
        return "when I looked you up on Google, there's no website listed"
    if 'instagram' in w:
        return "when I looked you up on Google, the only link is your Instagram"
    if 'facebook' in w:
        return "when I looked you up on Google, the only link is your Facebook page"
    if any(s in w for s in ('squareup', 'booksy', 'square.site')):
        return "when I looked you up on Google, the link goes to your booking page, which works for booking but doesn't give new customers much else to go on"
    return "when I looked you up on Google, there's no website of your own listed"

FOOT = 'Wade Happel, 3140 Dyer St #4236, Dallas, TX 75275\nNot interested? Reply "no thanks" and I won\'t contact you again.'

def q(s): return "\n".join(("> " + l) if l else ">" for l in s.split("\n"))

def main():
    rows = {r['lead_id']: r for r in csv.DictReader(open(SRC)) if r['priority'] == 'A'}
    assert len(rows) == 30, len(rows)
    urls = json.loads(URLS.read_text()) if URLS.exists() else {}
    rest = [i for i in rows if i not in ORDER]
    order = ORDER + rest
    assert set(order) == set(rows) and len(order) == 30
    holds = set(json.loads(HOLDS.read_text())) if HOLDS.exists() else set()
    ready = sum(1 for i in order if i in urls)
    cleared = sum(1 for i in order if i in urls and i not in holds)
    out = ["# First-touch drafts, Dallas A leads (Jan 1, 2027 list)", "",
      "Drafts only. Nothing here has been sent. Wade approves and sends each one from wadehapp10@gmail.com.", "",
      f"Status: {ready} of 15 planned demo links filled in, {cleared} cleared to send. The rest are on hold until the restyled page is posted and rechecked at 1440 and 390. Leads 16 to 30 have no demo planned, so their drafts offer to build one instead of linking.", "",
      "## Before sending", "",
      "- Postal address is filled in: Wade Happel, 3140 Dyer St #4236, Dallas, TX 75275 (SMU mailbox, provided by Wade Jan 1, 2027).",
      "- Only send a demo draft once its `[DEMO LINK PENDING]` line shows a real link. Don't send a pending draft as is.",
      "- Sending about 15 to 20 a day from a personal Gmail protects the account from spam flags.",
      "- Leave pricing out until a business replies.",
      "- Log each send with `scripts/touch_log.py add` (message version `dallas_first_touch_v1`), and add the lead to `leads.csv` with `pipeline.py upsert`.", ""]
    for n, i in enumerate(order, 1):
        r = rows[i]; name = SHORT.get(i, r['business_name'])
        url = urls.get(i)
        out += [f"## {n}. {r['business_name']}", "",
                f"Lead `{i}`, {r['category'].replace('_',' ')}, {r['address']}. Send to `{r['email']}`. Phone {r['phone']}."]
        if r['why'] and ('differs' in r['why'] or 'lists a' in r['why']):
            out.append(f"Check first: {r['why'].split('Public email found.')[-1].strip()}")
        if i in holds:
            out.append("**HOLD: do not send. Waiting on the restyled demo and the 1440 and 390 recheck.**")
        out.append("")
        opener = f"Hi {name} team,\n\nI'm Wade, a student over at SMU, and I build websites for local businesses here in Dallas. You have {rating(r)}, but {gap(r)}."
        if i in DEMO_PLANNED:
            link = url or "[DEMO LINK PENDING: do not send until the live link is filled in]"
            body = (f"{opener}\n\nSo I made a free sample website for {name} with your Google rating, directions, and a tap-to-call button:\n{link}\n\n"
                    f"If anything on it looks off, just tell me and I'll fix it. If you like it, I'd be glad to hop on a 5 to 10 minute call next week about putting it live on your own domain.\n\nWade\n\n{FOOT}")
            subj = f"Free sample website for {name}"
        else:
            body = (f"{opener}\n\nI'd be glad to make a free sample website for {name} with your Google rating, directions, and a tap-to-call button, so you can see what it would look like before deciding anything.\n\n"
                    f"Want me to put one together? If so, I'm happy to walk you through it on a 5 to 10 minute call next week.\n\nWade\n\n{FOOT}")
            subj = f"Website idea for {name}"
        out += [f"**Subject:** {subj}", "", q(body), ""]
    t = "\n".join(out)
    assert '\u2014' not in t and '\u2013' not in t and 'quick demo' not in t.lower()
    OUT.write_text(t)
    print(f"wrote {OUT} ({ready}/15 demo links filled)")

if __name__ == '__main__':
    main()
