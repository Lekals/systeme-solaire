import test, { describe } from 'node:test'; import assert from 'node:assert/strict'; import { site, open } from './aide.mjs';

/* Deux moitiés en parallèle : la visite dure quatre minutes */
describe('visite', { concurrency: 2 }, () => { for (const [from, to] of [[0, 10], [10, 99]]) test(`la visite guidée avance seule (étape ${from})`, async () => {
  const s = await site(); const { page, errors, go, see, start } = await open(s);
  try {
    await start('visite'); await go(2); for (let i = 0; i < from; i++) { await page.keyboard.press('ArrowRight'); await go(.1); }
    const total = await page.evaluate(() => document.querySelectorAll('#steps span').length), said = new Set(), need = Math.min(to, total) - from;
    for (let t = 0; t < need * 16 && said.size < need; t += 3) { await go(3); said.add((await see()).say); }
    assert.equal(said.size, need);
    if (to > total) { await go(14); assert.equal((await see()).mode, ''); }
    assert.deepEqual(errors, []);
  } finally { await s.close(); }
}); });
