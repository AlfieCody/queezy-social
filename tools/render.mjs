// Queezy social renderer: turns a post spec (JSON) into on-brand PNGs.
//
//   node tools/render.mjs posts/<date>/<id>.json posts/<date>
//
// Feed slides  -> <outDir>/<id>_s<N>.png      (1080x1080 @2x = 2160x2160)
// Story frames -> <outDir>/<id>_story_<N>.png (1080x1920)
// Exits non-zero if any slide's text overflows its area: fix the copy and re-run.
//
// Spec shape (see specs/EXAMPLE.json):
// { "id": "c16", "theme": "violet", "storyTheme": "midnight", "storyTag": "Quote tips",
//   "slides": [ {type, ...}, ... ], "stories": [ {type, ...}, ... ] }
// - theme: midnight | violet | daylight | sky | blueprint | ink  (any slide may override with its own "theme")
// - Text fields accept inline HTML: <span class="g">highlight</span>, <b>bold</b>, <br>.
// - App screenshots: assets/screens/{dark,light}/NN_name.png, assets/screens/customer/*.png
import { chromium } from 'playwright-core';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const [specPath, OUT = './out'] = process.argv.slice(2);
if (!specPath) { console.error('usage: node tools/render.mjs <spec.json> <outDir>'); process.exit(2); }
const SPEC = JSON.parse(fs.readFileSync(specPath, 'utf8'));
const SPEC_DIR = path.dirname(path.resolve(specPath));
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
fs.mkdirSync(OUT, { recursive: true });

function findChrome() {
  if (process.env.CHROME) return process.env.CHROME;
  for (const base of ['/opt/pw-browsers', path.join(process.env.HOME || '', '.cache/ms-playwright'), path.join(process.env.HOME || '', 'Library/Caches/ms-playwright')]) {
    if (!fs.existsSync(base)) continue;
    for (const d of fs.readdirSync(base).filter((d) => d.startsWith('chromium')).sort().reverse()) {
      for (const sub of ['chrome-linux64/chrome', 'chrome-linux/chrome', 'chrome-mac/Chromium.app/Contents/MacOS/Chromium', 'chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing']) {
        const p = path.join(base, d, sub);
        if (fs.existsSync(p)) return p;
      }
    }
  }
  return undefined;
}

// Resolve an image reference: "@cover", "dark/01_home", "customer/accept_page", or a path.
function imgSrc(ref) {
  let cands;
  if (!ref || ref === '@cover') cands = [path.join(OUT, `${SPEC.id}_s1.png`)];
  else cands = [ref, `${ref}.png`, `assets/screens/${ref}`, `assets/screens/${ref}.png`]
    .flatMap((r) => [path.resolve(SPEC_DIR, r), path.resolve(REPO, r), path.resolve(r)]);
  const p = cands.find((x) => fs.existsSync(x) && fs.statSync(x).isFile());
  if (!p) throw new Error(`image not found: ${ref}`);
  return 'data:image/png;base64,' + fs.readFileSync(p).toString('base64');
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
const MARK = (s, op = 1) => `<svg width="${s}" height="${s}" viewBox="0 0 240 244" style="opacity:${op}"><defs>
<linearGradient id="mp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7C4DFF"/><stop offset="1" stop-color="#4527A0"/></linearGradient>
<linearGradient id="mb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8FDBFF"/><stop offset="1" stop-color="#5AC8FA"/></linearGradient></defs>
<rect width="240" height="240" rx="56" fill="url(#mp)"/><path d="M168 196 L210 196 L210 244 Z" fill="url(#mp)"/>
<rect x="52" y="74" width="118" height="20" rx="10" fill="#F4F2FB" opacity="0.92"/><rect x="52" y="116" width="84" height="20" rx="10" fill="#F4F2FB" opacity="0.55"/>
<path d="M132 160 l24 26 l44 -58" fill="none" stroke="url(#mb)" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const APPLE = `<svg width="40" height="48" viewBox="0 0 814 1000"><path fill="#fff" d="M788 341c-6 4-108 62-108 190 0 148 130 200 134 201-1 3-21 72-69 142-43 62-88 124-156 124s-86-40-165-40c-77 0-104 41-166 41s-106-57-156-127C44 790 0 669 0 554 0 370 120 272 238 272c63 0 115 41 155 41 38 0 97-44 168-44 27 0 124 2 188 72zM554 159c30-35 51-84 51-133 0-7-1-14-2-19-48 2-106 32-140 72-27 31-53 80-53 130 0 8 1 15 2 18 3 1 8 1 13 1 43 0 98-29 129-69z"/></svg>`;
const CHECK = `<svg width="34" height="34" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ARROW = `<svg width="18" height="28" viewBox="0 0 18 28"><path d="M3 3l11 11L3 25" stroke="currentColor" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`;
const SB = (fg) => `<div class="sbar" style="color:${fg}"><span>9:41</span><span class="sbi">
<svg width="34" height="22" viewBox="0 0 34 22"><rect x="0" y="14" width="6" height="8" rx="1.5" fill="currentColor"/><rect x="9" y="10" width="6" height="12" rx="1.5" fill="currentColor"/><rect x="18" y="5" width="6" height="17" rx="1.5" fill="currentColor"/><rect x="27" y="0" width="6" height="22" rx="1.5" fill="currentColor"/></svg>
<svg width="30" height="22" viewBox="0 0 30 22"><path d="M15 20.5l4-4.6a6 6 0 0 0-8 0z M15 4.5c4.3 0 8.2 1.6 11.2 4.3l2.3-2.6C24.9 2.9 20.2 1 15 1S5.1 2.9 1.5 6.2l2.3 2.6C6.8 6.1 10.7 4.5 15 4.5z M15 10.5c2.7 0 5.2 1 7.1 2.6l2.3-2.6A13.6 13.6 0 0 0 15 7c-3.6 0-6.9 1.3-9.4 3.5l2.3 2.6c1.9-1.6 4.4-2.6 7.1-2.6z" fill="currentColor"/></svg>
<svg width="48" height="22" viewBox="0 0 48 22"><rect x="1" y="1" width="40" height="20" rx="6" fill="none" stroke="currentColor" stroke-opacity=".45" stroke-width="2"/><rect x="4" y="4" width="34" height="14" rx="3.5" fill="currentColor"/><rect x="43" y="7" width="3.5" height="8" rx="1.5" fill="currentColor" fill-opacity=".45"/></svg></span></div>`;

// ---------- themes ----------
// Every theme uses only brand colours: purple #7C4DFF/#4527A0, sky #5AC8FA/#8FDBFF, ink #100E19, paper #F7F5FC.
const THEMES = `
.t-midnight{--bg:radial-gradient(900px 700px at 88% 6%,rgba(110,60,220,.42),transparent 60%),radial-gradient(700px 600px at 0% 100%,rgba(40,90,130,.30),transparent 60%),#100E19;
 --fg:#F4F2FB;--fg2:#C9C4DD;--fg3:#9D98B5;--eb:#8B5CF6;--acc:#B79CFF;--hl:linear-gradient(90deg,#7C4DFF,#5AC8FA);--card:rgba(255,255,255,.05);--line:rgba(255,255,255,.12);
 --notif:rgba(40,36,60,.85);--nudge:#8FDBFF;--k:linear-gradient(135deg,#7C4DFF,#4527A0);--kfg:#fff;--ok:#5EE6B0;--bad:#FF9DB0;--pat:var(--grid);--frame:#2A2540}
.t-violet{--bg:radial-gradient(800px 800px at 100% 0%,rgba(143,219,255,.35),transparent 60%),linear-gradient(150deg,#7C4DFF 0%,#5E35D9 45%,#4527A0 100%);
 --fg:#FFFFFF;--fg2:rgba(255,255,255,.86);--fg3:rgba(255,255,255,.7);--eb:#CFF2FF;--acc:#CFF2FF;--hl:linear-gradient(90deg,#BFEFFF,#8FDBFF);--card:rgba(255,255,255,.12);--line:rgba(255,255,255,.28);
 --notif:rgba(20,12,50,.55);--nudge:#CFF2FF;--k:#fff;--kfg:#4527A0;--ok:#B8FFE0;--bad:#FFD0DA;--pat:var(--rings);--frame:#1A1530}
.t-daylight{--bg:radial-gradient(800px 700px at 95% 0%,rgba(124,77,255,.16),transparent 60%),radial-gradient(700px 600px at 0% 100%,rgba(90,200,250,.18),transparent 60%),#F7F5FC;
 --fg:#15121F;--fg2:#4A4560;--fg3:#7A7590;--eb:#6A3DF0;--acc:#5E35D9;--hl:linear-gradient(90deg,#6A3DF0,#1E9BD7);--card:#FFFFFF;--line:#E2DCF2;
 --notif:#FFFFFF;--nudge:#1E7FB3;--k:linear-gradient(135deg,#7C4DFF,#4527A0);--kfg:#fff;--ok:#0F9D6B;--bad:#D6336C;--pat:var(--dots);--frame:#15121F}
.t-sky{--bg:radial-gradient(900px 800px at 0% 0%,rgba(255,255,255,.55),transparent 60%),linear-gradient(160deg,#BDEBFF 0%,#8FDBFF 45%,#5AC8FA 100%);
 --fg:#120E2A;--fg2:#2B2850;--fg3:#47456E;--eb:#4527A0;--acc:#4527A0;--hl:linear-gradient(90deg,#5E35D9,#4527A0);--card:rgba(255,255,255,.6);--line:rgba(18,14,42,.12);
 --notif:rgba(255,255,255,.85);--nudge:#4527A0;--k:linear-gradient(135deg,#7C4DFF,#4527A0);--kfg:#fff;--ok:#0B7A55;--bad:#B8235A;--pat:var(--stripes);--frame:#15121F}
.t-blueprint{--bg:radial-gradient(900px 700px at 90% 0%,rgba(90,200,250,.22),transparent 60%),linear-gradient(170deg,#0F1D3D 0%,#0B1530 100%);
 --fg:#EAF7FF;--fg2:#B9D9EC;--fg3:#86A9C0;--eb:#5AC8FA;--acc:#8FDBFF;--hl:linear-gradient(90deg,#8FDBFF,#5AC8FA);--card:rgba(143,219,255,.07);--line:rgba(143,219,255,.25);
 --notif:rgba(10,22,48,.9);--nudge:#8FDBFF;--k:linear-gradient(135deg,#5AC8FA,#2E8FC4);--kfg:#06142C;--ok:#7CF2C4;--bad:#FFA3B8;--pat:var(--bp);--frame:#06142C}
.t-ink{--bg:#0A0812;
 --fg:#FFFFFF;--fg2:#CFCBE0;--fg3:#8F8AA8;--eb:#7C4DFF;--acc:#8FDBFF;--hl:linear-gradient(90deg,#8FDBFF,#8FDBFF);--card:#16131F;--line:#2A2638;
 --notif:#16131F;--nudge:#8FDBFF;--k:#7C4DFF;--kfg:#fff;--ok:#5EE6B0;--bad:#FF9DB0;--pat:var(--mark);--frame:#2A2540}
.s{--grid:linear-gradient(rgba(255,255,255,.025) 1px,transparent 1px) 0 0/36px 36px,linear-gradient(90deg,rgba(255,255,255,.025) 1px,transparent 1px) 0 0/36px 36px;
 --dots:radial-gradient(rgba(69,39,160,.13) 2px,transparent 2.5px) 0 0/30px 30px;
 --stripes:repeating-linear-gradient(135deg,rgba(255,255,255,.14) 0 2px,transparent 2px 28px);
 --bp:linear-gradient(rgba(143,219,255,.10) 1px,transparent 1px) 0 0/24px 24px,linear-gradient(90deg,rgba(143,219,255,.10) 1px,transparent 1px) 0 0/24px 24px,linear-gradient(rgba(143,219,255,.18) 2px,transparent 2px) 0 0/120px 120px,linear-gradient(90deg,rgba(143,219,255,.18) 2px,transparent 2px) 0 0/120px 120px;
 --rings:radial-gradient(circle at 105% 105%,transparent 0 260px,rgba(255,255,255,.10) 261px 263px,transparent 264px 380px,rgba(255,255,255,.08) 381px 383px,transparent 384px 500px,rgba(255,255,255,.06) 501px 503px,transparent 504px);
 --mark:none;
 background:var(--bg);color:var(--fg)}
.pat{position:absolute;inset:0;background:var(--pat)}
.wm{position:absolute;right:-120px;bottom:-140px;transform:rotate(-12deg)}
`;

// ---------- base styles (colours come from theme variables) ----------
const BASE = `
*{box-sizing:border-box;margin:0;padding:0}
body{overflow:hidden;font-family:Inter,"Helvetica Neue",Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased}
.s{position:relative;overflow:hidden}
.hd{position:absolute;left:86px;right:86px;display:flex;justify-content:space-between;align-items:center;z-index:5}
.brand{display:flex;align-items:center;gap:18px;font-weight:700;font-size:38px;letter-spacing:-.5px;color:var(--fg)}
.brand svg{border-radius:14px}
.swipe{color:var(--nudge);font-weight:700;font-size:25px;display:flex;align-items:center;gap:14px}
.pg{color:var(--fg3);font-weight:700;font-size:25px}
.tag{color:var(--acc);font-weight:700;font-size:25px}
.mid{position:absolute;left:86px;right:86px;display:flex;flex-direction:column;justify-content:center;z-index:3}
.eb{color:var(--eb);font-weight:700;letter-spacing:4px;text-transform:uppercase}
h1,h2{font-weight:800;color:var(--fg)}
.g{background:var(--hl);-webkit-background-clip:text;background-clip:text;color:transparent}
.p{color:var(--fg2);line-height:1.45}
.p b{color:var(--fg)}
.big{line-height:1;font-weight:800}
.why{border-radius:26px;background:var(--card);border:1px solid var(--line);line-height:1.4;color:var(--fg2)}
.why b{color:var(--acc)}
.list{display:flex;flex-direction:column}
.li{display:flex;align-items:center;border-radius:28px;background:var(--card);border:1px solid var(--line);line-height:1.3;color:var(--fg2)}
.li b{color:var(--fg);display:block}
.li small{display:block;color:var(--fg3);margin-top:6px}
.k{flex:none;border-radius:18px;background:var(--k);color:var(--kfg);display:flex;align-items:center;justify-content:center;font-weight:800;box-shadow:0 10px 30px rgba(69,39,160,.35)}
.box{flex:none;border-radius:14px;border:3px solid var(--line);color:var(--ok);display:flex;align-items:center;justify-content:center}
.chips{display:flex;flex-direction:column}
.chip{display:flex;align-items:center;gap:22px;border-radius:999px;background:var(--card);border:1px solid var(--line);font-weight:700;color:var(--fg)}
.pill{display:inline-flex;align-items:center;gap:12px;border-radius:999px;font-weight:700;letter-spacing:3px;text-transform:uppercase;align-self:flex-start;border:1px solid currentColor}
.bad{color:var(--bad)}.good{color:var(--ok)}
.tl{display:grid;grid-template-columns:auto 1fr;align-items:baseline}
.tl .tm{font-weight:800;color:var(--fg)}
.tl .ds{color:var(--fg2)}.tl .red{color:var(--bad)}.tl .grn{color:var(--ok)}
.notif{width:100%;background:var(--notif);border:1px solid var(--line);border-radius:34px;display:flex;gap:24px;align-items:center;box-shadow:0 30px 80px rgba(0,0,0,.25)}
.notif svg{flex:none;border-radius:16px}
.notif .a{color:var(--fg3);font-weight:700;letter-spacing:1px;text-transform:uppercase;display:flex;justify-content:space-between}
.notif .b{font-weight:700;margin-top:6px;color:var(--fg)}
.notif .c{color:var(--fg2);margin-top:4px}
.quote{border-left:6px solid var(--eb);padding-left:34px;font-weight:700;line-height:1.3;color:var(--fg)}
.cta{align-items:center;text-align:center}
.cta .ic{box-shadow:0 0 90px rgba(124,77,255,.55)}
.store{display:inline-flex;align-items:center;gap:22px;background:#000;border:2px solid rgba(255,255,255,.25);border-radius:26px;padding:20px 40px;color:#fff}
.store .t1{font-size:22px;color:#ddd;text-align:left}
.store .t2{font-size:44px;font-weight:700;letter-spacing:-1px;line-height:1;text-align:left}
.small{color:var(--fg3);line-height:1.5}.small b{color:var(--fg)}
.nudge{display:inline-flex;align-items:center;gap:16px;border-radius:999px;border:1px solid var(--nudge);color:var(--nudge);font-weight:700;align-self:flex-start}
.mega{font-weight:900;line-height:.88;letter-spacing:-.04em;color:var(--fg)}
.center{align-items:center;text-align:center}
.center .nudge,.center .pill{align-self:center}
/* phone mock */
.phone{position:absolute;z-index:4;border-radius:70px;padding:14px;background:var(--frame);
 box-shadow:0 0 0 2px rgba(255,255,255,.10),0 50px 120px rgba(40,20,110,.45),0 20px 50px rgba(0,0,0,.45)}
.phone .scr{border-radius:57px;overflow:hidden;position:relative}
.phone img{display:block;width:100%}
.phone .island{position:absolute;top:16px;left:50%;width:26%;height:34px;margin-left:-13%;border-radius:20px;background:#000;z-index:2}
.sbar{display:flex;justify-content:space-between;align-items:center;padding:0 34px 0 50px;font-weight:600;font-size:26px;height:66px}
.sbi{display:flex;gap:7px;align-items:center}.sbi svg{height:17px;width:auto}
.phone.tilt{transform:rotate(6deg)}
.doc{position:absolute;z-index:4;border-radius:24px;overflow:hidden;background:#fff;box-shadow:0 40px 100px rgba(20,10,60,.35),0 0 0 1px rgba(0,0,0,.06)}
.doc img{display:block;width:100%}
.card{border-radius:40px;overflow:hidden;box-shadow:0 0 0 2px rgba(255,255,255,.1),0 50px 140px rgba(124,77,255,.45),0 20px 60px rgba(0,0,0,.6)}
.card img{display:block;width:100%}
`;
const SQUARE = `
body,.s{width:1080px;height:1080px}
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
.mega{font-size:230px}
.ptxt{right:auto;width:470px}
.ptxt h2{font-size:62px}.ptxt .p{font-size:29px}
.phone{width:440px;right:64px;top:170px}
.phone.low{top:330px;right:auto;left:50%;margin-left:-220px}
.ptop{top:170px;bottom:auto}
.doc{width:430px;right:56px;top:210px;transform:rotate(3deg)}
.ptxt.dtxt{width:440px}
`;
const STORY = `
body,.s{width:1080px;height:1920px}
.hd{top:250px}
.prog{position:absolute;top:350px;left:86px;right:86px;display:flex;gap:10px;z-index:5}
.prog i{flex:1;height:6px;border-radius:3px;background:var(--line)}
.prog i.on{background:var(--hl)}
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
.mega{font-size:300px}
.ptxt{top:420px;bottom:auto}
.ptxt h2{font-size:80px}.ptxt .p{font-size:36px}
.phone{width:620px;left:50%;margin-left:-310px;top:900px;border-radius:92px;padding:18px}
.phone .scr{border-radius:76px}
.sbar{height:90px;font-size:34px;padding:0 48px 0 70px}.sbi svg{height:24px}
.phone .island{height:46px;top:22px}
.phone.low{top:900px}
.doc{width:760px;left:50%;margin-left:-380px;top:880px;transform:rotate(2deg)}
.card{width:820px;margin:0 auto}
.reshare{position:absolute;left:0;right:0;top:0;bottom:0;display:flex;align-items:center;justify-content:center;z-index:3}
`;

// ---------- templates ----------
const opt = (v, f) => (v ? f(v) : '');
const icon = (s) => ICON(s).replace('<svg', '<svg class="ic"');
const notifBox = (n) => `<div class="notif">${ICON(96)}<div style="flex:1"><div class="a"><span>Queezy</span><span>now</span></div>
  <div class="b">${n.title}</div><div class="c">${n.text}</div></div></div>`;
const tail = (s) => `${opt(s.body, (v) => `<div class="p">${v}</div>`)}${opt(s.nudge, (v) => `<div class="nudge">${v}</div>`)}`;
const cls = (s) => `mid${s.align === 'center' ? ' center' : ''}`;
const phoneHtml = (screen, extra = '') => {
  const light = /light\/|customer\//.test(screen);
  return `<div class="phone ${extra}"><div class="scr"><div class="island"></div>${SB(light ? '#15121F' : '#F4F2FB')
    .replace('class="sbar"', `class="sbar" style="background:${light ? '#F6F4FB' : '#15121F'};color:${light ? '#15121F' : '#F4F2FB'}"`)}<img src="${imgSrc(screen)}"></div></div>`;
};

const T = {
  cover: (s) => `<div class="${cls(s)}">${opt(s.eyebrow, (v) => `<div class="eb">${v}</div>`)}<h1>${s.title}</h1>${tail(s)}</div>`,
  text: (s) => `<div class="${cls(s)}">${opt(s.eyebrow, (v) => `<div class="eb">${v}</div>`)}<h2>${s.title}</h2>${opt(s.body, (v) => `<div class="p">${v}</div>`)}${opt(s.why, (v) => `<div class="why">${v}</div>`)}${opt(s.nudge, (v) => `<div class="nudge">${v}</div>`)}</div>`,
  // Giant word/number with a short line under it: {mega:"9pm", title, body}
  mega: (s) => `<div class="${cls(s)}">${opt(s.eyebrow, (v) => `<div class="eb">${v}</div>`)}<div class="mega g">${s.mega}</div>${opt(s.title, (v) => `<h2 style="margin-top:24px">${v}</h2>`)}${tail(s)}</div>`,
  tip: (s) => `<div class="mid"><div class="big g">${s.n}</div><h2>${s.title}</h2>${opt(s.body, (v) => `<div class="p">${v}</div>`)}${opt(s.why, (v) => `<div class="why"><b>Why it matters:</b> ${v}</div>`)}</div>`,
  list: (s) => `<div class="mid">${opt(s.eyebrow, (v) => `<div class="eb">${v}</div>`)}<h2>${s.title}</h2><div class="list">${s.items
    .map((it, i) => `<div class="li">${s.marker === 'check' ? `<div class="box">${CHECK}</div>` : `<div class="k">${it.k ?? i + 1}</div>`}<div><b>${it.b}</b>${opt(it.s, (v) => `<small>${v}</small>`)}</div></div>`)
    .join('')}</div>${tail(s)}</div>`,
  timeline: (s) => `<div class="mid">${opt(s.pill, (v) => `<div class="pill ${v}">${s.pillText || (v === 'bad' ? '✕ The old way' : '✓ The Queezy way')}</div>`)}<h2>${s.title}</h2><div class="tl">${s.rows
    .map((r) => `<div class="tm">${r[0]}</div><div class="ds ${r[2] || ''}">${r[1]}</div>`).join('')}</div>${opt(s.notif, notifBox)}</div>`,
  notif: (s) => `<div class="mid">${opt(s.eyebrow, (v) => `<div class="eb">${v}</div>`)}<h2>${s.title}</h2>${opt(s.body, (v) => `<div class="p">${v}</div>`)}${notifBox(s.notif)}${opt(s.after, (v) => `<div class="p">${v}</div>`)}</div>`,
  question: (s) => `<div class="mid">${opt(s.eyebrow, (v) => `<div class="eb">${v}</div>`)}<h2>${s.title}</h2><div class="chips">${s.options.map((o) => `<div class="chip">${o}</div>`).join('')}</div>${opt(s.body, (v) => `<div class="p">${v}</div>`)}</div>`,
  quote: (s) => `<div class="mid">${opt(s.eyebrow, (v) => `<div class="eb">${v}</div>`)}<div class="quote">${s.quote}</div>${opt(s.body, (v) => `<div class="p">${v}</div>`)}</div>`,
  // Real app screen in an iPhone frame: {eyebrow, title, body, screen:"dark/01_home", layout:"side"|"low", tilt:true}
  // side = text left, phone right (square) / text top, phone below (story). low = short text on top, phone rising from the bottom, centred.
  phone: (s, m) => {
    const story = m === 'story';
    const low = s.layout === 'low' || story;
    const cl = story ? 'mid ptxt center' : low ? 'mid center' : 'mid ptxt';
    const st = !story && low ? 'style="top:190px;bottom:auto"' : '';
    return `<div class="${cl}" ${st}>${opt(s.eyebrow, (v) => `<div class="eb">${v}</div>`)}<h2>${s.title}</h2>${opt(s.body, (v) => `<div class="p">${v}</div>`)}</div>${phoneHtml(s.screen, `${low ? 'low' : ''} ${s.tilt ? 'tilt' : ''}`)}`;
  },
  // A document image (customer accept page or PDF): {eyebrow, title, body, doc:"customer/pdf_quote_a4"}
  doc: (s, m) => `<div class="mid ptxt dtxt${m === 'story' ? ' center' : ''}">${opt(s.eyebrow, (v) => `<div class="eb">${v}</div>`)}<h2>${s.title}</h2>${opt(s.body, (v) => `<div class="p">${v}</div>`)}</div><div class="doc"><img src="${imgSrc(s.doc)}"></div>`,
  cta: (s, m) => `<div class="mid cta">${icon(m === 'story' ? 200 : 168)}<h1>${s.title}</h1>${opt(s.body, (v) => `<div class="p">${v}</div>`)}
    <div><div class="store">${APPLE}<div><div class="t1">Download on the</div><div class="t2">App Store</div></div></div></div>
    <div class="small">Search <b>"Queezy"</b> on iPhone${m === 'story' ? '<br>' : ' · '}or use it in your browser at <b>queezy.co.uk</b></div></div>`,
  // "Follow for more" end slide: {title, body}
  follow: (s) => `<div class="mid center">${icon(150)}<h2 style="margin-top:40px">${s.title || 'Follow for more <span class="g">trade tips.</span>'}</h2><div class="p">${s.body || 'New tips every week'}</div><div class="nudge">@get_queezy</div></div>`,
  // Story only: the feed post's cover slide, no caption. {image?: "@cover" | path}
  reshare: (s) => `<div class="reshare"><div class="card"><img src="${imgSrc(s.image)}"></div></div>`,
  html: (s) => s.html,
};

function frame(mode, s, i, n, tag, theme) {
  const story = mode === 'story';
  const bare = s.type === 'reshare';
  const head = bare ? '' : story
    ? `<div class="hd"><div class="brand">${ICON(64)}Queezy</div><div class="tag">${tag || ''}</div></div><div class="prog">${Array.from({ length: n }, (_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</div>`
    : `<div class="hd"><div class="brand">${ICON(64)}Queezy</div>${i === 0 && n > 1 ? `<div class="swipe">Swipe ${ARROW}</div>` : n > 1 ? `<div class="pg">${i + 1} / ${n}</div>` : ''}</div>`;
  if (!T[s.type]) throw new Error(`unknown slide type "${s.type}"`);
  const wm = theme === 'ink' && !bare && s.type !== 'phone' && s.type !== 'doc' ? `<div class="wm">${MARK(story ? 760 : 560, 0.16)}</div>` : '';
  return `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400..900&display=block"><style>${THEMES}${BASE}${story ? STORY : SQUARE}</style></head>
  <body><div class="s t-${theme}"><div class="pat"></div>${wm}${head}${T[s.type](s, mode)}</div></body></html>`;
}

const THEME_NAMES = ['midnight', 'violet', 'daylight', 'sky', 'blueprint', 'ink'];
const browser = await chromium.launch({ executablePath: findChrome() });
let bad = 0;
async function run(list, mode) {
  if (!list?.length) return;
  const page = await browser.newPage({ viewport: { width: 1080, height: mode === 'story' ? 1920 : 1080 }, deviceScaleFactor: mode === 'story' ? 1 : 2 });
  for (let i = 0; i < list.length; i++) {
    const theme = list[i].theme || (mode === 'story' ? SPEC.storyTheme || SPEC.theme : SPEC.theme) || 'midnight';
    if (!THEME_NAMES.includes(theme)) throw new Error(`unknown theme "${theme}"`);
    await page.setContent(frame(mode, list[i], i, list.length, SPEC.storyTag, theme), { waitUntil: 'load' });
    // Inter comes from Google Fonts, or from this computer when offline
    await page.evaluate(() => document.fonts.ready);
    const over = await page.evaluate(() => {
      const mids = [...document.querySelectorAll('.mid')];
      if (mids.some((m) => m.scrollHeight > m.clientHeight + 12 || m.scrollWidth > m.clientWidth + 2)) return true;
      // auto-height blocks must stay on the canvas
      if (mids.some((m) => m.getBoundingClientRect().bottom > innerHeight - 40)) return true;
      // text block must not collide with a phone/doc mock
      const media = [...document.querySelectorAll('.phone,.doc')].map((e) => e.getBoundingClientRect());
      return mids.some((m) => [...m.children].some((c) => { const a = c.getBoundingClientRect();
        return media.some((b) => a.left < b.right - 4 && a.right > b.left + 4 && a.top < b.bottom - 4 && a.bottom > b.top + 4); }));
    });
    const f = mode === 'story' ? `${SPEC.id}_story_${i + 1}.png` : `${SPEC.id}_s${i + 1}.png`;
    await page.screenshot({ path: path.join(OUT, f) });
    if (over && process.env.DEBUG) console.log(await page.evaluate(() => { const media=[...document.querySelectorAll('.phone,.doc')].map(e=>e.getBoundingClientRect()); return [...document.querySelectorAll('.mid')].map(m=>({sh:m.scrollHeight,ch:m.clientHeight,sw:m.scrollWidth,cw:m.clientWidth,b:m.getBoundingClientRect().bottom,kids:[...m.children].map(c=>{const r=c.getBoundingClientRect();return [c.className,r.top|0,r.bottom|0,r.left|0,r.right|0]}),media})) }).then(JSON.stringify));
    if (over) bad++;
    console.log(f, theme, over ? '  <-- OVERFLOW: shorten the text' : 'ok');
  }
  await page.close();
}
await run(SPEC.slides, 'square');
await run(SPEC.stories, 'story');
await browser.close();
if (bad) { console.error(`${bad} frame(s) overflow`); process.exit(1); }
