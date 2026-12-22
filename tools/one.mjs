// node tools/one.mjs <path> <out.jpg> [WxH]   One screenshot of one page.
import { open } from './browser.mjs'; const [path, out, size = '1440x900'] = process.argv.slice(2), [w, h] = size.split('x').map(Number);
const { base, browser, close } = await open(), p = await browser.newPage(); p.on('pageerror', (e) => console.log(e.message)); p.on('console', (m) => m.type() !== 'debug' && console.log(m.text().slice(0, 600)));
await p.setViewport({ width: w, height: h }); await p.goto(base + '/' + path); await new Promise((r) => setTimeout(r, 2500)); await p.screenshot({ path: out, type: 'jpeg', quality: 85 }); await close(); process.exit(0);
