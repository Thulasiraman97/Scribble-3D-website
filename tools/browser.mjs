import puppeteer from 'puppeteer-core';
import { createServer } from 'vite';
export async function open(opts = {}) {
  const server = await createServer({ server: { port: 5199, strictPort: false, host: '127.0.0.1' }, logLevel: 'error' }); await server.listen();
  const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 240000,
    args: ['--enable-gpu', '--use-angle=d3d11', '--force_high_performance_gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', ...(opts.args || [])] });
  return { base: `http://127.0.0.1:${server.config.server.port}`, url: server.resolvedUrls.local[0], browser, close: async () => { await browser.close(); await server.close(); } };
}
