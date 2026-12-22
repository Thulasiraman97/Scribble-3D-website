// node tools/prod.mjs   Opens the built site: errors, missing files, weight, and the page without 3D.
import { preview } from 'vite'; import puppeteer from 'puppeteer-core';
const s = await preview({ preview: { port: 4199, host: '127.0.0.1' } }), url = s.resolvedUrls.local[0], wait = (ms) => new Promise((r) => setTimeout(r, ms));
for (const no3d of [false, true]) {
  const b = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: no3d ? ['--disable-3d-apis'] : ['--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist'] });
  const p = await b.newPage(), bad = []; let bytes = 0; const c = await p.createCDPSession(); await c.send('Network.enable'); c.on('Network.loadingFinished', (e) => { bytes += e.encodedDataLength; });
  p.on('pageerror', (e) => bad.push(e.message)); p.on('response', (r) => r.status() >= 400 && bad.push(r.status() + ' ' + r.url())); await p.setViewport({ width: 1440, height: 900 }); await p.goto(url, { waitUntil: 'load' }); await wait(5000); const first = bytes;
  await p.screenshot({ path: `shots/prod-${no3d ? 'flat' : '3d'}.jpg`, type: 'jpeg', quality: 85 }); if (no3d) { await p.evaluate(() => scrollTo(0, innerHeight * 1.1)); await wait(1200); await p.screenshot({ path: 'shots/prod-flat2.jpg', type: 'jpeg', quality: 85 }); }
  console.log(no3d ? 'without 3D' : 'with 3D', `first view ${(first / 1e6).toFixed(1)} MB`, bad.length ? bad : 'no errors', await p.evaluate(() => document.documentElement.className)); await b.close();
}
await s.close(); process.exit(0);
