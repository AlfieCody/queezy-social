"""Render real Queezy app screens (Expo web export) with demo data and screenshot them at iPhone size.
usage: SCRIPT=final.py python3 shoot.py <webroot> <outdir>   (see README.md)
"""
import json, sys, os, re, mimetypes, datetime as dt
from playwright.sync_api import sync_playwright

ROOT, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
# A fixed "now" (Tuesday 12 January 2027, 9:41), so every run gives the same screens.
NOW = dt.datetime(2027, 1, 12, 9, 41)
today = NOW.date()
iso = lambda d: d.isoformat()
now = NOW
ago = lambda **k: (now - dt.timedelta(**k)).isoformat() + 'Z'

USER = {"id": "u1", "email": "hello@carterelectrical.example", "name": "Jamie Carter", "email_verified": True,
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
# Same sum the app does: qty x (labour + materials with 20% markup).
def subtotal(rooms): return sum(i["qty"] * (i["labour"] + round(i["material"] * 1.2)) for r in rooms for i in r["items"])
# Jobs are titled by room, as the server does it: "Kitchen +1".
def title(rooms): return rooms[0]["name"] + (f" +{len(rooms) - 1}" if len(rooms) > 1 else "")
ROOMSETS = [ROOMS, [ROOMS[0]], [{"id": "r3", "name": "Loft", "items": [item(6, "First fix wiring", 1, "each", 42000, 18000)]}],
            [{"id": "r4", "name": "Living room", "items": [item(7, "Add double socket", 4, "each", 4500, 1200)]}],
            [{"id": "r5", "name": "Outdoor / EV", "items": [item(8, "Garden lights", 6, "each", 3000, 2500)]}],
            [{"id": "r6", "name": "Garage", "items": [item(9, "EV charger install", 1, "each", 35000, 52000)]}],
            [{"id": "r7", "name": "Garage", "items": [item(10, "Run new supply", 1, "each", 18000, 9500), item(11, "Add double socket", 2, "each", 4500, 1200)]}],
            [{"id": "r8", "name": "Bathroom", "items": [item(12, "Install LED downlights", 4, "each", 2500, 1400)]},
             {"id": "r9", "name": "Hallway", "items": [item(13, "Smoke alarm", 2, "each", 3000, 2200)]}]]
QIDS = ["qa81042", "qa81038", "qa81035", "qa81031", "qa81027", "qa81019", "qa81015", "qa81008"]
def quote(i, client, status, created, addr):
    sub = subtotal(ROOMSETS[i-1]); total = round(sub * 1.2)
    return {"id": QIDS[i-1], "user_id": "u1", "client_id": f"c{i}", "client_name": client, "job_address": addr,
            "rooms": ROOMSETS[i-1], "subtotal": sub, "vat_rate": 20, "vat": total - sub, "total": total, "status": status,
            "created_at": created, "billing_period": "2027-01", "follow_up_due": status == "viewed"}
QUOTES = [
    quote(1, "Sarah Mitchell", "accepted", ago(hours=3), "14 Elm Road, Wymondham"),
    quote(2, "Tom Barker", "viewed", ago(hours=20), "3 Mill Lane, Dereham"),
    quote(3, "Priya Shah", "sent", ago(days=1, hours=4), "27 Church St, Aylsham"),
    quote(4, "Dave Collins", "accepted", ago(days=3), "8 Station Rd, Attleborough"),
    quote(5, "Emma Fraser", "draft", ago(days=4), "51 The Green, Hingham"),
    quote(6, "Rob Turner", "completed", ago(days=9), "2 Orchard Way, Watton"),
    quote(7, "Helen Marsh", "accepted", ago(days=10), "19 Dereham Road, Norwich"),
    quote(8, "Ian Doyle", "accepted", ago(days=12), "6 Chapel Lane, Wymondham"),
]
CLIENTS = [{"id": f"c{i+1}", "user_id": "u1", "name": q["client_name"], "phone": "07700 900" + str(100 + i),
            "email": q["client_name"].split()[0].lower() + "@example.com", "address_line1": q["job_address"].split(',')[0],
            "city": q["job_address"].split(', ')[1], "postcode": "NR18 0AB", "address": q["job_address"] + ", NR18 0AB",
            "created_at": ago(days=20 + i), "quote_count": 1, "lifetime_value": q["total"]}
           for i, q in enumerate(QUOTES)]
def booking(i, day, title, s="08:00", e="16:30", days=0, q=None, notes=None):
    d = today + dt.timedelta(days=day)
    return {"id": f"b{i}", "user_id": "u1", "quote_id": q, "date": iso(d), "end_date": iso(d + dt.timedelta(days=days)),
            "start": s, "end": e, "title": title, "notes": notes}
def job(i): return f"{title(ROOMSETS[i-1])} \u00b7 {CLIENTS[i-1]['name']}"
BOOKINGS = [booking(0, 0, job(4), "08:00", "12:30", q=QIDS[3]),
            booking(5, 0, "Measure up for a rewire, Aylsham", "14:00", "15:00", notes="Measure up for a rewire, Aylsham"),
            booking(1, 2, job(1), days=1, q=QIDS[0]),
            booking(2, 6, job(7), "09:00", "13:00", q=QIDS[6]),
            booking(3, 8, job(8), days=1, q=QIDS[7])]
BUSINESS = {"id": "b1", "user_id": "u1", "business_name": "Carter Electrical", "trade_type": "electrical",
            "phone": "07700 900123", "email": "hello@carterelectrical.example", "address": "Unit 4, Norwich Rd, Wymondham, NR18 0AB",
            "address_line1": "Unit 4, Norwich Rd", "address_line2": "", "city": "Wymondham", "county": "Norfolk", "postcode": "NR18 0AB",
            "email_signature": "Thanks, Jamie", "vat_registered": True, "vat_enabled": True, "labour_rate": 4500,
            "materials_markup": 20, "common_jobs": [], "default_vat_rate": 20, "validity_days": 30,
            "vat_no": "GB 123 4567 89", "default_terms": "50% deposit to book. Balance on completion.", "show_logo": True, "itemised": True, "logo_url": None}
ACTIVE = ('draft', 'sent', 'viewed')
# Counted the way the server's /dashboard does.
def count(*st): return sum(q["status"] in st for q in QUOTES)
SAYS = {"sent": "Quote sent to {}", "viewed": "{} viewed your quote", "accepted": "{} accepted your quote"}
DASH = {"user_name": "Jamie", "logo_url": None,
        "counts": {"active": count("draft", "sent", "viewed"), "accepted": count("accepted", "completed"), "awaiting_reply": count("sent", "viewed")},
        "total_value": sum(q["total"] for q in QUOTES),
        "active_quotes": [{"id": q["id"], "title": title(q["rooms"]), "client_name": q["client_name"], "total": q["total"], "status": q["status"]}
                          for q in QUOTES if q["status"] in ACTIVE][:5],
        "activity": [{"id": q["id"], "type": q["status"], "message": SAYS[q["status"]].format(q["client_name"]), "at": q["created_at"]} for q in QUOTES if q["status"] in SAYS][:5],
        "next_booking": {"id": "b0", "date": BOOKINGS[0]["date"], "title": BOOKINGS[0]["title"], "address": QUOTES[3]["job_address"]},
        # Tom opened his quote but hasn't replied.
        "follow_ups": [{"id": q["id"], "status": q["status"], "title": title(q["rooms"]), "total": q["total"], "client_name": q["client_name"],
                        "phone": "07700 900101", "email": "tom@example.com", "customer_link": "https://queezy.co.uk/q/demo"} for q in QUOTES if q["status"] == "viewed"]}
PLANS = [{"tier": "free", "name": "Free", "quote_limit": 3, "price_pence": 0, "features": ["3 quotes a month"]},
         {"tier": "tier1", "name": "Tier 1", "quote_limit": 15, "price_pence": 899, "features": ["15 quotes a month"]},
         {"tier": "tier2", "name": "Tier 2", "quote_limit": 30, "price_pence": 1499, "features": ["30 quotes a month"]},
         {"tier": "tier3", "name": "Tier 3", "quote_limit": -1, "price_pence": 1999, "features": ["Unlimited quotes"]}]
SUB = {"id": "s1", "user_id": "u1", "tier": "tier2", "status": "active", "quote_limit": 30,
       "period_start": "2027-01-01", "period_end": "2027-02-01", "provider": "apple"}

def api(path, method, body=None):
    p = path.split('?')[0]
    if method in ('POST','PATCH') and re.match(r'^/quotes(/q\w+)?$', p):
        try: d = json.loads(body or '{}')
        except Exception: d = {}
        q = dict(QUOTES[0]); q.update({k: v for k, v in d.items() if v is not None}); q['id'] = 'qa91042'; q['status'] = 'draft'; q['client_name'] = 'Sarah Mitchell'
        rooms = q.get('rooms') or []
        sub = subtotal(rooms)
        if sub: q['subtotal'] = sub; q['vat'] = round(sub*0.2); q['total'] = sub + q['vat']
        QUOTES.insert(0, q); return q
    if method == 'POST' and re.match(r'^/quotes/q\w+/send', p):
        q = dict(QUOTES[0]); q['status'] = 'sent'; return q
    if p in ('/auth/session',): return {"user": USER}
    if p == '/auth/refresh': return {"access_token": "demo", "user": USER}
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
    if p == '/usage': return {"id": "u", "user_id": "u1", "period_start": "2027-01-01", "period_end": "2027-02-01", "quotes_created": 9, "limit": 30}
    if p == '/plans': return PLANS
    if p in ('/subscription',): return SUB
    if p == '/subscription/status': return {"subscription": SUB, "tier": "tier2", "status": "active"}
    if p == '/custom-tasks': return []
    if p == '/notifications/preferences': return {"push_enabled": True, "accepted": True, "viewed": True, "declined": True, "follow_ups": True, "email": True}
    if p == '/referrals/me': return {"code": "JAMIE10", "count": 0}
    if p == '/payments': return []
    return None

missing = set()
# SIZE: 393x852 for social posts, 440x956 for the 6.9-inch App Store set. INSETS: top,bottom.
# The social renderer draws its own status bar above the image, so the default top inset is 0.
W, H = map(int, os.environ.get('SIZE', '393x852').split('x'))
TOP, BOTTOM = map(int, os.environ.get('INSETS', '0,34').split(','))
SCHEME = os.environ.get('SCHEME', 'light')  # the app is light by default
INIT = f'''window.__insets = {{top: {TOP}, bottom: {BOTTOM}}};
localStorage.setItem('queezy.theme', '{{"mode":"{SCHEME}"}}');
localStorage.setItem('queezy.session', 'demo'); localStorage.setItem('queezy.user', '{json.dumps(USER)}');
// Notifications are allowed, as on a phone that's set up.
window.PushManager = window.PushManager || class {{}}; window.Notification = class {{ static permission = 'granted'; }};
if (!('serviceWorker' in navigator)) Object.defineProperty(navigator, 'serviceWorker', {{value: {{ready: new Promise(() => {{}}), register: async () => {{}}, addEventListener() {{}}, removeEventListener() {{}}}}}});
(() => {{ const D = Date, off = new D('{NOW.isoformat()}').getTime() - D.now();
  window.Date = class extends D {{ constructor(...a) {{ a.length ? super(...a) : super(D.now() + off); }} static now() {{ return D.now() + off; }} }}; }})();
'''
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM') or None)
    ctx = b.new_context(viewport={"width": W, "height": H}, device_scale_factor=3, is_mobile=True, has_touch=True, locale="en-GB", timezone_id="Europe/London",
                        color_scheme='light', user_agent="Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148")
    ctx.add_init_script(INIT + (os.environ.get('INIT_JS') or ''))

    def handle(route):
        u = route.request.url
        if u.startswith('http://mock.api'):
            path = u[len('http://mock.api'):]
            data = api(path, route.request.method, route.request.post_data)
            if data is None:
                missing.add(route.request.method + ' ' + path); data = {}
            return route.fulfill(status=200, content_type='application/json', body=json.dumps(data),
                                 headers={"access-control-allow-origin": "http://app.local", "access-control-allow-credentials": "true", "access-control-allow-headers": route.request.headers.get("access-control-request-headers", "*"), "access-control-allow-methods": "GET,POST,PUT,PATCH,DELETE"})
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
    # Screens behind the current one stay in the page, so click the match that is really on top.
    ON_TOP = """e => { e.scrollIntoView({block: 'center'}); const r = e.getBoundingClientRect();
      const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !!hit && (e.contains(hit) || hit.contains(e)); }"""
    def press(loc, what):
        for _ in range(20):
            for i in range(loc.count()):
                if loc.nth(i).is_visible() and loc.nth(i).evaluate(ON_TOP):
                    page.wait_for_timeout(150); loc.nth(i).click(force=True); return
            page.wait_for_timeout(250)
        raise SystemExit(f'nothing to tap: {what}')
    def tap(text): press(page.get_by_text(text, exact=True), text)
    def tab(name): press(page.get_by_role('tab', name=name), name); page.wait_for_timeout(800)
    def button(name): press(page.get_by_role('button', name=name, exact=True), name)
    def shot(name):
        page.wait_for_timeout(int(os.environ.get('WAIT', 1800)))
        page.screenshot(path=os.path.join(OUT, name + '.png')); print('shot', name, page.url)
    exec(open(os.environ.get('SCRIPT', 'script.py')).read())
    b.close()
print('unmocked:', sorted(missing))
