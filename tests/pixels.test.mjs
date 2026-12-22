/* Des pixels invalides (NaN), comme en produisent certaines cartes graphiques, ne doivent laisser ni point noir ni halo blanc. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { site, open } from './aide.mjs';

test('Un calcul invalide dans la galaxie ne tache pas l’image', async () => {
  const s = await site();
  try {
    const light = async broken => {
      const context = await s.browser.newContext({ serviceWorkers: 'block' });
      await context.addInitScript(broken => {
        let n = 7; Math.random = () => (n = n * 16807 % 2147483647) / 2147483647; // mêmes étoiles aux deux passages
        const P = WebGL2RenderingContext.prototype, source = P.shaderSource;
        P.shaderSource = function (shader, text) {
          if (broken && text.includes('barK')) {
            const out = 'gl_FragColor=vec4(c,1.);'; if (!text.includes(out)) throw new Error('sortie du disque introuvable');
            text = text.replace(out, `if(mod(floor(vUv.x*2048.),150.)<1.&&mod(floor(vUv.y*2048.),150.)<1.)c=vec3(sqrt(-1.-vUv.x));${out}`); window.casse = true;
          }
          return source.call(this, shader, text);
        };
      }, broken);
      const a = await open(s, { hash: '#voie-lactee', context }); await a.go(2);
      const shot = (await a.page.screenshot()).toString('base64');
      const mean = await a.page.evaluate(async b64 => {
        const i = new Image(); i.src = 'data:image/png;base64,' + b64; await i.decode();
        const c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }).getContext('2d'); c.drawImage(i, 0, 0);
        const d = c.getImageData(0, 0, i.width, i.height).data; let t = 0; for (let k = 0; k < d.length; k += 4) t += d[k] + d[k + 1] + d[k + 2];
        return t / (d.length / 4 * 3);
      }, shot);
      assert.deepEqual(a.errors, []); assert.equal(await a.page.evaluate(() => !!window.casse), broken);
      await context.close(); return mean;
    };
    const [clean, dirty] = [await light(false), await light(true)];
    assert.ok(Math.abs(dirty - clean) < 1, `luminosité moyenne ${clean.toFixed(2)} sans défaut, ${dirty.toFixed(2)} avec`);
  } finally { await s.close(); }
});
