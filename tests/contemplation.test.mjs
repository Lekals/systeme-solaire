/* Contemplation : l'interface s'efface sans geste et revient au premier, sans rien déclencher. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { site, open } from './aide.mjs';

const away = page => page.evaluate(() => { const shown = q => +getComputedStyle(document.querySelector(q)).opacity > 0; const s = ['header', '#dock', '#labels'].map(shown); return s.every(x => !x) ? true : s.every(x => x) ? false : s; });

test('l’interface s’efface sans geste, et le premier toucher ne fait que la ramener', async () => {
  const s = await site();
  try {
    const { page, errors, go, see } = await open(s);
    await go(4); assert.equal(await away(page), false);
    await go(11); assert.equal(await away(page), true);
    const before = await see(), spot = await page.evaluate(() => { const r = document.querySelector('#explore').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
    await page.touchscreen.tap(...spot); await page.waitForTimeout(400); await go(.2);
    assert.equal(await away(page), false);
    assert.equal(await page.evaluate(() => document.querySelector('#menu').open), false, 'le bouton invisible n’est pas touché');
    assert.deepEqual(await see(), { ...before, mode: 'back' });
    await page.touchscreen.tap(...spot); await page.waitForTimeout(400);
    assert.equal(await page.evaluate(() => document.querySelector('#menu').open), true, 'le second toucher ouvre le menu');
    await go(30); assert.equal(await away(page), false, 'menu ouvert');
    await page.touchscreen.tap(...await page.evaluate(() => { const r = document.querySelector('#shut').getBoundingClientRect(); return [r.x + 22, r.y + 22]; })); await page.waitForTimeout(400);
    await go(11); assert.equal(await away(page), true, 'menu refermé');
    /* Un toucher sur un astre ramène l'interface sans le choisir */
    await page.touchscreen.tap(240, 124); await page.waitForTimeout(400); await go(.5);
    assert.equal(await away(page), false); assert.equal((await see()).card, '');
    await go(11); await page.mouse.move(100, 120); assert.equal(await away(page), false, 'la souris bouge');
    await page.touchscreen.tap(240, 124); await page.waitForTimeout(400); await go(4); assert.notEqual((await see()).card, '', 'interface visible : le même toucher choisit l’astre');
    assert.deepEqual(errors, []);
  } finally { await s.close(); }
});

test('elle reste pendant une lecture, au clavier et dans le comparateur', async () => {
  const s = await site();
  try {
    const { page, errors, go, pick, start, see } = await open(s);
    await pick('Saturne'); await go(35); assert.equal(await away(page), false, 'fiche ouverte');
    await go(20); assert.equal(await away(page), true);
    await page.keyboard.press('Escape'); await go(.2);
    assert.equal(await away(page), false); assert.equal((await see()).card, 'Saturne', 'Échap ramène d’abord l’interface');
    await page.evaluate(() => document.querySelector('#facts').click()); await go(80);
    assert.equal(await away(page), false, 'fiche dépliée');
    await page.keyboard.press('Escape'); await go(4); await page.keyboard.press('Tab'); await go(30);
    assert.equal(await away(page), false, 'navigation au clavier');
    await page.evaluate(() => document.activeElement.blur());
    await start('comparer'); await go(30); assert.equal(await away(page), false, 'comparateur');
    assert.deepEqual(errors, []);
  } finally { await s.close(); }
});
