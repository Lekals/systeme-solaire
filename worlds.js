/* La Voie lactée : systèmes visitables, étapes de la visite guidée, shaders et répartition des étoiles.
   Orbites et tailles : archives d'exoplanètes de la NASA (valeurs arrondies). Apparence des exoplanètes : imaginée. */
self.VOIE = (() => {
const TAU = Math.PI * 2, RAD = Math.PI / 180;
/* Planète : nom, période (jours), demi-grand axe (ua), taille (Terre), type, 3 couleurs, texte, faits en plus */
const pl = (name, P, a, size, kind, cols, text, extra = []) => ({ name, P, a, size, kind, cols, text, extra });

const SYSTEMS = [
  { id: 'proxima', name: 'Proxima du Centaure', short: 'Proxima', ra: 217.429, dec: -62.68, ly: 4.25, tint: '#ff9468', hue: [1.7, .42, .14, .75], light: [1.15, .72, .5],
    text: 'L’étoile la plus proche du Soleil. Une petite naine rouge, invisible à l’œil nu.', type: 'Naine rouge', temp: '2 700 °C', starR: 3.2, r: [15, 27], dist: 78, pace: 30,
    planets: [
      pl('Proxima d', 5.12, .0288, .8, 'rock', ['#4a3029', '#a0705a', '#d8a888'], 'Une des planètes les plus légères jamais détectées : environ un quart de la masse de la Terre.'),
      pl('Proxima b', 11.19, .0485, 1.1, 'ocean', ['#123a4a', '#7a5a44', '#e8dcd0'], 'La planète voisine. Elle est à la bonne distance de son étoile pour que l’eau puisse y être liquide.', [['Zone habitable', 'Oui']]),
    ] },
  { id: 'trappist-1', name: 'TRAPPIST-1', ra: 346.622, dec: -5.041, ly: 40.7, tint: '#ff8a5c', hue: [1.7, .34, .1, .8], light: [1.15, .66, .44],
    text: 'Sept planètes de la taille de la Terre, serrées autour d’une étoile à peine plus grande que Jupiter.', type: 'Naine rouge', temp: '2 300 °C', starR: 3.2, r: [11, 47], dist: 112, pace: 20,
    planets: [
      pl('TRAPPIST-1 b', 1.51, .01154, 1.12, 'lava', ['#1d1412', '#4b2f28', '#ff7a2a'], 'Son année dure un jour et demi. Elle semble n’avoir aucune atmosphère.'),
      pl('TRAPPIST-1 c', 2.42, .0158, 1.1, 'rock', ['#5b3a2c', '#b98a63', '#e2c29a'], 'Une cousine de Vénus par la taille et la chaleur, mais presque sans air.'),
      pl('TRAPPIST-1 d', 4.05, .02227, .79, 'rock', ['#4c4440', '#93867a', '#cfc2b0'], 'La plus légère des sept, au bord intérieur de la zone habitable.'),
      pl('TRAPPIST-1 e', 6.1, .02925, .92, 'ocean', ['#0f3f66', '#6d7350', '#f0f0ec'], 'La meilleure candidate du système pour abriter de l’eau liquide.', [['Zone habitable', 'Oui']]),
      pl('TRAPPIST-1 f', 9.21, .03849, 1.05, 'ocean', ['#1c4d63', '#8fa6a8', '#f4f7f8'], 'Vue d’ici, la planète voisine paraît parfois plus grosse que la Lune dans notre ciel.', [['Zone habitable', 'Oui']]),
      pl('TRAPPIST-1 g', 12.35, .04683, 1.13, 'ice', ['#6f93a8', '#c8dde4', '#40647c'], 'La plus grande des sept, sans doute couverte de glace.', [['Zone habitable', 'Oui']]),
      pl('TRAPPIST-1 h', 18.77, .06189, .76, 'ice', ['#8c98a4', '#e2e8ec', '#5a6672'], 'La plus lointaine, et pourtant six fois plus près de son étoile que Mercure du Soleil.'),
    ] },
  { id: '55-cancri', name: '55 Cancri', short: '55 Cancri', ra: 133.149, dec: 28.331, ly: 41, tint: '#ffcf8f', hue: [1, .7, .35, .2], light: [1, .94, .84],
    text: 'Une étoile proche du Soleil, avec un monde de lave et quatre planètes plus lointaines.', type: 'Naine orangée', temp: '4 900 °C', starR: 5.4, r: [10, 82], dist: 180, pace: 42,
    planets: [
      pl('Janssen', .737, .01544, 1.88, 'lava', ['#170f10', '#3d2422', '#ff9a3c'], 'Un tour complet en moins de 18 heures. Sa surface est sans doute un océan de lave.', [['Côté jour', '2 000 °C environ']]),
      pl('Galilée', 14.65, .1134, 11, 'gas', ['#a9744a', '#e8c79c', '#7d4b30'], 'Une géante gazeuse chauffée de près par son étoile.'),
      pl('Brahe', 44.4, .237, 6.5, 'gas', ['#7d86a6', '#cdd3e6', '#56608a'], 'Environ la moitié de la masse de Saturne.'),
      pl('Harriot', 260, .77, 6, 'gas', ['#4d8f9b', '#b9e0de', '#2d6672'], 'Une géante qui passe une grande partie de son année dans la zone habitable.', [['Zone habitable', 'En partie']]),
      pl('Lipperhey', 5200, 5.7, 12.5, 'gas', ['#b98d6a', '#f0dcc0', '#8a5a44'], 'Une géante presque aussi loin de son étoile que Jupiter du Soleil.'),
    ], guess: true },
  { id: 'hr-8799', name: 'HR 8799', ra: 346.87, dec: 21.134, ly: 133, tint: '#c4d6ff', hue: [.8, .95, 1.25, .9], light: [.9, .96, 1.12],
    text: 'Le premier système dont on a photographié directement plusieurs planètes.', type: 'Étoile blanche', temp: '7 200 °C', starR: 6.6, r: [24, 86], dist: 205, pace: 100,
    planets: [
      pl('HR 8799 e', 16500, 16.4, 13, 'gas', ['#8f3f2a', '#e39a62', '#5a2018'], 'Encore jeune, elle rougeoie de sa propre chaleur.'),
      pl('HR 8799 d', 36900, 24, 13, 'gas', ['#a35236', '#f0b684', '#6e2c1e'], 'Sept à neuf fois plus massive que Jupiter.'),
      pl('HR 8799 c', 69400, 38, 13, 'gas', ['#8a5648', '#dcb09a', '#5e3228'], 'On a détecté de l’eau et du monoxyde de carbone dans son atmosphère.'),
      pl('HR 8799 b', 168000, 68, 13, 'gas', ['#6e4a56', '#c79fa6', '#44293a'], 'Son année dure environ 460 ans. Depuis sa photo, elle n’a parcouru qu’un petit arc.'),
    ] },
  { id: 'kepler-16', name: 'Kepler-16', ra: 289.076, dec: 51.757, ly: 245, tint: '#ffb27c', hue: [1.25, .62, .25, .5], light: [1.08, .84, .66],
    text: 'Deux étoiles qui dansent ensemble, et une planète qui tourne autour des deux.', type: 'Étoile double', temp: '4 200 °C', starR: 4.2, r: [36, 38], dist: 118, pace: 40,
    pair: { name: 'Kepler-16 B', R: 2, P: 41.08, d: [3.1, 10.6], hue: [1.7, .36, .1, .85], tint: '#ff7d50', text: 'Une petite naine rouge, cinq fois plus petite que le Soleil. Elle éclipse sa compagne tous les 41 jours.' },
    planets: [pl('Kepler-16 b', 228.8, .7048, 8.45, 'gas', ['#b07a50', '#efd3a4', '#7a4c34'], 'Comme sur Tatooine, on y verrait deux couchers de soleil chaque soir.', [['Température', '−85 °C environ']])] },
  { id: 'kepler-90', name: 'Kepler-90', ra: 284.434, dec: 49.305, ly: 2790, tint: '#ffe2b0', hue: [1, .85, .6, .45], light: [1, .98, .92],
    text: 'Huit planètes, comme chez nous, mais toutes logeraient à l’intérieur de l’orbite de la Terre.', type: 'Cousine du Soleil', temp: '5 800 °C', starR: 6.2, r: [13, 78], dist: 172, pace: 44,
    planets: [
      pl('Kepler-90 b', 7.01, .074, 1.31, 'rock', ['#4a3630', '#9c7a66', '#cfae92'], 'La plus proche de l’étoile : une année y dure une semaine.'),
      pl('Kepler-90 c', 8.72, .089, 1.18, 'lava', ['#201615', '#54362e', '#ff8a3a'], 'Une planète rocheuse brûlante, à peine plus grande que la Terre.'),
      pl('Kepler-90 i', 14.45, .107, 1.32, 'rock', ['#6a4632', '#c49368', '#e8caa0'], 'Découverte en 2017 grâce à un réseau de neurones entraîné par Google et la NASA.'),
      pl('Kepler-90 d', 59.74, .32, 2.87, 'gas', ['#4f7fa8', '#b4d6ea', '#33597e'], 'Une mini-Neptune, un type de planète absent de notre système.'),
      pl('Kepler-90 e', 91.94, .42, 2.66, 'gas', ['#5f9c98', '#c8ebe2', '#3b6f70'], 'Une mini-Neptune elle aussi, un peu plus petite que sa voisine Kepler-90 d.'),
      pl('Kepler-90 f', 124.91, .48, 2.88, 'gas', ['#6c78b4', '#c9cff0', '#454f8a'], 'La troisième mini-Neptune, avant les deux géantes.'),
      pl('Kepler-90 g', 210.6, .71, 8.13, 'gas', ['#a88858', '#eadcb0', '#76592f'], 'Presque aussi large que Saturne.'),
      pl('Kepler-90 h', 331.6, 1.01, 11.32, 'gas', ['#a3694a', '#ecd0ae', '#6e3b2a'], 'Une géante comme Jupiter, là où se trouve la Terre chez nous.'),
    ] },
  { id: 'sagittarius-a', name: 'Sagittarius A*', short: 'Trou noir', ly: 26700, center: true, hole: true, tint: '#ffbe80', hue: [.8, .92, 1.25, .9], light: [1, 1, 1],
    text: 'Le trou noir géant au cœur de la galaxie. Même la lumière qui s’en approche trop n’en ressort pas.', r: null, dist: 128, pace: 100,
    facts: [['Masse', '4,3 millions de Soleils'], ['Diamètre', '25 millions de km'], ['Première image', '2022']],
    stars: [
      { name: 'S2', a: 1030, e: .8847, i: 134.7, node: 228.2, w: 66.3, P: 5862, text: 'Elle frôle le trou noir tous les 16 ans, à près de 3 % de la vitesse de la lumière.' },
      { name: 'S55', a: 885, e: .721, i: 150.1, node: 325.5, w: 331.5, P: 4675, text: 'Une des étoiles les plus rapides : elle fait le tour du trou noir en moins de 13 ans.' },
      { name: 'S38', a: 1170, e: .82, i: 171.1, node: 101.1, w: 18, P: 7013, text: 'Avec S2, elle a permis de peser le trou noir.' },
    ] },
];

const yearsOf = P => P < 1 ? `${Math.round(P * 24)} heures` : P < 100 ? `${P.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} jours` : P < 1000 ? `${Math.round(P)} jours` : `${Math.round(P / 365.25)} ans`;
const nf = (x, d = 0) => x.toLocaleString('fr-FR', { maximumFractionDigits: d });
const round2 = x => { const m = 10 ** (Math.floor(Math.log10(x)) - 1); return Math.round(x / m) * m; };
const RIM = { ocean: [.45, .7, 1, .8], gas: [1, .85, .7, .35], ice: [.7, .88, 1, .45], lava: [1, .4, .15, .35], rock: [.8, .65, .5, .12] };

/* Transforme les données en astres compris par le moteur */
const worlds = SYSTEMS.map((s, n) => {
  const w = { id: s.id, hash: s.id, name: s.name, dist: s.dist, pace: s.pace, light: s.light, k: 1, p: 1 };
  if (s.hole) { w.p = .6; w.k = 46 / 1030 ** .6; }
  else { const a = s.planets.map(p => p.a), lo = Math.min(...a), hi = Math.max(...a); w.p = hi > lo ? Math.log(s.r[1] / s.r[0]) / Math.log(hi / lo) : 1; w.k = s.r[0] / lo ** w.p; }
  const far = ['Distance', `${nf(s.ly, s.ly < 10 ? 2 : 1)} années-lumière`], el = (a, e, i, L, peri, node, P) => [a, e, i, L, peri, node, 360 * 36525 / P];
  const main = s.hole
    ? { name: s.name, hole: true, R: 3.2, view: 30, text: s.text, facts: s.facts, sw: ['#000', '#ffb060'] }
    : { name: s.pair ? 'Kepler-16 A' : s.name, star: true, R: s.starR, hue: s.hue, day: 500, tilt: 6, text: s.text, facts: [['Type', s.type], ['Surface', s.temp], ['Planètes', String(s.planets.length)]], sw: ['#fff4dc', s.tint] };
  Object.assign(main, { tint: s.tint, big: 1, thumb: 32, mute: !s.pair });
  if (s.pair) main.orbit2 = { P: s.pair.P, d: s.pair.d[0], turn: 0 };
  w.bodies = [main];
  if (s.pair) w.bodies.push({ name: s.pair.name, star: true, R: s.pair.R, hue: s.pair.hue, tint: s.pair.tint, day: 500, tilt: 0, big: 1, thumb: 22, text: s.pair.text, facts: [['Type', 'Naine rouge'], ['Un tour en', '41 jours']], orbit2: { P: s.pair.P, d: s.pair.d[1], turn: Math.PI }, sw: ['#ffd9b8', s.pair.tint] });
  (s.stars || []).forEach(q => w.bodies.push({ name: q.name, star: true, small: true, R: .8, hue: s.hue, tint: '#a9c2ff', day: 300, tilt: 0, big: 1.5, thumb: 18, text: q.text, facts: [['Un tour en', `${nf(q.P / 365.25)} ans`], ['Type', 'Étoile bleue']], el: el(q.a, q.e, q.i, q.w + q.node + 40 * q.P / 1000, q.w + q.node, q.node, q.P), sw: ['#fff', '#8fb0ff'] }));
  (s.planets || []).forEach((q, i) => w.bodies.push({
    name: q.name, short: q.name.replace(/^(TRAPPIST-1|Kepler-\d+|HR 8799|Proxima) /, ''), R: .78 * q.size ** .55, big: q.size > 5 ? 1.2 : 1.55, thumb: 14 + 5 * q.size ** .5, tint: q.cols[1], sw: [['gas', 'ice'].includes(q.kind) ? q.cols[1] : q.cols[2], ['gas', 'ice'].includes(q.kind) ? q.cols[2] : q.cols[1]],
    day: q.kind === 'gas' ? 12 : 40, tilt: (i * 37 + n * 11) % 28, bake: { kind: ['gas', 'rock', 'lava', 'ocean', 'ice'].indexOf(q.kind), cols: q.cols, seed: n * 17.3 + i * 5.7 }, rim: RIM[q.kind],
    text: q.text, imagined: true, facts: [[s.guess && i ? 'Taille estimée' : 'Taille', `${nf(q.size, 1)} × la Terre`], ['Année', yearsOf(q.P)], ['De son étoile', `${nf(round2(q.a * 149.6), 1)} M km`], ...q.extra],
    el: el(q.a, 0, (i * 1.7 + n) % 3 - 1, i * 137.5 + n * 50, 0, i * 60, q.P),
  }));
  /* Position dans la galaxie : vraie direction, distance compressée */
  let pos = [0, 0, 0];
  if (!s.center) {
    const d = s.dec * RAD, a = (s.ra - 192.85948) * RAD, D = 27.12825 * RAD;
    const b = Math.asin(Math.sin(d) * Math.sin(D) + Math.cos(d) * Math.cos(D) * Math.cos(a));
    const l = 122.93192 * RAD - Math.atan2(Math.cos(d) * Math.sin(a), Math.sin(d) * Math.cos(D) - Math.cos(d) * Math.sin(D) * Math.cos(a));
    const r = 52 * (s.ly / 26000) ** .2;
    pos = [-Math.sin(l) * Math.cos(b) * r, .2 + Math.sin(b) * r * .4, 52 - Math.cos(l) * Math.cos(b) * r];
  }
  w.dot = { to: s.id, name: s.name, short: s.short || s.name, tint: s.tint, at: pos, text: s.text, hole: s.hole, sw: main.sw, enter: s.hole ? 'S’en approcher' : 'Entrer dans le système',
    facts: [far, ['Voyager 1 y serait dans', s.ly * 17634 > 1e6 ? `${nf(s.ly * 17634 / 1e6)} millions d’années` : `${nf(round2(s.ly * 17634))} ans`], ...(s.hole ? s.facts.slice(0, 1) : [['Étoile', s.type], ['Planètes', String(s.planets.length)]])] };
  return w;
});

const sun = { to: 'systeme-solaire', name: 'Système solaire', short: 'Chez nous', tint: '#ffd38a', at: [0, .2, 52], sw: ['#fff4dc', '#ffb347'], enter: 'Rentrer à la maison',
  text: 'Vous êtes ici, dans un petit bras de la galaxie, à mi-chemin entre le centre et le bord.',
  facts: [['Du centre', '26 700 années-lumière'], ['Un tour de galaxie', '230 millions d’années'], ['Étoile', 'Naine jaune'], ['Planètes', '8']] };
const galaxy = { id: 'voie-lactee', hash: 'voie-lactee', name: 'Voie lactée', sub: 'Notre galaxie', parent: 'groupe-local', galaxy: true, map: true, dist: 215, ph: .72, pace: 50, light: [1, 1, 1],
  bodies: [sun, ...worlds.map(w => w.dot)].map(d => ({ ...d, dot: true, R: 1, big: 1, thumb: 24 })) };

/* Direction galactique (degrés) et rayon -> position */
const toward = (l, b, d) => [-Math.sin(l * RAD) * Math.cos(b * RAD) * d, Math.sin(b * RAD) * d, -Math.cos(l * RAD) * Math.cos(b * RAD) * d];
worlds.forEach(w => { w.parent = 'voie-lactee'; });

/* Groupe local : 1 million d'années-lumière = 60 unités ; galaxies grossies 2,5 fois */
const group = { id: 'groupe-local', hash: 'groupe-local', name: 'Groupe local', sub: 'Nos galaxies voisines', parent: 'univers', map: true, group: true, dist: 240, ph: .3, th: -.95, pace: 50, light: [1, 1, 1], at: toward(121.2, -21.6, 78),
  bodies: [
    { name: 'Voie lactée', to: 'voie-lactee', enter: 'Entrer dans la galaxie', at: [0, 0, 0], tint: '#ffe0b0', sw: ['#fff3dc', '#8fb0ff'], R: 7.5, disc: { seed: 0, bar: 1, blue: .5, core: 1 }, rot: [0, 0, 0],
      text: 'Notre galaxie. Le Soleil n’est qu’une de ses centaines de milliards d’étoiles.', facts: [['Diamètre', '100 000 années-lumière'], ['Étoiles', '100 à 400 milliards']] },
    { name: 'Andromède', at: toward(121.2, -21.6, 152), tint: '#cdd8ff', sw: ['#fff0d8', '#9db2f0'], R: 11.5, disc: { seed: 31, bar: .25, blue: .25, core: 1.5 }, rot: [1.05, .4, .5],
      text: 'La grande voisine, plus vaste que la nôtre. Elle s’approche de nous à 110 km/s, et les deux galaxies pourraient fusionner un jour.', facts: [['Distance', '2,5 millions d’années-lumière'], ['Étoiles', 'Environ 1 000 milliards'], ['À l’œil nu', 'Visible, par nuit noire']] },
    { name: 'Triangle', at: toward(133.6, -31.3, 164), tint: '#a9c4ff', sw: ['#eaf0ff', '#7f9cf0'], R: 4.8, disc: { seed: 57, bar: 0, blue: 1, core: .3 }, rot: [-.7, .2, .6],
      text: 'La troisième du groupe, riche en jeunes étoiles bleues.', facts: [['Distance', '2,7 millions d’années-lumière'], ['Diamètre', '60 000 années-lumière']] },
    { name: 'Grand Nuage de Magellan', short: 'Grand Nuage', at: toward(280.5, -32.9, 14), tint: '#ffb8c8', sw: ['#ffe6ea', '#8ea6ff'], R: 2.4, blob: 1,
      text: 'Une petite galaxie en orbite autour de la nôtre, visible à l’œil nu depuis l’hémisphère sud.', facts: [['Distance', '160 000 années-lumière'], ['Diamètre', '32 000 années-lumière']] },
    { name: 'Petit Nuage de Magellan', short: 'Petit Nuage', at: toward(302.8, -44.3, 19), tint: '#b8ccff', sw: ['#f0f4ff', '#8ea6ff'], R: 1.5, blob: 1,
      text: 'Le compagnon du Grand Nuage. Un pont de gaz les relie.', facts: [['Distance', '200 000 années-lumière'], ['Diamètre', '19 000 années-lumière']] },
  ].map(d => ({ ...d, dot: true, gal: true, big: 1, thumb: 26 })) };
/* Naines sans fiche : direction et distance (millions d'années-lumière) */
const DWARFS = [[25.3, -18.4, 1.6], [119, -3.3, 2.4], [75.9, -73.6, 3], [129.7, -60.6, 2.4], [226, 49.1, .82], [220, 67, .69], [196.9, 52.4, 2.6], [119.8, -14.3, 2.5], [101, -16, 2.6], [123, -38, 2.5], [237, -65, .47], [287, -83, .29], [86, 34.7, .26], [104.9, 44.8, .22], [21.1, -16.3, 2.9]].map(([l, b, d]) => toward(l, b, d * 60));

/* Univers observable : distances très compressées, 100 unités = 46 milliards d'années-lumière */
const deep = (l, b, gly) => toward(l, b, 100 * (gly / 46) ** .4);
const universe = { id: 'univers', hash: 'univers', name: 'Univers observable', sub: 'Tout ce que nous pouvons voir', map: true, cosmos: true, dist: 305, ph: .3, pace: 50, light: [1, 1, 1],
  bodies: [
    { name: 'Groupe local', to: 'groupe-local', short: 'Chez nous', enter: 'Revenir vers nous', at: [0, 0, 0], tint: '#ffd38a', sw: ['#fff4dc', '#ffb347'],
      text: 'Vous êtes ici. Nous sommes au centre de cette image seulement parce que c’est d’ici que nous regardons.', facts: [['Diamètre visible', '93 milliards d’années-lumière'], ['Galaxies', 'Des centaines de milliards, au moins']] },
    { name: 'Amas de la Vierge', short: 'La Vierge', at: deep(283.8, 74.5, .054), tint: '#ffe0b0', sw: ['#fff', '#e8b878'], text: 'La grande ville la plus proche : plus de mille galaxies tenues ensemble par la gravité.', facts: [['Distance', '54 millions d’années-lumière'], ['Galaxies', '1 300 à 2 000']] },
    { name: 'Amas de Persée', short: 'Persée', at: deep(150.6, -13.3, .24), tint: '#ffb48c', sw: ['#fff', '#e08a5c'], text: 'Baigné dans un gaz à des dizaines de millions de degrés, qui brille en rayons X.', facts: [['Distance', '240 millions d’années-lumière'], ['Galaxies', 'Plus de mille']] },
    { name: 'Grand Attracteur', short: 'Attracteur', at: deep(325.3, -7.3, .22), tint: '#d9b0ff', sw: ['#fff', '#a878e0'], text: 'Une immense concentration de matière qui attire notre galaxie et des milliers d’autres. La Voie lactée nous cache presque tout ce qui s’y trouve.', facts: [['Distance', 'Environ 220 millions d’années-lumière']] },
    { name: 'Grand Mur de Sloan', short: 'Grand Mur', at: deep(316, 62, 1.1), tint: '#a8d0ff', sw: ['#fff', '#6fa4e8'], text: 'Un filament de galaxies si long que la lumière met plus d’un milliard d’années à le parcourir.', facts: [['Distance', 'Environ 1 milliard d’années-lumière'], ['Longueur', '1,4 milliard d’années-lumière']] },
    { name: 'TON 618', at: deep(171, 60, 18.2), tint: '#c8e4ff', sw: ['#fff', '#7fc0ff'], text: 'Un quasar : un trou noir de dizaines de milliards de Soleils, qui brille plus que des galaxies entières.', facts: [['Sa lumière a voyagé', '10,8 milliards d’années']] },
    { name: 'MoM-z14', at: deep(236.7, 12, 33.8), tint: '#ff8a70', sw: ['#ffd0c0', '#e0503c'], text: 'Une des galaxies les plus lointaines connues. On la voit telle qu’elle était 280 millions d’années après le Big Bang.', facts: [['Sa lumière a voyagé', '13,5 milliards d’années'], ['Observée par', 'James Webb']] },
    { name: 'Fond cosmologique', short: 'Le bord', at: deep(75, 8, 45.5), tint: '#ffb070', sw: ['#ffd9a0', '#4a7ad0'], text: 'La plus vieille lumière de l’univers, émise 380 000 ans après le Big Bang. Au-delà, il y a sûrement autre chose, mais sa lumière ne nous est pas parvenue.', facts: [['Sa lumière a voyagé', '13,8 milliards d’années'], ['Température', '−270 °C']] },
  ].map(d => ({ ...d, dot: true, R: 1, big: 1, thumb: 24 })) };

/* Toile cosmique : des nœuds reliés à leurs voisins, des galaxies semées le long des fils */
let web = null;
function cosmic(p, s, i) {
  if (!web) {
    const n = []; while (n.length < 520) { const v = [0, 1, 2].map(() => Math.random() * 2 - 1), l = Math.hypot(...v); if (l < 1) n.push(v.map(x => x * 100)); }
    const e = [];
    n.forEach((a, k) => n.map((b, j) => [Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), j]).sort((x, y) => x[0] - y[0]).slice(1, 5).forEach(([d, j]) => { if (d < 38) e.push([a, n[j], d]); }));
    web = { n, e };
  }
  const node = Math.random() < .26; let x, w;
  if (node) { x = web.n[Math.random() ** 1.6 * web.n.length | 0]; w = 1.5; x = x.map(c => c + gauss() * gauss() * w * 1.6); }
  else { const [a, b] = web.e[Math.random() * web.e.length | 0], t = Math.random(), k = .45 + 1.5 * Math.abs(t - .5); x = a.map((c, j) => c + (b[j] - c) * t + Math.sin(t * Math.PI) * Math.sin(c * 3 + j) * 2.2 + gauss() * k); }
  p[i] = x[0]; p[i + 1] = x[1]; p[i + 2] = x[2]; s[i] = Math.random() ** 8 * (node ? 1 : .6); s[i + 1] = Math.random() * TAU; s[i + 2] = node ? .6 + Math.random() * .4 : Math.random() * .4;
}
function smooth(p, s, i) { const r = Math.abs(gauss()) * 30, z = Math.random() * 2 - 1, a = Math.random() * TAU, q = Math.sqrt(1 - z * z) * r; p[i] = q * Math.cos(a); p[i + 1] = z * r * .7; p[i + 2] = q * Math.sin(a); s[i] = Math.random() ** 8; s[i + 1] = a; s[i + 2] = .6 + Math.random() * .4; }
function blob(p, s, i) { const a = gauss(), b = gauss(); p[i] = a * 34 + b * 8; p[i + 1] = gauss() * 12; p[i + 2] = b * 20; s[i] = Math.random() ** 7; s[i + 1] = Math.random() * TAU; s[i + 2] = Math.random() * .7; }

/* Visite guidée : [monde, astre ou null, commentaire, échelle réelle ?] */
const S = 'systeme-solaire', G = 'voie-lactee', L = 'groupe-local', U = 'univers';
const TOUR = [
  [S, null, 'Voici notre système solaire : huit planètes autour d’une seule étoile.'],
  [S, 'Soleil', 'La lumière du Soleil met huit minutes à nous parvenir. Vous le voyez toujours tel qu’il était il y a huit minutes.'],
  [S, 'Terre', 'La Terre. Tous les humains qui ont existé ont vécu sur ce point bleu ou juste au-dessus.'],
  [S, 'Mars', 'Mars, un désert glacé. Des rivières y coulaient il y a plus de trois milliards d’années.'],
  [S, 'Jupiter', 'Jupiter, la géante. Plus de mille Terres tiendraient à l’intérieur.'],
  [S, 'Europe', 'Autour de Jupiter, Europe cache sous sa glace un océan plus vaste que tous les nôtres réunis.'],
  [S, 'Saturne', 'Saturne et ses anneaux : des milliards de morceaux de glace, du grain de poussière au rocher.'],
  [S, 'Neptune', 'Neptune, la dernière planète. Ici, le Soleil n’est plus qu’une étoile très brillante.'],
  [S, null, 'Jusqu’ici, nous avons triché. Voici les vraies proportions : tout est là, mais tout est devenu invisible.', true],
  [G, null, 'Prenons du recul. La Voie lactée compte au moins cent milliards d’étoiles, et la plupart ont des planètes.'],
  [G, 'TRAPPIST-1', 'À 41 années-lumière, une petite étoile rouge cache une belle surprise.'],
  ['trappist-1', null, 'TRAPPIST-1 : sept mondes de la taille du nôtre, serrés autour de leur étoile.'],
  ['trappist-1', 'TRAPPIST-1 e', 'Sur celui-ci, il pourrait y avoir de l’eau liquide. Son apparence est imaginée : personne ne l’a encore vu.'],
  ['kepler-16', null, 'Kepler-16 : deux soleils qui tournent l’un autour de l’autre, et une planète autour des deux.'],
  ['hr-8799', null, 'HR 8799 : quatre géantes si jeunes qu’elles rougeoient encore. Leur lumière a été photographiée directement.'],
  ['sagittarius-a', 'Sagittarius A*', 'Au centre de la galaxie, un trou noir de quatre millions de Soleils. Il courbe la lumière qui passe près de lui.'],
  [L, null, 'Encore plus loin. La Voie lactée n’est plus qu’une galaxie parmi ses voisines.'],
  [L, 'Andromède', 'La lumière d’Andromède que nous voyons ce soir est partie avant l’apparition de notre espèce.'],
  [U, null, 'L’univers observable. Chaque point est une galaxie, et elles dessinent une immense toile.'],
  [U, 'Fond cosmologique', 'Et voici le bord de ce que l’on peut voir : la lumière la plus ancienne, vieille de 13,8 milliards d’années.'],
  [G, 'Système solaire', 'Et nous voilà de retour. Tout ce que vous connaissez tient dans ce seul point.'],
];

/* Étoiles de la galaxie : bras spiraux, disque, bulbe et barre */
const gauss = () => (Math.random() + Math.random() + Math.random() + Math.random() - 2) * .87, PITCH = .2217;
function star(p, s, i) {
  const u = Math.random(); let x, y, z, warm;
  if (u < .24) { const l = gauss() * 15, c = gauss() * 6.5, a = -27 * RAD; x = Math.sin(a) * l + Math.cos(a) * c; z = Math.cos(a) * l - Math.sin(a) * c; y = gauss() * 4.5; warm = .75 + Math.random() * .25; }
  else {
    const r = Math.min(108, 14 - 26 * Math.log(1 - Math.random() * .97)), arm = Math.random() < .68 ? [0, 2][Math.random() * 2 | 0] : [1, 3][Math.random() * 2 | 0];
    const a = u < .8 ? Math.log(r / 65) / PITCH + arm * Math.PI / 2 + gauss() * (.24 + 2.5 / r) : Math.random() * TAU;
    x = r * Math.sin(a); z = r * Math.cos(a); y = gauss() * 1.7; warm = u < .8 ? Math.random() * .45 : .3 + Math.random() * .6;
  }
  p[i] = x; p[i + 1] = y; p[i + 2] = z; s[i] = Math.pow(Math.random(), 7); s[i + 1] = Math.random() * TAU; s[i + 2] = warm;
}
/* Voisinage du Soleil, un peu plus dense pour qu'on s'y promène */
function local(p, s, i) {
  const a = Math.random() * TAU, r = 46 * Math.sqrt(Math.random());
  p[i] = r * Math.cos(a); p[i + 1] = gauss() * 4.5; p[i + 2] = 50 + r * Math.sin(a); s[i] = Math.pow(Math.random(), 8) * .8; s[i + 1] = Math.random() * TAU; s[i + 2] = Math.random();
}
function nebula(p, s, i) { do star(p, s, i); while (Math.hypot(p[i], p[i + 2]) < 24 || s[i + 2] > .45); p[i + 1] *= .5; s[i] = Math.random(); s[i + 2] = Math.random(); }

const shaders = NOISE => ({
  /* Disque galactique vu de dessus, calculé une fois */
  DISC: `uniform float seed,barK,blue,coreK;varying vec2 vUv;
#define OCT 6
${NOISE}
void main(){
  vec2 q=(vUv-.5)*240.;float x=q.x,z=-q.y;
  vec3 s=vec3(x,z,seed)*.045;float n1=fbm(s+3.),n2=fbm(s*2.6+n1*2.+11.),n3=fbm(s*7.+n2*2.+5.);
  float r=length(q)*(1.+(n1-.47)*.22),a=atan(x,z)+(n2-.47)*.34;
  float ph=4.*(a-log(max(r,1.)/65.)/.2217),major=.5+.5*cos(ph*.5),arm=.5+.5*cos(ph);
  float body=pow(arm,2.2)*mix(.4,1.15,major)+.13;
  body+=.75*exp(-pow((r-52.)/3.5,2.))*exp(-pow(atan(x,z)/.34,2.));
  float env=exp(-r/31.)*smoothstep(104.,60.,r)*smoothstep(8.,26.,r);
  float dust=pow(.5+.5*cos(ph+1.05),5.)*smoothstep(.36,.62,n2)+smoothstep(.56,.72,n3)*.6;
  float ca=cos(.471),sa=sin(.471);vec2 b=vec2(z*ca-x*sa,x*ca+z*sa);
  float bar=exp(-pow(b.x/15.,2.)-pow(b.y/6.,2.)),core=exp(-dot(q,q)/42.);
  vec3 c=mix(vec3(1.,.74,.5),mix(vec3(.72,.7,.85),vec3(.28,.5,1.1),blue),smoothstep(12.,44.,r)*(.45+.55*arm))*body*env*(.12+2.6*n3*n3*(.6+1.1*fbm(s*22.)))*(1.-.9*min(dust,1.))*1.15;
  c+=vec3(1.,.3,.42)*pow(smoothstep(.5,.85,n3),2.)*pow(arm,3.)*env*1.1;
  c+=vec3(1.,.66,.36)*bar*barK*.42*(1.-.45*smoothstep(.45,.7,n2))+vec3(1.,.8,.56)*core*coreK*.9;
  gl_FragColor=vec4(c,1.);
}`,
  LAYER: `uniform sampler2D map;uniform float gain;varying vec2 vUv;varying vec3 vW;
${NOISE.replace(/float fbm[\s\S]*$/, '')}
void main(){
  float n=noise(vW*1.7)*.6+noise(vW*4.3)*.4,near=smoothstep(60.,8.,distance(cameraPosition,vW));
  gl_FragColor=vec4(texture2D(map,vUv).rgb*gain*mix(1.,.3+1.4*n,near)*smoothstep(1.,7.,distance(cameraPosition,vW)),1.);
}`,
  BULGE: `varying vec2 vUv;void main(){float r=length((vUv-.5)*vec2(2.,2.));float f=max(0.,1.-r);gl_FragColor=vec4((vec3(1.,.68,.4)*pow(f,3.)*.32+vec3(1.,.84,.62)*pow(f,14.)*.9),1.);}`,
  STARV: `attribute vec3 seed;uniform float time,dpr,gain;varying vec4 c;void main(){
    vec4 v=modelViewMatrix*vec4(position,1.);float d=max(-v.z,.5);
    c=vec4(mix(vec3(.45,.62,1.),vec3(1.,.66,.36),seed.z),(.1+2.4*seed.x)*(.85+.15*sin(time*1.3+seed.y))*smoothstep(.5,4.,d)*gain);
    gl_PointSize=clamp((26.+110.*seed.x)/d,1.1,5.)*dpr;gl_Position=projectionMatrix*v;}`,
  STARF: `varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c.rgb*c.a*pow(max(1.-d,0.),1.5)*1.7,1.);}`,
  NEBV: `attribute vec3 seed;uniform float dpr;varying vec4 c;void main(){
    vec4 v=modelViewMatrix*vec4(position,1.);float d=max(-v.z,.5);
    c=vec4(seed.z<.45?vec3(1.,.2,.36):vec3(.22,.42,1.),(.035+.05*seed.x)*smoothstep(3.,16.,d));
    gl_PointSize=min((900.+2200.*seed.x)/d,150.)*dpr;gl_Position=projectionMatrix*v;}`,
  NEBF: `varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;float f=max(1.-d,0.);gl_FragColor=vec4(c.rgb*c.a*f*f,1.);}`,
  /* Limite de l'univers observable : infimes différences de température du fond cosmologique */
  EDGE: `varying vec3 vP,vN,vV;
#define OCT 5
${NOISE}
void main(){
  float a=fbm(vP*9.),b=fbm(vP*22.+a*2.),t=smoothstep(.3,.66,a*.6+b*.4);
  vec3 c=mix(vec3(.05,.16,.5),vec3(.95,.42,.12),t)*(.35+.9*abs(t-.5));
  float f=1.-abs(dot(normalize(vN),normalize(vV)));
  gl_FragColor=vec4(c*(.025+.5*pow(f,4.)),1.);}`,
  /* Repère d'un système : une étoile et un fin anneau */
  DOT: `uniform vec3 tint;uniform float hot,hole,time;varying vec2 vUv;void main(){
    float r=length(vUv-.5)*8.;float core=exp(-r*r*7.)*3.*(1.-hole)+exp(-r*1.9)*.55,w=.055;
    float ring=smoothstep(w,0.,abs(r-1.5-.1*sin(time*1.6)))*(.35+hot);
    if(hole>.5)core+=2.5*smoothstep(.2,0.,abs(r-.62));
    gl_FragColor=vec4((tint*(core+ring)+vec3(1.)*exp(-r*r*16.)*3.*(1.-hole))*smoothstep(4.,2.6,r),1.);}`,
  /* Surface d'exoplanète imaginée, calculée une fois par planète */
  BAKE: `uniform vec3 a,b,c;uniform float kind,seed;varying vec2 vUv;
#define OCT 6
${NOISE}
void main(){
  float u=vUv.x*6.2831853,v=(vUv.y-.5)*3.14159265;vec3 d=vec3(-cos(v)*cos(u),sin(v),cos(v)*sin(u)),o=d+seed;
  float n=fbm(o*2.3),m=fbm(o*5.5+n*2.4),f=fbm(o*17.+m);vec3 k;
  if(kind<.5){float y=d.y*3.2+(fbm(vec3(o.x*2.,o.y*7.,o.z*2.)+n)-.47)*.75,g=noise(vec3(y*2.6,seed,1.)),h=noise(vec3(y*8.,seed,4.));
    k=mix(a,b,smoothstep(.25,.75,g));k=mix(k,c,smoothstep(.5,.85,h)*.55);k*=.9+.25*f;}
  else if(kind<1.5){k=mix(a,b,smoothstep(.34,.62,m));k=mix(k,c,smoothstep(.55,.75,n)*.6);k*=.62+.8*f;}
  else if(kind<2.5){k=mix(a,b,smoothstep(.3,.7,m))*(.6+.8*f);float q=1.-abs(2.*fbm(o*3.6+m*1.3)-.94);k=mix(k,c,smoothstep(.9,.985,q)+smoothstep(.62,.72,n)*.9);}
  else if(kind<3.5){float land=smoothstep(.49,.53,n+.12*(f-.47));k=mix(a*(.8+.5*m),b*(.55+.9*f),land);
    k=mix(k,vec3(.93),smoothstep(.76,.86,abs(d.y)+.2*(m-.47)));k=mix(k,c,smoothstep(.47,.72,fbm(o*4.+m*2.6+9.))*.85);}
  else{k=mix(a,b,smoothstep(.3,.6,m))*(.8+.4*f);float q=1.-abs(2.*fbm(o*4.2+n)-.94);k=mix(k,c,smoothstep(.93,1.,q)*.7);}
  gl_FragColor=vec4(clamp(k,0.,1.),1.);
}`,
  /* Lunes peintes d'après leur aspect connu : 0 Io, 1 Europe, 2 Ganymède, 3 Callisto, 4 Titan ; et deux planètes : 5 Uranus, 6 Neptune */
  MOON: `uniform float kind;varying vec2 vUv;
#define OCT 6
${NOISE}
vec3 h3(vec3 p){return vec3(hash(p+1.7),hash(p+31.3),hash(p+57.9));}
/* x : cuvette, y : éclat autour, z : rayons */
vec3 pits(vec3 d,float k,float dens){vec3 p=d*k,o=floor(p),r=vec3(0.);
  for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)for(int l=-1;l<2;l++){vec3 c=o+vec3(i,j,l),h=h3(c);if(h.x>dens)continue;
    vec3 q=normalize(c+.2+.6*h3(c+9.))*k-p;float w=.1+.3*h.y*h.y,x=length(q)/w;
    r.x=max(r.x,smoothstep(1.,.75,x));r.y=max(r.y,exp(-pow((x-1.05)*4.,2.)));r.z=max(r.z,exp(-x*.75)*step(.6,h.z)*(.5+.9*noise(normalize(q)*7.+c)));}
  return r;}
float line(vec3 o,float w){return smoothstep(w,0.,abs(fbm(o)-.47));}
void main(){
  float u=vUv.x*6.2831853,v=(vUv.y-.5)*3.14159265;vec3 d=vec3(-cos(v)*cos(u),sin(v),cos(v)*sin(u)),k;
  float n=fbm(d*2.6+3.),m=fbm(d*6.+n*2.2),f=fbm(d*19.+m*2.);
  if(kind<.5){
    k=mix(vec3(.93,.8,.36),vec3(.97,.92,.68),smoothstep(.4,.62,m));k=mix(k,vec3(.8,.5,.2),smoothstep(.5,.72,n)*.65);
    k=mix(k,vec3(.55,.33,.19),smoothstep(.5,.95,abs(d.y)+.35*(m-.47))*.75);k=mix(k,vec3(.62,.66,.33),smoothstep(.6,.72,fbm(d*4.4+20.))*.6);
    vec3 w=d+.05*(vec3(m,f,n)-.47),a=pits(w,5.,.16),b=pits(w,13.,.2);k=mix(k,vec3(.95,.93,.82),b.y*.35);k=mix(k,vec3(.8,.32,.12),a.z*.75);k=mix(k,vec3(.16,.11,.07),max(a.x*.85,b.x*.75));k*=.72+.56*f;
  }else if(kind<1.5){
    k=mix(vec3(.93,.9,.84),vec3(.78,.67,.54),smoothstep(.42,.66,n));k=mix(k,vec3(.86,.9,.95),smoothstep(.5,.7,fbm(d*3.+40.))*.5);
    vec3 w=d+.05*(vec3(m,f,n)-.47);float l=0.;for(int i=0;i<26;i++){vec3 a=normalize(h3(vec3(float(i)*3.1,2.,7.))-.5);float t=dot(w,a)-(hash(a*9.)-.5)*1.1,q=smoothstep(.35,.65,noise(w*2.4+float(i)*5.));
      l=max(l,q*(smoothstep(.0075,.002,abs(t))*.85));l=max(l,q*.32*smoothstep(.02,.006,abs(t)));}
    k=mix(k,vec3(.55,.29,.17),l*.85);k=mix(k,vec3(.62,.4,.27),line(d*7.+n,.012)*.45);k*=.86+.28*f;
  }else if(kind<2.5){
    float dark=smoothstep(.47,.5,fbm(d*2.1+11.)+.09*(m-.47));k=mix(vec3(.66,.62,.56),vec3(.32,.27,.23),dark);
    float g=sin(dot(d,normalize(h3(floor(d*2.+5.))-.5))*110.+m*7.);k*=1.+.13*g*(1.-dark);k=mix(k,vec3(.84,.85,.87),smoothstep(.76,.95,abs(d.y)+.2*(m-.47))*.55);
    vec3 a=pits(d,6.,.4),b=pits(d,15.,.6);k=mix(k,vec3(.95,.95,.94),clamp(a.z*.85+b.y*.3+a.y*.2,0.,1.));k*=1.-.16*max(a.x,b.x);k*=.72+.56*f;
  }else if(kind<3.5){
    k=mix(vec3(.3,.25,.2),vec3(.42,.36,.29),smoothstep(.35,.62,m));vec3 a=pits(d,5.,.35),b=pits(d,13.,.75),c=pits(d,30.,.85);
    float q=acos(clamp(dot(d,normalize(vec3(.55,.25,.8))),-1.,1.));k=mix(k,vec3(.72,.67,.6),exp(-q*q*22.)*.75+.3*smoothstep(.5,1.,sin(q*62.))*smoothstep(.62,.1,q));
    k=mix(k,vec3(.88,.86,.8),clamp(a.z*.8+b.y*.55+c.y*.6+b.z*.3,0.,1.));k*=1.-.22*max(b.x,c.x);k*=.7+.6*f;
  }else if(kind<4.5){
    k=mix(vec3(.84,.55,.2),vec3(.76,.46,.16),smoothstep(.3,.65,fbm(vec3(d.x*1.2,d.y*3.,d.z*1.2)+n*.5)));k=mix(k,vec3(.6,.37,.16),smoothstep(.55,1.,d.y)*.5);k=mix(k,vec3(.62,.4,.17),smoothstep(.5,.66,m)*smoothstep(.45,.1,abs(d.y))*.4);
  }else if(kind<5.5){
    /* Uranus : presque lisse, bandes à peine visibles, calotte claire au pôle éclairé */
    float y=d.y+.02*(n-.47),s=noise(vec3(y*9.,3.,1.))-.5;k=mix(vec3(.66,.84,.87),vec3(.6,.81,.86),smoothstep(-.2,.4,y))*(1.+.05*s);
    k=mix(k,vec3(.8,.92,.92),smoothstep(.6,.86,y)*.75);k=mix(k,vec3(.86,.94,.95),smoothstep(.985,.94,y)*smoothstep(.62,.72,y)*.18);
    k=mix(k,vec3(.93,.97,.97),smoothstep(.62,.74,fbm(d*vec3(3.,22.,3.)+6.))*.1);k*=.985+.03*f;
  }else{
    /* Neptune : bleu pâle (couleurs corrigées en 2024), bandes discrètes, une tache sombre et des cirrus blancs */
    float y=d.y+.03*(n-.47),s=noise(vec3(y*7.,8.,2.))-.5;k=mix(vec3(.5,.69,.84),vec3(.43,.62,.8),smoothstep(.1,.9,abs(y+.1)))*(1.+.13*s);
    vec2 q=vec2(atan(d.z,d.x)-.6,asin(d.y)+.36)/vec2(.24,.1);float r=length(q+.12*(vec2(m,f)-.47));k*=1.-.26*smoothstep(1.25,.5,r);
    float c=smoothstep(.55,.78,fbm(d*vec3(5.,46.,5.)+n*2.))*(smoothstep(.22,.05,abs(d.y+.52))+smoothstep(.13,.03,abs(d.y-.42))*.8);
    c+=smoothstep(.3,.0,abs(length(q-vec2(0.,.3))-1.15))*smoothstep(.1,-1.1,q.y)*smoothstep(.35,.6,fbm(d*vec3(9.,50.,9.)+3.))*1.3;k=mix(k,vec3(.95,.98,1.),clamp(c,0.,1.)*.75);k*=.97+.06*f;
  }
  gl_FragColor=vec4(clamp(k,0.,1.),1.);
}`,
  /* Trou noir : on suit chaque rayon de lumière, courbé par la gravité, à travers le disque de gaz */
  HOLE: `uniform sampler2D sky;uniform vec3 at;uniform vec4 sun;uniform mat3 inv;uniform float time,unit,fine;varying vec3 vW;
#define OCT 3
${NOISE}
void main(){
  vec3 o=(cameraPosition-at)/unit,d=normalize(vW-cameraPosition),p=o;
  float near=-dot(o,d);vec3 c0=o+d*near;float imp=length(c0);
  float edge=smoothstep(15.5,10.,imp);if(edge<=0.||near<0.)discard;
  p=o+d*max(0.,near-sqrt(max(0.,324.-imp*imp)));
  vec3 h=cross(p,d);float h2=dot(h,h),fall=0.;vec3 col=vec3(0.);float a=1.;
  for(int i=0;i<150;i++){
    float r2=dot(p,p),r=sqrt(r2);
    if(r<1.){fall=1.;break;}if(r>18.5&&dot(p,d)>0.)break;
    float s=clamp(r*(r<4.?.055:.11),.03,1.1)*fine;vec3 q=p;
    d+=-1.5*h2*p/(r2*r2*r)*s;p+=d*s;
    if(q.y*p.y<0.){
      vec3 x=mix(q,p,q.y/(q.y-p.y));float R=length(x);
      if(R>2.7&&R<9.5){
        float w=atan(x.z,x.x),spin=time*3.2/pow(R,1.5);vec2 k=vec2(cos(w+spin),sin(w+spin));
        float n=fbm(vec3(k*R*.9,R*2.2))*.75+noise(vec3(k*2.2,R*7.))*.4;
        float dens=smoothstep(2.7,3.3,R)*smoothstep(9.5,5.,R)*(.25+1.3*n);
        float dop=1.+.62*dot(normalize(vec3(x.z,0.,-x.x)),normalize(d))*-1.*sqrt(3./R);
        vec3 e=mix(vec3(1.,.26,.05),vec3(1.,.72,.4),smoothstep(7.5,2.8,R))*pow(dop,2.6)*1.15*pow(3./R,1.25);
        col+=a*e*dens;a*=1.-clamp(dens*.85,0.,.95);
      }
    }
    if(a<.03)break;
  }
  if(dot(p,p)<60.)fall=1.;
  /* Le Soleil vu à travers la gravité : son image s'étire en arc */
  if(sun.w>0.&&fall<.5&&a>.03){vec3 v=normalize(d),g=(sun.xyz-at)/unit-p;float b=dot(g,v),q=length(g-v*b)/(sun.w/unit);
    if(b>0.){col+=a*(vec3(1.5,.72,.2)*smoothstep(1.,.93,q)*(.6+.5*fbm((g-v*b)*.9))+vec3(1.,.38,.08)*exp(-max(q-1.,0.)*2.6)*.4);a*=smoothstep(.93,1.,q);}}
  if(fall<.5&&a>.03){
    vec3 s=inv*normalize(d);vec2 t=vec2(atan(s.z,-s.x)/6.2831853,1.-acos(clamp(s.y,-1.,1.))/3.14159265);
    vec3 b=texture2D(sky,t).rgb,g=floor(s*70.),z=fract(s*70.)-.5;float k=hash(g+40.);
    b+=vec3(.8,.88,1.)*step(.985,k)*exp(-dot(z,z)*60.)*1.3;col+=a*b;
  }
  gl_FragColor=vec4(col,edge);
}`,
});
return { worlds: [galaxy, ...worlds, group, universe], TOUR, star, local, nebula, cosmic, blob, smooth, DWARFS, shaders };
})();
