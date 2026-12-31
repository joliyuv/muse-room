// node shots.mjs index.html outDir ['[{"q":"time=21:30","do":["js to run", 1500]}]']
// "weather=rain" in q fixes the weather. "net":false in an entry plays a page without network.
// Phone-size pictures of the real page, so that the work can be looked at before it is shown. Needs Google Chrome.
import { chromium } from 'playwright-core';
import { pathToFileURL } from 'url';
import fs from 'fs';
import path from 'path';
const [, , file = 'index.html', out = 'shots', json] = process.argv;
fs.mkdirSync(out, { recursive: true });
const press = n => `document.querySelector('[data-do=${n}]').click()`;
const list = json ? JSON.parse(json) : [
  { q: 'time=08:00', do: [500] }, { q: 'time=13:00', do: [press('face'), 2500] },
  { q: 'time=18:30', do: [press('rest'), press('near'), 4500] }, { q: 'time=23:30', do: [500] },
];
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--enable-gpu', '--ignore-gpu-blocklist'] });
let bad = 0;
for (const [i, s] of list.entries()) {
  const p = await b.newPage({ viewport: { width: s.w || 390, height: s.h || 780 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  p.on('pageerror', e => { bad++; console.log('ERROR', e.message); });
  p.on('request', r => { if (!/^(file|data|blob)|^https:\/\/api\.open-meteo\.com\/v1\/forecast\?/.test(r.url())) { bad++; console.log('OUTSIDE REQUEST', r.url()); } });
  if (s.net === false) await p.route(/^http/, r => r.abort());
  await p.goto(pathToFileURL(path.resolve(file)).href + '?' + (s.q || ''));
  await p.waitForFunction('window.ready', null, { timeout: 15000 });
  for (const a of s.do || []) typeof a === 'number' ? await p.waitForTimeout(a) : await p.evaluate(a);
  await p.screenshot({ path: `${out}/${i}.png` });
  console.log(i, s.q || '', JSON.stringify(await p.evaluate('MuseRoom.state()')));
  await p.close();
}
await b.close();
console.log(bad ? bad + ' problems' : 'no errors, no outside requests except the weather');
process.exit(bad ? 1 : 0);
