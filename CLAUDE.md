# Du système solaire à l’Univers

Simulation 3D en français, installable sur téléphone. Présentation, crédits et rôle des fichiers : `README.md`.
En ligne : https://lekals.github.io/systeme-solaire/ (GitHub Pages, branche `main`, racine du dépôt).

## Ce qui est attendu
- Répondre en français, en tutoyant. Toute l'interface est en français.
- Priorités : beau, spectaculaire, et surtout **très simple à utiliser**. Un nouveau contenu va dans le menu « Expériences », pas dans un bouton de plus à l'écran.
- Utilisable en portrait **et en paysage sur téléphone**, au doigt, à la souris et au clavier.
- Rester honnête : signaler ce qui est adapté ou imaginé. Chaque scénario catastrophe finit par « Risque réel : … » (un test le vérifie).
- Le dépôt et le site sont publics : aucune donnée personnelle ni clé, et seulement des images, sons et polices dont la licence est claire et créditée.

## Travailler
- `npm test` avant chaque envoi (environ une minute). Tout envoi sur `main` est mis en ligne, **même si les tests GitHub échouent**.
- Pas de compilation ni de dépendance au chargement : scripts classiques, dans l'ordre three → `worlds.js` → `messier.js` → `scenes.js` → `life.js` → `app.js` → `glass.js` → `installer.js`.
- Chemins toujours relatifs : le site est servi dans un sous-dossier.
- Fichier ajouté : le déclarer dans `sw.js` (`PAGE` pour le code, `FILES` pour le reste ; sauf les textures chargées à l'approche d'un astre), sinon il manque hors ligne. Fichier de `tex/`, `vendor/`, `fonts/` ou `icons/` modifié : augmenter `STATIC`.
- Changement visuel : regarder des captures en 390×700, 740×360 et grand écran. `tests/aide.mjs` ouvre l'app et avance le temps avec `go(secondes)`.
- Le rendu des tests est logiciel : il ne dit rien de la fluidité sur un vrai téléphone.

## Repères dans le code
- **Mondes** : `travel(id, then, mid)` fait la transition ; `mid` s'exécute au moment le plus sombre. Le monde parent s'atteint en reculant.
- **Mises en page** : `html[data-layout]` vaut `large`, `small` (portrait) ou `low` (paysage bas) ; `html[data-world]` vaut `sol`, `other`, `galaxy` ou `duel` (comparateur).
- **Scènes** (`scenes.js`) : durée, phrases, plans de caméra, `begin/run/late/camera/end`. Ajouter un scénario : la scène, une carte `data-go` dans `index.html`, et son nom dans `tests/experiences.test.mjs`.
- **Supernova** (`supernova` dans `scenes.js`) : l'étoile est à l'origine, système solaire et ceinture (`sol.belt`) cachés. Son nuage est un volume traversé par des rayons dans une texture de bruit 3D (`fog`, calculée une fois), dessiné dans `soft.scene`. `FX.dark` fait un fondu au noir ; `nova` éclaire la Terre depuis une seconde source.
- **Tempête solaire** (`tempete`) : `alive` laisse `life.js` dessiner boucles et aurores pendant la scène, qui commande `erupt` (direction de l'éruption) et `storm` (0 à 1, élargit les aurores). `outage` éteint les villes par régions. Le nuage de gaz réutilise celui de la supernova.
- **Échelle réelle** : `AU` et `KM` convertissent les vraies distances ; ailleurs, tailles et distances sont compressées.
- **Qualité** (`LEVELS`, `pacing` dans `app.js`) : automatique, sans réglage à l'écran. Six crans, retenus par monde et par scène, lisibles dans `html[data-quality]` (0 = maximum). Les tests simulent un appareil lent avec `window.cadence`.
- **Interface épurée** (demande de l'auteur, qui trouvait le premier verre trop présent) : seuls la barre et le menu ont un fond de verre, sans reflets ni bordures. La fiche est du texte sur un voile (`#veil`), avec trois données puis « En savoir plus ». La vitesse s'ouvre en touchant `#rate`. « À propos » et « Plein écran » sont en bas du menu. Ne rien ajouter à l'écran sans nécessité.
- **Verre liquide** : styles à la fin de `index.html`, comportement dans `glass.js`. Lentille au cran 0 (Chromium seulement), flou aux crans 1 et 2, fond presque opaque ensuite. Le fond est assombri exprès : un test exige un contraste de 4,5 devant du blanc.
- **Menu ouvert** : la boucle est figée (`step`), l'image reste derrière le verre.
- **Grandes lueurs** : les ajouter à `soft.scene`, dessinée en basse définition, plutôt qu'à la scène : des centaines de grands points transparents coûtent très cher sur téléphone.
- **Objets de Messier** (`messier.js`) : une ligne par objet (données, texte, aspect). Mondes `messier` (Voie lactée) et `superamas` (galaxies, entre `groupe-local` et `univers`), à l'échelle vraie ; M31, M32, M33 et M110 sont dans `groupe-local`. Un seul dessin pour tous les repères, et deux « portraits » réutilisés : ne pas créer un dessin par objet.
- **Espace vivant** (`life.js`) : aurores (`aurora` dans `SOL`), boucles et éruptions du Soleil, comètes. Cachés pendant les scénarios et quand c'est trop petit ; `window.vivant()` donne leur état aux tests. Une éruption renforce les aurores. Vues du menu « Admirer » : `SHOWS` dans `app.js`.
- **Comètes** : astres de `sol.bodies` placés après `SOL`, donc ignorés des scènes. Leur bouton n'apparaît que si on les visite ; elles sont cachées à l'échelle réelle. Ajouter une comète : `LIFE.COMETS`.
- **Prise en main** (`LESSONS`, `teach` dans `app.js`) : trois gestes au premier lancement, retenus par `localStorage.gestes`. Elle bouge la caméra : les tests la coupent, sauf avec `open(s, { premier: true })`.
- **Contemplation** (`rest`, `wake` dans `app.js`) : sans geste, `html.resting` efface l'interface après 10 s, 25 s avec un texte d'aide, 45 s avec une fiche ; jamais fiche dépliée, menu, prise en main, scène, comparateur ou focus clavier. Le toucher qui la ramène ne choisit rien. Un nouvel élément à l'écran est à ajouter au sélecteur `.resting` de `index.html`.
- **Voyage dans le temps** (`askDate`, `visitDate`, `leap` dans `app.js`) : toucher la date, ou le menu. Le temps s'arrête à la date choisie, à midi. Pendant le saut, chaque planète fait trois tours au plus (`b.leap`), sinon elles clignotent. Positions comparées à DE405 : erreur sous 0,4° de 1800 à 2100 (`SURE`) ; au-delà, l'app n'affiche que « vers » et l'année. La Lune est à sa vraie place (`moonLon`) quand le temps ne file pas ; les autres lunes non. La date choisie reste dans `localStorage.date`, jamais dans l'adresse. `window.ciel()` donne les longitudes aux tests.
- **Aspect d'une planète** : réglé par ses données dans `SOL` (`flat`, `gas`, `dust`, `turb`, `tone`, `dusk`, `air`, expliqués en tête de liste). Les ombres des lunes sur Jupiter et Saturne sont calculées (`occ`) ; pas celle de la Lune, trop fréquente à cause des distances compressées.
- **Vrai relief** (`dem` dans `SOL` : Lune, Mars, Mercure) : image de pentes `tex/<id>-relief.jpg`, chargée à la première visite comme les textures `-hd` (`carve`), donc pas dans `sw.js`. Rouge : pente vers l'est, vert : vers le nord (127,5 = plat, 255 = pente maximale), bleu : 255. `dem` : cette pente maximale, puis l'accentuation à l'écran. Tant que l'image manque, le relief est déduit de la couleur (`bump`). Une autre planète n'a besoin que de son image et de `dem`.
- **Lunes** : ce sont des astres de `SOL` avec un parent (`of`), placés après les planètes à chaque image.

## Pièges déjà rencontrés
- three.js r160 est la dernière version avec un fichier `three.min.js` classique ; passer à la suivante impose les modules ES.
- L'adresse d'une scène ne doit pas reprendre l'identifiant d'un astre : `#lune` est la Lune, la scène s'appelle `lune-brisee`.
- Une scène doit tout remettre en place en se terminant ou si on la quitte (Terre, Soleil, planètes, caméra).
- Les étoiles n'ont pas les mêmes uniforms que les planètes : tester `b.star` avant d'écrire dans un matériau.
- En portrait, reculer la caméra des scènes pour que le sujet tienne en largeur.
- Lueurs et boules de feu : `depthTest: false`, sinon le globe les coupe.
- Les tests ne dessinent les textures calculées que si elles font 1024 ou 2048 de large.
- Changer la taille de l'image l'efface : le faire avant de dessiner, jamais après, sinon l'écran clignote.
- `pow` d'un nombre négatif n'est pas défini : `.5+.5*cos(x)` descend juste sous 0 sur certaines cartes graphiques, et un seul pixel invalide (NaN) devient un point noir à halo blanc. Utiliser `wave(x)` (dans `NOISE`), et `clamp` ou `max` ailleurs. `safe` protège l'image finale. Le rendu logiciel des tests ne montre pas ce défaut seul : `pixels.test.mjs` l'injecte.
- Respecter `prefers-reduced-motion` (constante `calm`) pour secousses, flashs et vibrations.

## Suite envisagée
1. Vérifier sur de vrais téléphones que la qualité automatique suffit, surtout dans `#trou` et `#andromede`.
2. Son discret, coupé par défaut, et vibrations pendant les catastrophes (l'API de vibration n'existe pas dans Safari sur iPhone).
3. App Store et Google Play avec Capacitor.

Pas de Firebase ni de serveur tant qu'il n'y a ni comptes ni données à synchroniser.
