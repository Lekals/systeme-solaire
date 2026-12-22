/* Sert le dossier du projet et ouvre l'app avec une horloge simulée : le rendu logiciel est lent,
   on avance donc le temps à la main et on ne dessine que la dernière image de chaque avance. */
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };

export async function site() {
  const server = http.createServer(async (q, r) => {
    const path = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/\/$/, '/index.html');
    try { const body = await readFile(join(ROOT, path)); r.writeHead(200, { 'content-type': TYPES[extname(path)] || 'application/octet-stream' }).end(body); }
    catch { r.writeHead(404).end(); }
  });
  await new Promise(ok => server.listen(0, '127.0.0.1', ok));
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  return { url: `http://localhost:${server.address().port}/`, browser, stopServer: () => { server.closeAllConnections(); return new Promise(ok => server.close(ok)); },
    async close() { await browser.close(); server.closeAllConnections(); server.close(); } };
}

export async function open(s, { width = 480, height = 300, hash = '', context, premier = false } = {}) {
  const page = await (context || s.browser).newPage(context ? {} : { viewport: { width, height }, hasTouch: true, serviceWorkers: 'block' });
  if (context) await page.setViewportSize({ width, height });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && /shader|WebGLProgram/i.test(m.text())) errors.push(m.text().slice(0, 600)); });
  if (!premier) await page.addInitScript(() => localStorage.setItem('gestes', 'vus')); // sinon la prise en main bouge la caméra
  await page.addInitScript(() => {
    let now = 0, queue = [], mute = false;
    window.requestAnimationFrame = f => queue.push(f); performance.now = () => now;
    const P = WebGL2RenderingContext.prototype;
    for (const k of ['drawElements', 'drawArrays', 'blitFramebuffer']) {
      const draw = P[k];
      P[k] = function (...a) { const v = mute && this.getParameter(this.VIEWPORT); if (!mute || v[2] === 1024 || v[2] === 2048) draw.apply(this, a); }; // textures calculées : toujours
    }
    window.cadence = () => 20; // durée simulée d'une image, en ms
    window.avance = s => { const end = now + Math.max(.02, s) * 1000 - 1e-6; while (now < end) { const ms = window.cadence(); mute = now + ms < end; now += ms; const q = queue; queue = []; q.forEach(f => f(now)); } };
  });
  await page.goto(s.url + hash);
  await page.waitForFunction(() => document.querySelectorAll('#picks button').length >= 9, null, { timeout: 60000, polling: 200 });
  await page.addStyleTag({ content: '*{transition:none!important}' });
  const go = s => page.evaluate(s => window.avance(s), s);
  await go(.2); await page.waitForFunction(() => document.querySelector('#load').className === 'off', null, { polling: 100 });
  await page.waitForTimeout(900); await go(4.5);
  return { page, errors, go,
    start: id => page.evaluate(id => document.querySelector(`[data-go="${id}"]`).click(), id),
    pick: name => page.evaluate(n => [...document.querySelectorAll('#picks button')].find(b => b.title === n).click(), name),
    see: () => page.evaluate(() => ({ hash: location.hash.slice(1), title: document.querySelector('h1').textContent, card: document.querySelector('#info').classList.contains('on') ? document.querySelector('#info h2').textContent : '',
      mode: document.documentElement.className, say: document.querySelector('#say').textContent, clock: document.querySelector('#clock b').textContent, note: document.querySelector('#clock small').textContent,
      play: document.querySelector('#tplay').ariaLabel, overflow: document.documentElement.scrollWidth - innerWidth })) };
}
