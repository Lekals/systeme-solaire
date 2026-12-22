/* La prise en main : trois gestes au premier lancement, puis plus jamais. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { site, open } from './aide.mjs';

const look = page => page.evaluate(() => { const c = document.querySelector('#coach'); return c.hidden ? '' : c.querySelector('p').textContent; });
const seen = page => page.evaluate(() => localStorage.getItem('gestes'));

test('les trois gestes défilent seuls, une seule fois', async () => {
  const s = await site();
  try {
    const context = await s.browser.newContext({ hasTouch: true, serviceWorkers: 'block' });
    const { page, errors, go } = await open(s, { context, premier: true });
    const texts = new Set(); for (let i = 0; i < 16; i++) { texts.add(await look(page)); await go(1); }
    texts.delete('');
    assert.deepEqual([...texts].map(t => t.split(' ').pop()), ['tourner', 'zoomer', 'visiter']);
    assert.equal(await look(page), ''); assert.equal(await seen(page), 'vus');
    await page.close();
    const again = await open(s, { context, premier: true }); await again.go(3);
    assert.equal(await look(again.page), '', 'déjà vus : rien ne se montre');
    assert.deepEqual([...errors, ...again.errors], []);
  } finally { await s.close(); }
});

test('faire le geste passe au suivant, choisir un astre termine', async () => {
  const s = await site();
  try {
    const { page, errors, go, pick, see } = await open(s, { premier: true });
    await go(1); assert.match(await look(page), /tourner/);
    await page.mouse.move(200, 150); await page.mouse.down(); await page.mouse.move(280, 150, { steps: 4 }); await page.mouse.up();
    await go(.2); assert.match(await look(page), /zoomer/);
    await page.mouse.wheel(0, -100); await page.waitForTimeout(100);
    await go(.2); assert.match(await look(page), /visiter/);
    await pick('Saturne'); await go(3);
    assert.equal(await look(page), ''); assert.equal(await seen(page), 'vus'); assert.equal((await see()).card, 'Saturne');
    assert.deepEqual(errors, []);
  } finally { await s.close(); }
});

test('arriver par un lien direct ne montre rien par-dessus l’astre', async () => {
  const s = await site();
  try {
    const { page, go } = await open(s, { hash: '#saturne', premier: true }); await go(4);
    assert.equal(await look(page), '');
  } finally { await s.close(); }
});
