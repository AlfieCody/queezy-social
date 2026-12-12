// Queezy story sets for the 12:12 carousels (c13, c14, c15).
// 1080x1920, same look as "Stories - How it works".
// Usage: node make-stories.mjs <outDir>   (set CHROME=/path/to/chrome if needed)
import { chromium } from 'playwright-core';
import fs from 'fs';
import path from 'path';

const OUT = process.argv[2] || './out';
fs.mkdirSync(OUT, { recursive: true });

const ICON = (s) => `<svg width="${s}" height="${s}" viewBox="0 0 512 512"><defs>
<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1A1530"/><stop offset="1" stop-color="#0E0B1C"/></linearGradient>
<linearGradient id="p" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7C4DFF"/><stop offset="1" stop-color="#4527A0"/></linearGradient>
<linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8FDBFF"/><stop offset="1" stop-color="#5AC8FA"/></linearGradient></defs>
<rect width="512" height="512" rx="114" fill="url(#bg)"/><g transform="translate(136,128)"><rect width="240" height="240" rx="56" fill="url(#p)"/>
<path d="M168 196 L210 196 L210 244 Z" fill="url(#p)"/><rect x="52" y="74" width="118" height="20" rx="10" fill="#F4F2FB" opacity="0.92"/>
<rect x="52" y="116" width="84" height="20" rx="10" fill="#F4F2FB" opacity="0.55"/>
<path d="M132 160 l24 26 l44 -58" fill="none" stroke="url(#b)" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`;

const APPLE = `<svg width="40" height="48" viewBox="0 0 814 1000"><path fill="#fff" d="M788 341c-6 4-108 62-108 190 0 148 130 200 134 201-1 3-21 72-69 142-43 62-88 124-156 124s-86-40-165-40c-77 0-104 41-166 41s-106-57-156-127C44 790 0 669 0 554 0 370 120 272 238 272c63 0 115 41 155 41 38 0 97-44 168-44 27 0 124 2 188 72zM554 159c30-35 51-84 51-133 0-7-1-14-2-19-48 2-106 32-140 72-27 31-53 80-53 130 0 8 1 15 2 18 3 1 8 1 13 1 43 0 98-29 129-69z"/></svg>`;

const CHECK = `<svg width="34" height="34" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#5EE6B0" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1920px;overflow:hidden;font-family:Inter,"Helvetica Neue",Helvetica,Arial,sans-serif;color:#F4F2FB;-webkit-font-smoothing:antialiased}
.s{position:relative;width:1080px;height:1920px;overflow:hidden;
 background:radial-gradient(1000px 900px at 92% 4%,rgba(110,60,220,.48),transparent 60%),radial-gradient(900px 800px at 0% 100%,rgba(40,90,130,.34),transparent 60%),#100E19}
.grid{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.025) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.025) 1px,transparent 1px);background-size:36px 36px}
.hd{position:absolute;top:250px;left:86px;right:86px;display:flex;justify-content:space-between;align-items:center;z-index:5}
.brand{display:flex;align-items:center;gap:18px;font-weight:700;font-size:38px;letter-spacing:-.5px}
.brand svg{border-radius:14px}
.tag{color:#B79CFF;font-weight:700;font-size:25px}
.prog{position:absolute;top:350px;left:86px;right:86px;display:flex;gap:10px}
.prog i{flex:1;height:6px;border-radius:3px;background:rgba(255,255,255,.14)}
.prog i.on{background:linear-gradient(90deg,#7C4DFF,#5AC8FA)}
.mid{position:absolute;left:86px;right:86px;top:420px;bottom:380px;display:flex;flex-direction:column;justify-content:center}
.eb{color:#8B5CF6;font-weight:700;font-size:28px;letter-spacing:4px;text-transform:uppercase;margin-bottom:30px}
h1{font-size:112px;line-height:1.02;letter-spacing:-3px;font-weight:800}
h2{font-size:88px;line-height:1.04;letter-spacing:-2.5px;font-weight:800}
.g{background:linear-gradient(90deg,#7C4DFF,#5AC8FA);-webkit-background-clip:text;color:transparent}
.p{font-size:38px;line-height:1.45;color:#C9C4DD;margin-top:34px}
.p b{color:#fff}
.list{margin-top:50px;display:flex;flex-direction:column;gap:26px}
.li{display:flex;gap:28px;align-items:center;padding:30px 34px;border-radius:30px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12);font-size:38px;line-height:1.3;color:#C9C4DD}
.li b{color:#fff;display:block;font-size:40px}
.li small{display:block;font-size:30px;color:#9D98B5;margin-top:6px}
.k{flex:none;width:64px;height:64px;border-radius:20px;background:linear-gradient(135deg,#7C4DFF,#4527A0);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:34px;color:#fff;box-shadow:0 10px 30px rgba(124,77,255,.45)}
.box{flex:none;width:58px;height:58px;border-radius:16px;border:3px solid rgba(255,255,255,.35);display:flex;align-items:center;justify-content:center}
.chips{display:flex;flex-direction:column;gap:24px;margin-top:56px}
.chip{display:flex;align-items:center;gap:26px;padding:34px 40px;border-radius:999px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);font-size:44px;font-weight:700}
.chip.hi{border-color:rgba(124,77,255,.7);background:rgba(124,77,255,.14)}
.pill{display:inline-flex;align-items:center;gap:12px;padding:14px 26px;border-radius:999px;font-weight:700;font-size:26px;letter-spacing:3px;text-transform:uppercase;align-self:flex-start;margin-bottom:34px}
.bad{background:rgba(255,80,110,.10);border:1px solid rgba(255,80,110,.35);color:#FF9DB0}
.good{background:rgba(52,211,153,.10);border:1px solid rgba(52,211,153,.35);color:#5EE6B0}
.tl{margin-top:50px;display:grid;grid-template-columns:230px 1fr;row-gap:34px;font-size:40px;align-items:baseline}
.tl .tm{font-weight:800;color:#fff}
.tl .ds{color:#C9C4DD}
.tl .ds.red{color:#FF9DB0}
.tl .ds.grn{color:#5EE6B0}
.notif{margin-top:50px;width:100%;background:rgba(40,36,60,.85);border:1px solid rgba(255,255,255,.12);border-radius:34px;padding:28px 32px;display:flex;gap:24px;align-items:center;box-shadow:0 30px 80px rgba(0,0,0,.45)}
.notif svg{flex:none;border-radius:16px}
.notif .a{font-size:24px;color:#9D98B5;font-weight:700;letter-spacing:1px;text-transform:uppercase;display:flex;justify-content:space-between}
.notif .b{font-size:32px;font-weight:700;margin-top:6px}
.notif .c{font-size:28px;color:#C9C4DD;margin-top:4px}
.cta{align-items:center;text-align:center}
.cta .ic{border-radius:52px;box-shadow:0 0 90px rgba(124,77,255,.6);margin-bottom:56px}
.store{display:inline-flex;align-items:center;gap:22px;background:#000;border:2px solid rgba(255,255,255,.25);border-radius:26px;padding:22px 44px;margin-top:56px}
.store .t1{font-size:22px;color:#ddd;text-align:left}
.store .t2{font-size:46px;font-weight:700;letter-spacing:-1px;line-height:1;text-align:left}
.small{font-size:30px;color:#9D98B5;margin-top:30px;line-height:1.5}
.small b{color:#fff}
.big{font-size:240px;line-height:1;font-weight:800;letter-spacing:-8px}
.nudge{margin-top:56px;display:inline-flex;align-items:center;gap:18px;padding:24px 34px;border-radius:999px;background:rgba(143,219,255,.08);border:1px solid rgba(143,219,255,.35);color:#8FDBFF;font-weight:700;font-size:32px;align-self:flex-start}
`;

const head = (tag) => `<div class="hd"><div class="brand">${ICON(64)}Queezy</div><div class="tag">${tag}</div></div>`;
const prog = (i, n) => `<div class="prog">${Array.from({ length: n }, (_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</div>`;
const cta = (title, body) => `<div class="mid cta">${ICON(200).replace('<svg', '<svg class="ic"')}<h1>${title}</h1>
  <div class="p">${body}</div>
  <div><div class="store">${APPLE}<div><div class="t1">Download on the</div><div class="t2">App Store</div></div></div></div>
  <div class="small">Search <b>"Queezy"</b> on iPhone<br><b>queezy.co.uk</b> · Android coming soon</div></div>`;
const seePost = `<div class="nudge">👀 Full list on our latest post</div>`;

const SETS = {
  c13: {
    tag: 'Quote check',
    frames: [
      `<div class="mid"><div class="eb">Quick test 📝</div><h1>Does your last quote have <span class="g">all 5?</span></h1>
       <div class="p">Pull it up and count. Miss one and you're asking for <b>disputes, late payment or a lost job.</b></div>
       <div class="p" style="color:#8FDBFF;font-weight:700">Tap to check →</div></div>`,
      `<div class="mid"><div class="eb">Tick as you go</div><h2>Every quote <span class="g">needs…</span></h2>
       <div class="list">
        <div class="li"><div class="box">${CHECK}</div><div><b>Your business details</b><small>So they know who to call</small></div></div>
        <div class="li"><div class="box">${CHECK}</div><div><b>An itemised breakdown</b><small>Not one big number</small></div></div>
        <div class="li"><div class="box">${CHECK}</div><div><b>A reference + valid-until date</b><small>So the price can't drift</small></div></div>
       </div></div>`,
      `<div class="mid"><div class="eb">And the last two</div><h2>Don't skip <span class="g">these.</span></h2>
       <div class="list">
        <div class="li"><div class="box">${CHECK}</div><div><b>Your payment terms</b><small>When, how, and any deposit</small></div></div>
        <div class="li"><div class="box">${CHECK}</div><div><b>A clear way to say yes</b><small>Make accepting easy</small></div></div>
       </div>
       <div class="p">Got all 5? <b>Nice.</b> Missed one? You're not alone.</div>${seePost}</div>`,
      cta('All 5. <span class="g">Every time.</span>', 'Queezy puts every one of them on your quote automatically, so you never have to think about it.'),
    ],
  },
  c14: {
    tag: 'Van vs kitchen',
    frames: [
      `<div class="mid"><div class="eb">Be honest 👇</div><h1>Where do you do your <span class="g">quotes?</span></h1>
       <div class="chips">
        <div class="chip">🚐&nbsp; In the van</div>
        <div class="chip">🍽️&nbsp; Kitchen table</div>
        <div class="chip">🛋️&nbsp; On the sofa, 9pm</div>
       </div>
       <div class="p">Reply and tell us. No judgement. (Okay, a bit.)</div></div>`,
      `<div class="mid"><div class="pill bad">✕ The old way</div><h2>Measure up. Drive home. Quote <span class="g">tonight.</span></h2>
       <div class="tl">
        <div class="tm">4:30pm</div><div class="ds">Scribble notes on site</div>
        <div class="tm">7:00pm</div><div class="ds">Dinner, then find the notes</div>
        <div class="tm">9:15pm</div><div class="ds">Fight the Word template</div>
        <div class="tm">Next day</div><div class="ds red">Customer's gone elsewhere</div>
       </div></div>`,
      `<div class="mid"><div class="pill good">✓ The Queezy way</div><h2>Sent before you've left the <span class="g">drive.</span></h2>
       <div class="tl">
        <div class="tm">4:30pm</div><div class="ds">Tick the work as you walk round</div>
        <div class="tm">4:38pm</div><div class="ds">Add prices, PDF quote sent</div>
        <div class="tm">7:00pm</div><div class="ds grn">Evening's yours 🍺</div>
       </div>
       <div class="notif">${ICON(96)}<div style="flex:1"><div class="a"><span>Queezy</span><span>now</span></div>
       <div class="b">Quote opened 👀</div><div class="c">Your customer has viewed your quote</div></div></div></div>`,
      cta('Quote in <span class="g">the van.</span>', 'Free on iPhone. 3 quotes a month, no card needed.'),
    ],
  },
  c15: {
    tag: 'New year',
    frames: [
      `<div class="mid"><div class="eb">Happy new year 🎉</div><div class="big g">2027</div>
       <h2 style="margin-top:30px">Same trade.<br>Less <span class="g">admin.</span></h2>
       <div class="p">3 work resolutions that actually stick. Tap through&nbsp;→</div></div>`,
      `<div class="mid"><div class="eb">Resolutions 1 &amp; 2</div><h2>Stop doing it the <span class="g">hard way.</span></h2>
       <div class="list">
        <div class="li"><div class="k">1</div><div><b>No more evening quotes</b><small>Build on site, send before you leave</small></div></div>
        <div class="li"><div class="k">2</div><div><b>No more "any news?"</b><small>Customers accept online, you get pinged</small></div></div>
       </div></div>`,
      `<div class="mid"><div class="eb">Resolution 3</div><h2>Every job in one <span class="g">calendar.</span></h2>
       <div class="p">Accepted quotes go <b>straight into your diary</b>. No double-booking, no scraps of paper.</div>
       <div class="notif">${ICON(96)}<div style="flex:1"><div class="a"><span>Queezy</span><span>now</span></div>
       <div class="b">Quote accepted 🎉</div><div class="c">Added to your calendar</div></div></div>
       <div class="p">What's <b>your</b> work resolution? Reply 👇</div></div>`,
      cta('Start 2027 <span class="g">sorted.</span>', 'Try Queezy free on iPhone. 3 quotes a month, no card needed.'),
    ],
  },
};

const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
for (const [id, set] of Object.entries(SETS)) {
  for (let i = 0; i < set.frames.length; i++) {
    await page.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body><div class="s"><div class="grid"></div>${head(set.tag)}${prog(i, set.frames.length)}${set.frames[i]}</div></body></html>`, { waitUntil: 'load' });
    const over = await page.evaluate(() => { const m = document.querySelector('.mid'); return m.scrollHeight > m.clientHeight + 2; });
    const f = `${id}_story_${i + 1}.png`;
    await page.screenshot({ path: path.join(OUT, f) });
    console.log(f, over ? '<-- OVERFLOW' : '');
  }
}
await browser.close();
console.log('done');
