"""Render real Queezy app screens (Expo web export) with demo data and screenshot them at iPhone size.
usage: python3 shoot.py <webroot> <outdir> [route ...]
"""
import json, sys, os, re, mimetypes, datetime as dt
from playwright.sync_api import sync_playwright

ROOT, OUT = sys.argv[1], sys.argv[2]
ROUTES = sys.argv[3:] or ['/']
os.makedirs(OUT, exist_ok=True)
today = dt.date.today()
iso = lambda d: d.isoformat()
now = dt.datetime.now(dt.UTC).replace(tzinfo=None).replace(microsecond=0)
ago = lambda **k: (now - dt.timedelta(**k)).isoformat() + 'Z'

USER = {"id": "u1", "email": "jamie@carterelectrical.co.uk", "name": "Jamie Carter", "email_verified": True,
        "account_state": "active", "created_at": "2026-10-09T10:00:00Z"}

def item(i, desc, qty, unit, lab, mat):
    return {"id": f"it{i}", "desc": desc, "qty": qty, "unit": unit, "labour": lab, "material": mat, "photo_urls": []}

ROOMS = [
    {"id": "r1", "name": "Kitchen", "items": [item(1, "Replace consumer unit", 1, "each", 28000, 19500),
                                               item(2, "Install LED downlights", 8, "each", 2500, 1400),
                                               item(3, "Add double socket", 3, "each", 4500, 1200)]},
    {"id": "r2", "name": "Bathroom", "items": [item(4, "Extractor fan", 1, "each", 9000, 6500),
                                                item(5, "Shaver socket", 1, "each", 4000, 2800)]},
]
TITLES = ["Consumer unit upgrade", "Kitchen lighting", "Loft conversion first fix", "Extra sockets", "Garden lighting", "EV charger install"]
ROOMSETS = [ROOMS, [ROOMS[0]], [{"id": "r3", "name": "Loft", "items": [item(6, "First fix wiring", 1, "each", 42000, 18000)]}],
            [{"id": "r4", "name": "Living room", "items": [item(7, "Add double socket", 4, "each", 4500, 1200)]}],
            [{"id": "r5", "name": "Outdoor / EV", "items": [item(8, "Garden lights", 6, "each", 3000, 2500)]}],
            [{"id": "r6", "name": "Garage", "items": [item(9, "EV charger install", 1, "each", 35000, 52000)]}]]
QIDS = ["qa81042", "qa81038", "qa81035", "qa81031", "qa81027", "qa81019"]
def quote(i, client, status, total, created, addr):
    sub = round(total / 1.2)
    return {"id": QIDS[i-1], "user_id": "u1", "client_id": f"c{i}", "client_name": client, "job_address": addr,
            "rooms": ROOMSETS[i-1], "subtotal": sub, "vat_rate": 20, "vat": total - sub, "total": total, "status": status,
            "created_at": created, "billing_period": "2026-12", "title": TITLES[i-1]}
QUOTES = [
    quote(1, "Sarah Mitchell", "accepted", 214500, ago(hours=3), "14 Elm Road, Wymondham"),
    quote(2, "Tom Barker", "viewed", 86000, ago(hours=20), "3 Mill Lane, Dereham"),
    quote(3, "Priya Shah", "sent", 132000, ago(days=1, hours=4), "27 Church St, Aylsham"),
    quote(4, "Dave Collins", "accepted", 47500, ago(days=3), "8 Station Rd, Attleborough"),
    quote(5, "Emma Fraser", "draft", 69000, ago(days=4), "51 The Green, Hingham"),
    quote(6, "Rob Turner", "completed", 158000, ago(days=9), "2 Orchard Way, Watton"),
]
CLIENTS = [{"id": f"c{i+1}", "user_id": "u1", "name": q["client_name"], "phone": "07700 900" + str(100 + i),
            "email": q["client_name"].split()[0].lower() + "@example.com", "address_line1": q["job_address"].split(',')[0],
            "city": q["job_address"].split(', ')[1], "postcode": "NR18 0AB", "address": q["job_address"] + ", NR18 0AB",
            "created_at": ago(days=20 + i), "quote_count": 1 + (i % 3), "lifetime_value": q["total"] * (1 + (i % 2))}
           for i, q in enumerate(QUOTES)]
def booking(i, day, title, s="08:00", e="16:30", days=0):
    d = today + dt.timedelta(days=day)
    return {"id": f"b{i}", "user_id": "u1", "quote_id": "q1", "date": iso(d), "end_date": iso(d + dt.timedelta(days=days)),
            "start": s, "end": e, "title": title}
BOOKINGS = [booking(1, 2, "Sarah Mitchell - consumer unit", days=1), booking(2, 5, "Dave Collins - sockets", "09:00", "13:00"),
            booking(3, 9, "Tom Barker - lighting"), booking(4, 10, "Rob Turner - snagging", "10:00", "12:00")]
BUSINESS = {"id": "b1", "user_id": "u1", "business_name": "Carter Electrical", "trade_type": "electrical",
            "phone": "07700 900123", "email": "jamie@carterelectrical.co.uk", "address": "Unit 4, Norwich Rd, Wymondham, NR18 0AB",
            "address_line1": "Unit 4, Norwich Rd", "address_line2": "", "city": "Wymondham", "county": "Norfolk", "postcode": "NR18 0AB",
            "email_signature": "Thanks, Jamie", "vat_registered": True, "vat_enabled": True, "labour_rate": 4500,
            "materials_markup": 20, "common_jobs": [], "default_vat_rate": 20, "validity_days": 30,
            "default_terms": "50% deposit to book. Balance on completion.", "show_logo": True, "itemised": True, "logo_url": None}
DASH = {"user_name": "Jamie", "logo_url": None, "counts": {"active": 4, "accepted": 2, "awaiting_reply": 2},
        "total_value": sum(q["total"] for q in QUOTES[:5]),
        "active_quotes": [{"id": q["id"], "title": q["title"], "client_name": q["client_name"], "total": q["total"], "status": q["status"]} for q in QUOTES[:4]],
        "activity": [{"id": "a1", "type": "accepted", "message": "Sarah Mitchell accepted your quote", "at": ago(hours=3)},
                     {"id": "a2", "type": "viewed", "message": "Tom Barker viewed your quote", "at": ago(hours=19)},
                     {"id": "a3", "type": "sent", "message": "Quote sent to Priya Shah", "at": ago(days=1, hours=4)}],
        "next_booking": {"id": "b1", "date": BOOKINGS[0]["date"], "title": BOOKINGS[0]["title"]}}
PLANS = [{"tier": "free", "name": "Free", "quote_limit": 3, "price_pence": 0, "features": ["3 quotes a month"]},
         {"tier": "tier1", "name": "Tier 1", "quote_limit": 15, "price_pence": 899, "features": ["15 quotes a month"]},
         {"tier": "tier2", "name": "Tier 2", "quote_limit": 30, "price_pence": 1499, "features": ["30 quotes a month"]},
         {"tier": "tier3", "name": "Tier 3", "quote_limit": -1, "price_pence": 1999, "features": ["Unlimited quotes"]}]
SUB = {"id": "s1", "user_id": "u1", "tier": "tier2", "status": "active", "quote_limit": 30,
       "period_start": "2026-12-01", "period_end": "2027-01-01", "provider": "apple"}

def api(path, method, body=None):
    p = path.split('?')[0]
    if method in ('POST','PATCH') and re.match(r'^/quotes(/q\w+)?$', p):
        try: d = json.loads(body or '{}')
        except Exception: d = {}
        q = dict(QUOTES[0]); q.update({k: v for k, v in d.items() if v is not None}); q['id'] = 'q1042'; q['status'] = 'draft'; q['client_name'] = 'Sarah Mitchell'
        rooms = q.get('rooms') or []
        sub = sum(round(it.get('qty',1)*(it.get('labour',0)+it.get('material',0))) for r in rooms for it in r.get('items', []))
        if sub: q['subtotal'] = sub; q['vat'] = round(sub*0.2); q['total'] = sub + q['vat']
        QUOTES.insert(0, q); return q
    if method == 'POST' and re.match(r'^/quotes/q\w+/send', p):
        q = dict(QUOTES[0]); q['status'] = 'sent'; return q
    if p in ('/auth/session',): return {"user": USER}
    if p == '/me': return USER
    if p == '/dashboard': return DASH
    if p == '/quotes': return QUOTES
    if p == '/quotes/pending-acceptances': return []
    m = re.match(r'^/quotes/(q\w+)', p)
    if m: return next(q for q in QUOTES if q["id"] == m.group(1))
    if p == '/clients': return CLIENTS
    m = re.match(r'^/clients/(c\d+)', p)
    if m:
        c = dict(next(c for c in CLIENTS if c["id"] == m.group(1))); c["quotes"] = [QUOTES[int(m.group(1)[1:]) - 1]]; return c
    if p == '/calendar': return BOOKINGS
    if p == '/business': return BUSINESS
    if p == '/usage': return {"id": "u", "user_id": "u1", "period_start": "2026-12-01", "period_end": "2027-01-01", "quotes_created": 9, "limit": 30}
    if p == '/plans': return PLANS
    if p in ('/subscription',): return SUB
    if p == '/subscription/status': return {"subscription": SUB, "tier": "tier2", "status": "active"}
    if p == '/custom-tasks': return []
    if p == '/notifications/preferences': return {"quote_viewed": True, "quote_accepted": True, "reminders": True}
    if p == '/referrals/me': return {"code": "JAMIE10", "count": 0}
    if p == '/payments': return []
    return None

missing = set()
with sync_playwright() as pw:
    b = pw.chromium.launch()
    ctx = b.new_context(viewport={"width": 393, "height": 852}, device_scale_factor=3, is_mobile=True, has_touch=True,
                        color_scheme=os.environ.get('SCHEME','dark'), user_agent="Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148")
    ctx.add_init_script("localStorage.setItem('ss_access_token','demo'); localStorage.setItem('ss_refresh_token','demo');" + (os.environ.get('INIT_JS') or ''))

    def handle(route):
        u = route.request.url
        if u.startswith('http://mock.api'):
            path = u[len('http://mock.api'):]
            data = api(path, route.request.method, route.request.post_data)
            if data is None:
                missing.add(route.request.method + ' ' + path); data = {}
            return route.fulfill(status=200, content_type='application/json', body=json.dumps(data),
                                 headers={"access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*"})
        if u.startswith('http://app.local'):
            rel = u[len('http://app.local'):].split('?')[0].lstrip('/')
            f = os.path.join(ROOT, rel)
            if not rel or not os.path.isfile(f): f = os.path.join(ROOT, 'index.html')
            return route.fulfill(path=f, content_type=mimetypes.guess_type(f)[0] or 'text/html')
        return route.abort()
    ctx.route('**/*', handle)
    page = ctx.new_page()
    page.on('pageerror', lambda e: print('PAGEERROR', str(e)[:200]))
    page.goto('http://app.local/')
    page.wait_for_timeout(3500)
    def shot(name):
        page.wait_for_timeout(int(os.environ.get('WAIT', 1800)))
        page.screenshot(path=os.path.join(OUT, name + '.png')); print('shot', name, page.url)
    def tap(text, exact=True, nth=0):
        page.get_by_text(text, exact=exact).locator('visible=true').nth(nth).click()
    def body():
        return page.evaluate("() => [...document.querySelectorAll('div,button,[role=button]')].filter(e => e.offsetParent && e.children.length===0 && e.innerText.trim()).map(e=>e.innerText.trim()).join(' | ')")
    exec(open(os.environ.get('SCRIPT', 'script.py')).read())
    b.close()
print('unmocked:', sorted(missing))
