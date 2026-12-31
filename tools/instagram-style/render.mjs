// Queezy Instagram "style 5" renderer: job photos and trade guide pages.
//   npm install, then: node tools/instagram-style/render.mjs <spec.json> <outDir>
// Slides -> <id>_s<N>.png (1080x1440). A story with the cover -> <id>_story_1.png (1080x1920).
// Exits non-zero if text doesn't fit. See README.md for the slide types.
import { chromium } from 'playwright-core';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), REPO = path.resolve(HERE, '../..');
const [specPath, OUT = './out'] = process.argv.slice(2);
if (!specPath) { console.error('usage: node tools/instagram-style/render.mjs <spec.json> <outDir>'); process.exit(2); }
const SPEC = JSON.parse(fs.readFileSync(specPath, 'utf8'));
fs.mkdirSync(OUT, { recursive: true });
const exe = () => {
  if (process.env.CHROME) return process.env.CHROME;
  const b = '/opt/pw-browsers';
  if (!fs.existsSync(b)) return undefined;
  for (const d of fs.readdirSync(b).filter((x) => x.startsWith('chromium')).sort().reverse())
    for (const s of ['chrome-linux64/chrome', 'chrome-linux/chrome']) if (fs.existsSync(path.join(b, d, s))) return path.join(b, d, s);
  return undefined;
};
const b64 = (p) => `data:image/${p.endsWith('png') ? 'png' : 'jpeg'};base64,` + fs.readFileSync(p).toString('base64');
const screen = (n) => b64(path.join(REPO, 'assets/screens', n + '.png'));
const photo = (n) => b64([path.join(HERE, 'photos', n), path.resolve(path.dirname(specPath), n)].find((p) => fs.existsSync(p)) ?? (() => { throw new Error('photo not found: ' + n); })());
const font = 'data:font/woff2;base64,' + fs.readFileSync(path.join(HERE, 'inter.woff2')).toString('base64');
const mark = (s) => `<svg width="${s}" height="${s}" viewBox="0 0 240 240"><defs><linearGradient id="mp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7C4DFF"/><stop offset="1" stop-color="#4527A0"/></linearGradient></defs><rect width="240" height="240" rx="56" fill="url(#mp)"/><rect x="52" y="74" width="118" height="20" rx="10" fill="#F4F2FB"/><rect x="52" y="116" width="84" height="20" rx="10" fill="#F4F2FB" opacity=".55"/><path d="M132 160l24 26l44-58" fill="none" stroke="#8FDBFF" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const TYPES = {
  photo: (s) => `<div class="t c"><div class="bg" style="background-image:url(${photo(s.photo)});background-position:${s.position || '50% 50%'};background-size:${s.zoom || 'cover'}"></div><div class="shade ${s.text || 'top'}"></div><h2 class="fit ${s.text || 'top'}" style="font-size:${s.size || 92}px">${s.title}</h2><div class="k fit">${mark(52)}<span>${s.label}</span></div></div>`,
  guide: (s) => `<div class="t d"><div class="top fit">${mark(66)}<span>${s.series || 'Trade guide'}</span><em>${s.number}</em></div><h2 class="fit">${s.title}</h2><div class="rows fit">${s.rows.map((r) => `<div><span>${r[0]}</span><b>${r[1]}</b></div>`).join('')}</div><div class="ft fit">${s.footer}</div></div>`,
  app: (s) => `<div class="t a"><h2 class="fit">${s.title}</h2><p class="fit">${s.body}</p><div class="scr"><img src="${screen(s.screen)}" style="top:${-(s.from || 0) * 860 / 1179}px"></div></div>`,
  end: (s) => `<div class="t e"><div>${mark(150)}<h2 class="fit">${s.title}</h2><p class="fit">${s.body}</p></div><div class="ef fit"><b>iPhone</b><span>Queezy on the App Store</span><b>Anything else</b><span>queezy.co.uk</span></div></div>`,
};
const css = `@font-face{font-family:Inter;src:url(${font});font-weight:100 900}*{box-sizing:border-box;margin:0}body{font-family:Inter;color:#15121F}.t{width:1080px;height:1440px;position:relative;overflow:hidden}h2{letter-spacing:-.035em;line-height:1.06}
.bg{position:absolute;inset:0;background-repeat:no-repeat}.c{color:#fff;background:#15121F}.shade{position:absolute;inset:0}.shade.top{background:linear-gradient(180deg,rgba(10,8,20,.78),rgba(10,8,20,.42) 26%,rgba(10,8,20,0) 46%,rgba(10,8,20,0) 74%,rgba(10,8,20,.75))}.shade.bottom{background:linear-gradient(0deg,rgba(10,8,20,.9),rgba(10,8,20,.05) 60%)}
.c h2{position:absolute;left:76px;right:76px;font-weight:720}.c h2.top{top:70px}.c h2.bottom{bottom:190px}.k{position:absolute;left:76px;bottom:70px;display:flex;gap:20px;align-items:center;font-size:40px;font-weight:600}
.d{background:#fff;padding:76px}.d .top{display:flex;align-items:center;gap:24px;font-size:42px;font-weight:600;padding-bottom:44px;border-bottom:8px solid #15121F}.top em{margin-left:auto;font-style:normal;color:#5E35D9;font-weight:700}.d h2{font-size:104px;font-weight:780;margin:64px 0 44px}.rows div{display:flex;justify-content:space-between;gap:30px;border-bottom:2px solid #d9d4e6;padding:32px 0;font-size:50px;letter-spacing:-.015em}.rows b{color:#5E35D9;text-align:right}.ft{position:absolute;left:76px;bottom:76px;font-size:42px;font-weight:600;color:#5E35D9}
.a{background:#5E35D9;color:#fff;padding:80px 76px}.a h2{font-size:98px;font-weight:760}.a p{font-size:46px;margin-top:28px;font-weight:500}.scr{position:absolute;left:110px;width:860px;top:460px;height:1100px;border-radius:64px 64px 0 0;overflow:hidden;background:#F4F2FB}.scr img{position:absolute;width:860px;left:0}
.e{background:#F4F1FB;padding:120px 76px}.e h2{font-size:140px;font-weight:800;margin:60px 0 44px}.e p{font-size:56px;line-height:1.35;font-weight:500}.ef{position:absolute;left:76px;right:76px;bottom:90px;border-top:8px solid #15121F;padding-top:40px;display:grid;grid-template-columns:320px 1fr;row-gap:22px;font-size:40px}.ef b{color:#5E35D9}`;
const br = await chromium.launch({ executablePath: exe() });
const p = await br.newPage({ viewport: { width: 1080, height: 1440 } });
let bad = 0, n = 0;
for (const s of SPEC.slides) {
  n++;
  await p.setContent(`<style>${css}</style>${TYPES[s.type](s)}`);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(150);
  const wrong = await p.evaluate(() => {
    const e = [...document.querySelectorAll('.fit')].map((x) => ({ r: x.getBoundingClientRect(), o: x.scrollWidth > x.clientWidth + 1 }));
    const scr = document.querySelector('.scr')?.getBoundingClientRect();
    return e.some(({ r, o }) => o || r.right > 1006 || r.bottom > 1375 || r.top < 60 || (scr && r.bottom > scr.top - 20))
      || e.some((a, i) => e.some((b, j) => j > i && a.r.top < b.r.bottom - 1 && b.r.top < a.r.bottom - 1));
  });
  const f = path.join(OUT, `${SPEC.id}_s${n}.png`);
  await p.screenshot({ path: f });
  console.log(f, wrong ? '  <-- TEXT DOES NOT FIT: shorten it' : 'ok');
  if (wrong) bad++;
}
await p.setViewportSize({ width: 1080, height: 1920 });
await p.setContent(`<style>body{margin:0;background:#5E35D9;height:1920px;display:grid;place-items:center}img{width:900px;border-radius:36px}</style><img src="${b64(path.join(OUT, SPEC.id + '_s1.png'))}">`);
await p.waitForTimeout(200);
await p.screenshot({ path: path.join(OUT, `${SPEC.id}_story_1.png`) });
await br.close();
if (bad) process.exit(1);
