/* Système solaire : positions képlériennes (éléments JPL J2000), échelle compressée, rendu three.js en HDR avec bloom */
{
const $ = s => document.querySelector(s), TAU = Math.PI * 2, RAD = Math.PI / 180;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const wrap = a => a - TAU * Math.round(a / TAU);

/* ---------- Données ----------
   R : rayon affiché ; big : grossissement en vue d'ensemble ; day : rotation en heures ; rim : atmosphère
   flat : aplatissement réel aux pôles ; gas : pas de sol, bords assombris ; dust : sol sans air ; turb : nuages qui bougent
   dem : vrai relief, tex/<id>-relief.jpg : [pente maximale de l'image, accentuation] ; à défaut, relief déduit de la couleur (bump)
   tone : correction de couleur (rouge, vert, bleu, saturation) ; dusk : couleur du crépuscule ; air : épaisseur du halo
   el : a (ua), e, inclinaison, longitude moyenne, longitude du périhélie, nœud, degrés par siècle */
const SOL = [
  { id: 'soleil', star: true, mute: true, name: 'Soleil', R: 6, big: 1, thumb: 32, tint: '#ffc067', day: 600, tilt: 7,
    text: 'À lui seul, il pèse 99,86 % de la masse de tout le système solaire.',
    facts: [['Diamètre', '1 392 700 km'], ['Rotation', '25 jours'], ['Surface', '5 500 °C'], ['Âge', '4,6 milliards d’années']] },
  { id: 'mercure', hd: 1, name: 'Mercure', R: .55, big: 2, thumb: 15, tint: '#c9c2b8', day: 1407.6, tilt: 0, bump: .022, dem: [.25, 3.4], dust: 1, rim: [.5, .5, .5, .04],
    text: 'Entre deux levers de Soleil, il s’y écoule deux années entières.',
    facts: [['Diamètre', '4 879 km'], ['Journée', '176 jours'], ['Année', '88 jours'], ['Température', '−180 à 430 °C'], ['Lunes', 'Aucune']],
    el: [.38709927, .20563593, 7.00497902, 252.2503235, 77.45779628, 48.33076593, 149472.67411175] },
  { id: 'venus', name: 'Vénus', R: .95, big: 2, thumb: 21, tint: '#f0cd8c', day: -5832, tilt: 2.6, gas: 1, tone: [1, 1.06, 1.22, .72], air: 1.02, rim: [1, .92, .74, .5],
    text: 'La plus chaude de toutes : son air épais piège la chaleur comme une serre.',
    facts: [['Diamètre', '12 104 km'], ['Journée', '117 jours'], ['Année', '225 jours'], ['Température', '465 °C'], ['Lunes', 'Aucune']],
    el: [.72333566, .00677672, 3.39467605, 181.9790995, 131.60246718, 76.67984255, 58517.81538729] },
  { id: 'terre', hd: 1, name: 'Terre', R: 1, big: 2, thumb: 22, tint: '#8fc3ff', day: 23.93, tilt: 23.4, bump: .01, rim: [.35, .62, 1, .9], aurora: [[.12, 1, .42], [.75, .12, .6], .1, .4],
    text: 'Le seul endroit connu où quelqu’un peut lire cette phrase.',
    facts: [['Diamètre', '12 756 km'], ['Journée', '24 heures'], ['Année', '365,25 jours'], ['Température', '15 °C'], ['Lunes', '1']],
    el: [1.00000261, .01671123, 0, 100.46457166, 102.93768193, 0, 35999.37244981] },
  { id: 'mars', hd: 1, name: 'Mars', R: .7, big: 2, thumb: 18, tint: '#ff9d75', day: 24.62, tilt: 25.2, flat: .0059, bump: .016, dem: [.16, 3.5], tone: [.95, 1.14, 1, .84], dusk: [.42, .56, .8], air: 1.03, rim: [.95, .76, .62, .34],
    text: 'Son volcan Olympus Mons s’élève à environ 22 km, plus de deux fois l’Everest.',
    facts: [['Diamètre', '6 792 km'], ['Journée', '24 h 40'], ['Année', '687 jours'], ['Température', '−63 °C'], ['Lunes', '2']],
    el: [1.52371034, .0933941, 1.84969142, -4.55343205, -23.94362959, 49.55953891, 19140.30268499] },
  { id: 'jupiter', hd: 1, name: 'Jupiter', R: 3.6, big: 1.25, thumb: 32, tint: '#f0c9a0', day: 9.93, tilt: 3.1, flat: .0649, gas: 1, turb: 1, tone: [1.03, 1, .93, 1.12], air: 1.012, rim: [.95, .84, .7, .3], aurora: [[.3, .42, 1], [.75, .25, 1], .055, .3],
    text: 'Sa Grande Tache rouge est une tempête plus large que la Terre.',
    facts: [['Diamètre', '142 984 km'], ['Journée', '9 h 56'], ['Année', '11,9 ans'], ['Température', '−110 °C'], ['Lunes', 'Une centaine']],
    el: [5.202887, .04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909, 3034.74612775] },
  { id: 'saturne', hd: 1, name: 'Saturne', R: 3, big: 1.25, thumb: 25, tint: '#ecd7a8', day: 10.66, tilt: 26.7, flat: .098, gas: 1, turb: .4, tone: [.86, .84, .76, 1.08], air: 1.012, rim: [1, .9, .7, .28], ring: 1, aurora: [[.35, .5, 1], [1, .3, .7], .055, .28],
    text: 'Ses anneaux de glace, larges de 280 000 km, n’ont que quelques dizaines de mètres d’épaisseur.',
    facts: [['Diamètre', '120 536 km'], ['Journée', '10 h 33'], ['Année', '29,4 ans'], ['Température', '−140 °C'], ['Lunes', 'Plus de 270']],
    el: [9.53667594, .05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448, 1222.49362201] },
  { id: 'uranus', name: 'Uranus', R: 1.9, big: 1.6, thumb: 26, tint: '#b2e8ec', day: 17.24, tilt: 97.8, flat: .0229, gas: 1, paint: 5, sw: ['#d3eef0', '#7fb6bd'], air: 1.012, rim: [.7, .93, 1, .35],
    text: 'Elle roule sur le côté : ses pôles vivent 42 ans de jour, puis 42 ans de nuit.',
    facts: [['Diamètre', '51 118 km'], ['Journée', '17 h 14'], ['Année', '84 ans'], ['Température', '−195 °C'], ['Lunes', 'Une trentaine']],
    el: [19.18916464, .04725744, .77263783, 313.23810451, 170.9542763, 74.01692503, 428.48202785] },
  { id: 'neptune', name: 'Neptune', R: 1.85, big: 1.6, thumb: 26, tint: '#9cc3f2', day: 16.11, tilt: 28.3, flat: .0171, gas: 1, tone: [1, 1, 1, .8], paint: 6, sw: ['#b4d6ee', '#5485b8'], air: 1.012, rim: [.55, .76, 1, .4],
    text: 'Les vents les plus rapides du système solaire : jusqu’à 2 000 km/h.',
    facts: [['Diamètre', '49 528 km'], ['Journée', '16 h 06'], ['Année', '165 ans'], ['Température', '−200 °C'], ['Lunes', '16']],
    el: [30.06992276, .00859048, 1.77004347, -55.12002969, 44.96476227, 131.78422574, 218.45945325] },
  /* Grandes lunes. of : planète ; md : distance affichée ; a : distance réelle en km ; P : période en jours */
  { id: 'lune', of: 3, name: 'Lune', R: .2725, km: 1737.4, md: 2.9, a: 384400, P: 27.32, thumb: 15, tint: '#d5d3cf', bump: .03, dem: [.45, 2.6], dust: 1, rim: [0, 0, 0, 0],
    text: 'Elle nous montre toujours la même face. Douze personnes y ont marché.', facts: [['Diamètre', '3 475 km'], ['De la Terre', '384 400 km'], ['Un tour en', '27,3 jours'], ['Température', '−173 à 127 °C']] },
  { id: 'io', of: 5, paint: 0, name: 'Io', R: .32, km: 1821.6, md: 6.3, a: 421700, P: 1.769, thumb: 15, tint: '#f3dc7c', sw: ['#fbeeb0', '#c98f3a'], bump: .006, dust: 1, rim: [1, .9, .5, .06],
    text: 'Le monde le plus volcanique connu : des centaines de volcans, et des panaches hauts de 400 km.', facts: [['Diamètre', '3 643 km'], ['De Jupiter', '421 700 km'], ['Un tour en', '1,8 jour'], ['Température', '−130 °C']] },
  { id: 'europe', of: 5, paint: 1, name: 'Europe', R: .29, km: 1560.8, md: 7.9, a: 671000, P: 3.551, thumb: 14, tint: '#e9ddcb', sw: ['#fffaf0', '#b08a68'], bump: .01, dust: 1, rim: [.7, .85, 1, .06],
    text: 'Sous sa croûte de glace fissurée se cache un océan salé. Un des meilleurs endroits où chercher la vie.', facts: [['Diamètre', '3 122 km'], ['De Jupiter', '671 000 km'], ['Un tour en', '3,6 jours'], ['Température', '−160 °C']] },
  { id: 'ganymede', of: 5, paint: 2, name: 'Ganymède', R: .46, km: 2634.1, md: 10, a: 1070400, P: 7.155, thumb: 19, tint: '#cfc4b4', sw: ['#d8d0c4', '#6e6154'], bump: .009, dust: 1, rim: [.7, .8, 1, .04],
    text: 'La plus grande lune du système solaire. Elle dépasse même la planète Mercure.', facts: [['Diamètre', '5 268 km'], ['De Jupiter', '1,07 million de km'], ['Un tour en', '7,2 jours'], ['Température', '−160 °C']] },
  { id: 'callisto', of: 5, paint: 3, name: 'Callisto', R: .42, km: 2410.3, md: 12.6, a: 1882700, P: 16.69, thumb: 18, tint: '#b5a48e', sw: ['#a8977f', '#4a3d31'], bump: .013, dust: 1, rim: [.7, .7, .7, .03],
    text: 'La surface la plus criblée de cratères du système solaire, presque inchangée depuis 4 milliards d’années.', facts: [['Diamètre', '4 821 km'], ['De Jupiter', '1,88 million de km'], ['Un tour en', '16,7 jours'], ['Température', '−140 °C']] },
  { id: 'titan', of: 6, paint: 4, name: 'Titan', R: .45, km: 2574.7, md: 10.5, a: 1221870, P: 15.95, thumb: 19, tint: '#f0b45a', sw: ['#f5c069', '#a8641c'], gas: 1, rim: [1, .72, .34, .75],
    text: 'La seule lune avec une atmosphère épaisse. Il y pleut du méthane, qui remplit des lacs.', facts: [['Diamètre', '5 149 km'], ['De Saturne', '1,22 million de km'], ['Un tour en', '16 jours'], ['Température', '−179 °C']] },
];
SOL.forEach(b => { if (b.of != null) Object.assign(b, { big: 1, day: 24, tilt: 0 }); });
/* Rayons réels en km, dans l'ordre de SOL ; en échelle réelle, 1 ua = AU unités */
[696350, 2439.7, 6051.8, 6378, 3396, 71492, 60268, 25559, 24764].forEach((km, i) => { SOL[i].km = km; });
const AU = 3.61, KM = AU / 149597870.7;
const EARTH = 3, THE = { Terre: 'la Terre', Lune: 'la Lune', Soleil: 'le Soleil' }, the = n => THE[n] || n, J2000 = Date.UTC(2000, 0, 1, 12), DAY = 864e5;
const nowDays = () => (Date.now() - J2000) / DAY;

/* ---------- Mécanique céleste ---------- */
/* Position héliocentrique (ua, repère écliptique) pour une anomalie moyenne M */
function kepler(el, M, out) {
  const [a, e, i, , peri, node] = el;
  M = wrap(M);
  let E = M + e * (e > .5 ? .85 * Math.sign(M) : Math.sin(M)); // orbites très allongées des comètes : autre départ, plus d'étapes
  for (let k = e > .5 ? 12 : 5; k; k--) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  const x = a * (Math.cos(E) - e), y = a * Math.sqrt(1 - e * e) * Math.sin(E);
  const w = (peri - node) * RAD, O = node * RAD, I = i * RAD;
  const u = x * Math.cos(w) - y * Math.sin(w), v = x * Math.sin(w) + y * Math.cos(w);
  out.x = u * Math.cos(O) - v * Math.cos(I) * Math.sin(O);
  out.y = u * Math.sin(O) + v * Math.cos(I) * Math.cos(O);
  out.z = v * Math.sin(I);
  return out;
}
const meanAnomaly = (el, t) => (el[3] - el[4] + el[6] * t / 36525) * RAD;
/* Longitude de la Lune vue de la Terre (radians) : ses principales inégalités, juste à moins d'un demi-degré de 1800 à 2100 */
function moonLon(t) {
  const s = (a, w) => Math.sin((a + w * t) * RAD);
  return (218.316 + 13.1763578 * t + 6.289 * s(134.963, 13.064993) + 1.274 * s(100.737, 11.316505) + .658 * s(235.7, 24.381498) + .214 * s(269.926, 26.129986) - .186 * s(357.529, .98560028) - .114 * s(186.544, 26.4587)) * RAD;
}
/* Années où toutes les planètes sont justes à un demi-degré près (comparé aux éphémérides DE405 de la NASA) */
const SURE = [1800, 2100];
/* Distances compressées : la direction est conservée, le rayon devient 26·r^0,42 */
const squash = r => 26 * Math.pow(r, .42);
function toScene(p, v, w) {
  const r = Math.hypot(p.x, p.y, p.z), k = Math.exp(mix(Math.log(w.k * Math.pow(r, w.p)), Math.log(r * AU), w.real || 0)) / r;
  return v.set(p.x * k, p.z * k, -p.y * k);
}

/* ---------- Chargement des textures ---------- */
const NAMES = ['soleil', 'mercure', 'venus', 'terre', 'nuit', 'mer', 'nuages', 'lune', 'mars', 'jupiter', 'saturne', 'anneaux'];
let done = 0;
async function loadImage(name) {
  const path = `tex/${name}.${name === 'anneaux' ? 'png' : 'jpg'}`;
  let src = path;
  try { const r = await fetch(path); if (r.ok) src = URL.createObjectURL(await r.blob()); } catch { /* repli : chargement direct */ }
  const img = new Image();
  await new Promise((ok, no) => { img.onload = ok; img.onerror = () => no(new Error(path)); img.src = src; });
  $('#load i').style.width = `${++done / NAMES.length * 100}%`;
  return [name, img];
}
const fail = msg => { $('#load').classList.remove('off'); $('#load').textContent = msg; };

if (!self.THREE || !self.VOIE || !self.LIFE || !self.MESSIER) fail('Le moteur 3D n’a pas pu se charger. Vérifiez votre connexion, puis rechargez la page.');
else Promise.all(NAMES.map(loadImage)).then(l => start(Object.fromEntries(l))).catch(e => {
  console.error(e);
  fail(/WebGL/i.test(e.message) ? 'La 3D (WebGL) est désactivée dans ce navigateur. Activez-la, puis rechargez la page.' : 'Le chargement a échoué. Rechargez la page pour réessayer.');
});

/* ---------- Shaders ---------- */
const VERT = `varying vec2 vUv;varying vec3 vN,vW,vP,vV,vO,vS;
void main(){vUv=uv;vP=position;mat3 m=mat3(modelMatrix);vO=m*position;vS=vO/length(m[0]);
  vN=normalize(m*(normal/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2])))); // juste aussi pour une planète aplatie
  vW=(modelMatrix*vec4(position,1.)).xyz;
  vec4 v=modelViewMatrix*vec4(position,1.);vV=-(v.xyz*mat3(viewMatrix));gl_Position=projectionMatrix*v;}`;
/* Tout est calculé en lumière linéaire HDR ; le passage à l'écran se fait dans FINAL */
const COLOR = `vec3 lin(vec3 c){return pow(c,vec3(2.2));}`;
/* Un seul pixel sans valeur valable (NaN) deviendrait un point noir, et le bloom en ferait une grosse tache blanche : on l'éteint */
const SAFE = 'vec3 safe(vec3 c){return any(isnan(c))?vec3(0.):min(c,vec3(1000.));}';
/* wave : une onde entre 0 et 1. Sans la limite, l'arrondi de certaines cartes graphiques descend juste sous 0, et pow() n'y est pas défini */
const NOISE = `${SAFE}
float wave(float a){return clamp(.5+.5*cos(a),0.,1.);}
float hash(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
  return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
    mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<OCT;i++){s+=a*noise(p);p=p*2.03+7.1;a*=.5;}return s;}`;
const PLANET = `uniform sampler2D map;uniform vec4 rim,tone;uniform vec3 star,dusk;uniform float amb,bump,lit,heat;varying vec2 vUv;varying vec3 vN,vW,vV,vP,vO,vS;
#ifdef EARTH
uniform sampler2D night,sea,clouds;uniform vec3 hit;uniform vec4 nova;uniform float drift,age,ash,cook,ice,rain,tick,outage;
#define OCT 4
${NOISE}
#endif
#ifdef RING
uniform sampler2D ring;uniform vec3 axis;
#endif
#ifdef DEM
uniform sampler2D dem;uniform float steep;uniform mat4 modelMatrix;
#endif
#ifdef TURB
uniform float turb,fine,time;
#define OCT 4
${NOISE}
#endif
#ifdef OCC
uniform vec4 occ[OCC];
#endif
${COLOR}
void main(){
  vec3 N=normalize(vN),L=normalize(-vW),V=normalize(vV),G=N;
  #ifdef BUMP
  float guess=bump;
  #ifdef DEM
  /* Vraies pentes (rouge : vers l'est, vert : vers le nord), accentuées. Bleu : 1 une fois la carte arrivée ; la couleur n'ajoute alors que le grain fin */
  vec3 dem3=texture2D(dem,vUv).rgb;guess*=1.-.75*dem3.b;
  #endif
  /* Relief déduit de la luminosité de la texture : il accroche la lumière près du terminateur */
  vec2 dx=dFdx(vUv),dy=dFdy(vUv);float h=dot(texture2D(map,vUv).rgb,vec3(.333));
  vec2 dh=vec2(dot(texture2D(map,vUv+dx).rgb,vec3(.333))-h,dot(texture2D(map,vUv+dy).rgb,vec3(.333))-h)*guess;
  #ifdef EARTH
  dh*=1.-texture2D(sea,vUv).r;
  #endif
  vec3 sx=-dFdx(vV),sy=-dFdy(vV),a1=cross(sy,N),a2=cross(N,sx);float dt=dot(sx,a1);
  N=normalize(abs(dt)*N-sign(dt)*(dh.x*a1+dh.y*a2));
  #ifdef DEM
  vec3 up=normalize(vP),east=normalize(vec3(up.z,1e-5,-up.x));vec2 slope=(dem3.rg-.5)*2.*steep*dem3.b*smoothstep(1.,.985,abs(up.y));
  N=normalize(N-mat3(modelMatrix)*(east*slope.x+cross(up,east)*slope.y)/length(modelMatrix[0]));
  #endif
  #endif
  float nl=dot(N,L),day=smoothstep(-.1,.3,nl),sun=max(nl,0.);
  #ifdef DEM
  sun*=smoothstep(-.09,.09,dot(G,L)); // passé l'horizon du Soleil, seuls les sommets proches restent éclairés
  #endif
  vec2 at=vUv;float grain=1.;
  #ifdef TURB
  /* Nuages : la carte ondule doucement et reçoit, de près, des filets plus fins que ses propres pixels */
  if(fine>.5){vec3 q=normalize(vP);float px=fwidth(vP.x)+fwidth(vP.y)+fwidth(vP.z),n1=noise(q*vec3(11.,34.,11.)+vec3(0.,time,0.)),n2=noise(q*vec3(11.,34.,11.)+vec3(40.,-time,9.));
    at+=vec2(n1-.5,(n2-.5)*.4)*.0045*turb;vec3 w=vec3(n1,n2,n1)*5.;
    grain+=((noise(q*vec3(42.,190.,42.)+w)-.5)*.34*clamp(1.6-px*70.,0.,1.)+(noise(q*vec3(105.,430.,105.)+w*2.5)-.5)*.3*clamp(1.4-px*170.,0.,1.))*turb;}
  #endif
  vec3 base=lin(texture2D(map,at).rgb)*grain,c;
  #ifdef SPOT
  /* La Grande Tache est plus rouge que sur la carte */
  vec2 e=(at-vec2(.367,.39))/vec2(.03,.034);base*=mix(vec3(1.),vec3(1.06,.72,.54),smoothstep(1.15,.2,length(e)));
  #endif
  base=max(mix(vec3(dot(base,vec3(.3,.59,.11))),base,tone.a),0.)*tone.rgb;
  float shade=1.;
  #ifdef OCC
  /* Éclipses : ombre des lunes sur leur planète, et de la planète sur ses lunes */
  for(int i=0;i<OCC;i++){vec3 o=occ[i].xyz-vO;float a=dot(o,L);if(a>0.)shade*=smoothstep(.86,1.1,length(o-L*a)/max(occ[i].w,1e-9));}
  #if OCC==1
  shade=mix(.14,1.,shade); // une lune éclipsée reste devinable
  #endif
  #endif
  #ifdef RING
  float d=dot(L,axis),t=-dot(vS,axis)/d;
  if(t>0.){float q=(length(vS+L*t)-1.236)/1.091;if(q>0.&&q<1.)shade*=1.-.8*texture2D(ring,vec2(q,.5)).a;}
  #endif
  #ifdef EARTH
  float cl=texture2D(clouds,vUv+vec2(drift,0.)).r,sh=texture2D(clouds,vUv+vec2(drift+.0022,-.001)).r;
  float water=texture2D(sea,vUv).r;
  base*=1.7;
  vec3 q=normalize(vP),glow=vec3(0.);float frost=0.,dry=0.;
  /* Catastrophes : gel, océans évaporés et roche fondue, impact, pluie de débris */
  if(ice>0.){frost=smoothstep(-.12,.12,abs(q.y)+.3*(fbm(q*5.)-.47)-1.12+ice*1.35);base=mix(base,vec3(.62,.8,1.)*(.7+.5*fbm(q*14.)),frost*.88);water*=1.-frost;}
  if(cook>0.){float e=fbm(q*3.4),v=1.-abs(2.*fbm(q*6.+e*2.)-.94);dry=smoothstep(0.,.35,cook);
    base=mix(base,vec3(.42,.22,.11)*(.4+1.2*fbm(q*9.)),dry*(.35+.65*water));base*=1.-.75*smoothstep(.3,.8,cook);water*=1.-dry;
    glow+=mix(vec3(1.5,.2,.02),vec3(3.6,1.5,.35),smoothstep(.93,1.02,v))*smoothstep(1.5-cook*.72,1.72-cook*.72,v+.45*smoothstep(.4,.7,e))*1.05;}
  if(age>=0.){float a=acos(clamp(dot(q,hit),-1.,1.)),front=age*.42,e=fbm(q*8.),past=max(0.,front-a)/.42,on=smoothstep(front+.02,front-.12,a),burn=exp(-past*.28)*on;
    base*=1.-.72*on;water*=1.-on;
    glow+=mix(vec3(1.3,.16,.02),vec3(3.2,1.3,.3),smoothstep(.45,.7,e))*burn*smoothstep(.34,.66,e+burn*.12)*.62;
    glow+=vec3(3.,1.9,1.)*exp(-pow((a-front)*20.,2.))*exp(-age*.24)*1.6;
    glow+=vec3(3.8,1.35,.3)*exp(-a*a*70.)*exp(-age*.07)*(.35+1.3*e);}
  if(rain>0.){for(float i=0.;i<2.;i++){vec3 p=q*(24.+i*17.),o=floor(p);float t=tick*.9+hash(o+i*7.)*9.,z=hash(o+floor(t)*3.7+i);
    float s=step(1.-.2*rain,z)*smoothstep(.45,.0,length(fract(p)-.5))*exp(-fract(t)*4.);glow+=vec3(3.6,1.6,.55)*s*exp(-q.y*q.y*9.)*4.;}}
  c=base*(1.-.45*sh);
  c+=water*pow(max(dot(reflect(-L,N),V),0.),85.)*vec3(1.,.82,.6)*.3*(1.-cl);
  cl*=1.-dry;c=mix(c,mix(vec3(.95),vec3(.3,.22,.17),ash),cl*.92);
  if(ash>0.)c=mix(c,vec3(.1,.07,.052)*(.4+1.3*fbm(q*4.+vec3(tick*.02))),ash*.88);
  c*=(sun*1.25+amb+.015)*mix(mix(vec3(1.,.5,.25),vec3(1.),amb*4.),vec3(1.),smoothstep(0.,.35,nl))*lit;
  c+=base*vec3(.5,.7,1.)*(1.-lit)*.11*(.25+.75*max(dot(N,V),0.));
  vec3 n=texture2D(night,vUv).rgb;
  if(outage>0.){float z=fbm(q*7.+3.),w=.5+.5*sin(tick*23.+z*90.);n*=1.9*smoothstep(outage-.02,outage+.02,z-.05*w*step(z,outage+.05));} // pannes : région par région, en vacillant
  c+=pow(max(n.r-.2,0.)*1.5,1.5)*vec3(1.5,.92,.45)*(1.-day*lit)*(1.-cl*.7)*(1.-frost*ice)*(1.-dry)*(1.-ash)*(age<0.?1.:0.)*(1.-.8*rain)*(1.+.5*(1.-lit));
  c+=glow*(1.-.75*ash);
  /* Seconde source de lumière, très lointaine : la supernova */
  if(nova.w>0.){float k=dot(N,nova.xyz);c+=(mix(base,vec3(.9),cl*.8)*max(k,0.)*.5+water*pow(max(dot(reflect(-nova.xyz,N),V),0.),60.)*(1.-cl)+vec3(.45,.65,1.)*pow(1.-clamp(dot(G,V),0.,1.),4.)*smoothstep(-.15,.4,k))*vec3(.72,.86,1.15)*nova.w;}
  #else
  float mu=max(dot(G,V),0.);
  #ifdef DUST
  /* Sol poudreux sans air : le disque reste clair jusqu'au bord, comme la pleine Lune */
  float mu0=max(dot(G,L),0.);sun*=mix(1.,2./(mu0+mu+.08),.42);
  #endif
  #ifdef GAS
  /* Brume au-dessus des nuages : le disque s'assombrit vers le bord */
  sun*=.42+.62*sqrt(mu);
  #endif
  c=base*(sun*1.3*shade+amb)*star*lit;
  c+=base*star*vec3(.5,.7,1.)*(1.-lit)*.16*(.25+.75*max(dot(N,V),0.));
  if(heat>0.)c+=mix(vec3(1.6,.22,.03),vec3(3.2,1.3,.4),heat*.5)*heat*pow(clamp(1.15-dot(base,vec3(.7)),0.,1.),2.5);
  #endif
  #ifdef LAVA
  c+=base*smoothstep(.22,.6,base.r-base.b)*2.6;
  #endif
  float f=pow(1.-clamp(dot(G,V),0.,1.),3.),gd=dot(G,L);
  vec3 air=mix(dusk,rim.rgb,smoothstep(-.1,.22,gd));
  #ifdef GAS
  f*=.3;
  #endif
  c+=air*f*rim.a*smoothstep(-.1,.45,gd)*1.25*lit*shade;
  gl_FragColor=vec4(c,1.);
}`;
const HALO = `uniform vec4 rim;uniform vec3 dusk;uniform float lit,top;varying vec3 vN,vW,vV;
void main(){vec3 N=normalize(vN),V=normalize(vV);
  float d=dot(N,normalize(-vW)),f=pow(clamp(-dot(N,V)*top,0.,1.),3.2),l=smoothstep(-.15,.6,d);
  gl_FragColor=vec4(mix(dusk,rim.rgb,smoothstep(-.1,.22,d)),f*l*rim.a*.6*lit);}`;
const RINGS = `uniform sampler2D ring;uniform vec3 axis;uniform float R,lit,flat_;varying vec3 vW,vV,vO;
${COLOR}
float line(float x){float i=floor(x),f=x-i;return mix(fract(sin(i*12.9898)*43758.5453),fract(sin((i+1.)*12.9898)*43758.5453),f*f*(3.-2.*f));}
void main(){
  float q=(length(vO)/R-1.236)/1.091;if(q<0.||q>1.)discard;
  vec4 t=texture2D(ring,vec2(q,.5));
  /* De près, des sillons plus fins que ceux de l'image */
  float px=fwidth(q),g=(line(q*420.)-.5)*clamp(1.5-px*420.,0.,1.)+(line(q*1500.)-.5)*clamp(1.5-px*1500.,0.,1.);
  float thick=clamp(t.a*(1.+.45*g),0.,.985);
  vec3 L=normalize(-vW),V=normalize(vV);float dl=dot(L,axis),dv=dot(V,axis);
  /* Ombre de Saturne, aplatie elle aussi */
  vec3 S=normalize(L+axis*dl*(1./(1.-flat_)-1.)),o=-vO;float a=dot(o,S),b=length(o-S*a)/R;
  float shade=a>0.?mix(.012,1.,smoothstep(.985,1.012,b)):1.;
  /* Face éclairée : la glace réfléchit. Face à l'ombre : la lumière traverse les parties fines, les plus denses restent sombres */
  float through=dl*dv>0.?1.:.12+1.5*thick*(1.-thick);
  float back=pow(max(dot(-V,L),0.),6.); // à contre-jour, la poussière s'illumine
  vec3 c=lin(t.rgb)*vec3(1.98,1.8,1.55)*(1.+.7*g)*(through+back*(1.-thick)*1.6);
  float seen=1.-pow(1.-thick,1./max(abs(dv),.3)); // vus par la tranche, ils paraissent plus denses
  gl_FragColor=vec4(c*lit*shade,seen);
}`;
const SUN = `uniform sampler2D map;uniform vec4 hue;uniform float time,power;varying vec2 vUv;varying vec3 vN,vW,vP,vV;
#define OCT 4
${NOISE}
void main(){
  vec3 q=vP*3.2;float t=time*.05;
  float warp=fbm(q+vec3(0.,t,t));
  float big=fbm(q*1.4+warp*2.2-vec3(t,0.,0.)),fine=noise(vP*26.+warp*5.+vec3(0.,t*4.,0.)),px=fwidth(vP.x)+fwidth(vP.y);
  fine+=(noise(vP*70.+warp*14.+t*3.)-.5)*.9*clamp(1.-px*50.,0.,1.)+(noise(vP*190.+warp*30.-t*5.)-.5)*.8*clamp(1.-px*130.,0.,1.);
  float spot=dot(texture2D(map,vUv+(warp-.5)*.02).rgb,vec3(.5,.4,.1));
  float h=big*.55+fine*.2+spot*.55;
  float m=clamp(dot(normalize(vN),normalize(vV)),0.,1.);
  vec3 c=mix(vec3(.62,.07,.004),vec3(1.5,.42,.05),smoothstep(.38,.72,h));
  c=mix(c,vec3(3.1,1.75,.6),smoothstep(.72,1.05,h));
  c*=.72+.5*m;
  c+=vec3(1.6,.42,.06)*pow(1.-m,3.);
  c=mix(c,dot(c,vec3(.4,.4,.2))*hue.rgb,hue.a);
  gl_FragColor=vec4(c*.5*power,1.);
}`;
/* Couronne : halo et filaments qui ondulent, sur un plan toujours face caméra */
const CORONA = `uniform float time,power;uniform vec4 hue;varying vec2 vUv;
#define OCT 4
${NOISE}
void main(){
  vec2 p=(vUv-.5)*2.*8.;float r=length(p);if(r>8.)discard;
  vec2 d=p/max(r,.001);
  float ray=fbm(vec3(d*2.6,r*.35-time*.07)),thin=noise(vec3(d*9.,r*.5-time*.12));
  float k=max(r-.97,0.),fade=smoothstep(8.,3.,r);
  float inner=exp(-k*5.5)*(.7+.9*ray),outer=exp(-k*1.05)*(.12+.62*pow(ray,2.)*(.6+.7*thin)),wide=.05/(1.+k*k*1.6);
  vec3 c=vec3(1.7,.62,.14)*inner+vec3(1.,.36,.09)*outer*.75+vec3(1.,.42,.16)*wide;
  c=mix(c,dot(c,vec3(.6,.4,.1))*hue.rgb,hue.a);
  gl_FragColor=vec4(c*fade*.55*power,1.);
}`;
/* Voie lactée, calculée une seule fois au démarrage */
const GALAXY = `varying vec2 vUv;
#define OCT 6
${NOISE}
void main(){
  float a=vUv.x*6.2831853,b=(vUv.y-.5)*3.14159265;vec3 d=vec3(cos(b)*cos(a),sin(b),cos(b)*sin(a));
  float w=fbm(d*2.4+3.)-.5,y=d.y+w*.16,core=exp(-(pow(acos(clamp(d.x,-1.,1.)),2.))*1.1);
  float band=exp(-y*y*(26.-14.*core)),cloud=fbm(d*5.+w*2.);
  float dust=smoothstep(.36,.66,fbm(d*vec3(6.,11.,6.)+9.+w*3.))*exp(-y*y*110.);
  float glow=band*(.25+1.5*cloud*cloud)*(.45+1.5*core)*(1.-.85*dust);
  vec3 c=mix(vec3(.3,.42,.75),vec3(1.,.72,.5),clamp(core*1.1+cloud*.25-.1,0.,1.))*glow*.2;
  c+=vec3(.5,.12,.22)*pow(max(fbm(d*3.6+21.)-.5,0.),2.)*band*1.1;
  c+=vec3(.12,.2,.42)*pow(fbm(d*1.7+40.),3.)*.06;
  gl_FragColor=vec4(c,1.);
}`;
const QUAD = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const DOWN = `${SAFE}
uniform sampler2D map;uniform vec2 px;uniform float first;varying vec2 vUv;
vec3 s(float x,float y){vec3 c=min(safe(texture2D(map,vUv+px*vec2(x,y)).rgb),vec3(12.));return first>.5?c*smoothstep(.55,1.5,max(c.r,max(c.g,c.b))):c;}
void main(){gl_FragColor=vec4(s(0.,0.)*.25+(s(-1.,-1.)+s(1.,-1.)+s(-1.,1.)+s(1.,1.))*.125+(s(-2.,0.)+s(2.,0.)+s(0.,2.)+s(0.,-2.))*.0625,1.);}`;
const UP = `uniform sampler2D map;uniform vec2 px;varying vec2 vUv;
vec3 s(float x,float y){return texture2D(map,vUv+px*vec2(x,y)).rgb;}
void main(){gl_FragColor=vec4((s(0.,0.)*4.+(s(-1.,0.)+s(1.,0.)+s(0.,1.)+s(0.,-1.))*2.+s(-1.,-1.)+s(1.,-1.)+s(-1.,1.)+s(1.,1.))/16.,1.);}`;
/* Mélange du bloom, vignettage, courbe filmique, gamma, tramage contre les bandes */
const FINAL = `${SAFE}
uniform sampler2D map,bloom;uniform float time,warp,gloom,flash;varying vec2 vUv;
void main(){
  vec2 v=vUv-.5;vec3 c=vec3(0.);
  if(warp>.002){float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
    for(int i=0;i<14;i++)c+=safe(texture2D(map,.5+v*(1.-(float(i)+j)/14.*warp*.55)).rgb)/14.;}
  else c=safe(texture2D(map,vUv).rgb);
  c=(c+texture2D(bloom,vUv).rgb*.2+vec3(1.,.93,.82)*flash)*gloom;
  c*=1.-dot(v,v)*.55;
  c=clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.);
  c=pow(c,vec3(.4545));
  c+=(fract(sin(dot(gl_FragCoord.xy+time,vec2(12.9898,78.233)))*43758.5453)-.5)/200.;
  gl_FragColor=vec4(c,1.);
}`;

/* ---------- Scène ---------- */
function start(img) {
  const canvas = $('#scene');
  const gl = new THREE.WebGLRenderer({ canvas, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
  gl.outputColorSpace = THREE.LinearSRGBColorSpace; // les shaders gèrent eux-mêmes le gamma
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(40, 1, .1, 4000);
  const sheets = {}, tex = n => {
    if (sheets[n]) return sheets[n];
    const t = sheets[n] = new THREE.Texture(img[n]);
    t.wrapS = THREE.RepeatWrapping; t.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy()); t.needsUpdate = true;
    return t;
  };
  const mat = (frag, uniforms, extra = {}) => new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: frag,
    uniforms: Object.fromEntries(Object.entries(uniforms).map(([k, value]) => [k, { value }])), ...extra,
  });
  const ball = new THREE.SphereGeometry(1, 96, 64), pebble = new THREE.SphereGeometry(1, 40, 26), add = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };

  /* Passes plein écran */
  const lens = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false;
  const pass = (frag, uniforms, extra = {}) => Object.assign(mat(frag, uniforms, { depthTest: false, depthWrite: false, ...extra }), { vertexShader: QUAD });
  const buffer = (w, h, o = {}) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false, ...o });
  const blit = (m, to, clear = true) => { quad.material = m; gl.autoClear = clear; gl.setRenderTarget(to); gl.render(quad, lens); gl.autoClear = true; };
  const down = pass(DOWN, { map: null, px: new THREE.Vector2(), first: 0 }), upp = pass(UP, { map: null, px: new THREE.Vector2() }, { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor });
  const final = pass(FINAL, { map: null, bloom: null, time: 0, warp: 0, gloom: 1, flash: 0 });
  /* Grandes lueurs floues : dessinées à part en basse définition, puis étirées sur l'image. L'œil n'y perd rien, le téléphone y gagne beaucoup */
  const soft = { scene: new THREE.Scene(), to: null, px: { value: 1 }, cap: { value: 45 } };
  const veil = new THREE.Mesh(quad.geometry, pass('uniform sampler2D map;varying vec2 vUv;void main(){gl_FragColor=vec4(texture2D(map,vUv).rgb,1.);}', { map: null }, add));
  veil.frustumCulled = veil.visible = false; veil.renderOrder = 2; scene.add(veil);
  let hdr = null, mips = [];
  function buffers(w, h, samples) {
    [hdr, soft.to, ...mips].forEach(b => b?.dispose());
    hdr = buffer(w, h, { depthBuffer: true, samples }); mips = [];
    const k = Math.min(.5, 360 / H); soft.to = buffer(Math.ceil(W * k), Math.ceil(H * k)); veil.material.uniforms.map.value = soft.to.texture;
    soft.px.value = soft.to.height / (2 * Math.tan(20 * RAD)); soft.cap.value = 90 * k / Math.min(devicePixelRatio || 1, 2);
    for (let i = 0; i < 6; i++) { w = Math.max(2, w >> 1); h = Math.max(2, h >> 1); mips.push(buffer(w, h)); }
  }
  function draw() {
    veil.visible = soft.scene.children.some(m => m.visible);
    if (veil.visible) { gl.setRenderTarget(soft.to); gl.render(soft.scene, camera); }
    gl.setRenderTarget(hdr); gl.render(scene, camera);
    mips.forEach((m, i) => { const src = i ? mips[i - 1] : hdr; down.uniforms.map.value = src.texture; down.uniforms.px.value.set(1 / src.width, 1 / src.height); down.uniforms.first.value = i ? 0 : 1; blit(down, m); });
    for (let i = mips.length - 1; i; i--) { upp.uniforms.map.value = mips[i].texture; upp.uniforms.px.value.set(1 / mips[i].width, 1 / mips[i].height); blit(upp, mips[i - 1], false); }
    final.uniforms.map.value = hdr.texture; final.uniforms.bloom.value = mips[0].texture; final.uniforms.time.value = clock % 7; blit(final, null);
  }

  /* Ciel : Voie lactée + étoiles, plus denses dans son plan */
  const galaxy = buffer(2048, 1024, { wrapS: THREE.RepeatWrapping }), tiltSky = new THREE.Euler(1.02, .5, .35);
  blit(pass(GALAXY, {}), galaxy);
  const sky = new THREE.Mesh(ball, mat('uniform sampler2D map;varying vec2 vUv;void main(){gl_FragColor=vec4(texture2D(map,vUv).rgb,1.);}',
    { map: galaxy.texture }, { side: THREE.BackSide, depthWrite: false, depthTest: false }));
  sky.scale.setScalar(2000); sky.rotation.copy(tiltSky); sky.renderOrder = -2; scene.add(sky);

  const FX = { px: { value: 1 }, flash: 0, shake: 0, blur: 0, dark: 0 };
  const DPR = { value: 1 }, FINE = { value: 1 }, CLOSE = { value: 1 }, WIND = { value: 0 }; // DPR : pixels par point ; FINE : longueur des pas le long d'un rayon de lumière ; CLOSE : détails fins des nuages ; WIND : temps des nuages
  const clouds = [], REAL = { value: 0 }; // REAL : 0 = échelle adaptée, 1 = échelle réelle
  const STRETCH = `uniform float real;float stretch(float r){return exp(mix(log(r),log(${AU.toFixed(3)}*pow(r/26.,${(1 / .42).toFixed(5)})),real));}`;
  const cloud = (n, fill, vert, frag, parent = scene) => {
    const p = new Float32Array(n * 3), s = new Float32Array(n * 3), g = new THREE.BufferGeometry();
    for (let i = 0; i < n; i++) fill(p, s, i * 3);
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('seed', new THREE.BufferAttribute(s, 3));
    const m = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: { time: { value: 0 }, dpr: DPR, gain: { value: 1 }, real: REAL }, ...add });
    const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = -1; parent.add(pts); clouds.push(m.uniforms);
    return m.uniforms;
  };
  const sv = new THREE.Vector3();
  cloud(5200, (p, s, i) => {
    const flat = Math.random() < .5, z = flat ? clamp((Math.random() + Math.random() + Math.random() - 1.5) * .36, -1, 1) : Math.random() * 2 - 1, a = Math.random() * TAU, r = Math.sqrt(1 - z * z) * 1500;
    sv.set(r * Math.cos(a), z * 1500, r * Math.sin(a)).applyEuler(tiltSky).toArray(p, i);
    s[i] = Math.pow(Math.random(), 9); s[i + 1] = Math.random() * TAU; s[i + 2] = Math.random();
  }, `attribute vec3 seed;uniform float time,dpr;varying vec4 c;void main(){
    c=vec4(mix(vec3(.5,.68,1.),vec3(1.,.74,.48),seed.z*seed.z),(.16+3.4*seed.x)*(.85+.15*sin(time*1.4+seed.y*7.)));
    gl_PointSize=(1.5+3.2*seed.x)*dpr;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  `varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c.rgb*c.a*pow(max(1.-d,0.),1.6)*1.6,1.);}`);

  /* Mondes : le système solaire, la galaxie et les autres systèmes ; un seul est affiché à la fois */
  const sol = { id: 'systeme-solaire', hash: '', name: 'Système solaire', parent: 'voie-lactee', dist: 240, pace: 50, light: [1, 1, 1], k: 26, p: .42, bodies: [...SOL, ...self.LIFE.COMETS] };
  /* Comparateur : copies des astres, à leurs vraies proportions, loin de l'origine pour que la lumière vienne de côté */
  const twin = (b, km, more) => { const { el, of, ring, ...o } = b; return { ...o, ring, twin: true, mute: false, km, big: 1, tilt: b.tilt || 0, at: [0, 0, 0], ...more }; };
  const MEAN = { terre: 6371, mars: 3389.5, jupiter: 69911, saturne: 58232, uranus: 25362, neptune: 24622, soleil: 695700 };
  const giant = (id, name, sr, hue, sw, tint, thumb) => ({ ...twin(SOL[0], sr * 695700), id, name, hue, sw, tint, thumb });
  const duel = { id: 'comparer', hash: 'comparer', name: 'Comparer les tailles', parent: 'systeme-solaire', duel: true, map: true, dist: 60, ph: .04, th: -Math.PI / 2, pace: 40, light: [1, 1, 1], at: [-62, -26, -88],
    bodies: [...['lune', 'europe', 'io', 'callisto', 'mercure', 'titan', 'ganymede', 'mars', 'venus', 'terre', 'neptune', 'uranus', 'saturne', 'jupiter', 'soleil'].map(id => { const b = SOL.find(b => b.id === id); return twin(b, MEAN[id] || b.km); }),
      giant('sirius', 'Sirius', 1.71, [.75, .95, 1.5, .95], ['#fff', '#9fc0ff'], '#bcd2ff', 28), giant('rigel', 'Rigel', 79, [.62, .85, 1.6, 1], ['#fff', '#7fa8ff'], '#9fbfff', 31), giant('betelgeuse', 'Bételgeuse', 764, [1.1, .22, .05, .94], ['#ffb070', '#d8391a'], '#ff8a5c', 34)] };
  const WORLDS = [sol, ...VOIE.worlds, duel], SH = VOIE.shaders(NOISE);
  WORLDS.forEach(w => { w.root = new THREE.Group(); w.root.visible = false; scene.add(w.root); });
  let world = sol, BODIES = sol.bodies;

  const belt = cloud(3200, (p, s, i) => {
    const a = 2.15 + 1.1 * (Math.random() + Math.random()) / 2, r = squash(a);
    p[i] = r; p[i + 1] = (Math.random() + Math.random() - 1) * 1.6; p[i + 2] = Math.random() * TAU;
    s[i] = TAU / (365.25 * Math.pow(a, 1.5)); s[i + 1] = Math.random();
  }, STRETCH + `attribute vec3 seed;uniform float time,dpr;varying float o;void main(){float a=position.z+seed.x*time,R=stretch(position.x);
    vec4 v=modelViewMatrix*vec4(R*cos(a),position.y*R/position.x,-R*sin(a),1.);
    o=.18+.5*seed.y*seed.y;gl_PointSize=clamp((.6+seed.y)*150./-v.z,1.,3.)*dpr;gl_Position=projectionMatrix*v;}`,
  `varying float o;void main(){if(length(gl_PointCoord-.5)>.5)discard;gl_FragColor=vec4(.5,.4,.29,o*o*1.5);}`, sol.root);

  sol.belt = sol.root.children[0]; // une scène peut la cacher

  /* Astres */
  const ringMap = tex('anneaux'), LINE = { value: .001 }; // LINE : taille d'un pixel à une distance de 1
  const sunMap = tex('soleil'), plane = new THREE.PlaneGeometry(1, 1), vec4 = a => new THREE.Vector4(...a), rgb = h => new THREE.Color().setStyle(h);
  const circle = new THREE.BufferGeometry().setFromPoints(Array.from({ length: 160 }, (_, i) => new THREE.Vector3(Math.cos(i / 160 * TAU), 0, -Math.sin(i / 160 * TAU))));
  const facing = []; // plans toujours tournés vers la caméra
  const holeSky = () => ({ sky: galaxy.texture, at: new THREE.Vector3(), sun: new THREE.Vector4(0, 0, 0, 0), inv: new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationFromEuler(tiltSky).invert()) });
  const holeMat = unit => { const m = mat(SH.HOLE, { ...holeSky(), time: 0, unit }, { transparent: true, depthWrite: false }); m.uniforms.fine = FINE; return m; };
  const bakes = {};
  const flatland = new THREE.DataTexture(new Uint8Array([128, 128, 0, 255]), 1, 1); flatland.needsUpdate = true; // aucun relief, en attendant la carte
  const DUSK = [.9, .45, .25];
  const planet = (u, defines = { BUMP: 1 }) => { const m = mat(PLANET, { lit: 1, heat: 0, tone: vec4([1, 1, 1, 1]), dusk: new THREE.Vector3(...DUSK), ...u }, { defines }); if (defines.TURB) { m.uniforms.fine = CLOSE; m.uniforms.time = WIND; } return m; };
  function bake(b) {
    if (b.paint != null) {
      if (bakes[b.id]) return bakes[b.id];
      const to = new THREE.WebGLRenderTarget(1024, 512, { depthBuffer: false, wrapS: THREE.RepeatWrapping, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 4 });
      const job = pass(SH.MOON, { kind: b.paint }); blit(job, to); job.dispose(); return bakes[b.id] = to.texture;
    }
    const { kind, cols, seed } = b.bake, [a, m, c] = cols.map(h => rgb(h).convertLinearToSRGB());
    const to = new THREE.WebGLRenderTarget(1024, 512, { depthBuffer: false, wrapS: THREE.RepeatWrapping, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 4 });
    const job = pass(SH.BAKE, { a, b: m, c, kind, seed }); blit(job, to); job.dispose();
    return to.texture;
  }
  function build(w) {
    if (w.built) return;
    w.built = true;
    if (w.galaxy) buildGalaxy(w.root);
    if (w.cosmos) buildCosmos(w.root);
    if (w.group) buildDwarfs(w.root);
    if (w.catalogue) w.sights = MESSIER.create({ THREE, NOISE, mat, pass, buffer, blit, add, plane, facing, DPR, px: FX.px }, w);
    w.bodies.forEach((b, i) => {
    const g = b.group = new THREE.Group(); w.root.add(g);
    b.au = { x: 0, y: 0, z: 0 }; b.pos = g.position; b.lon = 0; b.k = 1;
    if (b.at) b.pos.set(...b.at); if (w.duel) b.pos.set(...w.at);
    g.rotation.z = -(b.tilt || 0) * RAD;
    const axis = new THREE.Vector3(0, 1, 0).applyEuler(g.rotation);
    if (b.messier) b.mesh = new THREE.Group(); // dessiné par messier.js
    else if (b.gal) { b.mesh = new THREE.Group(); b.disc ? island(b, w) : haze(b, w); } else if (b.dot) {
      b.mesh = new THREE.Mesh(plane, mat(SH.DOT, { tint: rgb(b.tint), hot: 0, hole: b.hole ? 1 : 0, time: 0 }, { ...add, depthTest: false }));
      b.mesh.scale.setScalar(8); b.mesh.renderOrder = 2; facing.push([w, b.mesh]);
    } else if (b.hole) {
      b.mesh = new THREE.Mesh(plane, holeMat(1.35));
      b.mesh.scale.setScalar(44); facing.push([w, b.mesh]);
    } else if (b.comet) life.comet(b, i);
    else if (b.star) {
      const hue = vec4(b.hue || [1, 1, 1, 0]);
      b.mesh = new THREE.Mesh(ball, mat(SUN, { map: sunMap, hue, time: 0, power: 1 }));
      /* Couronne dessinée avant les planètes : elle ne les teinte pas */
      b.corona = new THREE.Mesh(plane, mat(CORONA, { time: 0, hue, power: 1 }, { ...add, transparent: false }));
      b.corona.scale.setScalar(b.R * 16); b.corona.renderOrder = -1; g.add(b.corona); facing.push([w, b.corona]);
    } else {
      const u = { map: b.bake || b.paint != null ? bake(b) : tex(b.id), rim: vec4(b.rim), star: new THREE.Vector3(...w.light), amb: .008, bump: (b.bake ? b.bake.kind ? .02 : 0 : b.bump || 0) * b.R }, defines = {};
      if (u.bump) defines.BUMP = 1;
      if (b.bake?.kind === 2) defines.LAVA = 1;
      if (b.id === 'terre') { defines.EARTH = 1; Object.assign(u, { night: tex('nuit'), sea: tex('mer'), clouds: tex('nuages'), drift: 0, hit: new THREE.Vector3(0, 1, 0), age: -1, ash: 0, cook: 0, ice: 0, rain: 0, tick: 0, outage: 0, nova: new THREE.Vector4(0, 1, 0, 0) }); }
      if (b.ring) { defines.RING = 1; Object.assign(u, { ring: ringMap, axis }); }
      if (b.tone) u.tone = vec4(b.tone);
      const dusk = u.dusk = new THREE.Vector3(...(b.dusk || DUSK));
      if (b.gas || b.bake?.kind === 0) defines.GAS = 1;
      if (b.dust) defines.DUST = 1;
      if (b.dem) { defines.DEM = 1; u.dem = flatland; u.steep = b.dem[0] * b.dem[1]; }
      if (b.turb) { defines.TURB = 1; u.turb = b.turb; }
      if (b.id === 'jupiter') defines.SPOT = 1;
      /* Qui peut faire de l'ombre à qui. Pas la Lune : ses distances compressées donneraient une éclipse par mois */
      if (w === sol && b.id !== 'lune') {
        b.shade = b.of != null ? [SOL[b.of]] : SOL.filter(m => m.of === SOL.indexOf(b) && m.id !== 'lune');
        if (b.shade.length) { defines.OCC = b.shade.length; u.occ = b.shade.map(() => new THREE.Vector4()); }
      }
      b.mesh = new THREE.Mesh(ball, planet(u, defines));
      if (b.rim[3] > .13) {
        const h = new THREE.Mesh(ball, mat(HALO, { rim: vec4(b.rim), lit: 1, dusk, top: b.air ? .8 / Math.sqrt(1 - b.air ** -2) : 2.2 }, { side: THREE.BackSide, ...add }));
        h.scale.setScalar(b.R * (b.air || (b.R > 1.5 ? 1.03 : 1.07))); h.scale.y *= 1 - (b.flat || 0); g.add(h); b.halo = h;
      }
      if (b.ring) {
        b.rings = new THREE.Mesh(new THREE.RingGeometry(b.R * 1.236, b.R * 2.327, 160, 1), mat(RINGS, { ring: ringMap, axis, R: b.R, lit: 1, flat_: b.flat || 0 }, { side: THREE.DoubleSide, transparent: true, depthWrite: false }));
        b.rings.rotation.x = -Math.PI / 2; g.add(b.rings);
      }
    }
    if (b.el) {
      /* Orbite : traîne lumineuse derrière la planète */
      const N = 480, mean = k => k / N - b.el[1] * Math.sin(k / N * TAU) / TAU; // points serrés près du Soleil, où l'orbite tourne court
      const at = k => toScene(kepler(b.el, mean(k) * TAU, q), new THREE.Vector3(), w), q = {};
      const pts = [], dir = [], us = [], ix = [];
      for (let k = 0; k <= N; k++) {
        const v = at(k), n = at(k + 1).sub(at(k - 1)).normalize();
        for (const side of [-1, 1]) { pts.push(v.x, v.y, v.z); dir.push(n.x, n.y, n.z); us.push(mean(k), side); }
        if (k < N) ix.push(2 * k, 2 * k + 1, 2 * k + 2, 2 * k + 1, 2 * k + 3, 2 * k + 2);
      }
      const og = new THREE.BufferGeometry(), attr = (n, a, z) => og.setAttribute(n, new THREE.Float32BufferAttribute(a, z));
      attr('position', pts, 3); attr('dir', dir, 3); attr('u', us, 2); og.setIndex(ix);
      b.orbit = new THREE.Mesh(og, new THREE.ShaderMaterial({
        vertexShader: STRETCH + `attribute vec3 dir;attribute vec2 u;uniform float unit,fat;varying vec2 w;
          void main(){w=u;float l=length(position);vec4 v=modelViewMatrix*vec4(real>0.?position/l*stretch(l):position,1.);vec3 d=mat3(modelViewMatrix)*dir;
          v.xyz+=normalize(cross(d,v.xyz))*u.y*fat*unit*max(-v.z,1e-6);gl_Position=projectionMatrix*v;}`,
        fragmentShader: `uniform vec3 tint;uniform float head,force;varying vec2 w;
          void main(){float d=1.-fract(head-w.x),e=exp(-w.y*w.y*5.);gl_FragColor=vec4(tint*(.07+.3*pow(d,3.)+1.5*pow(d,16.))*force*e,1.);}`,
        uniforms: { tint: { value: new THREE.Color().setStyle(b.tint) }, head: { value: 0 }, force: { value: 1 }, unit: LINE, real: REAL, fat: { value: 2 } }, ...add, side: THREE.DoubleSide,
      }));
      b.orbit.frustumCulled = false; b.orbit.renderOrder = -1; w.root.add(b.orbit);
    }
    if (b.of != null) { b.track = new THREE.LineLoop(circle, new THREE.LineBasicMaterial({ color: rgb(b.tint).multiplyScalar(.13), ...add })); b.track.visible = false; b.track.renderOrder = -1; w.root.add(b.track); b.ang = nowDays() / b.P * TAU % TAU; }
    b.s = 1;
    if (!b.dot && !b.hole) { b.mesh.scale.setScalar(b.R); b.mesh.scale.y *= 1 - (b.flat || 0); }
    g.add(b.mesh);
    if (w === sol) { if (b.star) life.sun(b); if (b.aurora) life.aurora(b); }
    });
  }

  /* Une galaxie vue de loin : disque, bulbe et étoiles à l'échelle b.R */
  function island(b, w) {
    const { seed, bar, blue, core } = b.disc, disc = buffer(1024, 1024), job = pass(SH.DISC, { seed, barK: bar, blue, coreK: core }); blit(job, disc); job.dispose();
    const g = new THREE.Group(); g.rotation.set(...b.rot); g.scale.setScalar(b.R / 100); if (seed) g.scale.x *= -1; b.mesh.add(g);
    for (const y of [-1, 1]) {
      const m = new THREE.Mesh(plane, mat(SH.LAYER, { map: disc.texture, gain: .6 }, { ...add, side: THREE.DoubleSide }));
      m.rotation.x = -Math.PI / 2; m.scale.setScalar(240); m.position.y = y * 1.2; m.renderOrder = -1; g.add(m);
    }
    const c = new THREE.Mesh(plane, mat(SH.BULGE, {}, { ...add, depthTest: false })); c.scale.setScalar(b.R * .55 * (.5 + core * .5)); b.mesh.add(c); facing.push([w, c]);
    b.pts = cloud(16000, VOIE.star, SH.STARV, SH.STARF, g);
  }
  function haze(b, w) {
    const g = new THREE.Group(); g.scale.setScalar(b.R / 60); g.rotation.set(.5, .7, .3); b.mesh.add(g);
    b.pts = cloud(b.smooth ? 2500 : 5000, b.smooth ? VOIE.smooth : VOIE.blob, SH.STARV, SH.STARF, g);
    const c = new THREE.Mesh(plane, mat(SH.BULGE, {}, { ...add, depthTest: false })); c.scale.setScalar(b.R * 1.7); b.mesh.add(c); facing.push([w, c]);
  }
  function buildDwarfs(root) {
    const spots = VOIE.DWARFS; let n = 0;
    const g = new THREE.Group(); root.add(g);
    cloud(spots.length, (p, s, i) => { const q = spots[n++]; p[i] = q[0]; p[i + 1] = q[1]; p[i + 2] = q[2]; s[i] = .35 + Math.random() * .3; s[i + 2] = .8; }, SH.STARV, SH.STARF, g);
  }
  function buildCosmos(root) {
    cloud(80000, VOIE.cosmic, SH.STARV, SH.STARF, root).gain.value = 2.3;
    const edge = new THREE.Mesh(ball, mat(SH.EDGE, {}, { ...add, side: THREE.BackSide })); edge.scale.setScalar(101); edge.renderOrder = -1; root.add(edge);
  }

  /* La galaxie : disque calculé une fois, empilé en couches, plus 60 000 étoiles et des nébuleuses */
  let bulge = null, spiral = null, quiet = 1; // spiral : le même dessin sert à la Voie lactée et aux objets de Messier
  function buildGalaxy(home) {
    if (spiral) return;
    const root = spiral = new THREE.Group(); home.add(root);
    const disc = buffer(2048, 2048), job = pass(SH.DISC, { seed: 0, barK: 1, blue: .5, coreK: 1 }); blit(job, disc); job.dispose();
    for (const [y, gain] of [[-.8, .3], [0, .5], [.8, .3]]) {
      const m = new THREE.Mesh(plane, mat(SH.LAYER, { map: disc.texture, gain }, { ...add, side: THREE.DoubleSide }));
      m.rotation.x = -Math.PI / 2; m.scale.setScalar(240); m.position.y = y; m.renderOrder = -1; root.add(m);
    }
    bulge = new THREE.Mesh(plane, mat(SH.BULGE, {}, { ...add, depthTest: false })); bulge.scale.set(74, 44, 1); bulge.renderOrder = -1; root.add(bulge);
    cloud(60000, VOIE.star, SH.STARV, SH.STARF, root); cloud(7000, VOIE.local, SH.STARV, SH.STARF, root); cloud(320, VOIE.nebula, SH.NEBV, SH.NEBF, root);
  }
  /* Textures 4K : chargées à l'approche d'un astre, libérées au départ */
  const HD = { list: [], id: 0, ready: null };
  async function sheet(n) {
    const got = await fetch(`tex/${n}.jpg`); if (!got.ok) throw new Error(n);
    const x = new THREE.Texture(await createImageBitmap(await got.blob(), { imageOrientation: 'flipY', colorSpaceConversion: 'none' }));
    x.flipY = false; x.wrapS = THREE.RepeatWrapping; x.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy()); x.needsUpdate = true; return x;
  }
  /* Relief : chargé à la première visite, puis gardé, aussi pour le comparateur */
  const reliefs = {};
  const light = () => gl.capabilities.maxTextureSize < 4096 || navigator.connection?.saveData; // appareil modeste ou économie de données
  async function carve(b) {
    if (!b?.dem || light()) return;
    try { b.mesh.material.uniforms.dem.value = await (reliefs[b.id] ||= sheet(b.id + '-relief')); } catch { delete reliefs[b.id]; /* le relief déduit de la couleur suffit */ }
  }
  async function sharpen(i) {
    const turn = ++HD.id, b = BODIES[i];
    HD.ready = null;
    carve(b);
    if (!b?.hd || world.duel || light()) return;
    const u = b.mesh.material.uniforms, set = b.id === 'terre' ? [['map', 'terre-hd'], ['clouds', 'nuages-hd']] : [['map', b.id + '-hd']];
    try {
      const maps = await Promise.all(set.map(async ([k, n]) => [u[k], await sheet(n)]));
      if (turn === HD.id) HD.ready = maps; else maps.forEach(m => m[1].image.close());
    } catch { /* on garde la version 2K */ }
  }
  function blur() { HD.list.forEach(([u, x, low]) => { u.value = low; x.dispose(); x.image.close?.(); }); HD.list = []; }

  /* ---------- Interface ---------- */
  let labels = [], picks = [];
  const html = document.documentElement, tell = (el, text) => { el.textContent = text; return el; };
  function dock() {
    $('#labels').replaceChildren(); $('#picks').replaceChildren();
    labels = BODIES.map(b => { b.w = 0; const s = tell(document.createElement('span'), world.group || world.cosmos ? b.short || b.name : b.name); $('#labels').append(s); return s; });
    const button = (name, cls, size) => {
      const p = document.createElement('button'), i = document.createElement('i'), dot = document.createElement('b');
      p.className = cls; p.title = name; dot.style.setProperty('--s', `${size}px`); i.append(dot); p.append(i, name); $('#picks').append(p);
      return [p, dot];
    };
    const up = WORLDS.find(w => w.id === world.parent);
    if (up) button(up === sol ? 'Retour' : up.cosmos ? 'Univers' : up.tag || up.name, up.cosmos ? 'cosmos' : up.group || up.region ? 'group' : up === sol ? 'home' : 'spiral', 34)[0].onclick = leave;
    if (world.atlas) button('Messier', 'atlas', 34)[0].onclick = () => openMenu(true);
    const made = []; picks = BODIES.map((b, i) => {
      const [p, dot] = button(b.short || b.name, b.ring ? 'ring' : b.hole ? 'hole' : b.star || b.dot ? 'sun' : '', b.thumb);
      if (b.of != null) { let q = made[b.of]; while (q.nextSibling?.classList.contains('moon')) q = q.nextSibling; q.after(p); p.classList.add('moon'); p.hidden = true; }
      if (b.comet) p.hidden = true;
      made[i] = p;
      if (b.id && img[b.id]) { p.dataset.id = b.id; dot.style.backgroundImage = `url("${img[b.id].src}")`; }
      else { dot.style.background = `radial-gradient(circle at 38% 35%,${b.sw[0]},${b.sw[1]} 70%)`; dot.style.setProperty('--glow', b.tint); }
      p.ariaPressed = false;
      p.onclick = () => world.duel || focus !== i ? goTo(i) : world.map && b.to ? enter() : goHome();
      return p;
    });
    $('#picks').scrollLeft = 0; showPace(false);
    html.dataset.world = world.duel ? 'duel' : world.map ? 'galaxy' : world === sol ? 'sol' : 'other';
    tell($('h1'), world.duel ? 'Vraies proportions' : world.map ? world.sub : world.name);
    if (world.map) { tell($('#date'), world.name); $('#today').classList.remove('on'); }
    $('#date').disabled = world !== sol; $('#date').title = world === sol ? 'Choisir une date' : '';
    shownDate = '';
    html.style.setProperty('--dock', `${$('#dock').offsetHeight}px`);
  }

  let clock = 0, shownDate = '', tick = 0;
  let t = nowDays(), playing = true, pace = 1, live = true;  // pace : 0 en pause, 1 en marche, avec transition douce
  let slider = 50, sliderGoal = 50, saved = null;             // 0–100, échelle logarithmique
  const speedOf = v => Math.pow(365.25 * 24, v / 100) / 24;   // jours par seconde : de 1 h/s à 1 an/s
  const num = (x, d = 0) => x.toLocaleString('fr-FR', { maximumFractionDigits: d });
  const dateFmt = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  function showRate() {
    const d = speedOf(slider), h = Math.round(d * 24), j = Math.round(d), m = Math.round(d / 30.44);
    $('#rate').textContent = !playing ? 'En pause' : d < .96 ? `${h} h/s` : d < 45 ? `${j} jour${j > 1 ? 's' : ''}/s` : m < 12 ? `${m} mois/s` : '1 an/s';
    $('#speed').style.setProperty('--p', `${slider}%`);
  }
  /* Toucher la vitesse remplace les astres par le curseur ; il s'efface seul après quelques secondes */
  let paceTimer = 0;
  function showPace(on) {
    clearTimeout(paceTimer); if (on) paceTimer = setTimeout(() => $('#speed').matches(':active,:focus-visible') ? showPace(true) : showPace(false), 5000);
    $('#dock').classList.toggle('pace', on); $('#rate').ariaExpanded = on;
  }
  $('#rate').onclick = () => { const on = !$('#dock').classList.contains('pace'); showPace(on); if (on) $('#speed').focus({ preventScroll: true }); };
  $('#speed').oninput = e => { slider = sliderGoal = +e.target.value; saved = null; if (!playing) toggle(); showRate(); showPace(true); };
  $('#facts').onclick = () => { const on = $('#info').classList.toggle('more'); $('#facts').ariaExpanded = on; tell($('#facts'), on ? 'Réduire' : 'En savoir plus'); };
  const PAUSE = 'M5 3h3.6v14H5zM11.4 3H15v14h-3.6z', PLAY = 'M6 3l11 7-11 7z';
  function toggle() {
    playing = !playing; if (playing && dated) { dated = ''; hint(); }
    $('#play path').setAttribute('d', playing ? PAUSE : PLAY); $('#play').ariaLabel = playing ? 'Pause' : 'Lecture'; showRate();
  }
  $('#play').onclick = toggle;
  let jump = null, dated = '', said = 0; // saut vers une date ; phrase de l'arrivée, vide dès que le temps repart ; secondes où elle reste affichée
  function leap(to) {
    jump = { from: t, to, k: calm ? 1 : 0, belt: belt.time.value };
    for (const b of sol.bodies) if (b.el) { // des siècles en trois secondes : trois tours au plus, puis la vraie place
      const from = meanAnomaly(b.el, t), turns = (meanAnomaly(b.el, to) - from) / TAU, whole = Math.trunc(turns);
      b.leap = [from, (turns - whole + clamp(whole, -3, 3)) * TAU];
    }
  }
  $('#today').onclick = () => { const held = dated; dated = ''; hint(); leap(nowDays()); if (held && !playing) toggle(); saved = null; sliderGoal = Math.min(sliderGoal, 36); };

  /* ---------- Caméra ---------- */
  let focus = -1, frame = 0, flight = null, hover = -1, idle = 0, W = 1, H = 1, ox = 0, oy = 0;
  const target = new THREE.Vector3(), home = new THREE.Vector3(), v3 = new THREE.Vector3();
  const goal = { th: -1.2, ph: .5, d: 230 }, cam = { ...goal };
  const homeDist = () => world.duel ? 11 + Math.max(24 / (.364 * camera.aspect), (layout === 'low' ? 15 : 13.5) / .24) : world.dist * clamp(1.3 / camera.aspect, 1, 1.667) * (H <= 520 && W > H * 1.2 ? .86 : 1);
  /* Facteur de rétrécissement d'un astre à l'échelle réelle */
  const real = { on: false, k: 0 }, shrink = (b, k) => b.km && k ? Math.pow(b.km * KM / b.R, k) : 1;
  const viewDist = b => (b.messier ? b.view : b.gal ? b.R * 4.2 : b.dot ? 24 : b.view || b.R * (b.ring ? 8.6 : b.star ? 6 : 5.4) * shrink(b, real.on ? 1 : 0)) * Math.max(1, .95 / camera.aspect);
  const place = () => focus < 0 ? act?.look || home : BODIES[focus].pos;
  const frameGoal = () => { const b = BODIES[focus]; return !b ? 0 : b.el ? b.lon : b.of != null ? SOL[b.of].lon : 0; };
  const family = () => world === sol && focus >= 0 ? BODIES[focus].of ?? focus : -1;

  function fly(next, th, ph, d, dur) {
    const from = { p: target.clone(), th: frame + cam.th, ph: cam.ph, d: cam.d };
    focus = next; frame = frameGoal();
    Object.assign(goal, { th, ph, d });
    const gap = from.p.distanceTo(place()), mid = Math.sqrt(from.d * d);
    flight = { from, k: 0, dur: calm ? .01 : dur, f0: frame, th0: th, turn: wrap(frame + th - from.th), hump: focus < 0 ? 0 : Math.log(Math.max(1, .75 * gap / mid)) };
    idle = 0; sharpen(next);
    picks.forEach((p, i) => { if (!world.duel) p.ariaPressed = i === focus; if (BODIES[i].of != null) p.hidden = BODIES[i].of !== family(); if (BODIES[i].comet) p.hidden = i !== focus; });
    html.style.setProperty('--tint', focus < 0 ? '#f3f1ec' : BODIES[focus].tint);
    mark();
  }
  function mark() { try { history.replaceState(null, '', '#' + (act?.id || BODIES[focus]?.id || world.hash)); } catch { /* sans effet hors navigateur classique */ } }
  /* Vitesse du temps à laquelle un tour complet dure au moins une minute */
  const calmPace = b => clamp(100 * Math.log(24 * (b.el ? 360 * 36525 / b.el[6] : b.P || b.orbit2?.P || 90) / 60) / Math.log(365.25 * 24), 0, world === sol ? 36 : 100);
  /* show : ce qui change quand on vient admirer un phénomène plutôt que l'astre */
  function goTo(i, show) {
    if (world.duel) return choose(i);
    if (warp || act) return;
    const b = BODIES[i], slow = calmPace(b);
    if (!world.map) {
      if (saved === null) { if (sliderGoal > slow) { saved = sliderGoal; sliderGoal = slow; } } // le temps ralentit à l'approche
      else sliderGoal = Math.min(saved, slow);
    }
    if (b.star && world === sol && focus !== i) life.soon(3); // une éruption accueille le visiteur
    fly(i, show?.th ?? b.from?.[0] ?? (b.comet ? 1.95 : b.el || b.of != null ? Math.PI - .85 : world.galaxy && !b.hole ? -1.95 : cam.th + frame), show?.ph ?? b.from?.[1] ?? (b.comet ? .75 : b.ring ? .3 : b.dot ? b.hole || b.gal ? .5 : .24 : b.hole ? .13 : .16), viewDist(b) * (show?.near || 1), b.dot ? 2 : real.on ? 5 : 2.4);
    hint(); if (tour) return;
    const el = $('#info'), row = (k, v, id) => {
      const d = document.createElement('div'), dd = tell(document.createElement('dd'), v); d.className = /^(Distance|Voyager|Sa lumière|Si la|Étoiles|Diamètre visible|Galaxies|Longueur)/.test(k) && world.map || k.startsWith('Si la') ? 'wide' : '';
      if (id) dd.id = id; d.append(tell(document.createElement('dt'), k), dd); return d;
    };
    const name = show?.name || b.name, note = show?.note || b.note || (b.comet ? b.quiet ? 'Loin du Soleil, elle dort : ni chevelure, ni queue.' : 'Noyau et queue agrandis pour être visibles.' : b.imagined ? 'Aspect imaginé : personne ne l’a encore vue de près.' : b.paint != null ? 'Surface dessinée d’après les photos des sondes.' : '');
    tell(el.querySelector('h2'), name.replace(/-/g, '\u2011')).classList.toggle('long', name.length > 8); tell(el.querySelector('p'), show?.text || b.text);
    el.querySelector('dl').replaceChildren(...(show?.facts || (real.on ? marble(b, i) : b.comet ? passages(b) : b.facts)).map(([k, v]) => row(k, v)), ...(world === sol && b.of == null && !show ? [row(i === EARTH ? 'Du Soleil' : 'De la Terre', '', 'far')] : []));
    $('#note').hidden = !note; tell($('#note'), note); $('#enter').hidden = !b.to; if (b.to) tell($('#enter'), b.enter);
    $('#facts').hidden = el.querySelectorAll('dl>div').length < 4; el.scrollTop = 0; el.classList.add('on'); showPace(false);
    picks[i].scrollIntoView({ inline: 'center', block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
  }

  /* ---------- Comètes, et phénomènes à admirer depuis le menu ---------- */
  const monthFmt = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' });
  const passages = b => { const k = Math.ceil((t - b.t0) / b.P), at = n => monthFmt.format(J2000 + (b.t0 + n * b.P) * DAY); return [['Noyau', b.size], ['Un tour en', b.turn], ['Dernier passage', at(k - 1)], ['Prochain passage', at(k)]]; };
  const SHOWS = {
    aurores: { at: () => EARTH, name: 'Aurores', near: .68, text: 'Le vent du Soleil frappe l’air près des pôles, qui se met à briller. Les éruptions solaires les renforcent.',
      facts: [['Altitude', '100 à 300 km'], ['Vert, rouge', 'Oxygène'], ['Violet', 'Azote'], ['Aussi sur', 'Jupiter']], note: 'Hauteur et éclat exagérés pour être visibles d’aussi loin.' },
    eruption: { at: () => 0, name: 'Éruptions', text: 'Des boucles de gaz brûlant s’élèvent, plus grandes que la Terre. Parfois, l’une d’elles casse et part dans l’espace.',
      facts: [['Vitesse max.', '3 000 km/s'], ['Vers la Terre', '1 à 3 jours'], ['Effet ici', 'Aurores'], ['Pic tous les', '11 ans']], note: 'Images accélérées : en vrai, une éruption dure des heures.' },
    comete: { at: () => BODIES.reduce((best, b, i) => { const r = b => Math.hypot(b.au.x, b.au.y, b.au.z); return b.comet && (best < 0 || r(b) < r(BODIES[best])) ? i : best; }, -1) }, // la plus proche du Soleil, donc la plus belle
  };
  function admire(id) {
    if (world !== sol) return travel(sol.id, () => admire(id));
    if (real.on) setReal(false);
    const s = SHOWS[id], b = BODIES[EARTH];
    if (id === 'aurores') { // au-dessus du pôle Nord, un peu du côté de la nuit
      v3.set(0, 1, 0).applyQuaternion(b.group.quaternion).addScaledVector(b.pos, 1 / b.pos.length()).normalize();
      s.ph = Math.asin(v3.y); s.th = Math.atan2(-v3.z, v3.x) - b.lon;
    }
    goTo(s.at(), s.name && s);
  }

  /* ---------- Voyage dans le temps ----------
     On choisit une date, les planètes s'y placent et le temps s'arrête. La date reste sur l'appareil (localStorage.date), jamais dans l'adresse. */
  const [dayBox, monthBox, yearBox] = document.querySelectorAll('#when select');
  const options = (box, list) => box.replaceChildren(...list.map(([text, value]) => new Option(text, value)));
  options(monthBox, Array.from({ length: 12 }, (_, m) => [new Intl.DateTimeFormat('fr-FR', { month: 'long' }).format(new Date(2000, m, 1)), m]));
  options(yearBox, Array.from({ length: SURE[1] - SURE[0] + 1 }, (_, k) => [SURE[1] - k, SURE[1] - k]));
  function fillDays(day = +dayBox.value) {
    const n = new Date(+yearBox.value, +monthBox.value + 1, 0).getDate();
    options(dayBox, Array.from({ length: n }, (_, d) => [d ? d + 1 : '1er', d + 1])); dayBox.value = Math.min(day, n);
  }
  monthBox.onchange = yearBox.onchange = () => fillDays();
  function askDate() {
    let kept; try { kept = localStorage.getItem('date'); } catch { /* stockage refusé */ }
    const now = new Date(), [y, m, d] = /^\d{4}-\d+-\d+$/.test(kept) ? kept.split('-').map(Number) : [now.getFullYear(), now.getMonth() + 1, now.getDate()];
    yearBox.value = y; monthBox.value = m - 1; fillDays(d); openMenu('when');
  }
  $('#date').onclick = askDate;
  $('#when form').onsubmit = e => {
    e.preventDefault(); menu.close();
    const [y, m, d] = [yearBox, monthBox, dayBox].map(b => +b.value);
    try { localStorage.setItem('date', `${y}-${m + 1}-${d}`); } catch { /* idem */ }
    visitDate((new Date(y, m, d, 12) - J2000) / DAY);
  };
  function visitDate(to) {
    if (world !== sol) return travel(sol.id, () => visitDate(to));
    if (lesson.n < 3) { lesson.n = 2; nextLesson(); }
    if (real.on) setReal(false);
    goHome(); if (playing) toggle();
    dated = story(to); said = 14; hint(); leap(to);
  }
  /* Ce qui s'est passé depuis : tours du Soleil, et phase de la Lune ce jour-là */
  function story(to) {
    const gap = nowDays() - to, past = gap > 0, laps = i => Math.floor(Math.abs(gap) * SOL[i].el[6] / 36525 / 360), times = n => `${num(n)} tour${n > 1 ? 's' : ''}`;
    const first = laps(EARTH) ? EARTH : 1, second = first === EARTH && laps(5) && 5;
    const turns = laps(first) ? `${past ? 'Depuis' : 'D’ici là'}, ${the(SOL[first].name)} ${past ? 'a fait' : 'fera'} ${times(laps(first))} du Soleil${second ? `, et ${SOL[second].name} ${num(laps(second))}` : ''}.` : '';
    const e = kepler(SOL[EARTH].el, meanAnomaly(SOL[EARTH].el, to), {}), a = (((moonLon(to) - Math.atan2(e.y, e.x)) / RAD - 180) % 360 + 360) % 360; // 0 : nouvelle, 180 : pleine
    const phase = a < 12 || a > 348 ? 'nouvelle, donc invisible' : a < 78 ? 'un croissant du soir' : a < 102 ? 'à son premier quartier' : a < 168 ? 'presque ronde, et grossissait' : a < 192 ? 'pleine' : a < 258 ? 'encore ronde, et diminuait' : a < 282 ? 'à son dernier quartier' : 'un croissant du matin';
    const verb = Math.abs(gap) < .6 ? 'Aujourd’hui, la Lune est' : past ? 'Ce jour-là, la Lune était' : 'Ce jour-là, la Lune sera';
    return `${turns} ${verb} ${past && Math.abs(gap) >= .6 ? phase : phase.replace('grossissait', 'grossit').replace('diminuait', 'diminue')}.`.trim();
  }

  /* ---------- Échelle réelle ---------- */
  /* Comparaison : la Terre réduite à une bille de 1 cm */
  function marble(b, i) {
    const u = 1 / 12756, size = 2 * b.km * u, a = b.a || (b.el ? b.el[0] * 149597870.7 : 0), m = a * u / 100, light = a / 299792.458 / 60;
    const len = cm => cm < 1 ? `${num(cm * 10, 1)} mm` : cm < 100 ? `${num(cm, 1)} cm` : `${num(cm / 100, 1)} m`;
    const time = light < 60 ? `${Math.floor(light)} min ${Math.round(light % 1 * 60)} s` : `${Math.floor(light / 60)} h ${Math.round(light % 60)} min`;
    return [['Si la Terre était une bille de 1 cm', i === EARTH ? 'Le Soleil ferait 1,1 m de large' : `${i ? 'Elle' : 'Il'} ferait ${len(size)}${i ? '' : ' de large'}`],
      ...(b.of != null ? [[`Et la distance à ${the(SOL[b.of].name)}`, `${num(m, 1)} m`]] : i ? [['Et la distance au Soleil', m < 1000 ? `${Math.round(m)} m` : `${num(m / 1000, 1)} km`], ['Trajet réel de la lumière', time]] : [['L’étoile suivante serait à', '31 500 km']])];
  }
  const TRUE = $('#hint').textContent;
  function hint() { const h = $('#hint'), on = real.on && focus < 0 && !tour && !act && !warp; const far = world.catalogue && focus < 0 && !tour && !act && !warp, then = dated && said > 0 && !jump && world === sol && focus < 0 && !tour && !act && !warp; h.classList.toggle('on', !!(on || far || then)); if (far) MESSIER.legend(h, world.id); else if (on) tell(h, TRUE); else if (then) tell(h, dated); h.classList.toggle('key', !!far); }
  function setReal(on) {
    if (on === real.on || on && world !== sol) return;
    real.on = on; $('#real').ariaPressed = on;
    if (tour) return;
    if (BODIES[focus]?.comet) goHome(); // trop petite pour être vue à sa vraie taille
    else if (focus >= 0) goTo(focus); else fly(-1, wrap(frame + cam.th), world.ph || .5, homeDist(), 2.5);
    hint();
  }
  $('#real').onclick = () => { if (!warp) setReal(!real.on); };

  /* ---------- Voyages entre les mondes ---------- */
  let warp = null, tour = null;
  const rank = w => w.cosmos ? 4 : w.region ? 3 : w.group ? 2 : w.galaxy ? 1 : 0;
  /* mid : ce qu'il faut faire au plus sombre, même sans changer de monde */
  function travel(id, then, mid) {
    const to = WORLDS.find(w => w.id === id);
    if (warp || !to || to === world && !mid) return;
    warp = { k: 0, to, then, mid, way: rank(to) > rank(world) ? 1 : -1 }; hint(); $('#info').classList.remove('on');
  }
  const leave = () => world.parent && travel(world.parent), enter = () => { const b = BODIES[focus]; if (b?.dot) travel(b.to); };
  $('#enter').onclick = enter;
  function show(to) {
    const from = world;
    blur(); HD.id++; HD.ready = null; flight = null; focus = hover = -1; frame = 0; saved = null; jump = null; if (dated && to !== sol) toggle(); // ailleurs, le temps reprend
    ptr.clear();
    from.root.visible = false; world = to; BODIES = to.bodies; build(to); to.root.visible = true; if (to.galaxy) to.root.add(spiral);
    sky.visible = !to.map || !!to.duel; home.set(...(to.at || [0, 0, 0]));
    real.on = false; real.k = REAL.value = sol.real = 0; $('#real').ariaPressed = false;
    slider = sliderGoal = to.pace; $('#speed').value = slider; showRate(); dock();
    const back = BODIES.find(b => b.to === from.id || from.id === 'messier' && b.to === 'voie-lactee'), ph = to.ph || .5, th = to.th ?? -1.2;
    if (back) { target.copy(back.pos); Object.assign(cam, { th: to.galaxy ? -1.75 : th - .5, ph: .4, d: back.gal ? back.R * 1.6 : 7 }); fly(-1, to.galaxy ? -1.9 : th, ph, homeDist(), 3.4); }
    else { target.copy(home); Object.assign(cam, { th, ph, d: homeDist() }); Object.assign(goal, cam); fly(-1, th, ph, homeDist(), .01); }
  }

  /* ---------- Scènes jouées : voyage à la lumière, scénarios ---------- */
  let act = null;
  const setScale = k => { real.k = REAL.value = sol.real = k; real.on = !!k; };
  const SCENES = self.SCENES({ THREE, SOL, sol, group: WORLDS.find(w => w.group), EARTH, AU, KM, FX, NOISE, BULGE: SH.BULGE, mat, add, plane, facing, camera, clamp, mix, smooth, calm, tex, planet, setScale, goal, fly: (...a) => fly(...a),
    soft, hole: () => holeMat(1) });
  const life = self.LIFE({ THREE, NOISE, sol, mat, add, plane, planet, facing, camera, px: FX.px, clamp, mix, smooth, calm, tex });
  window.vivant = life.state; // lu par les tests
  window.ciel = () => Object.fromEntries(SOL.filter(b => b.el || b.id === 'lune').map(b => [b.id, ((b.el ? b.lon : b.ang) / RAD % 360 + 360) % 360])); // longitudes, lues par les tests
  function setBars(n) { $('#steps').replaceChildren(...Array.from({ length: n }, () => { const s = document.createElement('span'); s.append(document.createElement('i')); return s; })); return [...$('#steps').querySelectorAll('i')]; }
  const speak = text => { const say = $('#say'); say.classList.remove('in'); void say.offsetWidth; tell(say, text); say.classList.add('in'); };
  const setTplay = (on, end) => { $('#tplay path').setAttribute('d', end ? AGAIN : on ? PAUSE : PLAY); $('#tplay').ariaLabel = end ? 'Rejouer' : on ? 'Mettre en pause' : 'Reprendre'; };
  const AGAIN = 'M10 3.200a6.800 6.800 0 1 0 6.600 8.500h-2.500A4.400 4.400 0 1 1 10 5.600v2.900l5-4-5-4z';
  function startAct(id) {
    const a = SCENES[id]; if (!a || warp) return;
    if (tour) endTour(true);
    html.classList.add('touring', 'acting'); html.classList.toggle('light', !!a.light); $('#tour').inert = false; $('#dock').inert = true; tell($('#say'), ''); tell($('#clock b'), ''); tell($('#clock span'), '');
    $('#slow').ariaPressed = false;
    travel(a.world.id, null, () => {
      if (act && act !== a) { act.end(); act.reset(); }
      a.reset(); act = a; Object.assign(a, { s: 0, zoom: 1, lens: 1, cap: 0, shot: 0, play: true, done: false });
      if (world === sol && !a.light) SOL.forEach(b => { b.group.visible = true; });
      a.begin(); bars = setBars(1); setTplay(true); $('#tplay').focus({ preventScroll: true });
    });
  }
  function endAct() {
    if (!act || warp) return;
    const a = act, was = a.world; html.classList.remove('touring', 'acting', 'light'); $('#tour').inert = true; $('#dock').inert = false; a.play = false;
    travel(was.id, null, () => { a.end(); a.reset(); act = null; mark(); }); $('#explore').focus({ preventScroll: true });
  }
  /* Avance la scène : phrases, plans de caméra, puis physique */
  function playAct(dt) {
    const a = act, ds = a.play ? dt : 0; a.s = Math.min(a.T, a.s + ds);
    while (a.shot < a.shots.length && a.s >= a.shots[a.shot][0]) a.shots[a.shot++][1]();
    a.run?.(a.s, ds, clock);
    let n = a.caps.findIndex(c => c[0] > a.s); n = n < 0 ? a.caps.length : n;
    if (n !== a.cap) { a.cap = n; speak(a.caps[n - 1][1]); }
    bars[0].style.width = `${a.s / a.T * 100}%`;
    if (a.clock) a.clock().forEach((x, i) => { const el = $(['#clock b', '#clock span', '#clock small'][i]); if (el.textContent !== x) el.textContent = x; });
    if (a.s >= a.T && !a.done) { a.done = true; a.play = false; setTplay(false, true); }
  }
  $('#slow').onclick = () => { if (!act?.light || act.done) return; act.slow = !act.slow; $('#slow').ariaPressed = act.slow; if (!act.play) { act.play = true; setTplay(true); } };

  /* ---------- Comparateur ---------- */
  let pair = [9, 13], slot = 1;
  const fact = x => num(x < 10 ? Math.round(x * 10) / 10 : x < 1000 ? Math.round(x) : Number(x.toPrecision(3)), 1);
  function big(x) { return x < 1e6 ? fact(x) : x < 1e9 ? `${fact(x / 1e6)} million${x < 2e6 ? '' : 's'} de` : x < 1e12 ? `${fact(x / 1e9)} milliard${x < 2e9 ? '' : 's'} de` : `${num(x / 1e12)} mille milliards de`; }
  function choose(i) {
    if (pair[1 - slot] === i) pair[1 - slot] = pair[slot];
    pair[slot] = i; versus();
  }
  function versus() {
    pair.forEach(i => carve(duel.bodies[i]));
    const [a, b] = pair.map(i => duel.bodies[i]), up = a.km > b.km ? a : b, lo = up === a ? b : a, q = up.km / lo.km, cap = t => t[0].toUpperCase() + t.slice(1);
    ['#va', '#vb'].forEach((id, k) => { tell($(id), duel.bodies[pair[k]].name); $(id).ariaPressed = k === slot; });
    tell($('#ratio'), q < 1.06 ? 'Presque la même taille.' : `${cap(the(up.name))} est ${fact(q)} fois plus large.`);
    const v = big(q ** 3);
    tell($('#fill'), q < 1.06 ? '' : `En volume, c’est ${v} ${v.endsWith('de') ? 'fois' : 'fois'} plus.${q > 160 ? ` ${cap(the(lo.name))} est trop petit${/^(la )|Europe|Io|Callisto|Vénus/.test(the(lo.name)) ? 'e' : ''} pour être vu${/^(la )|Europe|Io|Callisto|Vénus/.test(the(lo.name)) ? 'e' : ''} ici.` : ''}`.replace(/ de fois/, ' de fois'));
    picks.forEach((p, i) => { p.ariaPressed = i === pair[slot]; p.classList.toggle('other', i === pair[1 - slot]); });
    picks[pair[slot]].scrollIntoView({ inline: 'center', block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
  }
  $('#va').onclick = () => { slot = 0; versus(); }; $('#vb').onclick = () => { slot = 1; versus(); };
  /* Tailles et places animées : le plus gros fait toujours 10 unités de rayon */
  const stand = [];
  function poseDuel(ease) {
    const R = pair.map(i => duel.bodies[i].km), top = Math.max(...R), r = R.map(x => 10 * x / top), wide = pair.map((i, k) => r[k] * (duel.bodies[i].ring ? 1.9 : 1)), gap = 2.4, all = wide[0] + wide[1] + gap / 2 + Math.max(1.5, 0);
    const x = [-(wide[1] + gap / 2), wide[0] + gap / 2];
    duel.bodies.forEach((b, i) => {
      const k = pair.indexOf(i), s = stand[i] ||= { r: 0, x: 0 };
      if (k >= 0) { if (s.r < .001) { s.x = x[k] + (k ? 14 : -14); s.r = r[k] * .4; } s.r = Math.exp(mix(Math.log(Math.max(s.r, 1e-6)), Math.log(r[k]), ease)); s.x = mix(s.x, x[k], ease); }
      else s.r = s.r > .02 ? mix(s.r, 0, ease * 1.6) : 0;
      b.fit = s.r / b.R; b.group.visible = s.r > 0; b.pos.set(home.x + s.x, home.y, home.z);
    });
  }

  /* ---------- Menu des expériences ---------- */
  const menu = $('#menu');
  function openMenu(atlas) { if (warp) return; if (atlas === true) MESSIER.atlas($('#atlas')); menu.classList.toggle('list', atlas === true); menu.classList.toggle('when', atlas === 'when'); menu.showModal(); menu.scrollTop = 0; }
  $('#explore').onclick = () => openMenu(false);
  /* Va à un objet de Messier, dans le monde où il se trouve */
  function seek(id) { const [w, i] = MESSIER.where(id); if (world.id === w) { if (i !== focus) goTo(i); } else travel(w, () => goTo(i)); }
  menu.onclick = e => {
    if (e.target === menu || e.target.closest('#shut')) return menu.close();
    const go = e.target.closest('[data-go]')?.dataset.go; if (!go) return;
    if (go === 'date') { menu.close(); return askDate(); }
    menu.close();
    if (go === 'visite') startTour(); else if (go === 'comparer' || go === 'messier') travel(go);
    else if (MESSIER.where(go)) seek(go);
    else if (SHOWS[go]) admire(go);
    else if (go === 'reelle') world === sol ? setReal(true) : travel(sol.id, () => setReal(true));
    else startAct(go);
  };

  /* ---------- Visite guidée ---------- */
  const STAY = 9.5, TOUR = VOIE.TOUR;
  let bars = [];
  function stop(n) {
    if (n >= TOUR.length) return endTour();
    tour.n = n = Math.max(0, n); tour.t = 0;
    speak(TOUR[n][2]);
    bars.forEach((b, i) => { b.style.width = i < n ? '100%' : '0'; });
    aim();
  }
  function aim() {
    if (warp) { warp.then = aim; return; }
    if (!tour) return;
    const [w, name, , actual] = TOUR[tour.n];
    if (world.id !== w) return travel(w, aim);
    setReal(!!actual);
    const i = name ? BODIES.findIndex(b => b.name === name) : -1;
    if (i >= 0) { if (focus !== i) goTo(i); } else if (focus >= 0) goHome();
  }
  function startTour() {
    bars = setBars(TOUR.length); tour = { n: 0, t: 0, run: true }; html.classList.add('touring'); $('#info').classList.remove('on'); $('#tour').inert = false; $('#dock').inert = true;
    if (!playing) toggle();
    hint(); tourPlay(true); stop(0); $('#tnext').focus({ preventScroll: true });
  }
  function endTour(quiet) {
    if (!tour) return;
    tour = null; html.classList.remove('touring'); $('#tour').inert = true; $('#dock').inert = false;
    if (quiet === true) return;
    hint(); if (focus >= 0 && !warp) goTo(focus); // la fiche de l'astre où l'on s'arrête
    $('#explore').focus({ preventScroll: true });
  }
  function tourPlay(on) { tour.run = on; setTplay(on); }
  $('#tquit').onclick = () => act ? endAct() : endTour(); $('#tour').inert = true;
  const flip = () => { if (warp && !tour) return; if (!act) return tour && tourPlay(!tour.run); if (act.done) return startAct(act.id); act.play = !act.play; setTplay(act.play); };
  $('#tplay').onclick = flip; $('#tnext').onclick = () => stop(tour.n + 1); $('#tprev').onclick = () => stop(tour.n - 1);

  function goHome() {
    if (focus < 0 || warp || act) return;
    if (saved !== null) { sliderGoal = saved; saved = null; }
    fly(-1, wrap(frame + cam.th), world.ph || .5, homeDist(), real.on ? 4.5 : 2); hint();
    $('#info').classList.remove('on');
  }
  $('#close').onclick = () => goHome();

  function zoom(f) {
    idle = 0; learn(1);
    if (warp) return;
    if (act) { act.zoom = clamp((act.zoom || 1) * f, .45, 2.2); return; }
    if (focus < 0) {
      if (flight) return;
      const max = world.dist * 1.9 * clamp(1.3 / camera.aspect, 1, 1.667);
      if (f > 1 && goal.d * f > max && world.parent && !tour) return leave(); // reculer encore mène à la galaxie
      goal.d = clamp(goal.d * f, real.on ? .06 : world.dist * (world.near || .13), max);
    }
    else {
      const b = BODIES[focus], out = real.on ? homeDist() * .6 : viewDist(b) * 3.2, low = b.hole ? 14 : b.gal ? b.R * 1.4 : b.dot ? 5 : b.R * 1.7 * shrink(b, real.on ? 1 : 0);
      if (b.to && f < 1 && goal.d * f < low * 1.2 && !flight && !tour) return enter(); // plonger sur un repère fait entrer dans le système
      goal.d = Math.max(low, goal.d * f);
      if (goal.d > out && !flight && !tour) goHome(); // reculer assez loin ramène à la vue d'ensemble
      goal.d = focus < 0 ? goal.d : Math.min(goal.d, out);
    }
  }
  const screen = (p, out) => { v3.copy(p).project(camera); out.x = (v3.x + 1) / 2 * W; out.y = (1 - v3.y) / 2 * H; out.ok = v3.z < 1; return out; };
  const pxPer = p => H / (2 * Math.tan(20 * RAD) * camera.position.distanceTo(p));
  const pt = {};
  function pick(x, y, reach) {
    let best = -1, score = 1;
    BODIES.forEach((b, i) => {
      screen(b.pos, pt); if (!pt.ok || !b.group.visible) return;
      const s = Math.hypot(pt.x - x, pt.y - y) / Math.max(b.R * b.s * pxPer(b.pos) * 1.1, reach);
      if (s < score) { score = s; best = i; }
    });
    return best;
  }

  const ptr = new Map(); let moved = 0, vx = 0, vy = 0, pinch = 0;
  canvas.onpointerdown = e => {
    canvas.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptr.size === 1) moved = vx = vy = 0; else { moved = 99; pinch = 0; }
    canvas.classList.add('drag');
  };
  canvas.onpointermove = e => {
    const o = ptr.get(e.pointerId);
    if (!o && (tour || act || warp)) { hover = -1; return; }
    if (!o) { hover = pick(e.clientX, e.clientY, 18); if (hover === focus) hover = -1; canvas.classList.toggle('hit', hover >= 0); return; }
    const dx = e.clientX - o[0], dy = e.clientY - o[1];
    ptr.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.hypot(dx, dy); idle = 0;
    if (ptr.size === 2) {
      const [a, b] = [...ptr.values()], g = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pinch) zoom(pinch / g); pinch = g;
    } else if (moved > 5) { vx = mix(vx, dx, .5); vy = mix(vy, dy, .5); turn(dx, dy); if (moved > 40) learn(0); }
  };
  const turn = (dx, dy) => { goal.th -= dx * .0052; goal.ph = clamp(goal.ph + dy * .0045, world.galaxy ? .06 : world.map ? -1.4 : -.6, 1.5); };
  const up = e => {
    if (!ptr.delete(e.pointerId)) return;
    pinch = 0; if (ptr.size) return;
    canvas.classList.remove('drag');
    if (e.type === 'pointerup' && moved <= 5) { if (tour || act || warp || woke) return; const i = pick(e.clientX, e.clientY, e.pointerType === 'mouse' ? 18 : 30); if (world.duel) { if (i >= 0) { slot = pair.indexOf(i); versus(); } } else if (i >= 0 && i !== focus) goTo(i); else if (i < 0) learn(lesson.n); }
    else if (moved < 99 || !pinch) turn(clamp(vx, -40, 40) * 5, clamp(vy, -40, 40) * 3); // élan
    vx = vy = 0;
  };
  canvas.onpointerup = canvas.onpointercancel = up;
  canvas.onpointerleave = () => { hover = -1; };
  canvas.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(clamp(e.deltaY * (e.deltaMode ? 30 : 1), -120, 120) * (e.ctrlKey ? .01 : .0022))); }, { passive: false });

  /* ---------- Prise en main ----------
     Au premier lancement, trois gestes montrés sur la vraie scène : tourner, zoomer, toucher un astre.
     Rien n'est bloqué : faire le geste, ou toucher le vide, passe au suivant. n vaut -1 tant que rien n'est montré, 3 quand c'est fini. */
  const finger = matchMedia('(pointer:coarse)').matches, coach = $('#coach'), [dotA, dotB] = coach.querySelectorAll('i');
  const LESSONS = [['Faites glisser pour tourner', 3.2], [finger ? 'Écartez deux doigts pour zoomer' : 'Tournez la molette pour zoomer', 3.4], [finger ? 'Touchez un astre pour le visiter' : 'Cliquez sur un astre pour le visiter', 4.6]];
  const lesson = { n: -1, t: 0, at: 0, aim: 0, done: [] };
  try { if (localStorage.getItem('gestes')) lesson.n = 3; } catch { /* stockage refusé : on montre les gestes à chaque fois */ }
  function learn(k) { if (lesson.n >= 0 && lesson.n < 3) lesson.done[k] = true; }
  function nextLesson() {
    do lesson.n++; while (lesson.done[lesson.n]);
    lesson.t = lesson.at = 0; coach.hidden = lesson.n > 2;
    if (lesson.n > 2) { lesson.n = 3; try { localStorage.setItem('gestes', 'vus'); } catch { /* idem */ } return; }
    coach.dataset.step = lesson.n; coach.querySelector('p').textContent = LESSONS[lesson.n][0];
    if (lesson.n === 2) { // la planète la plus grosse à l'écran, loin des bords et des commandes
      let most = 0; lesson.aim = 0;
      sol.bodies.forEach((b, i) => { if (!i || b.of != null || b.comet || !b.group.visible) return; screen(b.pos, pt); const r = b.R * b.s * pxPer(b.pos); if (pt.ok && r > most && pt.x > 40 && pt.x < W - 40 && pt.y > H * .2 && pt.y < H * .68) { most = r; lesson.aim = i; } });
    }
  }
  const put = (el, x, y, size, alpha) => { el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${size.toFixed(3)})`; el.style.opacity = alpha.toFixed(3); };
  function teach(dt) {
    if (lesson.n > 2) return;
    const home = world === sol && focus < 0 && !tour && !act && !warp && !flight && !real.on;
    if (lesson.n < 0) { if (home && clock > 2 && !ptr.size) nextLesson(); return; }
    if (!home) { lesson.n = 2; return nextLesson(); } // parti ailleurs : la main est prise
    if (ptr.size) { put(dotA, 0, 0, 1, 0); put(dotB, 0, 0, 1, 0); return; } // à la personne de jouer
    if (lesson.done[lesson.n]) return nextLesson();
    const n = lesson.n, end = LESSONS[n][1], s = lesson.t += dt; if (s > end) return nextLesson();
    const show = smooth(0, .4, s) * (1 - smooth(end - .4, end, s)), x = W / 2, y = H * .6; coach.style.opacity = show.toFixed(3);
    if (n === 0) {
      const reach = Math.min(170, W * .4), at = calm ? 0 : (smooth(.6, 2.6, s) - .5) * reach;
      if (!calm) { turn(at - (lesson.at || -reach / 2), 0); lesson.at = at || 1e-6; }
      put(dotA, x + at, y, 1.25 - .25 * smooth(.3, .6, s), 1); put(dotB, 0, 0, 1, 0);
    } else if (n === 1) {
      const open = calm ? 1 : smooth(.5, 1.6, s) * (1 - smooth(1.9, 3, s)), gap = 34 + 50 * open;
      if (!calm) { goal.d *= Math.exp((lesson.at - open) * .5); lesson.at = open; }
      if (finger) { put(dotA, x - gap * .8, H / 2 + gap * .6, 1, 1); put(dotB, x + gap * .8, H / 2 - gap * .6, 1, 1); }
      else { put(dotA, x, y, 1, 1); put(dotB, 0, 0, 1, 0); dotA.style.setProperty('--roll', `${(-9 * open).toFixed(1)}px`); }
    } else { // un doigt se pose sur l'astre, une onde s'en échappe
      const b = BODIES[lesson.aim], r = Math.max(22, b.R * b.s * pxPer(b.pos) + 10) / 22, beat = calm ? .4 : s % 1.5 / 1.5; screen(b.pos, pt);
      put(dotA, pt.x, pt.y, 1.5 - .5 * smooth(0, .2, beat), smooth(0, .15, beat) * (1 - smooth(.55, .95, beat)));
      put(dotB, pt.x, pt.y, r * (.6 + .9 * smooth(.15, 1, beat)), smooth(.12, .25, beat) * (1 - smooth(.35, 1, beat)));
    }
  }

  /* ---------- Contemplation ----------
     Sans aucun geste, l'interface s'efface ; le premier geste la ramène, sans rien déclencher d'autre qu'un mouvement de caméra.
     Elle n'est que transparente (ni inert, ni visibility) : un lecteur d'écran la trouve toujours. */
  const REST = { bare: 10, hint: 25, card: 45 }; // secondes sans geste ; plus long quand il y a un texte à lire
  let still = 0, resting = false, held = false, woke = false, mouse = '';
  function wake() {
    still = 0; if (!resting) return false;
    resting = false; html.classList.remove('resting'); html.classList.add('back'); return true;
  }
  function rest(dt) {
    const busy = held || warp || flight || tour || act || world.duel || lesson.n >= 0 && lesson.n < 3; // le comparateur se lit : il reste affiché
    if (busy) { wake(); return; }
    still += dt; if (resting) return;
    if (still > 1) html.classList.remove('back');
    const card = $('#info'), read = card.classList.contains('on');
    if (still < (read ? REST.card : $('#hint').classList.contains('on') ? REST.hint : REST.bare)) return;
    if (read && card.classList.contains('more') || document.querySelector(':focus-visible')) return; // fiche dépliée, ou navigation au clavier
    resting = true; html.classList.add('resting');
  }
  const early = { capture: true, passive: true };
  addEventListener('pointerdown', () => { woke = wake(); held = true; }, early);
  for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => { held = false; still = 0; }, early);
  addEventListener('pointermove', e => { const at = `${e.clientX},${e.clientY}`; if (at !== mouse) { mouse = at; wake(); } }, early); // le navigateur envoie aussi des mouvements sur place
  for (const k of ['wheel', 'focusin']) addEventListener(k, wake, early);
  addEventListener('click', e => { if (woke && e.detail) { e.stopPropagation(); e.preventDefault(); } woke = false; }, true); // on ne touche pas un bouton qu'on ne voyait pas
  addEventListener('keydown', e => { if (wake() && e.key === 'Escape') e.stopImmediatePropagation(); }, true);

  function next(k) { // ordre de la barre, lunes visibles comprises
    const row = [...$('#picks').children].map(p => picks.indexOf(p)).filter(i => i >= 0 && !picks[i].hidden), at = row.indexOf(world.duel ? pair[slot] : focus);
    goTo(row[at < 0 ? k > 0 ? 0 : row.length - 1 : (at + k + row.length) % row.length]);
  }
  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const range = e.target.id === 'speed';
    if (menu.open || warp && !tour) return;
    if (act) { if (e.key === 'Escape') endAct(); else if (e.key === ' ' && !e.target.closest('button')) { e.preventDefault(); flip(); } return; }
    if (tour) {
      if (e.key === 'Escape') endTour(); else if (e.key === 'ArrowRight') stop(tour.n + 1); else if (e.key === 'ArrowLeft') stop(tour.n - 1);
      else if (e.key === ' ' && !e.target.closest('button')) { e.preventDefault(); tourPlay(!tour.run); }
      return;
    }
    if (e.key === 'Enter' && world.map && !e.target.closest('button,summary,a')) enter();
    else if (e.key === ' ' && !e.target.closest('button,summary,a')) { e.preventDefault(); toggle(); }
    else if (e.key === 'Escape') focus >= 0 ? goHome() : leave();
    else if (range) return;
    else if (e.key === 'ArrowRight') next(1);
    else if (e.key === 'ArrowLeft') next(-1);
    else if (e.key === '+' || e.key === '=') zoom(.8);
    else if (e.key === '-') zoom(1.25);
  });

  /* ---------- Qualité automatique ----------
     On mesure la durée des images. Trop longues : on baisse d'un ou plusieurs crans. Confortables assez longtemps : on remonte.
     Chaque monde et chaque scène garde son cran. Un cran : [finesse, lissage des bords, longueur des pas autour du trou noir] */
  const LEVELS = [[1, 4, 1], [.86, 2, 1], [.74, 2, 1.15], [.62, 2, 1.3], [.52, 0, 1.45], [.42, 0, 1.6]];
  const FLUID = 21, known = {}; // FLUID : durée moyenne acceptée, en ms (environ 48 images par seconde)
  let level = matchMedia('(pointer:coarse)').matches ? 1 : 0, spot = '', limit = FLUID, times = [], spent = 0, skip = 0, steady = 0, hold = 6000, before = null, wiped = false;
  function fit() {
    const [scale, samples, fine] = LEVELS[level], dpr = Math.max(.75, Math.min(devicePixelRatio || 1, 2) * scale);
    gl.setPixelRatio(dpr); gl.setSize(W, H, false); buffers(gl.domElement.width, gl.domElement.height, samples);
    DPR.value = dpr; FINE.value = fine; CLOSE.value = level < 4 ? 1 : 0; html.dataset.quality = level; wiped = true;
  }
  function settle(to = level) { times = []; spent = 0; skip = 300; if (to !== level) { level = to; steady = 0; fit(); } }
  /* À appeler avant de dessiner : changer la taille de l'image l'efface */
  function pacing(ms) {
    const here = act?.id || world.id;
    if (here !== spot) {
      known[spot] = level; spot = here; steady = 0; hold = 6000; before = null;
      if (limit < 36 || limit > 44) limit = FLUID; // sinon l'écran est bridé à 30 images par seconde (économie d'énergie)
      settle(known[here]);
    }
    if (ms > 1000 || clock < 2 || warp || document.hidden) return settle();
    if (skip > 0) { skip -= ms; return; }
    times.push(ms); spent += ms; if (spent < 700 || times.length < 8) return;
    const n = Math.floor(times.length * .9), mean = times.sort((a, b) => a - b).slice(0, n).reduce((a, b) => a + b) / n; // sans les accrocs isolés
    if (mean < 19) limit = FLUID;
    if (mean <= limit) {
      steady += spent; before = null; times = []; spent = 0;
      if (level && steady > hold && !flight) settle(level - 1);
    } else if (level < LEVELS.length - 1) {
      before ??= { level, mean }; hold = Math.min(hold * 2, 240000);
      settle(Math.min(LEVELS.length - 1, level + (mean > limit * 3 ? 3 : mean > limit * 1.8 ? 2 : 1)));
    } else if (before && mean > before.mean * .85) { limit = mean * 1.2; settle(before.level); before = null; } // baisser n'a rien changé : autant rester beau
    else settle();
  }

  /* Trois mises en page : large, small (portrait), low (téléphone en paysage) */
  let layout = '';
  function resize() {
    const before = focus < 0 ? homeDist() : viewDist(BODIES[focus]);
    W = innerWidth; H = innerHeight;
    layout = H <= 520 && W > H * 1.2 ? 'low' : W <= 760 ? 'small' : 'large';
    html.dataset.layout = layout;
    fit(); camera.aspect = W / H;
    goal.d *= (focus < 0 ? homeDist() : viewDist(BODIES[focus])) / before; // garde le zoom choisi quand l'écran pivote
    labels.forEach((l, i) => { BODIES[i].w = 0; });
    html.style.setProperty('--dock', `${$('#dock').offsetHeight}px`);
    if (focus >= 0) picks[focus].scrollIntoView({ inline: 'center', block: 'nearest' });
  }
  addEventListener('resize', resize); build(sol); sol.root.visible = true; dock(); resize(); goal.d = homeDist();
  const full = $('#full');
  if (document.fullscreenEnabled) {
    full.hidden = false;
    full.onclick = () => { menu.close(); (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => { full.hidden = true; }); };
    addEventListener('fullscreenchange', () => { tell(full, document.fullscreenElement ? 'Quitter le plein écran' : 'Plein écran'); });
  }

  /* ---------- Boucle ---------- */
  let last = performance.now();
  function step(now) {
    /* Menu ouvert : l'espace attend, figé derrière le verre. Le menu défile sans accroc et la qualité ne bouge pas. */
    if (menu.open && !wiped) { last = now; still = 0; settle(); requestAnimationFrame(step); return; }
    wiped = false;
    const raw = now - last, dt = Math.min(.05, raw / 1000); last = now; clock += dt; idle += dt; pacing(raw);
    const ease = k => 1 - Math.exp(-dt * k);

    /* Temps */
    if (Math.abs(slider - sliderGoal) > .05) { slider = mix(slider, sliderGoal, ease(3.5)); $('#speed').value = slider; showRate(); }
    pace = mix(pace, playing ? 1 : 0, ease(6)); if (!playing && pace < .002) pace = 0;
    const rate = act ? act.play ? act.days || 0 : 0 : speedOf(slider) * pace;
    t += rate * dt;
    if (jump) { jump.k = Math.min(1, jump.k + dt / 3.2); jump.e = smooth(0, 1, jump.k); t = mix(jump.from, jump.to, jump.e); if (jump.k === 1) { jump = null; hint(); } }
    else if (said > 0 && (said -= dt) <= 0) hint(); // la phrase s'efface pour laisser voir les planètes
    if (!world.map) {
    const when = new Date(J2000 + t * DAY), year = when.getFullYear(), date = year < SURE[0] || year > SURE[1] ? `vers ${year}` : dateFmt.format(when); // au-delà, les positions perdent en précision
    if (date !== shownDate) { $('#date').textContent = shownDate = date; $('#today').classList.toggle('on', Math.abs(t - nowDays()) > 20); }
    }

    /* Astres */
    if (real.k !== +real.on) { real.k = clamp(real.k + (real.on ? 1 : -1) * dt / 3, 0, 1); REAL.value = sol.real = smooth(0, 1, real.k); }
    const far = smooth(35, 150, cam.d), turnRate = act ? act.play ? act.spin || 0 : 0 : pace * Math.pow(speedOf(slider), .25);
    if (world.duel) poseDuel(calm ? 1 : ease(5));
    world.sights?.update(focus, hover, clock, camera, dt);
    if (world.galaxy) { // la galaxie s'assombrit derrière un objet de Messier
      quiet = mix(quiet, BODIES[focus]?.messier ? .3 : 1, ease(2.5));
      spiral.children.forEach(m => { const g = m.material.uniforms.gain; if (g) g.value = (m.gain ??= g.value) * quiet; });
    }
    BODIES.forEach((b, i) => {
      if (b.messier) { b.s = Math.max(Math.min(1, 9 / (b.R * pxPer(b.pos))), i === focus ? 1 : 0); return; }
      if (b.gal) { b.pts.gain.value = clamp(b.R * pxPer(b.pos) / 260, .03, .9); b.k = b.s = 1; return; }
      if (b.dot) {
        b.k = camera.position.distanceTo(b.pos) * .0095 * (i === hover || i === focus ? 1.25 : 1); b.s = b.k; b.group.scale.setScalar(b.k);
        const u = b.mesh.material.uniforms; u.time.value = clock + i; u.hot.value = mix(u.hot.value, i === hover || i === focus ? 1.4 : 0, ease(8));
        return;
      }
      if (b.orbit2) { const a = t / b.orbit2.P * TAU + b.orbit2.turn; b.pos.set(b.orbit2.d * Math.cos(a), 0, -b.orbit2.d * Math.sin(a)); }
      if (b.star || b.hole) b.mesh.material.uniforms.time.value = clock + i * 9;
      if (b.corona) { b.corona.material.uniforms.time.value = clock + i * 9; 
        /* À l'échelle réelle, le Soleil reste un point éclatant même quand son disque est trop petit pour être vu */
        const glare = b.km && !b.twin ? REAL.value * 170 * LINE.value * camera.position.distanceTo(b.pos) / b.s : 0; b.corona.scale.setScalar(Math.max(b.R * 16 * (b.twin ? 1 : mix(1, .8, far)), glare)); }
      if (b.hole) return;
      if (b.el) {
        const M = jump && b.leap ? b.leap[0] + b.leap[1] * jump.e : meanAnomaly(b.el, t);
        toScene(kepler(b.el, M, b.au), b.pos, world); b.lon = Math.atan2(b.au.y, b.au.x);
        const u = b.orbit.material.uniforms; u.head.value = ((M / TAU) % 1 + 1) % 1;
        if (b.comet) toScene(kepler(b.el, M + .0005, {}), b.heading ||= new THREE.Vector3(), world).sub(b.pos).normalize(); // sens de la course
        if (!b.star) b.mesh.material.uniforms.amb.value = .008 + .16 * far; // contre-jour adouci vu de loin
        u.fat.value = mix(u.fat.value, i === hover ? 3.2 : 2, ease(10));
        u.force.value = mix(u.force.value, i === hover ? 2.4 : (focus < 0 ? 1 : i === focus ? 0 : .25) * (b.comet ? .4 : 1), ease(8));
      }
      b.k = mix(b.k, mix(1, b.big, far * (1 - REAL.value)) * (i === hover && focus < 0 ? 1.2 : 1), ease(12));
      b.s = b.fit ?? b.k * shrink(b, world === sol ? REAL.value : 0); b.group.scale.setScalar(b.s);
      const relief = b.mesh.material.uniforms.bump; if (relief?.value) { b.relief ??= relief.value; relief.value = b.relief * b.s; }
      if (b.ring) b.rings.material.uniforms.R.value = b.R * b.s;
      if (b.of != null) return;
      b.mesh.rotation.y += dt * turnRate * .16 * Math.sign(b.day) * Math.pow(24 / Math.abs(b.day), .35);
    });
    if (!flight) { // hors vol : on échange les textures sans à-coup visible
      if (HD.list.length && HD.owner !== focus) blur();
      if (HD.ready) { HD.list = HD.ready.map(([u, x]) => { const low = u.value; u.value = x; return [u, x, low]; }); HD.owner = focus; HD.ready = null; }
    }
    clouds.forEach(u => { u.time.value = clock; });
    if (world === sol) {
    SOL[EARTH].mesh.material.uniforms.drift.value = (clock * .0006) % 1; SOL[EARTH].mesh.material.uniforms.tick.value = clock % 900;
    belt.time.value = jump ? jump.belt + clamp(jump.to - jump.from, -4000, 4000) * jump.e : belt.time.value + rate * dt; WIND.value = clock * .06;
    FX.flash = FX.shake = FX.blur = FX.dark = 0;
    if (act) playAct(dt);
    SOL.forEach(b => {
      if (b.of == null) return;
      const p = SOL[b.of], md = Math.exp(mix(Math.log(b.md), Math.log(b.a * KM), REAL.value)), near = (act?.light || far < .5) && !b.hush && !SOL[EARTH].hush && p.group.visible;
      b.ang += dt * Math.min(rate * TAU / b.P, 1.2);
      if (b.of === EARTH && !act && !jump && rate * TAU / b.P < 1.2) b.ang += wrap(moonLon(t) - b.ang) * ease(3); // la Lune rejoint sa vraie place dès que le temps ne file plus
      v3.set(Math.cos(b.ang), b.of === EARTH ? .08 * Math.sin(b.ang) : 0, -Math.sin(b.ang)); if (b.of !== EARTH) v3.applyQuaternion(p.group.quaternion);
      b.pos.copy(p.pos).addScaledVector(v3, md); b.mesh.rotation.y = b.ang + Math.PI; b.lon = p.lon;
      b.group.visible = near; b.track.visible = near && !act && b.of === family(); b.track.position.copy(p.pos); b.track.scale.setScalar(md); if (b.of !== EARTH) b.track.quaternion.copy(p.group.quaternion); else b.track.rotation.x = -.08;
    });
    SOL.forEach(b => { b.shade?.forEach((o, i) => { b.mesh.material.uniforms.occ.value[i].set(o.pos.x - b.pos.x, o.pos.y - b.pos.y, o.pos.z - b.pos.z, o.group.visible ? o.R * o.s : 0); }); });
    act?.late?.(act.s, act.play ? dt : 0, clock);
    life.update({ dt, clock, act, real: REAL.value, near: b => b.R * b.s * pxPer(b.pos), focus: BODIES[focus], line: LINE.value, thrift: level > 2 });
    } else if (act) { FX.flash = FX.shake = FX.blur = FX.dark = 0; playAct(dt); }

    /* Caméra */
    if (focus < 0 && idle > 3 && !flight && !calm && !act?.light && !world.duel) goal.th += dt * (world.map ? .008 : .012);
    if (tour && !flight && !ptr.size) { goal.th += dt * .035; if (tour.run && !warp) { tour.t += dt; bars[tour.n].style.width = `${Math.min(1, tour.t / STAY) * 100}%`; if (tour.t > STAY) stop(tour.n + 1); } }
    const k = ease(10); cam.th = flight ? goal.th : mix(cam.th, goal.th, k);
    let th, ph, d;
    const want = frameGoal(), df = wrap(want - frame);
    frame += flight ? df : clamp(df, -dt * .6, dt * .6); // le décor ne tournoie pas quand le temps file
    if (flight) {
      const f = flight; f.k = Math.min(1, f.k + dt / f.dur);
      const x = f.k, s = x < .5 ? 8 * x ** 4 : 1 - 8 * (1 - x) ** 4, arc = Math.sin(Math.PI * s);
      target.lerpVectors(f.from.p, place(), s);
      th = f.from.th + (f.turn + wrap(frame - f.f0) + goal.th - f.th0) * s;
      ph = mix(f.from.ph, goal.ph, s) + arc * Math.min(.5, f.hump * .3);
      d = Math.exp(mix(Math.log(f.from.d), Math.log(goal.d), s) + arc * f.hump);
      cam.ph = ph; cam.d = d; if (x === 1) flight = null;
    } else {
      target.copy(place());
      cam.ph = ph = mix(cam.ph, goal.ph, k); cam.d = d = Math.exp(mix(Math.log(cam.d), Math.log(goal.d), k)); th = frame + cam.th;
    }
    /* Voyage : on accélère, l'image file, le monde change au plus sombre, puis on ralentit */
    final.uniforms.warp.value = FX.blur; final.uniforms.gloom.value = 1 - FX.dark; final.uniforms.flash.value = FX.flash;
    if (warp) {
      const w = warp; w.k = Math.min(1, w.k + dt / 2);
      if (w.k >= .5 && !w.done) { w.done = true; show(w.to); w.mid?.(); if (w.to.duel) versus(); th = cam.th; ph = cam.ph; d = cam.d; }
      const h = w.k < .5 ? w.k * 2 : 2 - w.k * 2, e = h * h * (3 - 2 * h);
      if (!calm) { d *= Math.exp(w.way * (w.done ? -1 : 1) * h * h * 1.5); final.uniforms.warp.value = e; }
      final.uniforms.gloom.value *= 1 - Math.pow(h, 5);
      if (w.k === 1) { warp = null; w.then?.(); if (world.catalogue) hint(); }
    }
    if (act) { act.lens = mix(act.lens || 1, act.zoom || 1, ease(8)); d *= act.lens * clamp(Math.pow(1 / camera.aspect, .85), 1, 1.6); }
    camera.position.set(target.x + d * Math.cos(ph) * Math.cos(th), target.y + d * Math.sin(ph), target.z - d * Math.cos(ph) * Math.sin(th));
    if (FX.shake > .0005 && !calm) camera.position.add(v3.set(Math.sin(clock * 71) + Math.sin(clock * 43), Math.sin(clock * 59) + Math.sin(clock * 37), Math.sin(clock * 67)).multiplyScalar(FX.shake * d * .25));
    camera.lookAt(target); camera.near = clamp(d * .08, 1e-6, .1); // plan proche adapté, pour frôler une Terre à sa vraie taille
    act?.camera?.(act.s);
    /* Recentre l'astre dans l'espace laissé libre par l'interface */
    const open = focus >= 0 && !tour && !act && !resting, low = layout === 'low', small = layout === 'small';
    const gx = !open || small ? 0 : low ? $('#info').offsetWidth / 2 : Math.min(180, W * .16);
    const gy = world.duel ? ($('#dock').offsetHeight + $('#versus').offsetHeight) / 2 - (low ? 22 : 34) : low ? 26 : small && open ? ($('#dock').offsetHeight + $('#info').offsetHeight) / 2 - 40 : act?.light ? 0 : open ? 40 : 34;
    ox = mix(ox, gx, ease(4)); oy = mix(oy, gy, ease(4));
    camera.setViewOffset(W, H, ox, oy, W, H); camera.updateMatrixWorld();
    sky.position.copy(camera.position); if (bulge) bulge.quaternion.copy(camera.quaternion);
    facing.forEach(([w, m]) => { if (w === world) { m.quaternion.copy(m.parent.quaternion).invert().multiply(camera.quaternion); } });
    LINE.value = 2 * Math.tan(20 * RAD) / H; FX.px.value = gl.domElement.height / (2 * Math.tan(20 * RAD));

    /* Étiquettes, sans chevauchement */
    const boxes = [];
    [...BODIES.keys()].sort((a, b) => (b === hover) - (a === hover) || BODIES[b].R - BODIES[a].R || !!BODIES[b].fame - !!BODIES[a].fame).forEach(i => {
      const b = BODIES[i], el = labels[i], r = b.R * b.s * pxPer(b.pos); screen(b.pos, pt);
      b.w ||= el.offsetWidth;
      if (b.mesh.geometry === ball || b.mesh.geometry === pebble) { const g = r > 60 ? ball : pebble; b.mesh.geometry = g; if (b.halo) b.halo.geometry = g; } // de loin, une sphère plus simple suffit
      const x = pt.x - b.w / 2, y = pt.y + r * (b.ring ? 1.25 : 1) + 5;
      let on = pt.ok && !b.mute && (!b.messier || b.fame || cam.d < world.dist * .4) && !warp && b.group.visible && (b.of == null || b.of === family()) && (!act || i === act.aim) && !(b.quiet && i !== hover) && (!world.duel || r < 7) && ((focus < 0 || (b.dot || real.on || b.of != null) && i !== focus && !(open && !small && pt.x > W * .58)) && !(flight && flight.k < .6) || i === hover);
      if (on && i !== hover) on = !boxes.some(q => x < q[0] + q[2] && x + b.w > q[0] && y < q[1] + 21 && y + 21 > q[1]);
      if (on) boxes.push([x, y, b.w + 4]);
      el.className = on ? i === hover ? 'on hot' : 'on' : '';
      el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    });

    /* Distance en direct */
    if (world === sol && $('#far') && focus >= 0 && BODIES[focus].of == null && !tour && !act && ++tick % 12 === 0) {
      const a = BODIES[focus].au, o = focus === EARTH ? BODIES[0].au : BODIES[EARTH].au;
      $('#far').textContent = `${num(Math.hypot(a.x - o.x, a.y - o.y, a.z - o.z) * 149.5979)} M km`;
    }
    teach(dt); rest(dt); draw();
    requestAnimationFrame(step);
  }

  /* Entrée en scène, ou arrivée directe sur un astre (#saturne) */
  const first = location.hash.slice(1); // lu avant que l'entrée en scène ne réécrive l'adresse
  const route = to => {
    const h = typeof to === 'string' ? to : location.hash.slice(1), i = sol.bodies.findIndex(b => b.id === h), w = WORLDS.find(w => w.hash === h);
    if (tour || act) return;
    if (SCENES[h]) return startAct(h); if (SHOWS[h]) return admire(h); if (MESSIER.where(h)) return seek(h);
    if (i >= 0) { if (world !== sol) travel(sol.id, () => goTo(i)); else if (i !== focus) goTo(i); }
    else if (w && (h || world !== sol)) travel(w.id);
  };
  addEventListener('hashchange', route);
  showRate();
  Object.assign(cam, { th: -2.6, ph: 1.15, d: 620 });
  if (calm) Object.assign(cam, goal); else fly(-1, -1.2, .5, homeDist(), 3.6);
  requestAnimationFrame(n => { last = n; step(n); $('#load').classList.add('off'); setTimeout(() => route(first), 600); });
}
}
