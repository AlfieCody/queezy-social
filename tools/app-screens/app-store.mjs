// node app-store.mjs <folder of 440x956 shots> <outdir>
// App Store screenshots for the 6.9-inch iPhone (1320x2868). Apple scales them for the rest.
// Also the product page header (3840x1646) and search results picture (3840x2560), in <outdir>/header-and-search.
import { chromium } from 'playwright-core';
import fs from 'fs';
import path from 'path';

const [shots, out] = process.argv.slice(2);
const SLIDES = [
  { bg: 'purple', title: 'Quoting<br>made easy', body: 'Professional quotes, built on site.', screen: '01_home' },
  { bg: 'pale', title: 'Tick the<br>work needed', body: 'A checklist for your trade, room by room.', screen: '12_checklist_ticked' },
  { bg: 'pale', title: 'Add your<br>own prices', body: 'Your markup and VAT are worked out for you.', screen: '11_task_detail' },
  { bg: 'purple', title: 'Send a quote<br>that looks the part', body: 'Itemised, with your details at the top.', screen: '16_pdf_preview' },
  { bg: 'pale', title: 'Customers<br>accept online', body: 'You get a notification when they decide.', screen: 'accept_page_full', scrolled: true, page: '#F4F2FC' },
  { bg: 'purple', title: 'Know when<br>to follow up', body: 'Gone quiet? Call, text or email in a tap.', screen: '18_follow_up' },
  { bg: 'pale', title: 'Put the job<br>in your calendar', body: 'See your month, week or day.', screen: '03_calendar' },
  { bg: 'purple', title: 'Know where<br>every quote is', body: 'Sent, viewed or accepted, in one list.', screen: '02_quotes' },
];
const BG = { purple: ['#7C4DFF', '#FFFFFF', '#FFFFFF'], pale: ['#E9E2FF', '#1A1526', '#4B4462'] };
// A picture with its own size: `phones` are [screen, left, top, points scale].
const ART = [
  { name: 'header', w: 3840, h: 1646, h1: 'left:0;right:0;top:560px;text-align:center;font-size:272px', phones: [['12_checklist_ticked', 133, 220, 1.893], ['16_pdf_preview', 2829, 220, 1.893]] },
  { name: 'search_results', w: 3840, h: 2560, h1: 'left:854px;right:auto;top:1070px;text-align:left;font-size:212px', phones: [['12_checklist_ticked', 1987, 214, 2.172]] },
];
// Sizes inside the phone are the app's own points, times --p.
const phone = (src, s, pos = '') => `<div class="phone" style="${pos}"><div class="scr">${s.scrolled ? `<div class="view"><img src="${src}"></div>` : `<img src="${src}">`}<div class="isl"></div><div class="t">9:41</div>
  <div class="i"><svg viewBox="0 0 18 12" fill="currentColor"><rect y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" width="3" height="12" rx="1"/></svg>
  <svg viewBox="0 0 17 12" fill="currentColor"><path d="M8.5 2.3c2.3 0 4.5.9 6.1 2.5.1.1.3.1.4 0l1.2-1.2c.1-.1.1-.3 0-.5a11 11 0 0 0-15.4 0c-.1.2-.1.4 0 .5L2 4.800c.1.1.3.1.4 0a8.800 8.800 0 0 1 6.100-2.500Zm0 3.900c1.300 0 2.500.5 3.400 1.300.1.1.3.1.4 0l1.200-1.200c.1-.1.1-.3 0-.5a7.200 7.200 0 0 0-10 0c-.1.2-.1.4 0 .5l1.200 1.200c.1.1.3.1.4 0 .9-.8 2.100-1.300 3.400-1.300Zm2.300 2.700c.2.1.2.300 0 .400l-2.100 2.100a.3.3 0 0 1-.4 0L6.200 9.300c-.2-.1-.2-.3 0-.4a3.500 3.500 0 0 1 4.600 0Z"/></svg>
  <svg viewBox="0 0 27 13" fill="none"><rect x=".5" y=".5" width="23" height="12" rx="3.800" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="20" height="9" rx="2.500" fill="currentColor"/><path d="M25 4.500v4c.8-.3 1.400-1.100 1.400-2s-.6-1.700-1.400-2Z" fill="currentColor" opacity=".5"/></svg></div>
  <div class="bar"></div></div></div>`;
const img = (screen) => `data:image/png;base64,${fs.readFileSync(path.join(shots, screen + '.png')).toString('base64')}`;
// `scrolled`: a page taller than the phone, scrolled to its end.
const html = (s) => {
  const [bg, ink, mid] = BG[s.bg];
  const src = s.screen && img(s.screen);
  return `<meta charset="utf-8"><style>
  *{margin:0;box-sizing:border-box} body{width:${s.w ?? 1320}px;height:${s.h ?? 2868}px;background:${bg};color:${ink};overflow:hidden;font-family:-apple-system,system-ui,sans-serif;-webkit-font-smoothing:antialiased;--p:2.2px}
  h1{position:absolute;top:150px;left:0;right:0;text-align:center;font-size:142px;line-height:1.02;letter-spacing:-.022em;word-spacing:.05em;font-weight:700}
  p{position:absolute;top:478px;left:0;right:0;text-align:center;font-size:56px;line-height:1.25;letter-spacing:0;color:${mid};font-weight:500}
  .phone{position:absolute;top:632px;left:50%;width:calc(var(--p)*464);height:calc(var(--p)*980);transform:translateX(-50%);border-radius:calc(var(--p)*72);background:#0B0910;box-shadow:inset 0 0 0 3px #4A4558,0 60px 110px -40px rgba(26,21,38,.45)}
  .scr{position:absolute;inset:calc(var(--p)*12);border-radius:calc(var(--p)*60);overflow:hidden;background:${s.page ?? '#F6F4FB'}}
  .scr img{position:absolute;left:0;top:calc(var(--p)*${s.offset ?? 0});width:100%}
  .view{position:absolute;top:calc(var(--p)*62);left:0;right:0;bottom:0;overflow:hidden} .view img{top:auto;bottom:0}
  .isl{position:absolute;top:calc(var(--p)*14);left:50%;width:calc(var(--p)*124);height:calc(var(--p)*36);transform:translateX(-50%);border-radius:99px;background:#000}
  .t,.i{position:absolute;top:calc(var(--p)*21);height:calc(var(--p)*22);display:flex;align-items:center;color:#1A1526}
  .t{left:calc(var(--p)*58);font-size:calc(var(--p)*17);font-weight:600} .i{right:calc(var(--p)*40);gap:calc(var(--p)*7)} .i svg{height:calc(var(--p)*12.5)}
  .bar{position:absolute;bottom:calc(var(--p)*8);left:50%;width:calc(var(--p)*144);height:calc(var(--p)*5);transform:translateX(-50%);border-radius:9px;background:#1A1526}
  </style><h1 style="${s.h1 ?? ''}">${s.title}</h1>${s.phones ? s.phones.map(([n, x, y, k]) => phone(img(n), {}, `left:${x}px;top:${y}px;transform:none;--p:${k}px`)).join('') : `<p>${s.body}</p>${phone(src, s)}`}`;
};

fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined });
const p = await b.newPage({ viewport: { width: 1320, height: 2868 } });
for (const [i, s] of SLIDES.entries()) {
  await p.setContent(html(s));
  await p.evaluate(() => Promise.all([...document.images].map((im) => im.decode())));
  await p.screenshot({ path: path.join(out, `${String(i + 1).padStart(2, '0')}_${s.screen.replace(/^\d+_/, '')}.png`) });
}
fs.mkdirSync(path.join(out, 'header-and-search'), { recursive: true });
for (const a of ART) {
  await p.setViewportSize({ width: a.w, height: a.h });
  await p.setContent(html({ bg: 'purple', title: 'Quoting<br>made easy', ...a }));
  await p.evaluate(() => Promise.all([...document.images].map((im) => im.decode())));
  await p.screenshot({ path: path.join(out, 'header-and-search', `${a.name}.png`) });
}
await b.close();
