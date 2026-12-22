/* Voyage dans le temps : les planètes et la Lune se placent à la date choisie. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { site, open } from './aide.mjs';

/* Longitudes écliptiques J2000 à midi TU, d'après les éphémérides DE405 de la NASA */
const NAMES = ['mercure', 'venus', 'terre', 'mars', 'jupiter', 'saturne', 'uranus', 'neptune', 'lune'];
const TRUE = {
  '1850-3-3': [231.02, 344.95, 164.7, 123.7, 169.82, 11.98, 27.86, 336.65, 228.14],
  '1969-7-20': [107.52, 2.5, 298.01, 278.45, 190.69, 32.31, 183.94, 238.14, 183.92],
  '2095-10-1': [95.77, 50.96, 7.28, 318.91, 64.21, 145.38, 2.46, 154.95, 219.41],
};

const travel = async (page, date) => {
  const [y, m, d] = date.split('-'), box = page.locator('#when select');
  await box.nth(2).selectOption(y); await box.nth(1).selectOption(String(m - 1)); await box.nth(0).selectOption(d); await page.click('#when form button');
};
const text = (page, q) => page.evaluate(q => document.querySelector(q).textContent, q);
const hinted = page => page.evaluate(() => document.querySelector('#hint').classList.contains('on'));

test('les astres sont à leur vraie place à la date choisie, et le temps s’y arrête', async () => {
  const s = await site();
  try {
    const { page, errors, go, start } = await open(s);
    for (const [date, want] of Object.entries(TRUE)) {
      await page.click('#date'); await travel(page, date); await go(6);
      const sky = await page.evaluate(() => window.ciel());
      NAMES.forEach((n, i) => { const gap = Math.abs((sky[n] - want[i] + 540) % 360 - 180); assert.ok(gap < (n === 'lune' ? 1.2 : .6), `${n}, ${date} : ${gap.toFixed(2)}°`); }); // la marge couvre le fuseau horaire
    }
    await page.click('#date'); await travel(page, '1969-7-20'); await go(6);
    assert.equal(await text(page, '#date'), '20 juillet 1969'); assert.equal(await text(page, '#rate'), 'En pause');
    assert.ok(await hinted(page)); assert.match(await text(page, '#hint'), /^Depuis, la Terre a fait \d+ tours du Soleil, et Jupiter \d\. Ce jour-là, la Lune était un croissant du soir\.$/);
    assert.ok(!(await page.evaluate(() => location.href)).includes('1969'), 'la date reste sur l’appareil');
    await go(15); assert.equal(await hinted(page), false); assert.equal(await text(page, '#date'), '20 juillet 1969');
    /* La date est retenue, et février n'a jamais 30 jours */
    await start('date'); const box = page.locator('#when select'); assert.equal(await box.nth(2).inputValue(), '1969');
    await box.nth(0).selectOption('20'); await box.nth(1).selectOption('0'); await box.nth(0).selectOption('31'); await box.nth(1).selectOption('1'); assert.equal(await box.nth(0).inputValue(), '28');
    await page.click('#shut');
    await page.click('#today'); await go(4); assert.equal(await page.evaluate(() => document.querySelector('#today').classList.contains('on')), false); assert.notEqual(await text(page, '#rate'), 'En pause');
    assert.deepEqual(errors, []);
  } finally { await s.close(); }
});

test('on y va depuis un autre monde ; hors des années sûres, seule l’année est donnée', async () => {
  const s = await site();
  try {
    const { page, errors, go, start } = await open(s, { width: 740, height: 360, hash: '#trappist-1' });
    await go(4); assert.equal(await page.evaluate(() => document.documentElement.dataset.world), 'other');
    await start('date'); await travel(page, '2100-12-31'); await go(9);
    assert.equal(await page.evaluate(() => document.documentElement.dataset.world), 'sol'); assert.equal(await text(page, '#date'), '31 décembre 2100');
    assert.match(await text(page, '#hint'), /^D’ici là, la Terre fera /);
    await page.click('#play'); await go(2); assert.equal(await hinted(page), false); assert.equal(await text(page, '#date'), 'vers 2101');
    assert.deepEqual(errors, []);
  } finally { await s.close(); }
});
