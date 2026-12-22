import test from 'node:test'; import assert from 'node:assert/strict'; import { site, open } from './aide.mjs';

test('la Lune, Mars et Mercure reçoivent leur vrai relief à la première visite, une seule fois', async () => {
  const s = await site(); const { page, errors, go, pick } = await open(s), got = [];
  page.on('response', r => { const m = r.url().match(/tex\/(.+)-relief\.jpg/); if (m) got.push(`${m[1]} ${r.status()}`); });
  try {
    for (const name of ['Lune', 'Mars', 'Mercure', 'Lune']) { await pick(name); await go(3); await page.waitForTimeout(300); }
    assert.deepEqual(got, ['lune 200', 'mars 200', 'mercure 200']); assert.deepEqual(errors, []);
  } finally { await s.close(); }
});

test('sans la carte du relief, l’astre reste visible', async () => {
  const s = await site(); const { page, errors, go, pick, see } = await open(s);
  try {
    await page.route('**/*-relief.jpg', r => r.abort()); await pick('Lune'); await go(3);
    assert.equal((await see()).card, 'Lune'); assert.deepEqual(errors, []);
  } finally { await s.close(); }
});

test('le comparateur montre aussi le vrai relief', async () => {
  const s = await site(); const { page, errors, go, pick } = await open(s, { hash: '#comparer' });
  try {
    const got = page.waitForResponse('**/mercure-relief.jpg'); await pick('Mercure'); await go(2);
    assert.equal((await got).status(), 200); assert.deepEqual(errors, []);
  } finally { await s.close(); }
});
