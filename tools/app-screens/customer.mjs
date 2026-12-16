// node customer.mjs accept.html <outdir>: screenshots the accept page at iPhone size.
// SIZE=440x956 for the App Store set.
import { chromium } from 'playwright-core';
import path from 'path';
const [html, out] = process.argv.slice(2);
const [width, height] = (process.env.SIZE ?? '393x852').split('x').map(Number);
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined });
const p = await b.newPage({ viewport: { width, height }, deviceScaleFactor: 3 });
await p.goto('file://' + path.resolve(html));
await p.screenshot({ path: `${out}/accept_page.png` });
await p.screenshot({ path: `${out}/accept_page_full.png`, fullPage: true });
await b.close();
