// Queezy social renderer: turns a post spec (JSON) into on-brand PNGs.
//
//   node tools/render.mjs specs/<batch>/<id>.json <outDir>
//
// Feed slides  -> <outDir>/<id>_s<N>.png      (1080x1080 @2x = 2160x2160)
// Story frames -> <outDir>/<id>_story_<N>.png (1080x1920)
// Exits non-zero if any slide's text overflows its area: fix the copy and re-run.
//
// Spec shape (see specs/EXAMPLE.json):
// { "id": "c16", "slides": [ {type, ...}, ... ], "stories": [ {type, ...}, ... ] }
// Text fields accept inline HTML: <span class="g">gradient</span>, <b>bold</b>, <br>.
import { chromium } from 'playwright-core';
import fs from 'fs';
import path from 'path';

const [specPath, OUT = './out'] = process.argv.slice(2);
if (!specPath) { console.error('usage: node tools/render.mjs <spec.json> <outDir>'); process.exit(2); }
const SPEC = JSON.parse(fs.readFileSync(specPath, 'utf8'));
const SPEC_DIR = path.dirname(path.resolve(specPath));
fs.mkdirSync(OUT, { recursive: true });

function findChrome() {
  if (process.env.CHROME) return process.env.CHROME;
  for (const base of ['/opt/pw-browsers', path.join(process.env.HOME || '', '.cache/ms-playwright')]) {
    if (!fs.existsSync(base)) continue;
    for (const d of fs.readdirSync(base).filter((d) => d.startsWith('chromium')).sort().reverse()) {
      for (const sub of ['chrome-linux64/chrome', 'chrome-linux/chrome', 'chrome-mac/Chromium.app/Contents/MacOS/Chromium']) {
        const p = path.join(base, d, sub);
        if (fs.existsSync(p)) return p;
      }
    }
  }
  return undefined; // let playwright-core try its default
}

// ---------- brand assets ----------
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
const ARROW = `<svg width="18" height="28" viewBox="0 0 18 28"><path d="M3 3l11 11L3 25" stroke="#8FDBFF" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`;

// ---------- styles ----------
const BASE = `
*{box-sizing:border-box;margin:0;padding:0}
body{overflow:hidden;font-family:Inter,"Helvetica Neue",Helvetica,Arial,sans-serif;color:#F4F2FB;-webkit-font-smoothing:antialiased}
.s{position:relative;overflow:hidden}
.grid{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.025) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.025) 1px,transparent 1px);background-size:36px 36px}
.hd{position:absolute;left:86px;right:86px;display:flex;justify-content:space-between;align-items:center;z-index:5}
.brand{display:flex;align-items:center;gap:18px;font-weight:700;font-size:38px;letter-spacing:-.5px}
.brand svg{border-radius:14px}
.swipe{color:#8FDBFF;font-weight:700;font-size:25px;display:flex;align-items:center;gap:14px}
.pg{color:#9D98B5;font-weight:700;font-size:25px}
.tag{color:#B79CFF;font-weight:700;font-size:25px}
.mid{position:absolute;left:86px;right:86px;display:flex;flex-direction:column;justify-content:center}
.eb{color:#8B5CF6;font-weight:700;letter-spacing:4px;text-transform:uppercase}
h1,h2{font-weight:800}
.g{background:linear-gradient(90deg,#7C4DFF,#5AC8FA);-webkit-background-clip:text;color:transparent}
.p{color:#C9C4DD;line-height:1.45}
.p b{color:#fff}
.big{line-height:1;font-weight:800}
.why{border-radius:26px;background:rgba(124,77,255,.10);border:1px solid rgba(124,77,255,.35);line-height:1.4;color:#C9C4DD}
.why b{color:#B79CFF}
.list{display:flex;flex-direction:column}
.li{display:flex;align-items:center;border-radius:28px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12);line-height:1.3;color:#C9C4DD}
.li b{color:#fff;display:block}
.li small{display:block;color:#9D98B5;margin-top:6px}
.k{flex:none;border-radius:18px;background:linear-gradient(135deg,#7C4DFF,#4527A0);display:flex;align-items:center;justify-content:center;font-weight:800;color:#fff;box-shadow:0 10px 30px rgba(124,77,255,.45)}
.box{flex:none;border-radius:14px;border:3px solid rgba(255,255,255,.35);display:flex;align-items:center;justify-content:center}
.chips{display:flex;flex-direction:column}
.chip{display:flex;align-items:center;gap:22px;border-radius:999px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);font-weight:700}
.pill{display:inline-flex;align-items:center;gap:12px;border-radius:999px;font-weight:700;letter-spacing:3px;text-transform:uppercase;align-self:flex-start}
.bad{background:rgba(255,80,110,.10);border:1px solid rgba(255,80,110,.35);color:#FF9DB0}
.good{background:rgba(52,211,153,.10);border:1px solid rgba(52,211,153,.35);color:#5EE6B0}
.tl{display:grid;grid-template-columns:auto 1fr;align-items:baseline}
.tl .tm{font-weight:800;color:#fff}
.tl .ds{color:#C9C4DD}.tl .red{color:#FF9DB0}.tl .grn{color:#5EE6B0}
.notif{width:100%;background:rgba(40,36,60,.85);border:1px solid rgba(255,255,255,.12);border-radius:34px;display:flex;gap:24px;align-items:center;box-shadow:0 30px 80px rgba(0,0,0,.45)}
.notif svg{flex:none;border-radius:16px}
.notif .a{color:#9D98B5;font-weight:700;letter-spacing:1px;text-transform:uppercase;display:flex;justify-content:space-between}
.notif .b{font-weight:700;margin-top:6px}
.notif .c{color:#C9C4DD;margin-top:4px}
.quote{border-left:6px solid #7C4DFF;padding-left:34px;font-weight:700;line-height:1.3}
.cta{align-items:center;text-align:center}
.cta .ic{box-shadow:0 0 90px rgba(124,77,255,.6)}
.store{display:inline-flex;align-items:center;gap:22px;background:#000;border:2px solid rgba(255,255,255,.25);border-radius:26px;padding:20px 40px}
.store .t1{font-size:22px;color:#ddd;text-align:left}
.store .t2{font-size:44px;font-weight:700;letter-spacing:-1px;line-height:1;text-align:left}
.small{color:#9D98B5;line-height:1.5}.small b{color:#fff}
.nudge{display:inline-flex;align-items:center;gap:16px;border-radius:999px;background:rgba(143,219,255,.08);border:1px solid rgba(143,219,255,.35);color:#8FDBFF;font-weight:700;align-self:flex-start}
.card{border-radius:40px;overflow:hidden;box-shadow:0 0 0 2px rgba(255,255,255,.1),0 50px 140px rgba(124,77,255,.45),0 20px 60px rgba(0,0,0,.6)}
.card img{display:block;width:100%}
`;
const SQUARE = `
body,.s{width:1080px;height:1080px}
.s{background:radial-gradient(900px 700px at 88% 6%,rgba(110,60,220,.42),transparent 60%),radial-gradient(700px 600px at 0% 100%,rgba(40,90,130,.30),transparent 60%),#100E19}
.hd{top:86px}
.mid{top:190px;bottom:70px}
.eb{font-size:26px;margin-bottom:26px}
h1{font-size:92px;line-height:1.02;letter-spacing:-2.5px}
h2{font-size:72px;line-height:1.04;letter-spacing:-2px}
.p{font-size:32px;margin-top:28px}
.big{font-size:150px;letter-spacing:-4px;margin-bottom:22px}
.why{margin-top:32px;padding:26px 30px;font-size:29px}
.list{margin-top:34px;gap:18px}
.li{gap:24px;padding:22px 28px;font-size:30px}.li b{font-size:32px}.li small{font-size:25px}
.k{width:56px;height:56px;font-size:30px}.box{width:50px;height:50px}
.chips{margin-top:36px;gap:16px}.chip{padding:22px 32px;font-size:34px}
.pill{padding:12px 22px;font-size:24px;margin-bottom:28px}
.tl{margin-top:34px;column-gap:40px;row-gap:22px;font-size:33px}
.notif{margin-top:36px;padding:24px 28px}.notif .a{font-size:22px}.notif .b{font-size:30px}.notif .c{font-size:26px}
.quote{font-size:52px;margin-top:10px}
.cta .ic{border-radius:44px;margin-bottom:40px}
.cta h1{font-size:96px}.cta .p{max-width:860px}
.store{margin-top:42px}
.small{font-size:25px;margin-top:24px}
.nudge{margin-top:36px;padding:18px 28px;font-size:27px}
`;
const STORY = `
body,.s{width:1080px;height:1920px}
.s{background:radial-gradient(1000px 900px at 92% 4%,rgba(110,60,220,.48),transparent 60%),radial-gradient(900px 800px at 0% 100%,rgba(40,90,130,.34),transparent 60%),#100E19}
.hd{top:250px}
.prog{position:absolute;top:350px;left:86px;right:86px;display:flex;gap:10px}
.prog i{flex:1;height:6px;border-radius:3px;background:rgba(255,255,255,.14)}
.prog i.on{background:linear-gradient(90deg,#7C4DFF,#5AC8FA)}
.mid{top:420px;bottom:380px}
.eb{font-size:28px;margin-bottom:30px}
h1{font-size:112px;line-height:1.02;letter-spacing:-3px}
h2{font-size:88px;line-height:1.04;letter-spacing:-2.5px}
.p{font-size:38px;margin-top:34px}
.big{font-size:240px;letter-spacing:-8px;margin-bottom:24px}
.why{margin-top:40px;padding:30px 34px;font-size:34px}
.list{margin-top:50px;gap:24px}
.li{gap:28px;padding:30px 34px;font-size:36px}.li b{font-size:40px}.li small{font-size:30px}
.k{width:64px;height:64px;font-size:34px}.box{width:58px;height:58px}
.chips{margin-top:56px;gap:24px}.chip{padding:34px 40px;font-size:44px}
.pill{padding:14px 26px;font-size:26px;margin-bottom:34px}
.tl{margin-top:50px;column-gap:44px;row-gap:34px;font-size:40px}
.notif{margin-top:50px;padding:28px 32px}.notif .a{font-size:24px}.notif .b{font-size:32px}.notif .c{font-size:28px}
.quote{font-size:64px;margin-top:10px}
.cta .ic{border-radius:52px;margin-bottom:56px}
.store{margin-top:56px}
.small{font-size:30px;margin-top:30px}
.nudge{margin-top:56px;padding:24px 34px;font-size:32px}
.card{width:820px;margin:0 auto}
`;

// ---------- templates ----------
const opt = (v, f) => (v ? f(v) : '');
const icon = (s) => ICON(s).replace('<svg', '<svg class="ic"');
const notifBox = (n) => `<div class="notif">${ICON(96)}<div style="flex:1"><div class="a"><span>Queezy</span><span>now</span></div>
  <div class="b">${n.title}</div><div class="c">${n.text}</div></div></div>`;

const T = {
  // Hook / title frame
  cover: (s) => `<div class="mid">${opt(s.eyebrow, (v) => `<div class="eb">${v}</div>`)}<h1>${s.title}</h1>${opt(s.body, (v) => `<div class="p">${v}</div>`)}${opt(s.nudge, (v) => `<div class="nudge">${v}</div>`)}</div>`,
  // Plain heading + body
  text: (s) => `<div class="mid">${opt(s.eyebrow, (v) => `<div class="eb">${v}</div>`)}<h2>${s.title}</h2>${opt(s.body, (v) => `<div class="p">${v}</div>`)}${opt(s.why, (v) => `<div class="why">${v}</div>`)}${opt(s.nudge, (v) => `<div class="nudge">${v}</div>`)}</div>`,
  // Big number tip: {n:"01", title, body, why}
  tip: (s) => `<div class="mid"><div class="big g">${s.n}</div><h2>${s.title}</h2>${opt(s.body, (v) => `<div class="p">${v}</div>`)}${opt(s.why, (v) => `<div class="why"><b>Why it matters:</b> ${v}</div>`)}</div>`,
  // List: items [{b, s}], marker "num" | "check"
  list: (s) => `<div class="mid">${opt(s.eyebrow, (v) => `<div class="eb">${v}</div>`)}<h2>${s.title}</h2><div class="list">${s.items
    .map((it, i) => `<div class="li">${s.marker === 'check' ? `<div class="box">${CHECK}</div>` : `<div class="k">${it.k ?? i + 1}</div>`}<div><b>${it.b}</b>${opt(it.s, (v) => `<small>${v}</small>`)}</div></div>`)
    .join('')}</div>${opt(s.body, (v) => `<div class="p">${v}</div>`)}${opt(s.nudge, (v) => `<div class="nudge">${v}</div>`)}</div>`,
  // Timeline / before-after: {pill:"bad"|"good", pillText, title, rows:[[time, text, "red"|"grn"?]]}
  timeline: (s) => `<div class="mid">${opt(s.pill, (v) => `<div class="pill ${v}">${s.pillText || (v === 'bad' ? '✕ The old way' : '✓ The Queezy way')}</div>`)}<h2>${s.title}</h2><div class="tl">${s.rows
    .map((r) => `<div class="tm">${r[0]}</div><div class="ds ${r[2] || ''}">${r[1]}</div>`).join('')}</div>${opt(s.notif, notifBox)}</div>`,
  // Notification mock: {eyebrow, title, body, notif:{title,text}}
  notif: (s) => `<div class="mid">${opt(s.eyebrow, (v) => `<div class="eb">${v}</div>`)}<h2>${s.title}</h2>${opt(s.body, (v) => `<div class="p">${v}</div>`)}${notifBox(s.notif)}${opt(s.after, (v) => `<div class="p">${v}</div>`)}</div>`,
  // Question / "comment below" frame: {eyebrow, title, options:["🚐 In the van", ...], body}
  question: (s) => `<div class="mid">${opt(s.eyebrow, (v) => `<div class="eb">${v}</div>`)}<h2>${s.title}</h2><div class="chips">${s.options.map((o) => `<div class="chip">${o}</div>`).join('')}</div>${opt(s.body, (v) => `<div class="p">${v}</div>`)}</div>`,
  // Pull quote / hot take: {eyebrow, quote, body}
  quote: (s) => `<div class="mid">${opt(s.eyebrow, (v) => `<div class="eb">${v}</div>`)}<div class="quote">${s.quote}</div>${opt(s.body, (v) => `<div class="p">${v}</div>`)}</div>`,
  // Call to action: {title, body}
  cta: (s, m) => `<div class="mid cta">${icon(m === 'story' ? 200 : 168)}<h1>${s.title}</h1>${opt(s.body, (v) => `<div class="p">${v}</div>`)}
    <div><div class="store">${APPLE}<div><div class="t1">Download on the</div><div class="t2">App Store</div></div></div></div>
    <div class="small">Search <b>"Queezy"</b> on iPhone${m === 'story' ? '<br>' : ' · '}<b>queezy.co.uk</b> · Android coming soon</div></div>`,
  // Story only: reshare a feed post. {image?: "@cover" (default: this spec's own first slide) or a path, eyebrow?, caption?}
  reshare: (s) => {
    const img = !s.image || s.image === '@cover' ? path.join(OUT, `${SPEC.id}_s1.png`) : s.image;
    const p = [path.resolve(SPEC_DIR, img), path.resolve(img)].find((x) => fs.existsSync(x));
    if (!p) throw new Error(`reshare image not found: ${s.image}`);
    const src = 'data:image/png;base64,' + fs.readFileSync(p).toString('base64');
    return `<div class="mid" style="align-items:center;text-align:center"><div class="eb">${s.eyebrow || 'New post 👀'}</div>
      <div class="card"><img src="${src}"></div>
      <div class="p">${s.caption || 'Swipe through it on our page. Save it for later 📌'}</div></div>`;
  },
  // Escape hatch: raw HTML inside the frame (use the classes above)
  html: (s) => s.html,
};

function frame(mode, s, i, n, tag) {
  const head = mode === 'story'
    ? `<div class="hd"><div class="brand">${ICON(64)}Queezy</div><div class="tag">${tag || ''}</div></div><div class="prog">${Array.from({ length: n }, (_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</div>`
    : `<div class="hd"><div class="brand">${ICON(64)}Queezy</div>${i === 0 && n > 1 ? `<div class="swipe">Swipe ${ARROW}</div>` : n > 1 ? `<div class="pg">${i + 1} / ${n}</div>` : ''}</div>`;
  if (!T[s.type]) throw new Error(`unknown slide type "${s.type}"`);
  return `<!doctype html><html><head><meta charset="utf-8"><style>${BASE}${mode === 'story' ? STORY : SQUARE}</style></head>
  <body><div class="s"><div class="grid"></div>${head}${T[s.type](s, mode)}</div></body></html>`;
}

const browser = await chromium.launch({ executablePath: findChrome() });
let bad = 0;
async function run(list, mode) {
  if (!list?.length) return;
  const page = await browser.newPage({ viewport: { width: 1080, height: mode === 'story' ? 1920 : 1080 }, deviceScaleFactor: mode === 'story' ? 1 : 2 });
  for (let i = 0; i < list.length; i++) {
    await page.setContent(frame(mode, list[i], i, list.length, SPEC.storyTag), { waitUntil: 'load' });
    const over = await page.evaluate(() => [...document.querySelectorAll('.mid')].some((m) => m.scrollHeight > m.clientHeight + 2 || m.scrollWidth > m.clientWidth + 2));
    const f = mode === 'story' ? `${SPEC.id}_story_${i + 1}.png` : `${SPEC.id}_s${i + 1}.png`;
    await page.screenshot({ path: path.join(OUT, f) });
    if (over) bad++;
    console.log(f, over ? '  <-- OVERFLOW: shorten the text' : 'ok');
  }
  await page.close();
}
await run(SPEC.slides, 'square');
await run(SPEC.stories, 'story');
await browser.close();
if (bad) { console.error(`${bad} frame(s) overflow`); process.exit(1); }
