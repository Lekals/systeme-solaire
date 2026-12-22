/* Verre liquide : ce que les styles de index.html ne savent pas faire seuls.
   1. une lueur suit le doigt ; 2. une bulle glisse vers l'astre choisi ; 3. les bords des panneaux courbent l'image derrière eux.
   La version allégée se règle dans index.html, d'après html[data-quality]. */
{
const root = document.documentElement, picks = document.querySelector('#picks');

/* ---------- La lueur sous le doigt ---------- */
const LIT = '#dock,#info,#explore,#real,#full,#close,#enter,#slots button,#menu [data-go],#tbar button';
let lit = [];
const dim = () => { lit.forEach(el => el.classList.remove('lit')); lit = []; };
function light(e) {
  const now = []; for (let el = e.target.closest?.(LIT); el; el = el.parentElement?.closest(LIT)) now.push(el);
  const at = now.map(el => el.getBoundingClientRect());
  lit.forEach(el => { if (!now.includes(el)) el.classList.remove('lit'); }); lit = now;
  now.forEach((el, i) => { el.style.setProperty('--gx', `${(e.clientX - at[i].x).toFixed()}px`); el.style.setProperty('--gy', `${(e.clientY - at[i].y).toFixed()}px`); el.classList.add('lit'); });
}
addEventListener('pointerdown', light, { passive: true });
addEventListener('pointermove', e => { if (lit.length || e.target.closest?.(LIT)) light(e); }, { passive: true });
addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') dim(); });
addEventListener('pointercancel', dim); root.addEventListener('pointerleave', dim);
addEventListener('touchstart', () => {}, { passive: true }); // sans cela, Safari sur iPhone ignore :active

/* ---------- La bulle de l'astre choisi ---------- */
const bubble = document.createElement('span'); bubble.id = 'bubble'; bubble.ariaHidden = true;
let held = null, x0 = 0;
function slide() {
  const p = picks.querySelector('[aria-pressed=true]:not([hidden])');
  if (bubble.parentNode !== picks) { picks.prepend(bubble); bubble.className = ''; }
  if (p !== held) { if (held) sizes.unobserve(held); held = p; if (p) sizes.observe(p); }
  if (!p) { bubble.className = ''; return; }
  const x = p.offsetLeft, fresh = !bubble.className;
  if (fresh) bubble.style.transition = 'none'; // elle naît sur place, puis glisse
  bubble.classList.toggle('back', x < x0); x0 = x;
  Object.assign(bubble.style, { left: `${x}px`, right: `${picks.clientWidth - x - p.offsetWidth}px`, top: `${p.offsetTop}px`, height: `${p.offsetHeight}px` });
  if (fresh) { void bubble.offsetWidth; bubble.style.transition = ''; }
  bubble.classList.add('on');
}
const sizes = new ResizeObserver(slide); sizes.observe(picks);
new MutationObserver(slide).observe(picks, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-pressed', 'hidden'] });
slide();

/* ---------- La lentille des bords ----------
   Seul Chromium (Chrome, Edge, Android) sait déformer ce qui est derrière un élément ; ailleurs, le verre reste simplement flouté.
   Elle ravive aussi les lueurs faibles et plafonne les fortes : le verre est vivant devant les étoiles, et le texte lisible devant le Soleil. */
if ('userAgentData' in navigator) {
  const NS = 'http://www.w3.org/2000/svg'; const rimOf = h => Math.min(24, h / 2); // largeur du bord courbé, en pixels
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('width', 0); svg.setAttribute('height', 0); svg.style.position = 'absolute'; svg.ariaHidden = true; document.body.append(svg);
  /* Carte des décalages : rouge = horizontal, vert = vertical, 128 = aucun */
  function map(w, h, r) {
    const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d'), im = g.createImageData(w, h), rim = rimOf(h);
    r = Math.min(r, h / 2, w / 2);
    for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k += 4) {
      const px = i + .5 - w / 2, py = j + .5 - h / 2, qx = Math.abs(px) - w / 2 + r, qy = Math.abs(py) - h / 2 + r;
      let nx = 0, ny = 0, deep;
      if (qx > 0 && qy > 0) { const l = Math.hypot(qx, qy) || 1; nx = qx / l; ny = qy / l; deep = r - l; }
      else if (qx > qy) { nx = 1; deep = r - qx; } else { ny = 1; deep = r - qy; }
      const f = Math.pow(Math.min(1, Math.max(0, 1 - deep / rim)), 2.4) * 127;
      im.data[k] = 128 - nx * Math.sign(px) * f; im.data[k + 1] = 128 - ny * Math.sign(py) * f; im.data[k + 2] = 128; im.data[k + 3] = 255;
    }
    g.putImageData(im, 0, 0); return c.toDataURL();
  }
  const shape = new ResizeObserver(list => list.forEach(({ target: el }) => bend(el)));
  async function bend(el) {
    const w = el.offsetWidth, h = el.offsetHeight, key = `${w}x${h}`; if (!w || !h || el.bent === key) return;
    el.bent = key; const url = map(w, h, parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0), id = `lentille-${el.id}`, ready = new Image();
    ready.src = url; try { await ready.decode(); } catch { return; } // décodée d'avance, pour ne pas clignoter
    if (el.bent !== key) return;
    const f = document.createElementNS(NS, 'filter'); f.id = id;
    for (const [k, v] of Object.entries({ filterUnits: 'userSpaceOnUse', x: 0, y: 0, width: w, height: h, 'color-interpolation-filters': 'sRGB' })) f.setAttribute(k, v);
    f.innerHTML = `<feImage href="${url}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="carte"/><feDisplacementMap in="SourceGraphic" in2="carte" scale="${rimOf(h) * 1.8}" xChannelSelector="R" yChannelSelector="G"/><feComponentTransfer>${['R', 'G', 'B'].map(c => `<feFunc${c} type="table" tableValues="0 .2 .32 .39 .42"/>`).join('')}</feComponentTransfer><feColorMatrix type="saturate" values="1.7"/>`;
    svg.querySelector(`#${id}`)?.remove(); svg.append(f); el.style.setProperty('--lens', `url(#${id})`);
  }
  for (const id of ['dock', 'info']) shape.observe(document.getElementById(id));
}
}
