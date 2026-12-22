# Du système solaire à l’Univers

Un voyage 3D dans le navigateur, simple à utiliser : on touche un astre pour voler vers lui, on recule pour passer du système solaire à la Voie lactée, puis à l’Univers observable.

- **Explorer** : 8 planètes à leur position du jour, 6 lunes, 3 comètes sur leur vraie orbite, 7 autres systèmes, les galaxies voisines
- **Objets de Messier** : les 110 nébuleuses, amas et galaxies, à leur vraie direction et à leur vraie distance
- **Contemplation** : sans aucun geste, l'interface s'efface ; elle revient au premier toucher
- **Expériences** : visite guidée, voyage à une date choisie (de 1800 à 2100), voyage à la vitesse de la lumière, comparateur de tailles, échelle réelle
- **Admirer** : aurores polaires, éruptions solaires, comète la plus proche du Soleil
- **Et si… ?** : huit scénarios catastrophe, avec le risque réel à la fin
- **Installable** sur téléphone et ordinateur, et utilisable sans réseau

## Lancer et tester

```bash
npm install
npm start      # http://localhost:8080
npm test       # il faut Chromium : npx playwright install chromium
```

Il n’y a ni compilation ni serveur : le dossier peut être publié tel quel sur n’importe quel hébergement de fichiers en HTTPS.

## Le code

| Fichier | Rôle |
| --- | --- |
| `index.html` | Interface et styles, avec trois mises en page (`large`, `small`, `low`) |
| `app.js` | Moteur : positions des planètes, shaders, caméra, navigation, lunes, comparateur |
| `worlds.js` | Autres systèmes, galaxies, textes de la visite guidée |
| `life.js` | Aurores, éruptions solaires, comètes |
| `messier.js` | Les 110 objets de Messier : données, mondes « Objets de Messier » et « Superamas local », dessins, liste |
| `scenes.js` | Voyage à la lumière et scénarios |
| `glass.js` | Verre liquide : point sous l’astre choisi, bords de la barre qui courbent l’image |
| `sw.js`, `installer.js`, `manifest.webmanifest` | Installation et mode hors ligne |

Si un fichier de `tex/`, `vendor/`, `fonts/` ou `icons/` change, augmentez le numéro de `STATIC` dans `sw.js`, sinon les appareils déjà installés gardent l’ancien.

## Sources et crédits

- Positions des planètes : éléments orbitaux du JPL (NASA)
- Orbites des comètes : Wikipédia ([Encke](https://en.wikipedia.org/wiki/Comet_Encke), [Halley](https://en.wikipedia.org/wiki/1P/Halley), [Tchouri](https://en.wikipedia.org/wiki/67P/Churyumov%E2%80%93Gerasimenko)), d’après le JPL
- Textures : [Solar System Scope](https://www.solarsystemscope.com/textures/) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), redimensionnées) et [NASA Blue Marble](https://visibleearth.nasa.gov/collection/1484/blue-marble)
- Relief de la Lune, de Mars et de Mercure : pentes calculées depuis les cartes d’altitude publiées par l’USGS Astrogeology Science Center, accentuées à l’affichage (2,6 fois, 3,5 fois et 3,4 fois). [Lune](https://astrogeology.usgs.gov/search/map/moon_lro_lola_dem_118m) : LRO, équipe LOLA (NASA), domaine public. [Mars](https://astrogeology.usgs.gov/search/map/mars_mgs_mola_dem_463m) : Mars Global Surveyor, équipe MOLA (NASA), CC0. [Mercure](https://astrogeology.usgs.gov/search/map/mercury_messenger_global_dem_665m) : MESSENGER, K. Becker et al. (USGS, NASA, ASU, JHUAPL, Carnegie), sans restriction d’accès
- Objets de Messier : positions, éclats et inclinaisons d’après [OpenNGC](https://github.com/mattiaverga/OpenNGC) ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), le tableau de `messier.js` garde cette licence), distances arrondies d’après [Wikipédia](https://en.wikipedia.org/wiki/Messier_object) et la NASA. Leur aspect est dessiné par le code, d’après les photos
- [three.js](https://threejs.org) r160 (MIT, voir `vendor/three-LICENSE.txt`), police [Jost](https://github.com/indestructible-type/Jost) (OFL, voir `fonts/OFL.txt`)

Les tailles, distances et durées sont adaptées pour rester visibles, sauf en échelle réelle, dans le voyage à la lumière et dans le comparateur. L’aspect des exoplanètes est imaginé ; celui des lunes de Jupiter et de Saturne, d’Uranus et de Neptune est dessiné d’après les photos des sondes. Uranus et Neptune ont leurs [couleurs corrigées en 2024](https://www.ox.ac.uk/news/2024-01-05-new-images-reveal-what-neptune-and-uranus-really-look-0) ; de près, les plus fins détails des nuages et des anneaux sont ajoutés par le code.
