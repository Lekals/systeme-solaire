import test from 'node:test'; import assert from 'node:assert/strict'; import { site, open } from './aide.mjs';

/* Contraste du texte secondaire sur un panneau, avec du blanc pur derrière : le pire cas possible */
async function contrast(page, id) {
  const box = await page.locator(id).boundingBox(), clip = { x: box.x + 30, y: box.y + 6, width: box.width - 60, height: box.height - 12 };
  const hide = await page.addStyleTag({ content: `#scene,#labels,${id} *{visibility:hidden!important}body{background:#fff!important}${id === '#dock' ? '#veil{display:none}' : ''}` });
  const png = (await page.screenshot({ clip })).toString('base64'); await hide.evaluate(el => el.remove());
  return page.evaluate(async ([png, id]) => {
    const im = new Image(); im.src = `data:image/png;base64,${png}`; await im.decode();
    const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
    const lum = ([r, g, b]) => [r, g, b].map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
    const d = g.getImageData(0, 0, c.width, c.height).data; let top = 0; for (let i = 0; i < d.length; i += 4) top = Math.max(top, lum(d.subarray(i, i + 3)));
    const soft = getComputedStyle(document.querySelector(id)).getPropertyValue('--soft').trim(), n = parseInt(soft.slice(1), 16);
    return (lum([n >> 16, n >> 8 & 255, n & 255]) + .05) / (top + .05);
  }, [png, id]);
}

test('le texte reste lisible sur le verre, et la version allégée retire le flou', async () => {
  const s = await site(); const { page, errors, go, pick } = await open(s, { width: 390, height: 700 });
  const filter = id => page.evaluate(id => getComputedStyle(document.querySelector(id)).backdropFilter, id);
  try {
    await pick('Jupiter'); await go(3); await page.waitForTimeout(300);
    for (const q of [0, 1, 4]) {
      await page.evaluate(q => { document.documentElement.dataset.quality = q; }, q);
      if (q === 0) assert.match(await filter('#dock'), /url\(/, 'lentille à qualité maximale');
      if (q === 1) assert.match(await filter('#dock'), /^blur\((?!.*url)/); if (q === 4) assert.equal(await filter('#dock'), 'none');
      for (const id of ['#dock', '#info']) { const k = await contrast(page, id); if (process.env.VOIR) console.log(q, id, k.toFixed(2)); assert.ok(k >= 4.5, `${id}, qualité ${q} : ${k.toFixed(2)}`); }
    }
    assert.deepEqual(errors, []);
  } finally { await s.close(); }
});

test('le point suit l’astre choisi, la vitesse et les détails s’ouvrent, et l’espace attend derrière le menu', async () => {
  const s = await site(); const { page, errors, go, pick } = await open(s, { width: 740, height: 360 });
  const gap = () => page.evaluate(() => { const mid = q => { const r = document.querySelector(q).getBoundingClientRect(); return r.x + r.width / 2; }; return Math.abs(mid('#bubble') - mid('#picks [aria-pressed=true]')); });
  const shown = q => page.locator(q).isVisible();
  try {
    for (const n of ['Mars', 'Jupiter', 'Vénus']) { await pick(n); await go(.5); assert.ok(await gap() < 1, n); }
    assert.equal(await page.locator('#info dl>div:visible').count(), 3); await page.click('#facts'); assert.ok(await page.locator('#info dl>div:visible').count() > 3);
    await page.click('#rate'); assert.ok(await shown('#speed') && !await shown('#picks')); await page.fill('#speed', '80'); await go(.2); assert.match(await page.textContent('#rate'), /mois|jours/);
    await page.click('#rate'); assert.ok(!await shown('#speed') && await shown('#picks'));
    await page.keyboard.press('Escape'); await go(.5); assert.equal(await page.evaluate(() => document.querySelector('#bubble').className), '');
    const date = () => page.evaluate(() => document.querySelector('#date').textContent);
    await go(3); await page.click('#explore'); const was = await date(); await go(5); assert.equal(await date(), was);
    await page.click('#shut'); await go(5); assert.notEqual(await date(), was); assert.deepEqual(errors, []);
  } finally { await s.close(); }
});
