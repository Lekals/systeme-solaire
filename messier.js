/* Les 110 objets de Messier, à leur vraie direction et à leur vraie distance.
   70 sont dans la Voie lactée (monde « messier »), 4 dans le Groupe local, 36 dans le superamas de la Vierge (monde « superamas »).
   Positions, éclats et inclinaisons : OpenNGC (CC BY-SA 4.0 : ce tableau garde cette licence). Distances arrondies : NASA et Wikipédia.
   L'aspect est dessiné ici d'après les photos ; ce ne sont pas des images réelles. */
self.MESSIER = (() => {
const TAU = Math.PI * 2, RAD = Math.PI / 180;
/* [numéro, genre, autre nom, ascension droite, déclinaison, distance en milliers d'années-lumière, constellation, à voir avec (o œil, j jumelles, t télescope), nom, texte, aspect]
   Genres : neb nébuleuse, pn étoile mourante, snr étoile explosée, oc amas ouvert, gc amas globulaire, gal galaxie, cloud et pair curiosités, local déjà dans le Groupe local
   Aspect. Amas globulaire : c = concentration. Amas ouvert : n étoiles, age de 0 (bleu) à 1 (doré). Nébuleuse : t = forme.
   Galaxie : k (s spirale, e elliptique, l lenticulaire, i irrégulière), arms, pitch, bar, blue, core, flock, dust, ring ; q et pa = aplatissement et orientation vus de la Terre */
const DATA = [
  [1, 'snr', 'NGC 1952', 83.633, 22.014, 6.5, 'Taureau', 't', 'Nébuleuse du Crabe', 'Les restes d’une étoile que des astronomes chinois ont vue exploser en 1054. En son cœur, une étoile morte tourne 30 fois par seconde.', {}],
  [2, 'gc', 'NGC 7089', 323.363, -0.823, 37.5, 'Verseau', 'j', 'M2', 'Environ 150 000 étoiles serrées en boule. C’est l’un des plus gros amas de ce genre.', { c:.7 }],
  [3, 'gc', 'NGC 5272', 205.547, 28.375, 33.9, 'Chiens de chasse', 'j', 'M3', 'Un demi-million d’étoiles, deux fois et demie plus vieilles que le Soleil.', { c:.6 }],
  [4, 'gc', 'NGC 6121', 245.897, -26.526, 7.2, 'Scorpion', 'j', 'M4', 'L’un des amas globulaires les plus proches de nous, juste à côté de l’étoile rouge Antarès dans le ciel.', { c:.35 }],
  [5, 'gc', 'NGC 5904', 229.641, 2.083, 24.5, 'Serpent', 'j', 'M5', 'Un des plus vieux amas de la galaxie : environ 12 milliards d’années.', { c:.65 }],
  [6, 'oc', 'NGC 6405', 265.086, -32.254, 1.6, 'Scorpion', 'o', 'Amas du Papillon', 'Ses étoiles bleues dessinent deux ailes ouvertes. Une géante orangée brille parmi elles.', { n:120,age:.15 }],
  [7, 'oc', 'NGC 6475', 268.463, -34.793, 0.98, 'Scorpion', 'o', 'Amas de Ptolémée', 'L’astronome Ptolémée le décrivait déjà au deuxième siècle. On le voit très bien à l’œil nu.', { n:110,age:.25 }],
  [8, 'neb', 'NGC 6523', 270.922, -24.380, 4.1, 'Sagittaire', 'o', 'Nébuleuse de la Lagune', 'Un nuage de gaz où naissent des étoiles, assez brillant pour être deviné à l’œil nu.', { t:0,cols:['#ff9fb0','#e0365e','#4a1238'],stars:70 }],
  [9, 'gc', 'NGC 6333', 259.799, -18.516, 25.8, 'Ophiuchus', 't', 'M9', 'Un des amas les plus proches du centre de la galaxie. La poussière nous en cache une partie.', { c:.6 }],
  [10, 'gc', 'NGC 6254', 254.287, -4.099, 14.3, 'Ophiuchus', 'j', 'M10', 'Une boule d’étoiles assez lâche, que l’on peut comparer à sa voisine de ciel, M12.', { c:.4 }],
  [11, 'oc', 'NGC 6705', 282.775, -6.270, 6.2, 'Écu de Sobieski', 'j', 'Amas du Canard sauvage', 'Près de 3 000 étoiles : l’un des amas ouverts les plus riches. Il rappelle un vol de canards en V.', { n:900,age:.35,tight:1 }],
  [12, 'gc', 'NGC 6218', 251.811, -1.948, 15.7, 'Ophiuchus', 'j', 'M12', 'Il a perdu beaucoup de petites étoiles, arrachées par la Voie lactée au fil de ses passages.', { c:.35 }],
  [13, 'gc', 'NGC 6205', 250.423, 36.461, 22.2, 'Hercule', 'j', 'Grand amas d’Hercule', 'Plusieurs centaines de milliers d’étoiles. En 1974, l’humanité lui a envoyé un message radio depuis Arecibo.', { c:.55 }],
  [14, 'gc', 'NGC 6402', 264.401, -3.246, 30.3, 'Ophiuchus', 'j', 'M14', 'Plus de 150 000 étoiles. La poussière placée devant lui le fait paraître plus rouge.', { c:.45 }],
  [15, 'gc', 'NGC 7078', 322.493, 12.167, 33, 'Pégase', 'j', 'M15', 'L’un des amas les plus denses connus. Ses étoiles se sont effondrées vers le centre.', { c:1 }],
  [16, 'neb', 'NGC 6611', 274.701, -13.807, 7, 'Serpent', 'j', 'Nébuleuse de l’Aigle', 'Elle abrite les Piliers de la création, des colonnes de gaz hautes de plusieurs années-lumière photographiées par Hubble.', { t:2,cols:['#ffd9a8','#d85a4a','#2c5a6a'],stars:80 }],
  [17, 'neb', 'NGC 6618', 275.196, -16.172, 5.5, 'Sagittaire', 'j', 'Nébuleuse Oméga', 'Une des plus grandes pouponnières d’étoiles de la galaxie. Certains y voient un cygne.', { t:4,cols:['#ffd0c0','#ee4a5a','#5a1c40'],stars:45 }],
  [18, 'oc', 'NGC 6613', 274.994, -17.102, 4.9, 'Sagittaire', 'j', 'M18', 'Un petit groupe d’étoiles jeunes, tout près de la nébuleuse Oméga.', { n:40,age:.05 }],
  [19, 'gc', 'NGC 6273', 255.657, -26.268, 28.7, 'Ophiuchus', 'j', 'M19', 'Il n’est pas tout à fait rond : c’est l’un des amas globulaires les plus aplatis.', { c:.5,flat:.72 }],
  [20, 'neb', 'NGC 6514', 270.675, -22.972, 5.2, 'Sagittaire', 't', 'Nébuleuse Trifide', 'Des bandes de poussière la découpent en trois. Le rose vient du gaz chauffé, le bleu de la poussière éclairée.', { t:1,cols:['#ffb0b8','#e83a5a','#2c4a9a'],stars:40 }],
  [21, 'oc', 'NGC 6531', 271.056, -22.490, 4.25, 'Sagittaire', 'j', 'M21', 'Des étoiles très jeunes, de quelques millions d’années seulement.', { n:60,age:0 }],
  [22, 'gc', 'NGC 6656', 279.101, -23.903, 10.6, 'Sagittaire', 'j', 'M22', 'L’un des premiers amas globulaires découverts, en 1665. Les observateurs du ciel austral le trouvent plus beau que M13.', { c:.4 }],
  [23, 'oc', 'NGC 6494', 269.270, -18.985, 2.15, 'Sagittaire', 'j', 'M23', 'Environ 150 étoiles, dispersées sur une surface aussi large que la pleine Lune.', { n:150,age:.4 }],
  [24, 'cloud', 'IC 4715', 274.234, -18.515, 10, 'Sagittaire', 'o', 'Nuage stellaire du Sagittaire', 'Ce n’est pas un amas : c’est une fenêtre dans la poussière, qui laisse voir les étoiles d’un bras de la galaxie.', {}],
  [25, 'oc', 'IC 4725', 277.945, -19.115, 2, 'Sagittaire', 'o', 'M25', 'Il contient une étoile qui change d’éclat tous les 7 jours et sert à mesurer les distances.', { n:85,age:.3 }],
  [26, 'oc', 'NGC 6694', 281.328, -9.384, 5, 'Écu de Sobieski', 't', 'M26', 'Un amas discret : il y a peu d’étoiles en son centre, sans que l’on sache bien pourquoi.', { n:90,age:.3 }],
  [27, 'pn', 'NGC 6853', 299.902, 22.721, 1.3, 'Petit Renard', 'j', 'Nébuleuse de l’Haltère', 'La première nébuleuse de ce type découverte, en 1764. Une étoile mourante y a soufflé ses couches de gaz.', { t:1,cols:['#7fe0d8','#3aa0b8','#e0563a'] }],
  [28, 'gc', 'NGC 6626', 276.137, -24.870, 17.9, 'Sagittaire', 'j', 'M28', 'C’est ici que l’on a trouvé, en 1987, le premier pulsar ultrarapide d’un amas globulaire.', { c:.7 }],
  [29, 'oc', 'NGC 6913', 305.991, 38.508, 7.2, 'Cygne', 'j', 'M29', 'Une poignée d’étoiles très chaudes, noyées dans la poussière du Cygne.', { n:45,age:0 }],
  [30, 'gc', 'NGC 7099', 325.092, -23.179, 29.4, 'Capricorne', 'j', 'M30', 'Son cœur s’est effondré : en son centre, les étoiles se frôlent.', { c:.95 }],
  [31, 'local', 'NGC 224', 10.685, 41.269, 2540, 'Andromède', 'o', 'Andromède', 'La plus grande galaxie du voisinage.', { at:'Andromède' }],
  [32, 'local', 'NGC 221', 10.674, 40.865, 2490, 'Andromède', 't', 'M32', 'Une petite galaxie ronde, compagne d’Andromède. On pense qu’Andromède lui a arraché une partie de ses étoiles.', { at:'M32' }],
  [33, 'local', 'NGC 598', 23.462, 30.660, 2730, 'Triangle', 'j', 'Triangle', 'La troisième galaxie du Groupe local.', { at:'Triangle' }],
  [34, 'oc', 'NGC 1039', 40.531, 42.746, 1.5, 'Persée', 'j', 'M34', 'Une centaine d’étoiles âgées d’environ 200 millions d’années.', { n:100,age:.3 }],
  [35, 'oc', 'NGC 2168', 92.271, 24.339, 2.8, 'Gémeaux', 'j', 'M35', 'Large comme la pleine Lune dans le ciel. Un amas bien plus lointain se cache juste à côté.', { n:300,age:.25 }],
  [36, 'oc', 'NGC 1960', 84.074, 34.141, 4.1, 'Cocher', 'j', 'M36', 'Le plus jeune des trois amas du Cocher : environ 25 millions d’années, et aucune géante rouge.', { n:70,age:.02 }],
  [37, 'oc', 'NGC 2099', 88.076, 32.553, 4.51, 'Cocher', 'j', 'M37', 'Le plus riche des trois amas du Cocher : plus de 500 étoiles, dont une douzaine de géantes rouges.', { n:600,age:.5 }],
  [38, 'oc', 'NGC 1912', 82.177, 35.855, 4.2, 'Cocher', 'j', 'M38', 'Ses étoiles les plus brillantes semblent former une croix.', { n:110,age:.3 }],
  [39, 'oc', 'NGC 7092', 322.951, 48.438, 0.82, 'Cygne', 'o', 'M39', 'Une trentaine d’étoiles très éparpillées, proches de nous.', { n:32,age:.25 }],
  [40, 'pair', '', 185.567, 58.084, 0.51, 'Grande Ourse', 't', 'Winnecke 4', 'Messier cherchait une nébuleuse et n’a trouvé que deux étoiles. Elles semblent voisines, mais sont à des distances différentes.', { n:2,age:.7 }],
  [41, 'oc', 'NGC 2287', 101.500, -20.754, 2.3, 'Grand Chien', 'o', 'M41', 'Une centaine d’étoiles sous Sirius, avec une géante orangée au centre.', { n:100,age:.35 }],
  [42, 'neb', 'NGC 1976', 83.819, -5.390, 1.34, 'Orion', 'o', 'Nébuleuse d’Orion', 'La grande pouponnière d’étoiles la plus proche de nous. À l’œil nu, c’est une tache floue dans l’épée d’Orion.', { t:3,cols:['#ffe8d8','#f0607a','#4a4ab0'],stars:90 }],
  [43, 'neb', 'NGC 1982', 83.881, -5.267, 1.3, 'Orion', 't', 'Nébuleuse de Mairan', 'Un morceau de la nébuleuse d’Orion, séparé d’elle par une bande de poussière et éclairé par une seule étoile.', { t:0,cols:['#ffc8c0','#c84a68','#3a2a5a'],stars:20 }],
  [44, 'oc', 'NGC 2632', 130.093, 19.672, 0.58, 'Cancer', 'o', 'Amas de la Crèche', 'Un millier d’étoiles. À l’œil nu, c’est une tache floue ; Galilée y a compté 40 étoiles avec sa lunette.', { n:300,age:.6 }],
  [45, 'oc', '', 56.869, 24.105, 0.44, 'Taureau', 'o', 'Les Pléiades', 'L’amas le plus connu du ciel. On distingue six ou sept étoiles à l’œil nu, et il y en a plus de mille.', { n:220,age:0,pleiades:1 }],
  [46, 'oc', 'NGC 2437', 115.445, -14.810, 5.4, 'Poupe', 'j', 'M46', 'Un amas riche. Une petite nébuleuse en anneau semble s’y trouver, mais elle est placée devant.', { n:400,age:.35 }],
  [47, 'oc', 'NGC 2422', 114.146, -14.483, 1.6, 'Poupe', 'o', 'M47', 'Le voisin de M46 dans le ciel, mais trois fois plus près de nous.', { n:50,age:.1 }],
  [48, 'oc', 'NGC 2548', 123.430, -5.750, 1.5, 'Hydre', 'j', 'M48', 'Messier avait mal noté sa position : on l’a cherché pendant plus de 150 ans.', { n:80,age:.45 }],
  [49, 'gal', 'NGC 4472', 187.445, 8.000, 56000, 'Vierge', 't', 'M49', 'La plus brillante des galaxies de l’amas de la Vierge vues depuis la Terre.', { k:'e',core:1.1,q:0.82,pa:156 }],
  [50, 'oc', 'NGC 2323', 105.669, -8.364, 3.2, 'Licorne', 'j', 'M50', 'Un amas en forme de cœur, à mi-chemin entre Sirius et Procyon.', { n:200,age:.15 }],
  [51, 'gal', 'NGC 5194', 202.470, 47.195, 28000, 'Chiens de chasse', 't', 'Galaxie du Tourbillon', 'Une spirale parfaite, étirée par la petite galaxie qui passe à côté d’elle.', { k:'s',arms:2,pitch:.33,blue:.75,core:.8,mate:1,q:0.85,pa:163 }],
  [52, 'oc', 'NGC 7654', 351.202, 61.593, 5, 'Cassiopée', 'j', 'M52', 'Près de 200 étoiles, à côté de la nébuleuse de la Bulle dans le ciel.', { n:200,age:.1 }],
  [53, 'gc', 'NGC 5024', 198.230, 18.169, 58, 'Chevelure de Bérénice', 't', 'M53', 'Un des amas globulaires les plus éloignés du catalogue, loin au-dessus du disque de la galaxie.', { c:.55 }],
  [54, 'gc', 'NGC 6715', 283.764, -30.479, 87.4, 'Sagittaire', 't', 'M54', 'Il n’est pas de chez nous : il vient d’une petite galaxie que la Voie lactée est en train d’avaler.', { c:.9 }],
  [55, 'gc', 'NGC 6809', 294.998, -30.962, 17.6, 'Sagittaire', 'j', 'M55', 'Un amas large et peu serré : on peut presque compter ses étoiles.', { c:.12 }],
  [56, 'gc', 'NGC 6779', 289.148, 30.184, 32.9, 'Lyre', 't', 'M56', 'Il pourrait venir d’une ancienne galaxie, absorbée par la nôtre.', { c:.35 }],
  [57, 'pn', 'NGC 6720', 283.396, 33.029, 2.5, 'Lyre', 't', 'Nébuleuse de la Lyre', 'Un anneau de gaz soufflé par une étoile en fin de vie. Le Soleil pourrait finir un peu comme cela.', { t:0,cols:['#6fd8e8','#8fd88a','#f06a3a'] }],
  [58, 'gal', 'NGC 4579', 189.431, 11.818, 62000, 'Vierge', 't', 'M58', 'Une spirale barrée dont le cœur s’active autour d’un trou noir géant.', { k:'s',arms:2,pitch:.24,bar:.8,blue:.35,core:1,q:0.77,pa:90 }],
  [59, 'gal', 'NGC 4621', 190.509, 11.647, 60000, 'Vierge', 't', 'M59', 'Une galaxie elliptique : presque plus de gaz, donc presque plus de nouvelles étoiles.', { k:'e',core:.9,q:0.71,pa:165 }],
  [60, 'gal', 'NGC 4649', 190.917, 11.553, 55000, 'Vierge', 't', 'M60', 'Une géante elliptique avec un trou noir de plus de 4 milliards de Soleils.', { k:'e',core:1.2,q:0.80,pa:105 }],
  [61, 'gal', 'NGC 4303', 185.479, 4.474, 52500, 'Vierge', 't', 'M61', 'Une spirale où naissent énormément d’étoiles. On y a vu exploser huit supernovas.', { k:'s',arms:3,pitch:.3,bar:.4,blue:.8,core:.6,q:0.95,pa:20 }],
  [62, 'gc', 'NGC 6266', 255.303, -30.112, 22.2, 'Ophiuchus', 'j', 'M62', 'Proche du centre de la galaxie, qui le déforme : un de ses côtés est plus rempli que l’autre.', { c:.85 }],
  [63, 'gal', 'NGC 5055', 198.956, 42.029, 29000, 'Chiens de chasse', 't', 'Galaxie du Tournesol', 'Ses nombreux petits bras rappellent les graines au cœur d’un tournesol.', { k:'s',arms:5,pitch:.2,flock:1,blue:.45,core:.9,q:0.61,pa:103 }],
  [64, 'gal', 'NGC 4826', 194.182, 21.683, 17000, 'Chevelure de Bérénice', 't', 'Galaxie de l’Œil noir', 'Une large bande de poussière sombre barre son centre. Son gaz extérieur tourne à l’envers.', { k:'s',arms:2,pitch:.16,flock:.8,blue:.1,core:1.4,dust:1,q:0.51,pa:114 }],
  [65, 'gal', 'NGC 3623', 169.733, 13.092, 35000, 'Lion', 't', 'M65', 'Une des trois galaxies du Triplet du Lion, la plus calme du trio.', { k:'s',arms:2,pitch:.17,bar:.3,blue:.15,core:1.1,q:0.26,pa:173 }],
  [66, 'gal', 'NGC 3627', 170.062, 12.992, 36000, 'Lion', 't', 'M66', 'Sa voisine M65 et une troisième galaxie déforment ses bras en l’attirant.', { k:'s',arms:2,pitch:.36,bar:.8,blue:.6,core:.8,q:0.45,pa:168 }],
  [67, 'oc', 'NGC 2682', 132.834, 11.812, 2.77, 'Cancer', 'j', 'M67', 'Un des plus vieux amas ouverts connus : 4 milliards d’années. Ses étoiles ont presque l’âge du Soleil.', { n:350,age:1 }],
  [68, 'gc', 'NGC 4590', 189.867, -26.743, 33.6, 'Hydre', 't', 'M68', 'Un amas de l’hémisphère sud, très pauvre en métaux, donc très ancien.', { c:.4 }],
  [69, 'gc', 'NGC 6637', 277.847, -32.348, 29.7, 'Sagittaire', 't', 'M69', 'Un amas proche du centre de la galaxie. Ses étoiles sont plutôt riches en métaux.', { c:.6 }],
  [70, 'gc', 'NGC 6681', 280.803, -32.292, 29.4, 'Sagittaire', 't', 'M70', 'Le voisin de M69. Son cœur s’est effondré sous sa propre gravité.', { c:.95 }],
  [71, 'gc', 'NGC 6838', 298.442, 18.778, 13, 'Flèche', 't', 'M71', 'Si peu serré qu’on l’a longtemps pris pour un amas ouvert.', { c:.05 }],
  [72, 'gc', 'NGC 6981', 313.366, -12.537, 54.5, 'Verseau', 't', 'M72', 'Un des amas globulaires les plus lointains vus par Messier et ses collègues.', { c:.3 }],
  [73, 'pair', 'NGC 6994', 314.733, -12.636, 2.5, 'Verseau', 't', 'M73', 'Un hasard : quatre étoiles rapprochées par la perspective, sans aucun lien entre elles.', { n:4,age:.6 }],
  [74, 'gal', 'NGC 628', 24.174, 15.784, 32000, 'Poissons', 't', 'Galaxie fantôme', 'Une spirale vue presque parfaitement de face, avec deux grands bras bien dessinés.', { k:'s',arms:2,pitch:.29,blue:.8,core:.45,q:0.94,pa:87 }],
  [75, 'gc', 'NGC 6864', 301.520, -21.922, 67.5, 'Sagittaire', 't', 'M75', 'Très lointain et très serré. Il pourrait venir d’une galaxie avalée par la nôtre.', { c:.95 }],
  [76, 'pn', 'NGC 650', 25.582, 51.575, 2.5, 'Persée', 't', 'Petite Haltère', 'Une petite nébuleuse pâle, l’un des objets les plus difficiles à voir du catalogue.', { t:2,cols:['#9fe0c8','#4a9ab0','#e0604a'] }],
  [77, 'gal', 'NGC 1068', 40.670, -0.013, 47000, 'Baleine', 't', 'M77', 'Son trou noir central dévore de la matière et fait briller tout le cœur de la galaxie.', { k:'s',arms:2,pitch:.18,blue:.4,core:1.7,q:0.92,pa:12 }],
  [78, 'neb', 'NGC 2068', 86.691, 0.079, 1.6, 'Orion', 't', 'M78', 'Un nuage de poussière qui ne brille pas lui-même : il renvoie la lumière bleue de deux jeunes étoiles.', { t:5,cols:['#dce8ff','#6a94f0','#1c2c66'],stars:12 }],
  [79, 'gc', 'NGC 1904', 81.044, -24.524, 41, 'Lièvre', 't', 'M79', 'Un amas du ciel d’hiver, à l’opposé du centre de la galaxie. Il vient peut-être d’ailleurs.', { c:.75 }],
  [80, 'gc', 'NGC 6093', 244.260, -22.975, 32.6, 'Scorpion', 'j', 'M80', 'Un des amas les plus denses de la Voie lactée. Des étoiles s’y percutent et fusionnent.', { c:.95 }],
  [81, 'gal', 'NGC 3031', 148.888, 69.065, 11800, 'Grande Ourse', 'j', 'Galaxie de Bode', 'Une grande spirale voisine. Son trou noir pèse 70 millions de Soleils.', { k:'s',arms:2,pitch:.25,blue:.5,core:1.3,q:0.52,pa:157 }],
  [82, 'gal', 'NGC 3034', 148.970, 69.679, 12000, 'Grande Ourse', 't', 'Galaxie du Cigare', 'Secouée par sa voisine M81, elle fabrique des étoiles à toute allure et souffle du gaz rouge dans l’espace.', { k:'i',q:0.46,pa:66 }],
  [83, 'gal', 'NGC 5236', 204.254, -29.865, 14700, 'Hydre', 'j', 'Moulinet austral', 'Une des spirales barrées les plus proches. Six supernovas y ont été vues en un siècle.', { k:'s',arms:2,pitch:.27,bar:.8,blue:.75,core:.7,q:0.97,pa:45 }],
  [84, 'gal', 'NGC 4374', 186.266, 12.887, 60000, 'Vierge', 't', 'M84', 'Une galaxie géante au cœur de l’amas de la Vierge, avec deux jets lancés par son trou noir.', { k:'e',core:1.1,q:0.87,pa:133 }],
  [85, 'gal', 'NGC 4382', 186.350, 18.192, 60000, 'Chevelure de Bérénice', 't', 'M85', 'La plus au nord des galaxies de l’amas de la Vierge du catalogue. Ses étoiles sont surtout vieilles et jaunes.', { k:'l',core:1.1,q:0.77,pa:12 }],
  [86, 'gal', 'NGC 4406', 186.549, 12.946, 52000, 'Vierge', 't', 'M86', 'Elle fonce vers nous à plus de 200 km/s, tout en tombant vers le centre de son amas.', { k:'e',core:1,q:0.73,pa:128 }],
  [87, 'gal', 'NGC 4486', 187.706, 12.391, 53500, 'Vierge', 't', 'M87', 'Son trou noir est le premier jamais photographié, en 2019. Il pèse 6,5 milliards de Soleils et lance un jet de matière.', { k:'e',core:1.4,jet:1,q:0.94,pa:153 }],
  [88, 'gal', 'NGC 4501', 187.996, 14.420, 47500, 'Chevelure de Bérénice', 't', 'M88', 'Une belle spirale penchée, qui plonge vers le centre de l’amas de la Vierge.', { k:'s',arms:4,pitch:.22,blue:.45,core:.9,q:0.51,pa:138 }],
  [89, 'gal', 'NGC 4552', 188.916, 12.556, 50000, 'Vierge', 't', 'M89', 'Presque parfaitement ronde vue d’ici. Des coquilles d’étoiles l’entourent, traces de collisions.', { k:'e',core:1,q:0.98,pa:150 }],
  [90, 'gal', 'NGC 4569', 189.207, 13.163, 59000, 'Vierge', 't', 'M90', 'L’amas lui a arraché son gaz : presque plus aucune étoile ne naît dans ses bras.', { k:'s',arms:2,pitch:.22,blue:.1,core:1,q:0.42,pa:22 }],
  [91, 'gal', 'NGC 4548', 188.860, 14.496, 63000, 'Chevelure de Bérénice', 't', 'M91', 'Longtemps perdue à cause d’une erreur de position. C’est une spirale barrée.', { k:'s',arms:2,pitch:.26,bar:1.2,blue:.4,core:.7,q:0.81,pa:150 }],
  [92, 'gc', 'NGC 6341', 259.280, 43.137, 26.7, 'Hercule', 'j', 'M92', 'L’un des plus vieux amas de la galaxie, éclipsé par la célébrité de son voisin M13.', { c:.75 }],
  [93, 'oc', 'NGC 2447', 116.122, -23.853, 3.6, 'Poupe', 'j', 'M93', 'Un petit amas serré, avec quelques géantes jaunes et orange.', { n:80,age:.4 }],
  [94, 'gal', 'NGC 4736', 192.721, 41.120, 16000, 'Chiens de chasse', 't', 'M94', 'Un anneau d’étoiles toutes neuves entoure son centre brillant.', { k:'s',arms:2,pitch:.13,blue:.35,core:1.6,ring:.33,q:0.86,pa:105 }],
  [95, 'gal', 'NGC 3351', 160.990, 11.704, 33000, 'Lion', 't', 'M95', 'Une spirale barrée dont les bras se referment presque en cercle.', { k:'s',arms:2,pitch:.14,bar:1,blue:.4,core:.8,ring:.62,q:0.62,pa:11 }],
  [96, 'gal', 'NGC 3368', 161.691, 11.820, 35000, 'Lion', 't', 'M96', 'La plus brillante d’un petit groupe du Lion. Ses bras sont tordus par ses voisines.', { k:'s',arms:2,pitch:.21,bar:.4,blue:.3,core:1.2,q:0.67,pa:5 }],
  [97, 'pn', 'NGC 3587', 168.699, 55.019, 2.03, 'Grande Ourse', 't', 'Nébuleuse du Hibou', 'Deux zones sombres lui font de grands yeux ronds.', { t:3,cols:['#a8e0d8','#4fa8a0','#c86a5a'] }],
  [98, 'gal', 'NGC 4192', 183.451, 14.900, 44400, 'Chevelure de Bérénice', 't', 'M98', 'Une spirale vue presque par la tranche. Elle s’approche de nous, chose rare pour une galaxie si lointaine.', { k:'s',arms:2,pitch:.2,blue:.5,core:.7,q:0.24,pa:152 }],
  [99, 'gal', 'NGC 4254', 184.707, 14.416, 50000, 'Chevelure de Bérénice', 't', 'M99', 'Un de ses bras est plus long que les autres : une rencontre l’a déséquilibrée.', { k:'s',arms:3,pitch:.34,blue:.8,core:.5,q:0.94,pa:23 }],
  [100, 'gal', 'NGC 4321', 185.728, 15.822, 55000, 'Chevelure de Bérénice', 't', 'M100', 'Une des plus grandes spirales de l’amas de la Vierge, avec deux bras lumineux.', { k:'s',arms:2,pitch:.3,bar:.25,blue:.65,core:.9,q:0.92,pa:108 }],
  [101, 'gal', 'NGC 5457', 210.802, 54.349, 21000, 'Grande Ourse', 't', 'Galaxie du Moulinet', 'Presque deux fois plus large que la Voie lactée, avec des bras parsemés de nuages roses.', { k:'s',arms:4,pitch:.32,blue:1,core:.35,q:0.96,pa:28 }],
  [102, 'gal', 'NGC 5866', 226.623, 55.763, 50000, 'Dragon', 't', 'Galaxie du Fuseau', 'Une galaxie vue par la tranche. On n’est pas certain que ce soit bien celle que Messier avait en tête.', { k:'l',core:1,edge:1,q:0.43,pa:126 }],
  [103, 'oc', 'NGC 581', 23.341, 60.658, 9, 'Cassiopée', 'j', 'M103', 'Le dernier objet que Messier ait publié lui-même. Une géante rouge y tranche sur les étoiles bleues.', { n:120,age:.05 }],
  [104, 'gal', 'NGC 4594', 189.998, -11.623, 29800, 'Vierge', 't', 'Galaxie du Sombrero', 'Un énorme bulbe lumineux coupé net par un anneau de poussière.', { k:'s',arms:2,pitch:.1,flock:.4,blue:0,core:2.4,dust:.6,ring:.86,halo:1,q:0.58,pa:90 }],
  [105, 'gal', 'NGC 3379', 161.957, 12.582, 32000, 'Lion', 't', 'M105', 'Une elliptique très régulière, qui a servi à prouver que les galaxies cachent des trous noirs géants.', { k:'e',core:1,q:0.87,pa:71 }],
  [106, 'gal', 'NGC 4258', 184.740, 47.304, 23700, 'Chiens de chasse', 't', 'M106', 'De l’eau y tourne autour du trou noir et émet des ondes radio : on a pu mesurer sa distance avec une grande précision.', { k:'s',arms:2,pitch:.26,blue:.5,core:1.1,q:0.43,pa:150 }],
  [107, 'gc', 'NGC 6171', 248.133, -13.054, 20.9, 'Ophiuchus', 't', 'M107', 'Un amas peu serré, traversé de zones un peu plus sombres. Il est le dernier amas ajouté au catalogue.', { c:.25 }],
  [108, 'gal', 'NGC 3556', 167.879, 55.674, 46000, 'Grande Ourse', 't', 'M108', 'Une spirale vue presque par la tranche, tachée de poussière et sans vrai bulbe.', { k:'s',arms:2,pitch:.24,flock:.6,blue:.6,core:.35,q:0.42,pa:79 }],
  [109, 'gal', 'NGC 3992', 179.400, 53.375, 83500, 'Grande Ourse', 't', 'M109', 'La plus lointaine du catalogue. Quand sa lumière est partie, les dinosaures étaient encore là.', { k:'s',arms:3,pitch:.25,bar:1,blue:.4,core:.7,q:0.70,pa:78 }],
  [110, 'local', 'NGC 205', 10.092, 41.685, 2690, 'Andromède', 't', 'M110', 'Une petite galaxie en orbite autour d’Andromède, la dernière ajoutée au catalogue, en 1967.', { at:'M110' }],
];

const KIND = {
  neb: ['Nébuleuse', '#ff7f9c'], pn: ['Étoile mourante', '#7fe6c4'], snr: ['Étoile explosée', '#7fe6c4'], oc: ['Amas ouvert', '#8fb8ff'], gc: ['Amas globulaire', '#ffd08a'],
  cloud: ['Nuage d’étoiles', '#e8e6ff'], pair: ['Étoiles sans lien', '#e8e6ff'], gal: ['Galaxie', '#d9c8ff'], local: ['Galaxie', '#d9c8ff'] };
const SHAPE = { s: 'Spirale', e: 'Elliptique', l: 'Lenticulaire', i: 'Irrégulière' }, SEE = { o: 'Nos yeux seuls', j: 'Des jumelles', t: 'Un télescope' };
const FAMOUS = [1, 3, 11, 13, 15, 16, 22, 27, 42, 45, 54, 57, 79, 51, 64, 77, 81, 83, 87, 101, 104, 109];
const VIEW = .4; // rayon affiché d'un objet, le même pour tous
const LY = 52 / 26.7, MLY = 1.5; // unités par millier d'années-lumière (Voie lactée), puis par million (superamas)

/* Direction céleste -> direction galactique, dans le repère des mondes */
function toward(ra, dec) {
  const d = dec * RAD, a = (ra - 192.85948) * RAD, D = 27.12825 * RAD, b = Math.asin(Math.sin(d) * Math.sin(D) + Math.cos(d) * Math.cos(D) * Math.cos(a));
  const l = 122.93192 * RAD - Math.atan2(Math.cos(d) * Math.sin(a), Math.sin(d) * Math.cos(D) - Math.cos(d) * Math.sin(D) * Math.cos(a));
  return [-Math.sin(l) * Math.cos(b), Math.sin(b), -Math.cos(l) * Math.cos(b)];
}
const galactic = (l, b) => [-Math.sin(l * RAD) * Math.cos(b * RAD), Math.sin(b * RAD), -Math.cos(l * RAD) * Math.cos(b * RAD)];
const unit = v => { const l = Math.hypot(...v); return v.map(x => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/* Axe du disque d'une galaxie, pour qu'elle paraisse penchée comme sur les photos quand on la regarde depuis chez nous */
function spin(ra, dec, q, pa) {
  const L = toward(ra, dec), up = toward(ra, dec + .01), N = unit(up.map((x, i) => x - L[i])), w = toward(ra + .01, dec), E = unit(w.map((x, i) => x - L[i]));
  const long = N.map((x, i) => x * Math.cos(pa * RAD) + E[i] * Math.sin(pa * RAD)), side = unit(cross(L, long)), c = Math.sqrt(Math.max(0, (q * q - .02) / .98));
  return unit(L.map((x, i) => x * c + side[i] * Math.sqrt(1 - c * c)));
}
const nf = x => x.toLocaleString('fr-FR', { maximumSignificantDigits: 3 });
const far = d => d < 1000 ? `${nf(d * 1000)} années-lumière` : `${nf(d / 1000)} millions d’années-lumière`;

const LIST = DATA.map(([m, kind, ngc, ra, dec, d, home, see, name, text, look]) => {
  const L = toward(ra, dec), gal = kind === 'gal', k = gal ? d / 1000 * MLY : d * LY, [type, tint] = KIND[kind];
  return { messier: m, kind, look, id: `m${m}`, code: `M${m}`, short: `M${m}`, name, text, tint, sw: ['#fff', tint], big: 1, R: VIEW, view: VIEW * (gal ? 3.9 : 4.1), thumb: 16,
    fame: FAMOUS.includes(m), at: gal ? L.map(x => x * k) : [L[0] * k, .2 + L[1] * k, 52 + L[2] * k], axis: look.q ? spin(ra, dec, look.q, look.pa) : null,
    /* Une galaxie s'aborde depuis notre direction : on la voit comme sur les photos */
    from: gal ? [Math.atan2(L[2], -L[0]), Math.max(-1.38, Math.min(1.45, -Math.asin(L[1])))] : null,
    facts: [['Distance', far(d)], ['Type', gal ? SHAPE[look.k] : type], ['Dans le ciel', home], ['Pour la voir'.replace('la', gal || ['neb', 'pn', 'snr'].includes(kind) ? 'la' : 'le'), SEE[see]], ['Au catalogue', ngc && name !== `M${m}` ? `M${m} · ${ngc}` : ngc || `M${m}`]],
    note: 'Dessin d’après les photos des télescopes.' };
});
const inside = LIST.filter(o => !['gal', 'local'].includes(o.kind)), outside = LIST.filter(o => o.kind === 'gal');

/* ---------- Les mondes ---------- */
const dot = o => ({ ...o, dot: true, R: 1, big: 1, thumb: 24 }), find = id => VOIE.worlds.find(w => w.id === id), galaxy = find('voie-lactee'), group = find('groupe-local'), universe = find('univers');
const milky = { id: 'messier', hash: 'messier', name: 'Objets de Messier', sub: 'Dans la Voie lactée', parent: 'groupe-local', galaxy: true, map: true, catalogue: inside, dist: 175, near: .035, ph: .5, pace: 50, light: [1, 1, 1], at: [0, .2, 44],
  bodies: [{ ...galaxy.bodies[0] }, { ...galaxy.bodies.find(b => b.hole) }, ...inside] };
const cluster = { id: 'superamas', hash: 'superamas', name: 'Superamas local', tag: 'Superamas', sub: 'La région de la Vierge', parent: 'univers', map: true, region: true, catalogue: outside, dist: 226, near: .05, ph: .16, th: 2.15, pace: 50, light: [1, 1, 1], at: [6, 35, -4],
  bodies: [dot({ name: 'Groupe local', short: 'Chez nous', to: 'groupe-local', enter: 'Revenir vers nous', at: [0, 0, 0], tint: '#ffd38a', sw: ['#fff4dc', '#ffb347'], text: 'Vous êtes ici. La Voie lactée et ses voisines tombent lentement vers l’amas de la Vierge, sans jamais l’atteindre : l’espace grandit trop vite.', facts: [['Distance', 'Nous y sommes'], ['Galaxies', 'Une centaine']] }), ...outside] };
VOIE.worlds.splice(1, 0, milky); VOIE.worlds.push(cluster);
galaxy.atlas = milky.atlas = cluster.atlas = group.atlas = true;

/* Groupe local : M31 et M33 y sont déjà ; on ajoute les deux compagnes d'Andromède, écartées comme elle est grossie */
group.parent = 'superamas';
{
  const big = group.bodies.find(b => b.name === 'Andromède'), dir = toward(10.685, 41.269);
  for (const [m, R, wide] of [[32, 1, 2.6], [110, 1.5, 2.6]]) {
    const o = LIST[m - 1], [, , , ra, dec, d] = DATA[m - 1], L = toward(ra, dec);
    group.bodies.push({ ...o, note: null, messier: 0, id: undefined, dot: true, gal: true, blob: 1, smooth: true, R, thumb: 20, view: 0, at: big.at.map((x, i) => x + (L[i] - dir[i]) * 152 * wide + L[i] * (d - 2540) * .06), facts: [o.facts[0], ['Type', 'Naine elliptique'], ['Au catalogue', `M${m} · ${DATA[m - 1][2]}`]] });
  }
  big.facts.push(['Au catalogue', 'M31']); group.bodies.find(b => b.name === 'Triangle').facts.push(['Au catalogue', 'M33']);
}
Object.assign(universe.bodies.find(b => b.name === 'Groupe local'), { to: 'superamas' });
Object.assign(universe.bodies.find(b => b.name === 'Amas de la Vierge'), { to: 'superamas', enter: 'Voir ses galaxies' });

/* Où trouver un objet : [monde, position dans ce monde] */
function where(id) {
  const o = LIST.find(o => o.id === id); if (!o) return null;
  const w = o.kind === 'local' ? group : o.kind === 'gal' ? cluster : milky;
  return [w.id, w.bodies.findIndex(b => o.kind === 'local' ? b.name === o.look.at : b === o)];
}

/* ---------- La liste des 110, dans le menu ---------- */
const FAMILIES = [['Nébuleuses', ['neb', 'pn', 'snr'], 'Du gaz où des étoiles naissent, ou qu’elles laissent en mourant'], ['Amas ouverts', ['oc'], 'Des étoiles sœurs, encore jeunes pour la plupart'], ['Amas globulaires', ['gc'], 'Des boules de très vieilles étoiles, tout autour de la galaxie'],
  ['Galaxies', ['gal', 'local'], 'Loin, très loin de la Voie lactée'], ['Curiosités', ['cloud', 'pair'], 'Messier les a notées, mais ce ne sont ni des amas ni des nébuleuses']];
function atlas(box) {
  if (box.firstChild) return;
  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
  box.append(el('h2', 'Les 110 objets de Messier'), el('p', 'Au XVIIIe siècle, Charles Messier cherchait des comètes. Il a dressé la liste des taches floues à ne pas confondre avec elles : ce sont parmi les plus belles choses du ciel.'));
  for (const [title, kinds, text] of FAMILIES) {
    const grid = el('div', '', 'grid'), h = el('h3', title); h.style.setProperty('--c', KIND[kinds[0]][1]); h.append(el('small', text)); box.append(h, grid);
    LIST.filter(o => kinds.includes(o.kind)).forEach(o => { const b = el('button'); b.dataset.go = o.id; b.append(el('b', o.code), ...(o.name === o.code ? [] : [el('span', o.name)])); b.style.setProperty('--c', o.tint); grid.append(b); });
  }
}
const LEGEND = { messier: [['Nébuleuses', 'neb'], ['Amas ouverts', 'oc'], ['Amas globulaires', 'gc'], ['Étoiles mortes', 'pn']], superamas: null };
function legend(el, id) {
  const l = LEGEND[id]; if (!l) { el.textContent = 'Chaque lueur est une galaxie. Les plus vives sont dans le catalogue de Messier.'; return; }
  el.replaceChildren(...l.map(([t, k]) => { const s = document.createElement('span'); s.textContent = t; s.style.setProperty('--c', KIND[k][1]); return s; }));
}

/* ---------- Dessin ---------- */
const gauss = () => (Math.random() + Math.random() + Math.random() + Math.random() - 2) * .87;
const shaders = NOISE => ({
  /* Tous les repères d'un monde en un seul dessin. Une galaxie est une petite ellipse penchée ; le reste, un point ou un anneau */
  MARKV: `attribute vec3 color,axis;attribute vec4 look;uniform float dpr,time,hot,unit;varying vec3 c;varying vec4 k;varying float hi;
void main(){vec4 v=modelViewMatrix*vec4(position,1.);float d=max(-v.z,.01);hi=abs(look.w-hot)<.5?1.:0.;
  vec3 n=normalize(mat3(modelViewMatrix)*axis),e=normalize(v.xyz);float flat_=abs(dot(n,e));vec2 m=normalize(n.xy-e.xy*dot(n,e)+vec2(1e-4,0.));
  k=vec4(m,max(flat_,.24),look.x);float near=look.x>3.5?smoothstep(2.,9.,d):smoothstep(${(VIEW * 4.5).toFixed(2)},${(VIEW * 11).toFixed(2)},d);
  c=color*look.z*near*(.92+.08*sin(time*1.3+look.w*2.1))*(1.+hi*.8);
  gl_PointSize=near<=0.?0.:(look.y*(1.+hi*.35)+clamp(unit/d,0.,look.x>3.5?5.:9.))*dpr;gl_Position=near<=0.?vec4(2.,2.,2.,1.):projectionMatrix*v;}`,
  MARKF: `varying vec3 c;varying vec4 k;varying float hi;void main(){vec2 p=(gl_PointCoord-.5)*2.;p.y=-p.y;float r=length(p),g;vec3 w=vec3(1.);
  if(k.w>2.5){float a=dot(p,k.xy),b=dot(p,vec2(-k.y,k.x));r=length(vec2(a/k.z,b));g=exp(-r*r*5.)*.8;w=c*g+vec3(1.,.9,.75)*exp(-r*r*40.)*length(c)*.7;}
  else if(k.w>1.5)w=c*(smoothstep(.2,0.,abs(r-.5))*.9+exp(-r*r*50.)*1.2);
  else if(k.w>.5)w=c*exp(-r*r*5.)*.75+vec3(1.)*exp(-r*r*60.)*length(c)*.5;
  else w=c*exp(-r*r*9.)*.5+mix(c,vec3(length(c)),.6)*exp(-r*r*70.)*1.6;
  gl_FragColor=vec4(w*smoothstep(1.,.6,length(p)),1.);}`,
  STARV: `attribute vec3 color;attribute float size;uniform float dpr,px,gain,time;varying vec3 c;void main(){vec4 v=modelViewMatrix*vec4(position,1.);float s=size*px/max(-v.z,.02),t=clamp(s,1.3*dpr,46.*dpr);
  c=color*gain*min(1.,s/t+.25)*(.93+.07*sin(time*2.+position.x*90.));gl_PointSize=t;gl_Position=projectionMatrix*v;}`,
  STARF: `varying vec3 c;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c*(exp(-r*r*22.)*1.8+pow(max(1.-r,0.),3.)*.35),1.);}`,
  GLOW: `uniform float gain;varying vec2 vUv;void main(){float r=length(vUv-.5)*2.;float f=max(0.,1.-r);gl_FragColor=vec4((vec3(1.,.68,.4)*pow(f,3.)*.32+vec3(1.,.84,.62)*pow(f,14.)*.7)*gain,1.);}`,
  SHOW: `uniform sampler2D map;uniform float gain;varying vec2 vUv;void main(){gl_FragColor=vec4(texture2D(map,vUv).rgb*gain,1.);}`,
  /* Nébuleuses, calculées une fois à l'arrivée */
  CLOUD: `uniform vec3 a,b,c;uniform float form,seed;varying vec2 vUv;
#define OCT 6
${NOISE}
float veil(vec2 p,float k,float s){return 1.-abs(2.*fbm(vec3(p*k,s))-.94);}
float dots(vec2 p,vec2 o,float r){p-=o;return exp(-dot(p,p)/(r*r));}
void main(){
  vec2 p=(vUv-.5)*2.6;float w1=fbm(vec3(p*1.7,seed)),w2=fbm(vec3(p*1.7+5.2,seed+2.));vec2 u=vec2(w1,w2)-.47,d=p+u*.75;
  float n=fbm(vec3(d*2.3,seed+3.)),f=fbm(vec3(d*6.5+n*2.,seed+7.)),v=veil(d+u,3.2,seed+11.),r=length(d),l=length(p),dens,hot,dark=smoothstep(.45,.68,fbm(vec3(d*2.1+u*2.,seed+20.)));vec3 k=vec3(0.);
  if(form<6.5){
    float env=smoothstep(1.12,.08,r),rich=.3+1.5*smoothstep(.3,.66,n);dens=env*rich*(.42+1.1*f)*(.75+.6*pow(max(v,0.),6.));hot=exp(-r*r*5.5);
    if(form>.5&&form<1.5){ /* Trifide : trois bandes sombres, un voile bleu au-dessus */
      vec2 q=p+u*.42-vec2(0.,-.12);r=length(q);env=smoothstep(.8,.12,r);float lane=1.;for(float i=0.;i<3.;i++){float g=i*2.094+.6;vec2 e=vec2(cos(g),sin(g));float s=dot(q,e),t=abs(q.x*e.y-q.y*e.x);lane*=1.-.93*smoothstep(.075+.05*f,.02,t)*smoothstep(-.02,.1,s);}
      dens=env*rich*(.6+.9*f)*lane*1.25;hot=exp(-r*r*7.);float z=dots(p+u*.5,vec2(.12,.78),.42)+.35*dots(p+u*.6,vec2(-.6,.35),.4);k+=c*z*(.5+1.6*n)*1.5;
      k+=mix(b,a,hot)*dens*1.5;dens=0.;
    }else if(form<2.5&&form>1.5){ /* Aigle : trois piliers sombres au bord éclairé */
      float dk=0.,rim=0.;for(float i=0.;i<3.;i++){vec2 q=p-vec2(-.24+i*.24,-.1+(i<.5?.2:i<1.5?.06:-.1));q.x+=q.y*.24+(w1-.47)*.2+(f-.47)*.07;float wd=.075+.1*smoothstep(0.,-.9,q.y)+.035*(n-.47),s=max(abs(q.x)-wd,q.y+q.x*q.x*4.)+.045*(f-.47);dk=max(dk,smoothstep(.014,-.02,s));rim=max(rim,exp(-pow(s*42.,2.))*smoothstep(-.6,.02,q.y));}
      dens*=1.1;k+=mix(mix(c,b,smoothstep(.2,.75,n+.25*f-.3*l+.18)),a,hot*.75)*dens*1.7;k*=1.-.98*dk;k+=vec3(1.,.62,.32)*rim*.75*(.5+f)*env+vec3(.13,.05,.03)*dk*f*env;dens=0.;
    }else if(form<3.5&&form>2.5){ /* Orion : un cœur éclatant, deux ailes, une baie sombre */
      vec2 q=p+u*.6-vec2(.04,.16);float g=atan(q.y,q.x),wing=smoothstep(1.2,.1,length(q*vec2(.8,1.)-vec2(0.,-.2)));wing*=.35+.9*pow(.5+.5*cos(g*2.),1.5)+.6*smoothstep(.2,-.6,q.y);
      dens=wing*rich*(.45+f)*(.7+.8*pow(max(v,0.),5.));hot=exp(-dot(q,q)*14.);dark=.92*smoothstep(.16,.02,abs(q.x+.12+.22*(n-.47)))*smoothstep(.02,.2,q.y)+.55*dark*smoothstep(.2,.6,length(q));
      k+=(mix(c,b,smoothstep(.95,.25,length(q)+.5*(n-.47)))+vec3(.1,.5,.42)*exp(-dot(q,q)*8.)*.9)*dens*1.1+a*hot*(.5+1.1*f);k*=1.-dark*.9;dens=0.;
    }else if(form<4.5&&form>3.5){ /* Oméga : une barre brillante et le cou du cygne */
      vec2 q=p+u*.36;float bar=exp(-pow((q.y+.18+.18*q.x)*4.6,2.))*smoothstep(1.05,.2,abs(q.x+.05)),nk=exp(-pow((length(q-vec2(.44,.14))-.27)*9.5,2.))*smoothstep(-.35,.1,q.x-.32+q.y*.4);
      k+=mix(b,a,bar)*(bar*1.55+nk*.85)*(.4+1.3*f)*(.5+n)*1.5+mix(c,b,n)*env*rich*.38;k*=1.-.7*dark*smoothstep(.15,.6,abs(q.y));dens=0.;
    }else if(form>4.5&&form<5.5){dens*=1.15;dark=smoothstep(.4,.6,fbm(vec3(d*1.9+u*2.+3.,seed+20.)));hot=dots(p+u*.3,vec2(.1,.2),.26)+dots(p+u*.3,vec2(-.18,-.12),.22);}
    else if(form>5.5){ /* Crabe : filaments de gaz autour d'une lueur bleue */
      vec2 q=vec2(p.x*.82+p.y*.3,p.y*1.12-p.x*.22);q+=u*.24;r=length(q)/.88;env=smoothstep(1.02,.7,r);float s=pow(max(veil(q+u*.5,3.4,seed+1.),0.),13.)+.8*pow(max(veil(q+u*.4,6.2,seed+5.),0.),13.);
      k=vec3(.2,.38,.62)*exp(-r*r*2.6)*(.45+1.*f)*1.25+mix(vec3(1.,.3,.12),mix(vec3(.95,.72,.3),vec3(.35,.8,.5),smoothstep(.45,.62,n)),smoothstep(1.,.35,r))*s*env*(.5+.7*r)*1.35;dens=0.;dark=0.;}
    if(dens>0.)k+=mix(mix(c,b,smoothstep(.1,.62,dens)),a,clamp(hot*1.15,0.,1.))*dens*(1.5+hot)*(1.-.88*dark*(1.-hot));
  }else if(form<7.5){ /* Pléiades : la poussière peignée autour des étoiles */
    float s=0.;vec2 q=p+u*.12;s+=dots(q,vec2(-.02,.05),.4)+dots(q,vec2(.42,-.02),.34)+dots(q,vec2(.46,.34),.3)+dots(q,vec2(.1,-.42),.42)*1.2+.4*dots(q,vec2(-.52,.02),.3);
    float h=fbm(vec3(dot(q,vec2(.8,.6))*1.6,dot(q,vec2(-.6,.8))*15.,seed));k=vec3(.2,.42,1.)*s*(.25+1.5*pow(h,1.6))*(.5+n)*.95;
  }else{
    float s=.6+.8*f,g=atan(p.y,p.x);vec2 q=p+u*.07;
    if(form<10.5){r=length(q*vec2(.86,1.12))/.78;float o=exp(-pow((r-.86)*5.2,2.)),i=exp(-pow((r-.7)*5.,2.)),z=smoothstep(.84,.2,r);k=c*o*1.35*(.7+.7*veil(q,7.,seed))+b*i*.95+a*z*.42;k+=c*.09*exp(-pow((r-1.2)*4.,2.))*(.4+veil(q,4.,seed));}
    else if(form<11.5){r=length(q)/.82;float x=abs(q.y)-.1,lobe=smoothstep(.36,-.05,abs(q.x)-.26-.5*abs(q.y)),z=smoothstep(1.04,.7,r);k=(mix(b,a,smoothstep(.8,.1,r))*lobe*z*(.5+.75*f)*1.35+a*.16*z)*s+c*(exp(-pow((r-.94)*8.,2.))*lobe*1.1+exp(-pow(abs(q.x)*9.-1.6,2.))*z*.28)*s;}
    else if(form<12.5){vec2 z=vec2(q.x*.94+q.y*.34,q.y*.94-q.x*.34);z+=u*.16;float bar=smoothstep(.7,.2,abs(z.y))*smoothstep(.34,.02,abs(z.x)-.06*abs(z.y)),lo=exp(-pow((length(vec2((abs(z.x)-.5)*1.15,z.y*.9))-.42)*7.,2.));k=(mix(c,a,smoothstep(.55,.1,abs(z.y)))*bar*1.1+mix(c,b,.6)*lo*.34*(.4+f)+c*bar*pow(abs(z.y)*1.7,3.)*1.1)*s;}
    else{r=length(q)/.84;float z=smoothstep(1.,.86,r),eye=max(dots(q,vec2(.27,.2),.2),dots(q,vec2(-.25,-.12),.2));k=(mix(a,b,smoothstep(.1,.9,r))*(.42+.35*f)*z+c*exp(-pow((r-.95)*11.,2.))*.4)*(1.-.92*eye)+b*.06*smoothstep(1.35,.9,r);}
    k*=1.15;}
  k=max(k,0.);k*=form>9.5?.5:form>4.5&&form<5.5?.27:form>6.5?.42:form>5.5?.72:.46;k*=.62+.95*smoothstep(.3,.72,f)*(form<5.5?1.:.6); /* du relief, et de la retenue : le cœur ne doit pas être blanc */
  gl_FragColor=vec4(k*smoothstep(1.28,.9,l),1.);
}`,
  /* Galaxies : disque vu de face (form 0), ou lueur toujours face à nous : 1 bulbe, 2 bulbe et jet, 3 Cigare, 4 Sombrero, 5 Fuseau */
  ISLAND: `uniform float form,arms,pitch,bar,blue,core,flock,dust,ring,mate,seed;varying vec2 vUv;
#define OCT 6
${NOISE}
void main(){
  vec2 p=(vUv-.5)*2.6;vec3 k=vec3(0.);float r=length(p);
  if(form<.5){
    vec3 s=vec3(p*2.4,seed);float n1=fbm(s+3.),n2=fbm(s*2.3+n1*2.+11.),n3=fbm(s*5.5+n2*2.+5.);r*=1.+(n1-.47)*.2;
    float a=atan(p.y,p.x)+(n2-.47)*.45,t=a-log(max(r,.02)/.5)/pitch,ph=arms*t,arm=pow(.5+.5*cos(ph),2.1);
    float fl=smoothstep(.36,.68,fbm(vec3(cos(t)*3.2,sin(t)*3.2,r*5.+seed)));arm=mix(arm,fl,flock);
    float env=exp(-r/.36)*smoothstep(1.03,.62,r)*2.5,in_=smoothstep(.05,.26,r),lane=mix(pow(.5+.5*cos(ph+.95),5.),1.-fl,flock*.7)*smoothstep(.38,.6,n2);
    float body=(.13+1.15*arm*in_)*env*(.3+2.4*n3*n3*(.6+1.1*fbm(s*14.)));vec3 old=vec3(1.,.77,.52),young=mix(vec3(.85,.78,.8),vec3(.34,.56,1.15),blue);
    k=mix(old,young,smoothstep(.1,.42,r)*(.4+.6*arm))*body*(1.-.85*lane);
    k+=vec3(1.,.26,.42)*pow(smoothstep(.5,.8,n3),2.)*pow(arm,2.)*in_*env*(.25+1.1*blue);
    if(ring>0.)k+=mix(old,young,.7)*exp(-pow((r-ring)*13.,2.))*(.25+1.3*n3)*.62;
    vec2 q=vec2(p.x*.85+p.y*.53,p.y*.85-p.x*.53);k+=old*bar*.62*exp(-pow(q.x/.3,4.)-pow(q.y/.075,2.))*(.6+.8*n3);
    k+=vec3(1.,.8,.56)*(exp(-r*r*46.)*.95+exp(-r*8.)*.5)*core;
    if(dust>.8){float g=smoothstep(.12,.17,r+.04*(n2-.47))*smoothstep(.36,.27,r)*smoothstep(-.12,.12,p.y+.3*p.x);k*=1.-.93*g*(.6+.6*n2);}
    if(mate>.5){vec2 m=p-vec2(.1,1.02);float l=length(m*vec2(1.,1.15));k+=vec3(1.,.74,.5)*(exp(-l*l*160.)*1.5+exp(-l*13.)*.8)*(.6+.8*n3);k+=young*.4*exp(-pow((p.x-.36+.35*(p.y-.6))*12.,2.))*smoothstep(.4,.7,p.y)*smoothstep(1.12,.8,p.y)*(.4+n3);}
  }else if(form<2.5){k=vec3(1.,.8,.57)*(exp(-r*r*70.)*1.5+exp(-pow(r*5.,.8)*1.75)*2.5*smoothstep(1.2,.2,r))*core;
    if(form>1.5){vec2 q=vec2(p.x*.93+p.y*.36,p.y*.93-p.x*.36);float n=noise(vec3(q.x*17.,q.y*30.,3.));k+=vec3(.45,.68,1.3)*exp(-pow(q.y/(.012+.028*max(q.x,0.)),2.))*smoothstep(.02,.07,q.x)*smoothstep(.72,.1,q.x)*(.5+1.6*n)*1.5;}
  }else if(form<3.5){vec2 q=vec2(p.x*.9+p.y*.43,p.y*.9-p.x*.43);float n=fbm(vec3(q*vec2(4.,7.),2.)),f=fbm(vec3(q*vec2(9.,13.)+n*3.,5.)),t=abs(q.x)/.95,e=smoothstep(1.,.1,t)*exp(-pow(q.y/(.15*(1.05-t*.6)),2.));
    k=mix(vec3(.75,.8,1.),vec3(1.,.86,.66),smoothstep(.6,0.,t))*e*(.3+2.2*f)*(1.-.75*smoothstep(.46,.62,n)*smoothstep(.55,.05,t))*1.2;
    float h=abs(q.y),w=.12+.42*h,fil=1.-abs(2.*fbm(vec3(q.x/(w*1.5)*2.,h*3.-n,9.))-.94);k+=vec3(1.,.17,.13)*exp(-pow(q.x/w,2.))*smoothstep(.02,.14,h)*smoothstep(.85,.1,h)*(.12+1.1*pow(max(fil,0.),7.)+.5*f*f)*.95;
  }else{vec2 q=vec2(p.x*.99+p.y*.12,p.y*.99-p.x*.12);float n=fbm(vec3(q*vec2(6.,20.),4.)),s=form<4.5?1.:0.;
    float l=length(q*vec2(1.,mix(1.7,1.35,s))),b=exp(-pow(l*4.8,.85)*1.5)*2.5*smoothstep(1.2,.2,l),x=abs(q.x),disc=smoothstep(1.02,.35,x)*exp(-pow(q.y/(.035+.02*s),2.));
    k=vec3(1.,.83,.62)*(b+disc*.62)*mix(.85,1.,s);
    float y=q.y+mix(.0,.085,s)*sqrt(max(0.,1.-x*x/.86)),w=mix(.011,.03,s)*(1.+.7*(n-.47))*(1.-.45*x);k*=1.-mix(.72,.93,s)*smoothstep(w*1.6,w*.5,abs(y))*smoothstep(mix(.5,.95,s),mix(.4,.86,s),x);
    k+=vec3(.62,.5,.55)*s*exp(-pow((y+.045)/.02,2.))*smoothstep(.95,.5,x)*(.2+.6*n)*.5;}
  gl_FragColor=vec4(max(k,0.)*smoothstep(1.28,1.,length(p)),1.);
}` });

const MAX = 7000;
/* Étoiles d'un objet, dans une sphère de rayon 1 : put(x, y, z, couleur 0 bleu à 1 orange, éclat, taille) */
function stars(o, put) {
  const { kind, look } = o, light = p => Math.random() ** p;
  const pick = age => { const r = Math.random(); return age < .1 ? .05 + .2 * r : r < .12 + .25 * age ? .85 + .15 * r : .1 + age * .5 * Math.random() + .1 * r; };
  if (kind === 'gc') {
    const a = .3 - .2 * look.c, f = look.flat || 1; // profil de Plummer : dense au centre, clairsemé au bord
    for (let i = 0, n = 0; i < 9000 && n < 5600; i++) { const r = a / Math.sqrt(Math.random() ** (-2 / 3) - 1); if (r > 1.25) continue; const z = Math.random() * 2 - 1, t = Math.random() * TAU, s = Math.sqrt(1 - z * z), e = light(9); n++;
      put(r * s * Math.cos(t), r * z * f, r * s * Math.sin(t), e > .35 ? .82 + .18 * Math.random() : .32 + .4 * Math.random() ** 2 - (Math.random() < .05 ? .3 : 0), .16 + 1.5 * e, .011 + .03 * e); }
  } else if (kind === 'oc') {
    if (look.pleiades) [[-.02, .05, 1], [-.52, .02, .8], [.42, -.02, .8], [.46, .34, .75], [.1, -.42, .85], [.66, .12, .7], [.3, .42, .6], [-.5, .13, .45], [.5, .42, .4]].forEach(([x, y, m], i) => put(x, y, Math.sin(i * 2.4) * .3, .1, .9 + 2 * m, .1 + .09 * m, 1));
    for (let i = 0; i < look.n; i++) { const w = look.tight ? .3 : .48, e = light(5); put(gauss() * w, gauss() * w, gauss() * w, pick(look.age), .35 + 2 * e, .03 + .09 * e); }
    if (look.n > 60 && look.age > .02) for (let i = 0; i < 2 + look.age * 5; i++) put(gauss() * .4, gauss() * .4, gauss() * .4, 1, 2, .11);
  } else if (kind === 'pair') (look.n === 2 ? [[-.3, 0, .5, .6], [.3, .08, -.5, .85]] : [[-.3, -.2, .3, .5], [.32, -.12, -.6, .8], [.02, .02, .5, .35], [-.06, .4, -.2, .7]]).forEach(([x, y, z, c]) => put(x, y, z, c, 2.4, .15));
  else if (kind === 'cloud') for (let i = 0; i < 6800; i++) { const e = light(9), r = Math.random(); put(gauss() * .62, gauss() * .34, gauss() * .5, r < .3 ? .1 : .45 + .45 * Math.random(), .15 + 1.4 * e, .012 + .035 * e); }
  else if (kind === 'gal') {
    if (look.k === 's' && look.halo !== 1) for (let i = 0; i < 5200; i++) {
      const old = Math.random() < .3, r = old ? Math.abs(gauss()) * .2 : Math.min(1.05, .1 - .32 * Math.log(1 - Math.random() * .95)), t = !old && Math.random() > look.flock * .8 ? Math.log(r / .5) / look.pitch + Math.floor(Math.random() * look.arms) * TAU / look.arms + gauss() * .45 : Math.random() * TAU, e = light(8);
      put(r * Math.cos(t), gauss() * (old ? .07 * look.core : .02), -r * Math.sin(t), old ? .7 + .2 * Math.random() : .75 - .7 * look.blue * Math.random(), .1 + .75 * e, .007 + .018 * e, 0, 1);
    } else for (let i = 0; i < 1500; i++) { const r = .1 / Math.sqrt(Math.random() ** (-2 / 3) - 1) * 2.2; if (r > 1.2) continue; const z = Math.random() * 2 - 1, t = Math.random() * TAU, s = Math.sqrt(1 - z * z); put(r * s * Math.cos(t), r * z * (look.k === 'e' ? look.q : .4), r * s * Math.sin(t), .7 + .2 * Math.random(), .07 + .25 * light(6), .008); }
  } else for (let i = 0; i < (look.stars || (kind === 'snr' ? 26 : 34)); i++) { const e = light(4), w = look.stars && i < look.stars * .4 ? .22 : .55; put(gauss() * w, gauss() * w, gauss() * w, kind === 'neb' ? .1 + .25 * Math.random() : .3 + .4 * Math.random(), .4 + 1.8 * e, .02 + .055 * e); }
}

/* Dessine un monde du catalogue : k contient les outils du moteur (app.js) */
function create(k, w) {
  const { THREE, NOISE, mat, pass, buffer, blit, add, plane, facing, DPR } = k, SH = shaders(NOISE), v = new THREE.Vector3();
  const lin = h => new THREE.Color().setStyle(h, THREE.LinearSRGBColorSpace), U = value => ({ value });
  /* Repères */
  const near = []; // galaxies de fond, imaginées : elles montrent l'amas et la grande nappe où nous vivons
  if (w.region) {
    const V = galactic(283.8, 74.5).map(x => x * 54 * MLY), pole = galactic(47.37, 6.32), sheet = q => { const h = q[0] * pole[0] + q[1] * pole[1] + q[2] * pole[2]; return q.map((x, i) => x - pole[i] * h * .8 + V[i] * .5); };
    const knots = Array.from({ length: 46 }, () => sheet([gauss(), gauss(), gauss()].map(x => x * 78)));
    for (let i = 0; i < 3200; i++) {
      if (i < 650) { const s = 6 * (1 + 1.6 * Math.random() ** 3); near.push(V.map(x => x + gauss() * s)); continue; }
      const a = knots[Math.random() ** 1.5 * knots.length | 0], b = Math.random() < .5 ? a : Math.random() < .5 ? V : knots[Math.random() * knots.length | 0], t = Math.random(), s = b === a ? 3 + 6 * Math.random() ** 2 : 2.5; // petits groupes, reliés par des fils
      near.push(a.map((x, j) => x + (b[j] - x) * t + gauss() * s));
    }
  }
  const all = w.bodies.map((b, i) => [b, i]).filter(([b]) => b.messier), N = all.length + near.length, P = new Float32Array(N * 3), C = new Float32Array(N * 3), A = new Float32Array(N * 3), K = new Float32Array(N * 4);
  all.forEach(([b, i], n) => {
    const c = b.kind === 'gal' ? lin(b.look.k === 'e' || b.look.k === 'l' ? '#ffd3a0' : b.look.blue > .5 ? '#bcd0ff' : '#ffe6cc') : lin(b.tint);
    P.set(b.at, n * 3); C.set([c.r, c.g, c.b], n * 3); A.set(b.axis || [0, 1, 0], n * 3);
    K.set([{ neb: 1, pn: 2, snr: 2, oc: 0, gc: 0, gal: 3 }[b.kind] ?? 0, (b.kind === 'gal' ? 15 : b.kind === 'neb' ? 13 : 11) + (b.fame ? 4 : 0), b.fame ? 1.25 : .9, i], n * 4);
  });
  near.forEach((p, j) => { const n = all.length + j, r = Math.random(); P.set(p, n * 3); C.set(r < .4 ? [.62, .72, 1] : [1, .8, .6], n * 3); A.set(unit([gauss(), gauss(), gauss()]), n * 3); K.set([4, 3.6 + 4.5 * Math.random() ** 4, .26 + .5 * Math.random() ** 2, -10 - j * .37], n * 4); });
  const g = new THREE.BufferGeometry(); [['position', P, 3], ['color', C, 3], ['axis', A, 3], ['look', K, 4]].forEach(([n, a, s]) => g.setAttribute(n, new THREE.BufferAttribute(a, s)));
  const mark = new THREE.Points(g, new THREE.ShaderMaterial({ vertexShader: SH.MARKV, fragmentShader: SH.MARKF, uniforms: { dpr: DPR, time: U(0), hot: U(-1), unit: U(120) }, ...add, depthTest: false }));
  mark.frustumCulled = false; mark.renderOrder = 2; w.root.add(mark);

  /* Portraits : deux places, celle que l'on quitte et celle où l'on arrive. Rien n'est créé pendant le vol, tout est réécrit */
  const shared = [pass(SH.CLOUD, { a: lin('#fff'), b: lin('#fff'), c: lin('#fff'), form: 0, seed: 0 }), pass(SH.ISLAND, { form: 0, arms: 2, pitch: .3, bar: 0, blue: 0, core: 1, flock: 0, dust: 0, ring: 0, mate: 0, seed: 0 })];
  const slot = () => {
    const root = new THREE.Group(); root.visible = false; root.scale.setScalar(VIEW); w.root.add(root);
    const geo = new THREE.BufferGeometry(); for (const [n, s] of [['position', 3], ['color', 3], ['size', 1]]) geo.setAttribute(n, new THREE.BufferAttribute(new Float32Array(MAX * s), s));
    const pts = new THREE.Points(geo, new THREE.ShaderMaterial({ vertexShader: SH.STARV, fragmentShader: SH.STARF, uniforms: { dpr: DPR, px: k.px, gain: U(1), time: U(0) }, ...add, depthTest: false })); pts.frustumCulled = false; pts.renderOrder = 4; root.add(pts);
    const map = buffer(1024, 1024, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), show = () => mat(SH.SHOW, { map: map.texture, gain: 1 }, { ...add, depthTest: false, side: THREE.DoubleSide });
    const card = new THREE.Mesh(plane, show()); card.scale.setScalar(2.6); card.renderOrder = 3; root.add(card); facing.push([w, card]);
    const glow = new THREE.Mesh(plane, mat(SH.GLOW, { gain: 1 }, { ...add, depthTest: false })); glow.renderOrder = 3; root.add(glow); facing.push([w, glow]);
    const disc = new THREE.Group(), sheet = show(); root.add(disc);
    for (const y of [-.014, 0, .014]) { const m = new THREE.Mesh(plane, sheet); m.rotation.x = -Math.PI / 2; m.position.y = y; m.scale.setScalar(2.6); m.renderOrder = 3; disc.add(m); }
    return { root, pts, geo, map, card, glow, disc, sheet, of: null, used: 0 };
  };
  const slots = [slot(), slot()];
  function fill(s, o) {
    const { look, kind } = o, [cloud, isle] = shared; s.of = o; s.root.position.set(...o.at);
    const { position, color, size } = s.geo.attributes; let n = 0;
    s.disc.quaternion.identity(); if (o.axis) s.disc.quaternion.setFromUnitVectors(v.set(0, 1, 0), new THREE.Vector3(...o.axis));
    const q = s.disc.quaternion;
    stars(o, (x, y, z, hue, e, r, _, flat) => {
      if (n >= MAX) return; v.set(x, y, z); if (flat) v.applyQuaternion(q); v.toArray(position.array, n * 3);
      const h = Math.max(0, Math.min(1, hue)); color.array.set(h < .5 ? [.5 + h, .68 + h * .54, 1.1 - h * .3] : [1, .95 - (h - .5) * .72, .95 - (h - .5) * 1.4].map(c => c * 1), n * 3);
      for (let i = 0; i < 3; i++) color.array[n * 3 + i] *= e; size.array[n] = r * VIEW; n++;
    });
    s.geo.setDrawRange(0, n); position.needsUpdate = color.needsUpdate = size.needsUpdate = true;
    const u = isle.uniforms, special = kind === 'gal' && (look.k === 'e' ? look.jet ? 2 : 1 : look.k === 'i' ? 3 : look.halo ? 4 : look.k === 'l' && look.edge ? 5 : look.k === 'l' ? 1 : 0);
    s.disc.visible = kind === 'gal' && !special; s.card.visible = !!special || ['neb', 'pn', 'snr'].includes(kind) || !!look.pleiades; s.glow.visible = kind === 'gc' || kind === 'cloud';
    s.card.scale.set(2.6, special === 1 || special === 2 ? 2.6 * Math.max(.6, look.q) : 2.6, 1); s.glow.scale.setScalar(kind === 'gc' ? 2.1 - look.c * .8 : 3);
    if (kind === 'gal') { u.form.value = special; for (const p of ['arms', 'pitch', 'bar', 'blue', 'core', 'flock', 'dust', 'ring', 'mate']) u[p].value = look[p] || 0; u.seed.value = o.messier * 1.7; blit(isle, s.map); }
    else if (s.card.visible) { const c = cloud.uniforms; (look.cols || ['#fff', '#fff', '#fff']).forEach((h, i) => { c['abc'[i]].value = lin(h).convertSRGBToLinear(); }); c.form.value = kind === 'snr' ? 6 : kind === 'pn' ? 10 + look.t : look.pleiades ? 7 : look.t; c.seed.value = o.messier * 3.1; blit(cloud, s.map); }
  }
  let turn = 0; const body = i => w.bodies[i]?.messier ? w.bodies[i] : null;
  return {
    /* À chaque image. focus : objet choisi ; hot : objet survolé */
    update(focus, hot, clock, camera, dt) {
      const o = body(focus); if (o && !slots.some(s => s.of === o)) fill(slots[0].used <= slots[1].used ? slots[0] : slots[1], o);
      slots.forEach(s => {
        if (s.of === o && o) { s.used = ++turn; s.w = 1; } else s.w = Math.max(0, (s.w || 0) - dt / 1.2); // celui que l'on quitte s'efface
        if (!s.of) return;
        const d = camera.position.distanceTo(s.root.position) / VIEW, a = Math.min(1, Math.max(0, (24 - d) / 14)) * s.w; s.root.visible = a > 0; if (!a) return;
        const u = s.pts.material.uniforms; u.gain.value = a; u.time.value = clock; s.card.material.uniforms.gain.value = a; s.sheet.uniforms.gain.value = a * .4; s.glow.material.uniforms.gain.value = a;
      });
      const m = mark.material.uniforms; m.time.value = clock; m.hot.value = hot >= 0 ? hot : focus;
    },
  };
}
return { LIST, atlas, legend, where, create };
})();
