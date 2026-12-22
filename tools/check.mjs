// node tools/check.mjs   Uses the page the way a visitor would, on three set-ups, and measures frame times.
import { open } from './browser.mjs';
const { base, close, browser } = await open(), wait = (ms) => new Promise((r) => setTimeout(r, ms)); let bad = 0;
const ok = (n, v, extra = '') => { if (!v) bad++; console.log(v ? '  ok  ' : '  FAIL', n, extra); };
for (const [name, w, h, still] of [['desktop', 1440, 900, 0], ['phone', 390, 844, 0], ['reduced motion', 1280, 800, 1]]) {
  console.log(name); const p = await browser.newPage(), errs = [], phone = w < 700; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text().slice(0, 200)));
  await p.setViewport({ width: w, height: h, deviceScaleFactor: phone ? 2 : 1, isMobile: phone, hasTouch: phone }); if (still) await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await p.goto(base + '/', { waitUntil: 'load' }); await wait(3500);
  const H = await p.evaluate(() => document.body.scrollHeight);
  const t = await p.evaluate(async (H) => { const d = []; let l = performance.now(); for (let y = 0; y < H; y += 60) { window.__go(y); await new Promise(requestAnimationFrame); const n = performance.now(); d.push(n - l); l = n; } d.sort((a, b) => a - b); return { mid: d[d.length >> 1], p95: d[Math.floor(d.length * 0.95)], max: d.at(-1) }; }, H);
  ok('scrolls smoothly', t.p95 < 24, `middle ${t.mid.toFixed(1)} ms, slowest 5% ${t.p95.toFixed(1)} ms, worst ${t.max.toFixed(0)} ms`);
  ok('no sideways scroll', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await p.evaluate(() => window.__go(0)); await wait(300); await p.click('.hero .btn'); await wait(2400); ok('hero button reaches the pieces', await p.evaluate(() => Math.abs(document.getElementById('pieces').getBoundingClientRect().top) < 4));
  await p.evaluate(() => document.querySelector('.filters [data-from=ocean]').click()); await wait(900); ok('filter shows four Ocean pieces', await p.evaluate(() => [...document.querySelectorAll('.card')].filter((c) => !c.hidden).length === 4));
  await p.evaluate(() => document.querySelector('.filters [data-from=all]').click()); await wait(900);
  await p.evaluate(() => { const b = document.querySelector('[data-id=lagoon] button'); b.scrollIntoView({ block: 'center' }); b.focus(); }); await wait(700); await p.keyboard.press('Enter'); await wait(1500);
  ok('piece opens from the keyboard', await p.evaluate(() => document.getElementById('piece').open && document.getElementById('piece-name').textContent === 'Lagoon'));
  if (await p.evaluate(() => !document.querySelector('#piece-view canvas').hidden)) { await wait(2600); await p.screenshot({ path: `shots/turn-${w}.jpg`, type: 'jpeg', quality: 86 }); ok('turn ends on the front', await p.evaluate(() => document.querySelector('#piece-view canvas').getAttribute('aria-valuenow') === '0')); const a = await p.evaluate(() => document.querySelector('#piece-view canvas').getAttribute('aria-valuenow')); await p.focus('#piece-view canvas'); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); const b = await p.evaluate(() => document.querySelector('#piece-view canvas').getAttribute('aria-valuenow')); ok('arrow keys turn the piece', a !== b, `${a} to ${b} degrees`); }
  await p.screenshot({ path: `shots/dialog-${w}.jpg`, type: 'jpeg', quality: 86 });
  await p.click('#piece-keep'); await wait(1300); ok('keep adds one', await p.evaluate(() => document.getElementById('kept-n').textContent === '1')); await p.keyboard.press('Escape'); await wait(600);
  ok('Escape closes and returns focus', await p.evaluate(() => !document.getElementById('piece').open && document.activeElement.closest('.card')?.dataset.id === 'lagoon'));
  await p.evaluate(() => { document.querySelector('.bar').classList.remove('away'); document.getElementById('kept-open').click(); }); await wait(800); await p.screenshot({ path: `shots/kept-${w}.jpg`, type: 'jpeg', quality: 86 }); ok('kept list shows it', await p.evaluate(() => document.querySelectorAll('#kept-list li').length === 1));
  await p.evaluate(() => document.querySelector('[data-off]').click()); await wait(200); ok('put back empties the list', await p.evaluate(() => document.getElementById('kept-n').textContent === '0' && getComputedStyle(document.getElementById('kept-empty')).display !== 'none')); await p.keyboard.press('Escape'); await wait(600);
  const small = await p.evaluate(() => [...document.querySelectorAll('a,button')].filter((e) => e.offsetParent && !e.closest('dialog')).map((e) => [e.textContent.trim().slice(0, 20), e.getBoundingClientRect()]).filter(([, r]) => r.width && (r.height < 24 || r.width < 24)).map(([t]) => t)); ok('targets are at least 24 px', !small.length, small.join(', '));
  ok('no errors', !errs.length, errs.join(' | ')); await p.close();
}
await close(); console.log(bad ? `${bad} problems` : 'all good'); process.exit(bad ? 1 : 0);
