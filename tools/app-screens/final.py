shot('01_home')
tab('Quotes'); shot('02_quotes')
tab('Calendar'); shot('03_calendar')
tap('Day'); shot('17_calendar_day')
tap('Month')
tab('Clients'); shot('04_clients')
tab('Settings'); shot('05_settings')
tab('Quotes')
tap('Priya Shah'); shot('06_quote_detail')
page.go_back(); page.wait_for_timeout(800)
tap('Tom Barker'); shot('18_follow_up')
tap('View PDF'); page.wait_for_timeout(1500); shot('16_pdf_preview')
page.go_back(); page.wait_for_timeout(800)
page.go_back(); page.wait_for_timeout(800)
tab('Home')

# Build a quote from start to finish
button('New quote'); shot('07_new_client')
tap('Sarah Mitchell'); page.wait_for_timeout(700)
tap('Use client\u2019s address'); shot('08_address')
tap('Next'); page.wait_for_timeout(700)
for area in ('Kitchen', 'Bathroom', 'Consumer unit'):
    button('Add ' + area); page.wait_for_timeout(300)
shot('09_rooms')
tap('Next'); page.wait_for_timeout(900); shot('10_checklist_empty')
tap('Switch trade'); page.wait_for_timeout(900); shot('19_switch_trade')
button('Close'); page.wait_for_timeout(900)

def top():
    page.evaluate("() => document.querySelectorAll('*').forEach(e => { if (e.scrollTop) e.scrollTop = 0; })")
    page.wait_for_timeout(500)

def settle():
    # Drop the keyboard focus, so no caret shows in the picture.
    page.evaluate("() => document.activeElement && document.activeElement.blur()")
    page.wait_for_timeout(400)

def task(name, qty, lab, mat, snap=None):
    tap(name); page.wait_for_timeout(1200)
    for label, v in (('Labour', lab), ('Materials', mat)):
        page.get_by_label(label, exact=True).locator('visible=true').first.fill(str(v))
    for _ in range(qty - 1):
        page.get_by_label('Increase').locator('visible=true').first.click(); page.wait_for_timeout(120)
    settle()
    if snap: shot(snap)
    button('Add to quote'); page.wait_for_timeout(1200)

task('Extra sockets & switches', 3, 45, 12, '11_task_detail')
task('Downlights & light fittings', 8, 25, 14)
task('Cooker & oven circuit', 1, 120, 65)
top(); shot('12_checklist_ticked')
tap('Next: Bathroom'); page.wait_for_timeout(900)
task('Extractor fan install', 1, 90, 55)
tap('Next: Consumer unit'); page.wait_for_timeout(900)
task('Consumer unit (fuse board) upgrade', 1, 280, 195)
task('EICR & electrical testing', 1, 150, 0)
button('Review quote'); shot('13_review')
button('Generate quote'); page.wait_for_timeout(2500); shot('14_quote_ready')
button('Send quote'); page.wait_for_timeout(1500); settle(); shot('15_send')

# Settings › Notifications, on a fresh page
page.goto('http://app.local/settings/notifications'); page.wait_for_timeout(2500); shot('20_notifications')
