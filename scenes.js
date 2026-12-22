/* Scènes jouées : voyage à la lumière et scénarios catastrophe.
   Chaque scène : T (durée, s), caps [[instant, phrase]], shots [[instant, mouvement de caméra]],
   begin() / run(s, ds, clock) / late(…) après les lunes / camera(s) / end() */
self.SCENES = c => {
  const { THREE, SOL, sol, group, EARTH, AU, KM, FX, NOISE, mat, add, plane, facing, camera, soft, fly, clamp, mix, smooth, calm } = c;
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), U = v => ({ value: v }), TAU = Math.PI * 2, UP = V(0, 1, 0);
  const earth = SOL[EARTH], sun = SOL[0], MOON = SOL.findIndex(b => b.id === 'lune'), moon = SOL[MOON];
  const eu = () => earth.mesh.material.uniforms;
  const rnd = Math.random, gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) * .87;
  const time = s => { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return h ? `${h} h ${String(m).padStart(2, '0')} min` : `${m} min ${String(s % 60).padStart(2, '0')} s`; };

  /* Lueur ronde face caméra */
  const flares = [];
  function flare(rgb) {
    const m = new THREE.Mesh(plane, mat('uniform vec3 tint;uniform float power;varying vec2 vUv;void main(){float d=length(vUv-.5)*2.;if(d>1.)discard;float f=1.-d;gl_FragColor=vec4(tint*(pow(f,2.2)*.35+pow(f,9.)*2.4)*power,1.);}', { tint: V(...rgb), power: 0 }, { ...add, depthTest: false }));
    m.visible = false; m.renderOrder = 3; sol.root.add(m); facing.push([sol, m]); flares.push(m);
    m.at = (p, size, power) => { m.visible = power > .002; m.position.copy(p); m.scale.setScalar(size); m.material.uniforms.power.value = power; };
    return m;
  }
  /* Nuage de particules : position et seed libres, tout le mouvement est dans le shader */
  const HEAD = 'attribute vec3 seed;uniform float px,t;varying vec4 col;float dot1(float s,float z){return clamp(s*px/max(z,1e-4),1.,90.);}\n';
  const SOFT = 'varying vec4 col;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(col.rgb*col.a*pow(max(1.-d,0.),1.5),1.);}';
  function dust(n, fill, vert, uniforms, parent) {
    const p = new Float32Array(n * 3), s = new Float32Array(n * 3), g = new THREE.BufferGeometry();
    for (let i = 0; i < n; i++) fill(p, s, i * 3, i);
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('seed', new THREE.BufferAttribute(s, 3));
    const pts = new THREE.Points(g, new THREE.ShaderMaterial({ vertexShader: HEAD + vert, fragmentShader: SOFT, uniforms: { px: FX.px, t: U(0), ...uniforms }, ...add }));
    pts.frustumCulled = false; pts.renderOrder = 2; pts.visible = false; parent.add(pts); pts.u = pts.material.uniforms;
    return pts;
  }
  const once = f => { let v; return () => v ||= f(); };
  const calmFlash = x => { FX.flash = Math.max(FX.flash, x * (calm ? .15 : 1)); };
  const light = (b, x) => { b.mesh.material.uniforms.lit.value = x; if (b.halo) b.halo.material.uniforms.lit.value = x; if (b.rings) b.rings.material.uniforms.lit.value = Math.max(x, .05); };
  const orbits = k => SOL.forEach(b => { if (b.orbit) b.orbit.material.uniforms.force.value *= k; });
  const scorch = k => { eu().rim.value.set(mix(.35, 1, k), mix(.62, .3, k), mix(1, .08, k), .9); earth.halo.material.uniforms.rim.value.copy(eu().rim.value); };
  /* Direction autour d'une planète : th compté comme la caméra (pi = côté Soleil) */
  const around = (b, th, ph) => { const a = b.lon + th; return V(Math.cos(ph) * Math.cos(a), Math.sin(ph), -Math.cos(ph) * Math.sin(a)); };

  function reset() {
    SOL.forEach(b => {
      b.group.visible = true; if (b.star) { b.mesh.material.uniforms.power.value = b.corona.material.uniforms.power.value = 1; b.mesh.material.uniforms.hue.value.set(1, 1, 1, 0); return; }
      light(b, 1); if (b.mesh.material.uniforms.heat) b.mesh.material.uniforms.heat.value = 0;
      b.group.rotation.y = 0;
    });
    const u = eu(); u.age.value = -1; u.ash.value = u.cook.value = u.ice.value = u.rain.value = u.outage.value = u.nova.value.w = 0; scorch(0);
    flares.forEach(f => { f.visible = false; }); FX.shake = FX.flash = FX.blur = FX.dark = 0; sol.belt.visible = true;
  }

  /* ---------- Un astéroïde nous frappe ---------- */
  const rock = once(() => {
    const g = new THREE.IcosahedronGeometry(1, 24), p = g.attributes.position, v = V();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const w = Math.sin(v.x * 3.1 + 1) * Math.cos(v.y * 2.7) + Math.sin(v.z * 4.3 + v.x * 2) * .5 + Math.sin(v.y * 9 + v.z * 7) * .13 + Math.sin(v.x * 13 - v.y * 11) * .07;
      v.multiplyScalar(1 + w * .17); p.setXYZ(i, v.x * 1.25, v.y * .85, v.z);
    }
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, c.planet({ map: c.tex('lune'), rim: new THREE.Vector4(0, 0, 0, 0), star: V(.9, .75, .62), amb: .02, bump: .004 })); m.visible = false; sol.root.add(m); return m;
  });
  const blaze = once(() => flare([1, .55, .2])), spark = once(() => flare([1, .8, .5]));
  const ejecta = once(() => dust(16000, (p, s, i) => { p[i] = rnd() * TAU; p[i + 1] = .1 + .75 * rnd() ** 1.6; p[i + 2] = .08 + .5 * rnd() ** 1.4; s[i] = rnd() ** 5; s[i + 1] = rnd(); s[i + 2] = rnd() * 1.1; },
    `uniform vec3 hit,t1,t2;void main(){float a=t-seed.z,r=1.+position.y*a-.14*a*a,w=position.z*a;
      vec3 d=hit*cos(w)+(t1*cos(position.x)+t2*sin(position.x))*sin(w);vec4 v=modelViewMatrix*vec4(d*r,1.);
      float fall=smoothstep(.16,.02,r-1.)*step(position.y*3.57,a);
      col=vec4(mix(vec3(1.,.24,.04),vec3(1.,.82,.5),exp(-a*.8)+fall*.8),step(0.,a)*step(1.,r)*(exp(-a*.42)*1.3+fall*1.5+.05));
      gl_PointSize=dot1(.012+.03*seed.x,-v.z);gl_Position=projectionMatrix*v;}`, { hit: U(V()), t1: U(V()), t2: U(V()) }, earth.mesh));
  const HIT = 9;
  let hitL = null, inbound = null;
  const asteroide = {
    title: 'Un astéroïde nous frappe', T: 38, world: sol, spin: .5,
    caps: [[0, 'Un astéroïde de 10 km fonce vers la Terre à 72 000 km/h. Le même genre que celui qui a emporté les dinosaures.'], [HIT + .6, 'En un instant, il libère plusieurs milliards de fois l’énergie de la bombe d’Hiroshima.'],
      [16, 'Les débris retombent sur toute la planète en brûlant. Le ciel devient un four.'], [23.5, 'Puis la poussière cache le Soleil pendant des années. Les trois quarts des espèces disparaissent.'],
      [31, 'Risque réel : un tel choc arrive environ tous les 100 millions d’années. Aucun astéroïde connu de cette taille ne nous menace.']],
    shots: [[0, () => { fly(EARTH, Math.PI - 1.15, .2, 6.2, .01); }], [.1, () => fly(EARTH, Math.PI - 1.3, .16, 4.6, 8)], [13, () => fly(EARTH, Math.PI - 1.55, .3, 5.4, 9)], [24, () => fly(EARTH, Math.PI - .9, .2, 4.8, 9)]],
    begin() {
      const n = around(earth, Math.PI - 1.72, .16), x = ejecta();
      earth.group.updateMatrixWorld(true); hitL = n.clone().transformDirection(earth.mesh.matrixWorld.clone().invert());
      inbound = around(earth, Math.PI - 1.02, .3);
      x.u.hit.value.copy(hitL); x.u.t1.value.copy(UP).cross(hitL).normalize(); x.u.t2.value.copy(hitL).cross(x.u.t1.value);
      eu().hit.value.copy(hitL); rock(); blaze(); spark();
    },
    run(s, ds) {
      const u = eu(), r = rock(), age = s - HIT, p = hitL.clone().applyQuaternion(earth.mesh.quaternion).applyQuaternion(earth.group.quaternion);
      orbits(.25); moon.hush = true;
      const site = p.clone().multiplyScalar(earth.R * 1.005).add(earth.pos);
      r.visible = age < 0; r.scale.setScalar(.075); r.rotation.x += ds * .8; r.rotation.y += ds * .5;
      r.position.copy(site).addScaledVector(inbound, Math.max(0, -age) * .95);
      const entry = smooth(-.55, 0, age);
      if (age < 0) blaze().at(r.position, .9, entry * 2.5);
      else {
        blaze().at(site, mix(1.2, 3.4, smooth(0, 4, age)), 3.2 * Math.exp(-age * .5)); spark().at(site, 5 * Math.exp(-age * .5) + .5, 6 * Math.exp(-age * 2.2));
        calmFlash(1.5 * Math.exp(-age * 3.2)); FX.shake = .05 * Math.exp(-age * .75);
      }
      ejecta().visible = age > 0; ejecta().u.t.value = age;
      u.age.value = age > 0 ? age : -1; u.ash.value = smooth(9, 19, age); scorch(smooth(0, 5, age) * (1 - .65 * smooth(10, 19, age)));
    },
    end() { rock().visible = ejecta().visible = false; },
  };

  /* ---------- La Lune se brise ---------- */
  const BREAK = 15;
  const rubble = once(() => dust(34000, (p, s, i) => { p[i] = 1.42 + 1.25 * rnd() ** .8; if (rnd() < .5) p[i] = 1.75 + rnd() * .5; p[i + 1] = gauss(); p[i + 2] = gauss(); s[i] = rnd() ** 14; s[i + 1] = rnd(); s[i + 2] = gauss(); },
    `uniform float A,R0,w0;uniform vec3 L;void main(){
      float k=smoothstep(0.,11.,t*(.75+.5*seed.y)),r=mix(R0+seed.z*.25*exp(-t*.02),position.x,k);
      float a=A+position.z*(.13+k*2.6)+(pow(R0/position.x,1.5)-1.)*w0*max(t-1.,0.)*.9;
      vec3 q=vec3(r*cos(a),position.y*mix(.24,.012,k),-r*sin(a));vec4 v=modelViewMatrix*vec4(q,1.);
      float b=dot(q,L),sh=b<0.?smoothstep(.96,1.04,length(q-L*b)):1.,hot=exp(-t*.3);
      col=vec4(mix(vec3(.95,.88,.78),vec3(1.,.42,.12),hot),(.09+.16*seed.y+1.2*seed.x)*(sh*.8+hot*.8+.02)*smoothstep(0.,.8,t));
      gl_PointSize=dot1(.009+.05*seed.x,-v.z);gl_Position=projectionMatrix*v;}`, { A: U(0), R0: U(2.4), w0: U(.5), L: U(V()) }, earth.group));
  let ang = 0;
  const lune = {
    title: 'La Lune se brise', T: 42, world: sol, spin: .5,
    caps: [[0, 'Imaginons que la Lune se mette à tomber vers nous, en spirale.'], [6, 'Plus elle approche, plus les marées montent : jusqu’à des centaines de mètres de haut.'],
      [BREAK - .5, 'À 18 000 km, la gravité de la Terre l’emporte. La Lune se déchire.'], [23, 'Ses débris s’étirent en anneau, comme autour de Saturne. Les plus gros morceaux bombardent la planète.'],
      [34, 'Risque réel : aucun. La Lune s’éloigne même de nous, de 3,8 cm par an.']],
    shots: [[0, () => fly(EARTH, Math.PI - 1, .32, 15, .01)], [.1, () => fly(EARTH, Math.PI - .7, .3, 9.5, 12)], [14, () => fly(EARTH, Math.PI - .55, .42, 7.6, 7)], [25, () => fly(EARTH, Math.PI - 1.35, .3, 8.6, 14)]],
    begin() { ang = earth.lon + Math.PI + .9; rubble(); moon.mesh.material.uniforms.heat.value = 0; },
    late(s, ds) {
      const u = eu(), r = rubble(), k = smooth(0, BREAK, s), d = mix(6.5, 2.35, Math.pow(k, .8)), w = .5 * Math.pow(2.35 / d, 1.5), t = s - BREAK, tear = smooth(BREAK - 5, BREAK + .8, s);
      ang += ds * w * .9; orbits(.25); moon.track.visible = false;
      const p = V(d * Math.cos(ang), 0, -d * Math.sin(ang)).applyQuaternion(earth.group.quaternion);
      moon.pos.copy(earth.pos).add(p); moon.group.visible = t < 1.6;
      moon.group.rotation.set(0, ang, 0); moon.group.scale.set(1 + tear * .75, 1 - tear * .16, 1 - tear * .16).multiplyScalar(1 - smooth(.2, 1.6, t));
      moon.mesh.material.uniforms.heat.value = tear * .75;
      r.visible = t > 0; r.u.t.value = t; r.u.A.value = ang; r.u.w0.value = .5;
      r.u.L.value.copy(earth.pos).negate().normalize().applyQuaternion(earth.group.quaternion.clone().invert());
      u.rain.value = smooth(4, 10, t) * (1 - .6 * smooth(18, 26, t)); scorch(u.rain.value * .75);
      FX.shake = .018 * smooth(-3, 0, t) * Math.exp(-Math.max(0, t) * .5);
    },
    end() { rubble().visible = false; moon.group.rotation.set(0, 0, 0); },
  };

  /* ---------- Le Soleil gonfle ---------- */
  const tails = once(() => [1, 2, 3].map(() => dust(5000, (p, s, i) => { p[i] = gauss(); p[i + 1] = gauss(); p[i + 2] = gauss(); s[i] = rnd(); s[i + 1] = rnd(); s[i + 2] = rnd(); },
    `uniform vec3 at,dir;uniform float R,len,power;void main(){float f=fract(seed.x+t*(.14+.1*seed.y));
      vec4 v=modelViewMatrix*vec4(at+dir*(f*len+R*.4)+position*(R*.55+f*len*.13),1.);
      col=vec4(mix(vec3(1.,.72,.42),vec3(.9,.28,.1),f),power*(1.-f)*smoothstep(0.,.06,f)*.3*smoothstep(1.,7.,-v.z));gl_PointSize=dot1(.03+.05*seed.z,-v.z);gl_Position=projectionMatrix*v;}`,
    { at: U(V()), dir: U(V()), R: U(1), len: U(5), power: U(0) }, sol.root)));
  const nebula = once(() => {
    const m = new THREE.Mesh(plane, mat(`uniform float k,time,power;varying vec2 vUv;
#define OCT 5
${NOISE}
void main(){vec2 p=(vUv-.5)*2.;float r=length(p);if(r>1.)discard;vec2 d=p/max(r,.001);
  float n=fbm(vec3(d*2.2,r*2.2-k*.8)),f=fbm(vec3(p*7.,k*.5+n)),ray=fbm(vec3(d*7.,r*.8-k*.3));
  float q=r+.2*(n-.47),a=exp(-pow((q-.42)*7.5,2.)),b=exp(-pow((q-.62)*6.,2.)),in1=smoothstep(.5,.0,q);
  vec3 c=vec3(.08,.75,.8)*a*(.5+1.4*f)+vec3(1.1,.16,.1)*b*(.35+1.7*ray*ray*1.6)+vec3(.12,.3,.9)*in1*(.25+.5*f)+vec3(1.,.5,.15)*exp(-pow((q-.53)*13.,2.))*f*.7;
  gl_FragColor=vec4(c*power*smoothstep(1.,.75,r),1.);}`, { k: 0, time: 0, power: 0 }, { ...add, depthTest: false }));
    m.visible = false; m.renderOrder = -1; sol.root.add(m); facing.push([sol, m]); return m;
  });
  const burst = once(() => [0, 1, 2].map(() => flare([1, .5, .18])));
  let gone = [];
  const geante = {
    title: 'Le Soleil gonfle', T: 50, world: sol, spin: .6,
    caps: [[0, 'Dans environ 5 milliards d’années, le Soleil n’aura plus d’hydrogène en son cœur. Il se mettra à gonfler.'], [8, 'Mercure, puis Vénus, disparaissent dans ses flammes.'],
      [17, 'Sur Terre, les océans se sont évaporés depuis longtemps. La roche fond.'], [25.5, 'La Terre elle-même finira sans doute engloutie.'],
      [33, 'Enfin, le Soleil souffle ses couches de gaz. Il ne reste qu’une naine blanche, à peine plus grande que la Terre.'], [42, 'Risque réel : certain, mais pas avant 5 milliards d’années. La Terre deviendra invivable bien plus tôt, dans un milliard d’années environ.']],
    shots: [[0, () => fly(-1, 1.2, .3, 95, .01)], [.1, () => fly(-1, 1.8, .24, 72, 14)], [15, () => fly(EARTH, .42, .12, 5, 4.5)], [20, () => fly(EARTH, -.35, .2, 6.2, 9)], [28.3, () => fly(-1, 3.2, .3, 190, 4.5)], [36, () => fly(-1, 3.6, .22, 150, 12)]],
    begin() { gone = []; tails(); nebula(); burst(); },
    run(s, ds, clock) {
      const g = 6 + 11.3 * smooth(1, 9, s) + 5.6 * smooth(9, 15, s) + 4.6 * smooth(20, 33, s), out = smooth(33, 38, s), R = mix(g, .3, out), n = nebula(), cool = smooth(0, 14, s);
      sun.s = R / sun.R; sun.group.scale.setScalar(sun.s); sun.corona.scale.setScalar(sun.R * mix(16, 11, cool * (1 - out)));
      sun.mesh.material.uniforms.hue.value.set(mix(1.4, .85, out), mix(.24, 1, out), mix(.03, 1.35, out), Math.max(cool * .9, out)); // l'éclat rougit, puis blanchit
      sun.mesh.material.uniforms.power.value = mix(mix(1, .62, cool), 2.6, out); sun.corona.material.uniforms.power.value = mix(1, 1.6, out);
      [1, 2, 3].forEach((i, k) => {
        const b = SOL[i], r = b.pos.length(), T = tails()[k], near = smooth(r * .45, r * .97, g), eaten = g > r - b.R * .3;
        if (eaten) gone[i] ??= s;
        const a = gone[i] === undefined ? 0 : s - gone[i]; b.group.visible = gone[i] === undefined;
        burst()[k].at(b.pos, 5 + 7 * smooth(0, 1.5, a), a > 0 ? 3 * Math.exp(-a * 2.2) : 0);
        T.visible = a < 1.5 && near > .02; T.u.t.value = clock; T.u.at.value.copy(b.pos); T.u.dir.value.copy(b.pos).normalize(); T.u.R.value = b.R * b.s; T.u.len.value = 3 + 6 * near; T.u.power.value = near * (1 - smooth(0, 1.5, a));
        if (b.mesh.material.uniforms.heat) b.mesh.material.uniforms.heat.value = near * 1.6;
        if (b.orbit) b.orbit.material.uniforms.force.value *= eaten ? 0 : 1;
      });
      const e = smooth(13, 25, s); eu().cook.value = e; scorch(e); moon.group.visible = moon.track.visible = false; moon.hush = true;
      calmFlash(.9 * Math.exp(-Math.abs(s - 27.5) * 3)); FX.shake = .04 * smooth(23, 27, s) * (1 - smooth(27.5, 28.2, s));
      calmFlash(.5 * Math.exp(-Math.abs(s - 34.5) * 2));
      n.visible = out > 0; n.scale.setScalar(2 * mix(20, 92, 1 - Math.exp(-Math.max(0, s - 33) * .16))); n.material.uniforms.k.value = Math.max(0, s - 33) * .12; n.material.uniforms.power.value = smooth(33.5, 38, s) * .5;
      SOL.forEach((b, i) => { if (i > 3 && b.of == null) light(b, mix(1, .4, out)); });
    },
    end() { tails().forEach(t => { t.visible = false; }); nebula().visible = false; },
  };

  /* ---------- Le Soleil disparaît ---------- */
  let drift = 0;
  const nuit = {
    title: 'Le Soleil disparaît', T: 48, world: sol, spin: .7,
    caps: [[0, 'Et si, à cet instant, le Soleil disparaissait d’un coup ?'], [5.2, 'La nuit se propage à la vitesse de la lumière. Les planètes s’éteignent une à une.'], [14, 'Sur Terre, il fait encore jour : la dernière lumière met 8 min 19 s à passer.'],
      [20.5, 'Puis la nuit tombe partout à la fois. Il ne reste que nos villes.'], [27, 'En une semaine, il gèle presque partout. En un an, la surface des océans est prise dans la glace.'],
      [35, 'Sans le Soleil pour les retenir, les planètes filent tout droit dans le noir.'], [42, 'Risque réel : aucun. Une étoile ne disparaît pas, et le Soleil a des réserves pour 5 milliards d’années.']],
    shots: [[0, () => fly(-1, -1.6, .5, 165, .01)], [.1, () => fly(-1, -1.2, .42, 140, 12)], [12.6, () => fly(EARTH, Math.PI - .75, .2, 4.4, 4)], [19, () => fly(EARTH, Math.PI - 1.9, .3, 4.2, 14)], [34, () => fly(-1, -.4, .55, 230, 7)]],
    begin() { drift = 0; spark(); },
    run(s, ds) {
      const off = smooth(3.6, 4.6, s), p = 1 - off, front = Math.max(0, s - 4.4) * 13;
      sun.mesh.material.uniforms.power.value = p; sun.corona.material.uniforms.power.value = p; sun.group.scale.setScalar(sun.s * mix(1, .02, off)); sun.group.visible = p > .01;
      spark().at(sun.pos, 30 * p + 4, 1.6 * Math.exp(-Math.abs(s - 4.5) * 3.5));
      const dusk = 1 - smooth(18.6, 20.4, s); // la Terre attend que la caméra soit là
      SOL.forEach((b, i) => { if (!i || b.of != null) return; light(b, i === EARTH ? dusk : 1 - smooth(-3, 3, front - b.pos.length())); b.mesh.material.uniforms.amb.value *= mix(.3, 1, b.mesh.material.uniforms.lit.value); });
      light(moon, dusk); eu().ice.value = smooth(25, 35, s);
      orbits(1 - smooth(32, 36, s));
      if (s > 34) drift += ds * smooth(34, 37, s);
      if (drift) SOL.forEach((b, i) => { if (i && b.of == null) { const r = b.pos.length(), t = V(b.pos.z, 0, -b.pos.x).normalize(); b.pos.addScaledVector(t, drift * 26 / Math.sqrt(r) * 1.6); } });
    },
    end() {},
  };

  /* ---------- Un trou noir arrive ---------- */
  const hole = once(() => {
    const m = new THREE.Mesh(plane, c.hole()); m.visible = false; m.renderOrder = 1; sol.root.add(m); facing.push([sol, m]); return m;
  });
  const stream = once(() => dust(20000, (p, s, i) => { p[i] = gauss(); p[i + 1] = gauss(); p[i + 2] = gauss(); s[i] = rnd(); s[i + 1] = rnd(); s[i + 2] = rnd() ** 4; },
    `uniform vec3 a,b;uniform float r0,r1,power;void main(){float f=fract(seed.x+t*(.1+.05*seed.y));vec3 d=a-b;float D=length(d.xz);
      vec3 e=normalize(vec3(d.x,0.,d.z)),n=vec3(-e.z,0.,e.x);float g=pow(f,1.6)*7.5,r=mix(D-r0*.75,r1,pow(f,.62));
      vec3 q=b+(e*cos(g)+n*sin(g))*r+vec3(0.,d.y*pow(1.-f,2.),0.)+position*mix(r0*.32,r1*.12,sqrt(f));
      vec4 v=modelViewMatrix*vec4(q,1.);col=vec4(mix(vec3(1.,.42,.08),vec3(1.,.8,.62),f*f),power*smoothstep(0.,.05,f)*smoothstep(1.,.9,f)*(.22+.5*f+seed.z));
      gl_PointSize=dot1(.09+.2*seed.z,-v.z);gl_Position=projectionMatrix*v;}`, { a: U(V()), b: U(V()), r0: U(6), r1: U(2), power: U(0) }, sol.root));
  let pull = [];
  const trou = {
    title: 'Un trou noir arrive', T: 46, world: sol, spin: .6, days: 6, look: V(),
    caps: [[0, 'Un trou noir de dix Soleils traverse notre voisinage. Seul le gaz brûlant qui l’entoure le trahit.'], [10, 'Les planètes quittent leur orbite, une à une.'],
      [18, 'Il arrache la matière du Soleil. Elle s’enroule autour de lui et chauffe à des millions de degrés.'], [29.5, 'Le Soleil n’est plus là. Les planètes survivantes errent dans le noir.'],
      [38, 'Risque réel : presque nul. Le trou noir connu le plus proche est à 1 560 années-lumière.']],
    shots: [[0, () => fly(-1, -1.9, .3, 120, .01)], [.1, () => fly(-1, -1.5, .34, 105, 11)], [14, () => fly(-1, -.9, .3, 62, 8)], [25, () => fly(-1, -.2, .2, 40, 9)], [36, () => fly(-1, .1, .34, 85, 9)]],
    begin() { pull = SOL.map(() => ({ d: V(), v: V(), k: 1 })); hole(); stream(); burst(); this.look.set(0, 0, 0); },
    run(s, ds, clock) {
      const h = hole(), k = smooth(0, 21, s), at = V(mix(-105, 15, k), mix(34, 1.5, k), mix(40, 9, k)), eat = smooth(17, 30, s), unit = mix(.55, .95, eat), T = stream();
      h.visible = true; h.position.copy(at); h.scale.setScalar(44 / 1.35 * unit); h.material.uniforms.unit.value = unit; h.material.uniforms.at.value.copy(at); h.material.uniforms.time.value = clock;
      this.look.lerpVectors(sun.pos, at, .35 * smooth(6, 16, s) + .65 * smooth(20, 32, s));
      const R = sun.R * (1 - smooth(20, 30.5, s)); sun.s = R / sun.R; sun.group.scale.setScalar(Math.max(.001, sun.s)); sun.group.visible = R > .05;
      sun.pos.lerpVectors(V(), at, .55 * smooth(24, 30.5, s) ** 2);
      h.material.uniforms.sun.value.set(...sun.pos.toArray(), sun.group.visible ? R : 0);
      T.visible = s > 15; T.u.t.value = clock; T.u.a.value.copy(sun.pos); T.u.b.value.copy(at); T.u.r0.value = Math.max(.4, R); T.u.r1.value = unit * 2.6; T.u.power.value = smooth(15.5, 20, s) * (1 - smooth(29.5, 33, s)) * .55;
      let f = 0;
      SOL.forEach((b, i) => {
        if (!i || b.of != null) return;
        const q = pull[i], p = b.pos.add(q.d), r = p.distanceTo(at);
        if (q.k > 0) { q.v.addScaledVector(V().subVectors(at, p), ds * 420 / Math.pow(r * r + 9, 1.5)); q.d.addScaledVector(q.v, ds); }
        if (r < unit * 3.2 && q.k === 1) q.t = s;
        if (q.t !== undefined) { q.k = 1 - smooth(0, .5, s - q.t); if (f < 3) burst()[f++].at(at, 9, 2 * Math.exp(-(s - q.t) * 2)); p.copy(at); }
        const near = smooth(16, 5, r) * q.k; b.group.visible = q.k > .02; b.s *= q.k; b.group.scale.setScalar(b.s); if (b.mesh.material.uniforms.heat) b.mesh.material.uniforms.heat.value = near;
        light(b, mix(1, .12, smooth(24, 31, s)));
      });
      moon.group.visible = moon.track.visible = false; moon.hush = true; orbits(1 - smooth(8, 14, s)); calmFlash(.5 * Math.exp(-Math.abs(s - 30.4) * 3));
    },
    end() { hole().visible = stream().visible = false; sun.pos.set(0, 0, 0); },
  };

  /* ---------- Andromède nous percute ----------
     Deux halos qui s'attirent et se freinent, et 26 000 étoiles d'essai qui suivent leur gravité : bras et marées naissent du calcul */
  const N = 26000, M = [900, 1500], E = [5, 6.5], RD = [22, 30];
  let G = null, cs = [], left = 0;
  const galaxies = once(() => {
    /* Les étoiles, nettes, et une sur sept en grande lueur floue, dessinée à part (soft) */
    const burst = U(0), look = glow => `uniform float burst;void main(){vec4 v=modelViewMatrix*vec4(position,1.);
      if(seed.y${glow ? '<' : '>='}.86){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;}
      vec3 k=mix(vec3(.42,.6,1.),vec3(1.,.72,.42),seed.x);
      ${glow ? 'k=mix(k,mix(vec3(.4,.62,1.),vec3(1.,.4,.55),step(.955,seed.y)),burst*step(seed.x,.55)*.7);' : ''}
      col=vec4(k,(${glow ? '.004+.013*seed.z' : '.26+1.8*pow(seed.z,9.)'})*(1.+burst*.5));
      gl_PointSize=${glow ? 'clamp((4.+7.*seed.z)*px/max(-v.z,1e-4),1.,cap)' : 'dot1(.16+.3*pow(seed.z,9.),-v.z)'};gl_Position=projectionMatrix*v;}`;
    const pts = dust(N, () => {}, look(false), { burst }, group.root), glow = dust(0, () => {}, 'uniform float cap;' + look(true), { burst, px: soft.px, cap: soft.cap }, soft.scene);
    glow.geometry = pts.geometry;
    const cores = [0, 1].map(() => { const m = new THREE.Mesh(plane, mat(c.BULGE, {}, { ...add, depthTest: false })); m.visible = false; group.root.add(m); facing.push([group, m]); return m; });
    return { pts, glow, cores, p: pts.geometry.attributes.position, s: pts.geometry.attributes.seed, v: new Float32Array(N * 3) };
  });
  const TILT = [new THREE.Euler(.35, 0, .3), new THREE.Euler(-1.05, .3, .5)];
  function step(h) {
    const [a, b] = cs, d = V().subVectors(b.p, a.p), r2 = d.lengthSq(), q = Math.pow(r2 + 60, -1.5), rub = .2 / (1 + r2 / 500), w = V().subVectors(b.v, a.v);
    a.v.addScaledVector(d, M[1] * q * h).addScaledVector(w, rub * h * .62); b.v.addScaledVector(d, -M[0] * q * h).addScaledVector(w, -rub * h * .38);
    a.p.addScaledVector(a.v, h); b.p.addScaledVector(b.v, h);
    const P = G.p.array, W = G.v, e0 = E[0] ** 2, e1 = E[1] ** 2;
    for (let i = 0; i < N * 3; i += 3) {
      const x = P[i], y = P[i + 1], z = P[i + 2];
      const ax = a.p.x - x, ay = a.p.y - y, az = a.p.z - z, bx = b.p.x - x, by = b.p.y - y, bz = b.p.z - z;
      const ra = ax * ax + ay * ay + az * az + e0, rb = bx * bx + by * by + bz * bz + e1, ka = M[0] * h / (ra * Math.sqrt(ra)), kb = M[1] * h / (rb * Math.sqrt(rb));
      W[i] += ax * ka + bx * kb; W[i + 1] += ay * ka + by * kb; W[i + 2] += az * ka + bz * kb;
      P[i] = x + W[i] * h; P[i + 1] = y + W[i + 1] * h; P[i + 2] = z + W[i + 2] * h;
    }
  }
  const andromede = {
    title: 'Andromède nous percute', T: 50, world: group, look: V(),
    caps: [[0, 'Andromède, à droite, et la Voie lactée se rapprochent. Elles ont environ une chance sur deux d’entrer en collision d’ici 10 milliards d’années.'], [8.5, 'Au premier passage, la gravité arrache d’immenses traînées d’étoiles.'],
      [18, 'Les étoiles, elles, ne se touchent presque jamais : il y a bien trop de vide entre elles.'], [30, 'Les deux cœurs se retrouvent et fusionnent, pendant que de nouvelles étoiles s’allument.'],
      [40, 'Risque réel : le système solaire serait sans doute déplacé, mais intact. Il ne resterait qu’une seule galaxie géante.']],
    shots: [[0, () => fly(-1, -1.57, .5, 150, .01)], [.1, () => fly(-1, -1.35, .42, 135, 12)], [13, () => fly(-1, -.7, .5, 160, 12)], [27, () => fly(-1, .1, .62, 135, 14)]],
    begin() {
      G = galaxies(); left = 0; this.look.set(0, 0, 0);
      cs = [{ p: V(-42, 0, 5), v: V(6.2, .2, -2.3) }, { p: V(25.2, 0, -3), v: V(-3.7, -.1, 1.4) }];
      const v = V(), w = V();
      for (let i = 0; i < N; i++) {
        const g = i < N * .4 ? 0 : 1, core = rnd() < .2, r = core ? Math.abs(gauss()) * 4.5 + .3 : RD[g] * (.12 + .88 * rnd() ** .75), arm = Math.floor(rnd() * 2) * Math.PI + Math.log(r + 1) * 3.4 + gauss() * (core ? 3 : .55), hgt = gauss() * (core ? 2.4 : .5);
        const s = Math.sqrt(M[g] * r * r / Math.pow(r * r + E[g] ** 2, 1.5));
        v.set(r * Math.cos(arm), hgt, r * Math.sin(arm)).applyEuler(TILT[g]).add(cs[g].p).toArray(G.p.array, i * 3);
        w.set(Math.sin(arm) * s, 0, -Math.cos(arm) * s).applyEuler(TILT[g]).add(cs[g].v).toArray(G.v, i * 3);
        G.s.array.set([core ? .75 + rnd() * .25 : clamp(1 - r / RD[g] * 1.25 + gauss() * .25, 0, 1), rnd(), rnd()], i * 3);
      }
      G.p.needsUpdate = G.s.needsUpdate = true;
    },
    run(s, ds) {
      group.bodies.forEach(b => { b.group.visible = false; });
      G.pts.visible = G.glow.visible = true; left = Math.min(left + ds, .08); let n = 0; while (left >= 1 / 60) { step(1 / 60); left -= 1 / 60; n++; }
      if (n) G.p.needsUpdate = true;
      const near = Math.exp(-cs[0].p.distanceToSquared(cs[1].p) / 700); G.pts.u.burst.value = mix(G.pts.u.burst.value, near, .03);
      G.cores.forEach((m, i) => { m.visible = true; m.position.copy(cs[i].p); m.scale.setScalar(i ? 17 : 13); });
      this.look.lerpVectors(cs[0].p, cs[1].p, .6);
    },
    end() { G.pts.visible = G.glow.visible = false; G.cores.forEach(m => { m.visible = false; }); group.bodies.forEach(b => { b.group.visible = true; }); },
  };

  /* ---------- Bételgeuse explose ----------
     L'étoile est seule à l'origine, sans le système solaire. Le nuage est un vrai volume, traversé par des rayons, mais dessiné dans soft (basse définition) ;
     des grains nets y ajoutent les filaments. Puis fondu au noir, et la même explosion vue depuis la Terre. */
  const BOOM = 13, NEAR = 26, SKY = 37;
  /* Nuages de bruit en 3D, calculés une fois : bien moins cher sur téléphone que de les recalculer à chaque pixel */
  const fog = once(() => {
    const n = 48, d = new Uint8Array(n * n * n), grid = [4, 8, 16].map(k => ({ k, v: Float32Array.from({ length: k ** 3 }, rnd) })), amp = [.55, .3, .15];
    const ax = grid.map(({ k }) => Array.from({ length: n }, (_, i) => { const x = i / n * k, a = Math.floor(x), f = x - a; return [a, (a + 1) % k, f * f * (3 - 2 * f)]; }));
    for (let z = 0, o = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++, o++) {
      let s = 0;
      for (let g = 0; g < 3; g++) {
        const { k, v } = grid[g], [x0, x1, fx] = ax[g][x], [y0, y1, fy] = ax[g][y], [z0, z1, fz] = ax[g][z], at = (a, b, c) => v[(c * k + b) * k + a];
        s += amp[g] * mix(mix(mix(at(x0, y0, z0), at(x1, y0, z0), fx), mix(at(x0, y1, z0), at(x1, y1, z0), fx), fy), mix(mix(at(x0, y0, z1), at(x1, y0, z1), fx), mix(at(x0, y1, z1), at(x1, y1, z1), fx), fy), fz);
      }
      d[o] = s * 255;
    }
    const t = new THREE.Data3DTexture(d, n, n, n); t.format = THREE.RedFormat; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true;
    return t;
  });
  /* Supergéante rouge : quelques cellules de gaz énormes, au bord irrégulier. crack : la lumière de l'explosion perce entre elles */
  const giant = once(() => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), new THREE.ShaderMaterial({
      vertexShader: `uniform float time;varying vec3 p,n,v;
#define OCT 2
${NOISE}
void main(){p=position;float h=fbm(p*1.7+time*.05);vec4 w=modelViewMatrix*vec4(p*(1.+.13*(h-.4)),1.);n=normalize(normalMatrix*p);v=-w.xyz;gl_Position=projectionMatrix*w;}`,
      fragmentShader: `uniform float time,crack,power;varying vec3 p,n,v;
#define OCT 4
${NOISE}
void main(){float t=time*.05,w=fbm(p*2.+t),big=fbm(p*1.7+t),cell=fbm(p*3.4+w*2.4-t),fine=fbm(p*15.+w*5.+t*3.),m=clamp(dot(normalize(n),normalize(v)),0.,1.);
  float h=big*.55+cell*.55+fine*.22,vein=1.-abs(2.*cell-.94);
  vec3 c=mix(vec3(.2,.014,.002),vec3(.95,.1,.012),smoothstep(.44,.74,h));c=mix(c,vec3(2.1,.5,.09),smoothstep(.72,.98,h));
  c*=.24+.9*m;c+=vec3(1.1,.17,.02)*pow(1.-m,3.)*.8;
  c+=vec3(3.4,3.6,4.6)*(smoothstep(1.05-crack*.3,1.11-crack*.2,vein+fine*.12)*min(crack*3.,1.)*.3+pow(crack,8.)*.8);
  gl_FragColor=vec4(c*power,1.);}`, uniforms: { time: U(0), crack: U(0), power: U(1) } }));
    m.visible = false; sol.root.add(m); return m;
  });
  const cloud = once(() => {
    const m = new THREE.Mesh(plane, mat(`precision highp sampler3D;uniform sampler3D fog;uniform vec3 at;uniform float R,age,hot,power;varying vec3 vW;
void main(){vec3 o=(cameraPosition-at)/R,d=normalize(vW-cameraPosition);float b=dot(o,d),q=b*b-dot(o,o)+1.;if(q<=0.)discard;q=sqrt(q);
  float a=max(-b-q,0.),z=-b+q,h=(z-a)/30.;if(z<=0.)discard;
  a+=h*.6*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec3 c=vec3(0.);
  for(int i=0;i<30;i++){vec3 p=o+d*(a+h*float(i));float r=length(p),n=texture(fog,p*.62+vec3(0.,age*.003,.3)).r;
    float m=texture(fog,p*1.7+n*.5).r,e=r+(n-.5)*.62+(m-.5)*.2,web=1.-abs(2.*m-.98)*2.6;web=max(web,0.);web*=web;
    float edge=smoothstep(1.,.86,r);
    vec3 g=vec3(1.25,.15,.1)*exp(-pow((e-.78)*8.,2.))*(.12+2.4*web)                 // hydrogène
          +vec3(.06,.72,.62)*exp(-pow((e-.6)*8.5,2.))*(.07+2.1*web)                    // oxygène
          +vec3(1.1,.5,.12)*exp(-pow((e-.68)*13.,2.))*web*1.4                         // soufre, calcium
          +vec3(.16,.3,1.)*exp(-e*e*9.)*(.1+1.2*n*n)*(1.-hot)                        // lueur bleue autour du cœur
          +vec3(.3,.42,.9)*exp(-pow((r-.93)*30.,2.))*.35*n;                           // onde de choc
    c+=mix(g,mix(vec3(1.,.2,.06),vec3(1.6,.95,.5),smoothstep(.62,.2,e))*exp(-e*e*3.2)*(.12+5.*web*n+m*m),hot)*edge*h;}
  gl_FragColor=vec4(c*power,1.);}`, { fog: fog(), at: V(), R: 1, age: 0, hot: 1, power: 0 }, { ...add, depthTest: false }));
    m.frustumCulled = m.visible = false; soft.scene.add(m); facing.push([sol, m]); return m;
  });
  /* Filaments : on ne garde que les grains tombés sur les crêtes du bruit, étirés vers l'extérieur */
  const threads = once(() => {
    const D = fog().image.data, n = 48, val = (x, y, z) => { const i = a => ((Math.floor(a * n) % n) + n) % n; return D[(i(z) * n + i(y)) * n + i(x)] / 255; }, q = V();
    return dust(24000, (p, s, i) => {
      let r = 0, web = 0, k = 0;
      do { q.set(gauss(), gauss(), gauss()).normalize(); r = .5 + .42 * rnd(); web = 1 - Math.abs(2 * val(q.x * .9, q.y * .9, q.z * .9 + r * .22) - .98) * 7; } while (web < rnd() * .8 && ++k < 24);
      q.multiplyScalar(r).toArray(p, i); s[i] = rnd() ** 9; s[i + 1] = r + gauss() * .09; s[i + 2] = rnd();
    }, `uniform float R,hot;void main(){vec4 v=modelViewMatrix*vec4(position*R*(1.+.05*seed.z*(1.-hot)),1.);
      vec3 c=mix(vec3(.2,.85,.8),vec3(1.,.5,.16),smoothstep(.58,.68,seed.y));c=mix(c,vec3(1.,.2,.16),smoothstep(.7,.8,seed.y));
      col=vec4(mix(c,vec3(1.,.86,.66),hot),t*(.1+.14*seed.z+1.3*seed.x)*smoothstep(1.,8.,-v.z));gl_PointSize=dot1(.16+.5*seed.x,-v.z);gl_Position=projectionMatrix*v;}`, { R: U(1), hot: U(1) }, sol.root);
  });
  /* Étoile à neutrons : deux faisceaux, un disque de vagues et deux jets, comme au cœur de la nébuleuse du Crabe */
  const pulsar = once(() => {
    const g = new THREE.Group(), ray = (axis, long, wide, tint, wave) => {
      const m = new THREE.Mesh(plane, new THREE.ShaderMaterial({ vertexShader: `uniform vec3 axis;uniform float len,wide;varying vec2 k;void main(){k=vec2(position.x*2.,position.y*2.);
        vec4 o=modelViewMatrix*vec4(axis*k.y*len,1.);vec3 a=normalize(mat3(modelViewMatrix)*axis),s=cross(a,normalize(o.xyz));o.xyz+=s/max(length(s),.05)*k.x*wide*(.05+abs(k.y));gl_Position=projectionMatrix*o;}`,
      fragmentShader: `uniform vec3 tint;uniform float power,time,wave;varying vec2 k;void main(){float y=abs(k.y),x=k.x*(.05+y)/(.05+y);
        float f=exp(-x*x*5.)*(1.-x*x)*pow(max(1.-y,0.),1.8)*(1.-wave+wave*(.6+.7*sin(y*26.-time*4.)));gl_FragColor=vec4(tint*f*power,1.);}`,
      uniforms: { axis: U(axis), len: U(long), wide: U(wide), tint: U(V(...tint)), power: U(0), time: U(0), wave: U(wave) }, ...add, side: THREE.DoubleSide }));
      m.frustumCulled = false; m.renderOrder = 2; g.add(m); return m.material.uniforms;
    };
    const beam = ray(V(0, 1, 0), 30, 4.5, [.75, .95, 1.5], 0), jet = ray(V(0, 1, 0), 9, 1.6, [.5, .5, 1.3], .5);
    const disc = new THREE.Mesh(plane, mat(`uniform float time,power;varying vec2 vUv;
#define OCT 3
${NOISE}
void main(){vec2 p=(vUv-.5)*2.;float r=length(p);if(r>1.)discard;vec2 d=p/max(r,.001);float n=fbm(vec3(d*3.,r*6.-time*.9));
  float w=pow(max(.5+.5*sin(r*34.-time*3.+n*5.),0.),3.),ring=exp(-pow((r-.36)*14.,2.));
  gl_FragColor=vec4((vec3(.34,.5,1.3)*(w*.5+.15)*n*1.6+vec3(.7,.85,1.4)*ring*(.4+n))*smoothstep(1.,.35,r)*smoothstep(.05,.2,r)*power,1.);}`, { time: 0, power: 0 }, { ...add, side: THREE.DoubleSide }));
    disc.rotation.x = Math.PI / 2; disc.scale.setScalar(17); disc.renderOrder = 2; g.add(disc);
    g.rotation.set(.42, 0, -.38); g.visible = false; sol.root.add(g); g.beam = beam; g.parts = [beam, jet, disc.material.uniforms]; return g;
  });
  const glare = once(() => [flare([.72, .86, 1.25]), flare([1, .78, .55])]), blue = once(() => flare([.62, .8, 1.3]));
  const supernova = {
    title: 'Bételgeuse explose', T: 52, world: sol, spin: .35, look: V(), star: V(),
    caps: [[0, 'Bételgeuse, l’épaule rouge d’Orion. Des centaines de fois plus large que le Soleil, et presque à court de carburant.'], [7, 'Un jour, son cœur de fer s’effondre sur lui-même. En moins d’une seconde.'],
      [BOOM + .8, 'L’étoile explose. Pendant des semaines, elle brille autant que des centaines de millions de Soleils.'], [19.5, 'Ses restes filent à des milliers de km/s. Ils emportent l’oxygène et le calcium des mondes à venir : nous en sommes faits.'],
      [NEAR + 1, 'Au centre, il reste une étoile à neutrons : plus lourde que le Soleil, pas plus large qu’une ville.'], [SKY + .8, 'Vue de la Terre, un simple point, mais aussi lumineux qu’une demi-Lune. On le verrait en plein jour pendant un an.'],
      [45, 'Risque réel : aucun. Bételgeuse explosera sans doute d’ici 100 000 ans, mais à environ 700 années-lumière, elle est bien trop loin pour nous nuire.']],
    shots: [[0, () => fly(-1, -1.9, .12, 78, .01)], [.1, () => fly(-1, -1.5, .16, 44, 12.5)], [BOOM, () => fly(-1, -1.25, .22, 215, 9)], [NEAR - 1.5, () => fly(-1, -.55, .26, 50, 8)],
      [SKY, () => fly(EARTH, 1.42, -.06, 5.7, .01)], [SKY + .1, () => fly(EARTH, 1.3, .1, 5.7, 9)]],
    begin() {
      giant(); cloud(); threads(); pulsar(); glare(); blue();
      this.star.copy(around(earth, 1.3, -.135)).negate(); // face à la caméra, juste au-dessus du bord de la Terre
    },
    run(s, ds, clock) {
      const far = s < SKY, a = s - BOOM, star = giant(), fogs = cloud(), th = threads(), pu = pulsar(), [white, warm] = glare(), b = blue();
      FX.dark = Math.max(smooth(SKY - .9, SKY - .05, s) * (far ? 1 : 0), far ? 0 : 1 - smooth(SKY, SKY + 1.4, s));
      sol.belt.visible = false; SOL.forEach(o => { o.group.visible = !far; }); orbits(0); moon.hush = true;
      /* Le cœur lâche : l'étoile frémit, se contracte à peine, puis la lumière perce */
      const fall = smooth(9.5, BOOM - .6, s), crack = smooth(BOOM - 1.7, BOOM + .1, s);
      star.visible = far && a < .5; star.scale.setScalar(10 * (1 + .012 * Math.sin(s * 1.3)) * (1 - .06 * fall) * (1 + 1.6 * smooth(0, .5, a))); star.rotation.y = s * .02;
      star.material.uniforms.time.value = clock; star.material.uniforms.crack.value = crack; star.material.uniforms.power.value = .62 * (1 - .35 * fall * (1 - crack));
      const on = far && a > 0, R = 9 + 68 * (1 - Math.exp(-Math.max(a, 0) * .2)), hot = 1 - smooth(1.2, 6.5, a), thin = smooth(NEAR - 1, NEAR + 5, s);
      fogs.visible = th.visible = on;
      fogs.scale.setScalar(R * 2.3); const f = fogs.material.uniforms; f.R.value = R; f.age.value = Math.max(a, 0); f.hot.value = hot; f.power.value = smooth(0, .7, a) * mix(.5, .85, hot) * mix(1, .3, thin);
      th.u.R.value = R; th.u.hot.value = hot; th.u.t.value = smooth(.2, 2.5, a) * mix(.3, .5, hot);
      if (far) {
        white.at(this.look, a < 0 ? 46 : 60 + 130 * smooth(0, 2, a), a < 0 ? crack ** 5 * .5 : 3 * Math.exp(-a * 1.25)); warm.at(this.look, a < 0 ? 62 : 110, a < 0 ? .1 * (1 - fall * .5) : 1.1 * Math.exp(-a * .4));
        calmFlash(a < 0 ? .1 * crack ** 5 : 1.4 * Math.exp(-a * 2.1)); FX.shake = a < 0 ? .006 * fall : .045 * Math.exp(-a * .7);
      }
      /* L'étoile à neutrons */
      const born = on ? smooth(NEAR - 3, NEAR + 3, s) : 0; pu.visible = born > 0;
      if (born) {
        const w = clock * (calm ? .7 : 2.6), tip = .62; pu.beam.axis.value.set(Math.sin(tip) * Math.cos(w), Math.cos(tip), Math.sin(tip) * Math.sin(w));
        pu.parts.forEach((u, i) => { u.time.value = clock % 3600; u.power.value = born * [.9, .45, .6][i]; });
      }
      b.at(this.look, 9, born * .9);
      /* Vue de la Terre : le point se lève derrière elle, et éclaire sa nuit */
      if (!far) {
        const c = camera.position, to = V().subVectors(earth.pos, c), D = to.length(), k = to.normalize().dot(this.star), miss = D * Math.sqrt(Math.max(0, 1 - k * k)), up = k > 0 ? smooth(1, 1.05, miss) : 1;
        const at = this.star.clone().multiplyScalar(900).add(c); white.at(at, 170, up * .9); warm.at(at, 34, up * 4);
        eu().nova.value.set(...this.star.toArray(), 1.1 * smooth(SKY, SKY + 3, s));
      }
    },
    end() { [giant(), cloud(), threads(), pulsar()].forEach(m => { m.visible = false; }); },
  };

  /* ---------- Une tempête solaire ----------
     Le nuage de la supernova, en plus petit, sert ici de bulle de gaz. alive : life.js garde boucles et aurores, et suit erupt et storm */
  const FIRE = 5, START = 8, HURT = 21;
  const shield = once(() => {
    /* Lignes du champ magnétique : un dipôle, écrasé côté Soleil et étiré côté nuit */
    const at = [], n = 70, L = [1.7, 2.3, 3.1, 4.2];
    L.forEach((l, k) => { for (let a = 0; a < 16; a++) for (let i = 0; i < n; i++) for (const j of [i, i + 1]) at.push(j / n, (a + k * .5) / 16 * TAU, l); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
    const m = new THREE.LineSegments(g, new THREE.ShaderMaterial({ vertexShader: `uniform vec3 S;uniform float press,t;varying float k;void main(){
      float a0=asin(sqrt(1./position.z)),a=mix(a0,3.14159265-a0,position.x),r=position.z*sin(a)*sin(a);vec3 p=vec3(sin(a)*cos(position.y),cos(a),sin(a)*sin(position.y))*r;
      float x=dot(p,S),w=smoothstep(1.05,3.,r);p+=S*(x>0.?x*(mix(.95,.5,press)-1.):x*(.7+1.5*press))*w;
      p+=cross(S,vec3(0.,1.,0.))*sin(t*5.+x*2.)*.05*w*press;
      float f=fract(position.x*2.-t*.35+position.y*.7);k=(.16+.9*pow(f,6.))*(.35+press)*smoothstep(0.,.06,position.x)*smoothstep(1.,.94,position.x)*(1.-.5*smoothstep(3.,8.,-x));
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader: 'uniform float power,press;varying float k;void main(){gl_FragColor=vec4(mix(vec3(.16,.42,1.),vec3(.55,.5,1.),press)*k*power,1.);}', uniforms: { S: U(V()), press: U(0), t: U(0), power: U(0) }, ...add }));
    m.frustumCulled = m.visible = false; m.renderOrder = 2; sol.root.add(m); return m;
  });
  /* Vent du Soleil : chaque grain contourne le bouclier */
  const wind = once(() => dust(14000, (p, s, i) => { p[i] = rnd(); p[i + 1] = rnd() * TAU; p[i + 2] = 6.5 * Math.sqrt(rnd()); s[i] = rnd() ** 7; s[i + 1] = rnd(); s[i + 2] = rnd(); },
    `uniform vec3 S;uniform float press,power;void main(){float f=fract(position.x+t*(.16+.1*seed.y)),x=9.-23.*f,nose=mix(3.2,2.,press),w=sqrt(max(nose-x,0.)*2.6),near=smoothstep(nose+2.5,nose,x);
      float r=sqrt(position.z*position.z+w*w*near);vec3 a=normalize(cross(S,vec3(0.,1.,0.))),b=cross(a,S);vec4 v=modelViewMatrix*vec4(S*x+(a*cos(position.y)+b*sin(position.y))*r,1.);
      float skin=exp(-(r-w)*1.6)*near;col=vec4(mix(vec3(1.,.42,.12),vec3(1.,.78,.5),skin),power*smoothstep(0.,.12,f)*smoothstep(1.,.6,f)*(.1+.9*seed.x+.35*skin));
      gl_PointSize=dot1(.022+.05*seed.x,-v.z);gl_Position=projectionMatrix*v;}`, { S: U(V()), press: U(0), power: U(0) }, sol.root));
  let turned = 0;
  const tempete = {
    title: 'Une tempête solaire nous frappe', T: 50, world: sol, spin: .12, look: V(), alive: true, storm: 0, erupt: null,
    caps: [[0, 'Le Soleil s’agite. Autour de ses taches, des arches de gaz se tordent, prêtes à rompre.'], [FIRE + .6, 'L’une d’elles casse. Des milliards de tonnes de gaz brûlant partent droit vers la Terre.'],
      [START + 5.5, 'D’habitude, le voyage prend plusieurs jours. En 1859, il a duré moins de 18 heures.'], [HURT + .6, 'Notre bouclier magnétique encaisse le choc. Il s’écrase côté jour et s’étire côté nuit.'],
      [28.5, 'Des aurores s’allument presque jusqu’aux tropiques. La tempête fait aussi naître des courants dans les lignes électriques.'], [35.5, 'Des régions entières s’éteignent, des satellites tombent en panne. En 1989, le Québec a perdu son courant.'],
      [42.5, 'Risque réel : élevé, un jour ou l’autre. Sans danger pour notre corps, mais pas pour nos réseaux. En 2012, une telle tempête nous a manqués de neuf jours.']],
    shots: [[0, () => fly(0, earth.lon + 1.6, .1, 34, .01)], [.1, () => fly(0, earth.lon + 1.4, .14, 25, 8)], [START, () => fly(-1, earth.lon + 1.2, .42, 58, 6)], [HURT - 4.5, () => fly(EARTH, Math.PI - 1.2, .2, 15, 4.5)], [HURT + .5, () => fly(EARTH, Math.PI - 1.5, .24, 12.5, 6)],
      [28, () => fly(EARTH, .75, .72, 4.2, 4)], [33, () => fly(EARTH, .3, .62, 3.6, 13)]],
    begin() {
      shield(); wind(); cloud(); blaze(); this.storm = 0; this.erupt = null; this.look.copy(earth.pos).multiplyScalar(.5);
      turned = earth.mesh.rotation.y; earth.mesh.rotation.y = earth.lon - .2; // l'Europe et l'Afrique du Nord côté nuit, face à la caméra
    },
    run(s, ds, clock) {
      const S = earth.pos.clone().normalize(), a = s - FIRE, go = s - START + 1, trip = clamp(go / (HURT - START + 1), 0, 1), hit = s - HURT, f = cloud(), u = f.material.uniforms, m = shield(), w = wind();
      orbits(.25 * (1 - smooth(HURT - 4, HURT - 1, s))); moon.hush = true; if (s >= FIRE && s - ds < FIRE) this.erupt = S.clone().add(V(0, .12, 0)).normalize();
      if (a > 0) { calmFlash(.35 * Math.exp(-a * 2.6)); FX.shake = .012 * Math.exp(-a * 1.2); }
      /* La bulle de gaz quitte le Soleil, enfle, et finit par nous envelopper */
      const D = earth.pos.length(), x = mix(sun.R * .9, D - 1, trip ** 1.15), R = mix(2.5, 10.5, trip);
      f.visible = go > 0 && hit < 3.5; f.position.copy(S).multiplyScalar(x); f.scale.setScalar(R * 2.3); u.at.value.copy(f.position); u.R.value = R; u.age.value = s * 6; u.hot.value = 1; u.power.value = .42 * smooth(0, 2, go) * (1 - smooth(-1.5, 3, hit)) * mix(1, .6, trip);
      const press = smooth(-.5, 1.2, hit) * (1 - .25 * smooth(4, 9, hit)), near = smooth(HURT - 5, HURT - 2, s) * (1 - smooth(27.5, 30, s));
      S.negate(); // vers le Soleil
      m.visible = w.visible = near > 0; m.position.copy(earth.pos); w.position.copy(earth.pos);
      m.material.uniforms.S.value.copy(S); m.material.uniforms.press.value = press; m.material.uniforms.t.value = clock % 3600; m.material.uniforms.power.value = near * .8;
      w.u.S.value.copy(S); w.u.press.value = press; w.u.t.value = clock % 3600; w.u.power.value = near * mix(.25, 1, smooth(-1.5, .5, hit)) * 1.5;
      if (hit > -.4) { calmFlash(.22 * Math.exp(-Math.abs(hit) * 4)); FX.shake = Math.max(FX.shake, .02 * Math.exp(-Math.abs(hit) * 1.1)); }
      blaze().at(earth.pos.clone().addScaledVector(S, 2.1), 5, hit > -.4 ? 1.1 * Math.exp(-Math.abs(hit) * 1.4) : 0);
      this.storm = smooth(-1, 9, hit); eu().outage.value = .001 + .55 * smooth(34.5, 41, s);
    },
    end() { shield().visible = wind().visible = cloud().visible = false; earth.mesh.rotation.y = turned; },
  };

  /* ---------- Voyage à la lumière ----------
     Échelle réelle, planètes alignées. s -> distance : lent près des astres, très rapide entre eux */
  const HOLD = 4.5, LEG = 7.6, C = 299792.458 * KM, X = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => i ? SOL[i].el[0] * AU : 0), rk = i => SOL[i].km * KM;
  const ease = (from, d, c0, v) => from + Math.sign(d) * c0 * Math.sinh(Math.pow(v, 1.75) * Math.asinh(Math.abs(d) / c0));
  function reach(s) {
    s -= HOLD; if (s <= 0) return 0;
    const i = Math.min(8, Math.floor(s / LEG)), u = (s - i * LEG) / LEG, c0 = rk(i) * 2;
    if (i === 8) return ease(X[8], X[8] * 2.2, c0, Math.min(1, u / 1.5));
    const m = (X[i + 1] - X[i]) / 2;
    return u < .5 ? ease(X[i], m, c0, 2 * u) : ease(X[i + 1], -m, rk(i + 1) * 2, 2 - 2 * u);
  }
  const LT = HOLD + LEG * 9.5, when = x => { let a = HOLD, b = LT; for (let k = 0; k < 44; k++) { const m = (a + b) / 2; if (reach(m) < x) a = m; else b = m; } return b; };
  const wait = i => time(X[i] / C), NOTE = ['', 'Le premier arrêt est déjà loin.', 'Six minutes, et toujours presque rien autour de nous.', 'La lumière du jour que vous voyez a fait tout ce chemin.', 'Sur Mars, toute conversation avec la Terre se fait en décalé.',
    'Et nous n’avons fait qu’un sixième du trajet.', 'D’ici, le Soleil n’est plus qu’un gros point.', 'Ici, il fait 400 fois plus sombre que sur Terre.', 'La dernière planète.'];
  const lumiere = {
    title: 'Voyage à la lumière', T: LT, world: sol, spin: .35, light: true, aim: 0, slow: false,
    caps: [[0, 'Vous êtes un rayon de lumière. Rien ne va plus vite. Les planètes ont leur vraie taille et leur vraie distance, simplement alignées.'], [HOLD + 1.6, 'Le Soleil s’éloigne. Devant vous : du vide, presque uniquement du vide.'],
      ...[1, 2, 3, 4, 5, 6, 7, 8].map(i => [HOLD + LEG * i - 2.6, `${SOL[i].name}, après ${wait(i)}. ${NOTE[i]}`]), [HOLD + LEG * 8 + 4.2, 'L’étoile suivante ? Il faudrait continuer pendant 4 ans et 3 mois. Et 100 000 ans pour traverser la Voie lactée.']],
    shots: [[0, () => fly(-1, 0, 0, 1, .01)]],
    begin() { this.x = 0; this.slow = false; c.setScale(1); },
    side: i => (SOL[i].ring ? 5.4 : i ? 3.7 : 3) * rk(i) * Math.max(1, .85 / camera.aspect),
    run(s, ds) {
      if (this.slow) { this.x += C * ds; s = this.s = when(this.x); } else { const o = this.x; this.x = reach(s); this.v = ds ? (this.x - o) / ds / C : 0; }
      SOL.forEach((b, i) => { if (b.of == null) b.pos.set(X[i], -this.side(i) * (b.ring ? .42 : .12), -this.side(i)); });
      orbits(0); moon.hush = false;
    },
    camera(s) {
      const q = s - HOLD, i = clamp(Math.floor(q / LEG), 0, 8), u = clamp((q - i * LEG) / LEG, 0, 1), P = camera.position.set(this.x, 0, 0);
      const yaw = k => Math.atan2(SOL[k].pos.z, SOL[k].pos.x - this.x); // de 0 (devant) à -pi (derrière)
      const to = i === 8 ? 0 : yaw(i + 1), t = smooth(.05, .44, q < 0 ? 0 : u), a = mix(yaw(i), to, t), g = c.goal;
      const dip = k => Math.atan2(SOL[k].pos.y, Math.hypot(SOL[k].pos.x - this.x, SOL[k].pos.z)), y = a - (g.th || 0), p = clamp(mix(dip(i), i === 8 ? 0 : dip(i + 1), t) - (g.ph || 0), -1.2, 1.2);
      this.aim = t < .5 ? i : i + 1;
      camera.lookAt(P.x + Math.cos(y) * Math.cos(p), Math.sin(p), Math.sin(y) * Math.cos(p));
      let near = .1; SOL.forEach((b, k) => { if (b.group.visible) near = Math.min(near, (P.distanceTo(b.pos) - (b.km * KM * (b.ring ? 2.4 : 1))) * .3); });
      camera.near = clamp(near, 1e-7, .1);
      FX.blur = this.slow || calm ? 0 : Math.pow(Math.sin(Math.PI * u), 3) * (q > 0 ? .5 : 0) * (i === 8 ? .6 : 1);
    },
    clock() {
      const next = X.findIndex(x => x > this.x + rk(3)), v = this.v || 0;
      const round = x => { const p = 10 ** Math.max(0, Math.floor(Math.log10(x)) - 1); return (Math.round(x / p) * p).toLocaleString('fr-FR'); };
      return [time(this.x / C), `${(this.x / KM < 1e8 ? Math.round(this.x / KM / 1e5) / 10 : Math.round(this.x / KM / 1e6)).toLocaleString('fr-FR')} millions de km parcourus`,
        this.slow ? (next > 0 ? `Vitesse réelle : ${SOL[next].name} dans ${time((X[next] - this.x) / C)}` : 'Vitesse réelle de la lumière') : !this.play && !this.done ? 'En pause' : v > 1.5 ? `Film accéléré ${round(v)} fois` : 'Au ralenti, pour admirer'];
    },
    end() { c.setScale(0); },
  };

  const all = { lumiere, asteroide, 'lune-brisee': lune, geante, nuit, trou, andromede, supernova, tempete };
  Object.entries(all).forEach(([id, a]) => { a.id = id; a.reset = () => { reset(); moon.hush = false; }; });
  return all;
};
