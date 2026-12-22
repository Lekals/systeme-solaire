/* L'espace vivant : aurores polaires, éruptions solaires et comètes.
   Tout le mouvement est calculé dans les shaders ; le code ne règle que quelques valeurs par image, et cache ce qui est trop petit pour être vu.
   Les comètes sont des astres de plus dans sol.bodies, à la suite de SOL : les scènes, qui parcourent SOL, ne les voient pas. */
self.LIFE = c => {
  const { THREE, NOISE, mat, add, plane, planet, tex, camera, clamp, mix, smooth, calm } = c;
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), U = v => ({ value: v }), TAU = Math.PI * 2, rnd = Math.random;
  const v = V(), w = V(), q = new THREE.Quaternion();
  const shader = (vertexShader, fragmentShader, uniforms) => new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms, ...add, side: THREE.DoubleSide });
  /* Rubans : une grille de points (le long, en travers) par ruban ; put(n) donne les valeurs propres à chacun */
  function ribbons(count, along, put, size) {
    const at = [], own = [], ix = [];
    for (let n = 0; n < count; n++) {
      const o = put(n), k = at.length / 3;
      for (let i = 0; i <= along; i++) for (const side of [0, 1]) { at.push(i / along, side, 0); own.push(...o); }
      for (let i = 0; i < along; i++) ix.push(k + 2 * i, k + 2 * i + 1, k + 2 * i + 2, k + 2 * i + 1, k + 2 * i + 3, k + 2 * i + 2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); g.setAttribute('own', new THREE.Float32BufferAttribute(own, size)); g.setIndex(ix);
    return g;
  }
  const mesh = (g, m, parent) => { const x = new THREE.Mesh(g, m); x.frustumCulled = false; x.renderOrder = 1; parent.add(x); return x; };

  /* ---------- Aurores ----------
     Des rideaux de lumière dressés en ovale autour de chaque pôle, et une lueur posée sur l'air en dessous.
     own : pôle (1 ou -1), rang du rideau, puis 0 pour un rideau, ou 1 à 5 pour les bandes qui forment la lueur (une seule, plate, passerait sous le sol) */
  const RED = V(1.1, .1, .16); // très haut et très loin des pôles, l'oxygène donne du rouge
  const veils = ribbons(16, 200, n => [n % 2 ? -1 : 1, Math.min(3, n >> 1), Math.max(0, (n >> 1) - 2)], 3), auroras = [];
  function aurora(b) {
    const [low, high, tall, wide] = b.aurora;
    const m = shader(`attribute vec3 own;uniform float time,tall,wide;varying vec3 p,d;varying vec4 k;void main(){
      float a=position.x*6.2831853,s=own.y*2.1+own.x,t=time*.12;
      float bend=.030*sin(a*3.+t*2.+s)+.018*sin(a*7.-t*3.1+s*2.)+.009*sin(a*17.+t*5.+s)+.004*sin(a*41.-t*7.);
      float lat=wide+(own.y-1.)*.045+bend*(own.z>.5?.6:1.);float y=(own.z-1.+position.y)/5.;if(own.z>.5)lat=wide+bend*.6+(y-.5)*.36;
      float r=own.z>.5?1.012:1.01+position.y*tall*(1.+.35*sin(a*5.+t*4.+s));
      /* L'ovale est centré sur le pôle magnétique, un peu à côté du pôle */
      vec3 n=vec3(sin(lat)*cos(a),cos(lat),sin(lat)*sin(a));n=vec3(n.x+.17*n.y,n.y-.17*n.x,n.z)/1.0143*vec3(1.,own.x,1.);
      k=vec4(position.x,own.z>.5?y:position.y,own.yz);d=mat3(modelMatrix)*n;vec4 g=modelMatrix*vec4(n*r,1.);p=g.xyz;gl_Position=projectionMatrix*viewMatrix*g;}`,
    `uniform float time,power;uniform vec3 low,high;varying vec3 p,d;varying vec4 k;
${NOISE.split('float fbm')[0]}
void main(){float a=k.x*6.2831853,s=k.z*9.;vec2 e=vec2(cos(a),sin(a));
      float night=smoothstep(.22,-.3,dot(normalize(d),normalize(-p)));
      float big=smoothstep(.3,.75,noise(vec3(e*2.2+s,time*.11)));vec3 c;
      if(k.w>.5){float y=(k.y-.5)*2.;c=low*exp(-y*y*5.)*(1.-y*y)*(.035+.2*big);}
      else{float ray=noise(vec3(e*34.+s,time*.5))*.65+noise(vec3(e*95.,time*.9+s))*.6;
        c=mix(low,high,smoothstep(.12,.75,k.y))*(.12+1.5*ray*ray)*(.1+big)*smoothstep(0.,.07,k.y)*pow(max(1.-k.y,0.),1.7)*2.1;}
      gl_FragColor=vec4(c*power*(.05+.95*night),1.);}`,
    { time: U(0), power: U(1), tall: U(tall), wide: U(wide), low: U(V(...low)), high: U(V(...high)) });
    auroras.push({ b, m: mesh(veils, m, b.mesh) });
  }

  /* ---------- Le Soleil ----------
     Des boucles de gaz naissent et meurent sans cesse au bord des taches ; de temps en temps, l'une d'elles casse et part dans l'espace. */
  const ARCH = `attribute vec4 own;uniform float time,age;uniform vec3 at;varying vec4 k;
    float h(float n){return fract(sin(n*12.9898)*43758.5453);}
    vec3 arch(vec3 C,vec3 T,float s,float span,float tall,vec2 o){float g=(s-.5)*span,up=sin(3.14159265*s);vec3 B=cross(C,T);
      return normalize(C*cos(g)+T*sin(g)+B*o.x*(.25+up)*span*.3)*(1.+tall*pow(up,.8)*(1.-.4*o.y));}
    void main(){vec3 C,T;float span,tall,life,s=position.x;
      if(age<0.){float n=own.x,x=time*(.035+.02*h(n))+h(n+3.),i=floor(x)+n*17.,f=fract(x),lat=(h(i)-.5)*1.3,lon=h(i+.3)*6.2831853;
        C=vec3(cos(lat)*cos(lon),sin(lat),cos(lat)*sin(lon));life=smoothstep(0.,.25,f)*smoothstep(1.,.7,f);
        span=.16+.3*h(i+.5);tall=(.09+.3*h(i+.7)*h(i+.7)+.1*h(i+.9))*(.35+.65*life);}
      else{C=at;float e=1.-exp(-age*.33);span=.34+.75*e;tall=.05+2.3*e*e;life=smoothstep(0.,.5,age)*pow(1.-clamp(age/9.,0.,1.),1.3);}
      T=normalize(cross(C,vec3(sin(own.x*4.),1.2,cos(own.x*4.))));
      vec2 o=vec2(own.y*2.-1.+.35*sin(s*9.+own.w*6.+time*.6),own.z);
      vec3 a=arch(C,T,s,span,tall,o),b=arch(C,T,s+.01,span,tall,o);
      vec4 p=modelViewMatrix*vec4(a,1.),n=modelViewMatrix*vec4(b,1.);
      vec3 N=normalize(mat3(modelViewMatrix)*a);life*=1.-(age<0.?.78:.4)*smoothstep(.1,.6,dot(N,normalize(-p.xyz))); // presque effacées devant le disque
      p.xyz+=normalize(cross(n.xyz-p.xyz,p.xyz))*(position.y-.5)*length(modelMatrix[0].xyz)*(age<0.?.022:.03+.035*tall);
      k=vec4(s,position.y,own.w,life);gl_Position=projectionMatrix*p;}`;
  const FIRE = `uniform float time,age,power;varying vec4 k;void main(){float y=(k.y-.5)*2.,f=.55+.45*sin(k.x*(17.+k.z*14.)-time*(1.6+k.z)+k.z*40.);
      vec3 c=mix(vec3(1.5,.2,.02),vec3(2.6,1.05,.28),f*f)*exp(-y*y*4.)*(.25+f)*k.w;if(age>=0.)c*=1.1+3.*exp(-age*1.1);
      gl_FragColor=vec4(c*.62*power,1.);}`;
  let star = null;
  function sun(b) {
    const own = n => () => [n, rnd(), rnd(), rnd()], fire = (g, age) => mesh(g, shader(ARCH, FIRE, { time: U(0), age: U(age), power: U(1), at: U(V(1, 0, 0)) }), b.mesh);
    const loops = fire(ribbons(16 * 8, 30, n => own(Math.floor(n / 8))(), 4), -1), burst = fire(ribbons(26, 48, own(0), 4), 0);
    /* Les gouttes de gaz projetées */
    const n = 2600, p = new Float32Array(n * 3), s = new Float32Array(n * 3), g = new THREE.BufferGeometry(), sum = () => rnd() + rnd() + rnd() - 1.5;
    for (let i = 0; i < n * 3; i += 3) { p[i] = sum(); p[i + 1] = sum(); p[i + 2] = sum(); s[i] = .25 + .75 * rnd() ** .7; s[i + 1] = rnd(); s[i + 2] = rnd() ** 4; }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('seed', new THREE.BufferAttribute(s, 3));
    const drops = new THREE.Points(g, shader(`attribute vec3 seed;uniform float age,px;uniform float power;uniform vec3 at;varying vec4 col;void main(){float a=max(age-seed.y*.9,0.),e=1.-exp(-a*.36);
      vec3 d=normalize(at+position*(.16+.5*e)*(.6+.4*seed.x));vec4 v=modelViewMatrix*vec4(d*(1.+2.9*e*seed.x),1.);
      col=vec4(mix(vec3(1.,.2,.03),vec3(1.,.72,.38),exp(-a*.7)+seed.z*.5),step(.001,a)*pow(1.-clamp(age/9.,0.,1.),1.5)*(.16+1.1*seed.z+exp(-a*1.6))*power);
      gl_PointSize=clamp((.009+.03*seed.z)*length(modelMatrix[0].xyz)*px/-v.z,1.,40.);gl_Position=projectionMatrix*v;}`,
    'varying vec4 col;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(col.rgb*col.a*pow(max(1.-d,0.),1.5),1.);}', { age: U(0), power: U(1), px: c.px, at: burst.material.uniforms.at }));
    drops.frustumCulled = false; drops.renderOrder = 1; b.mesh.add(drops);
    const flash = new THREE.Mesh(plane, mat('uniform float power;varying vec2 vUv;void main(){float f=max(1.-length(vUv-.5)*2.,0.);gl_FragColor=vec4(vec3(1.,.62,.26)*(pow(f,2.5)*.4+pow(f,9.)*2.5)*power,1.);}', { power: 0 }, { ...add, depthTest: false }));
    flash.renderOrder = 1; b.group.add(flash); c.facing.push([c.sol, flash]);
    star = { b, loops, burst, drops, flash, age: 99, next: 8, storm: 0 };
  }
  /* Une éruption part du bord visible du disque, là où elle se détache le mieux sur le noir */
  function erupt(way) {
    const s = star; v.copy(camera.position).sub(s.b.pos).normalize(); w.set(0, 1, 0).cross(v).normalize();
    const a = -.35 + rnd() * (Math.PI + .7), up = v.clone().cross(w);
    v.multiplyScalar(.22).addScaledVector(w, Math.cos(a)).addScaledVector(up, Math.sin(a)).normalize(); if (way) v.copy(way); s.site = v.clone().applyQuaternion(s.b.group.quaternion.clone().invert());
    s.burst.material.uniforms.at.value.copy(v).applyQuaternion(s.b.mesh.getWorldQuaternion(q).invert());
    s.age = 0; s.next = 13 + rnd() * 6;
  }

  /* ---------- Comètes ----------
     Un noyau de glace sombre, une chevelure, et deux queues : le gaz file droit à l'opposé du Soleil, la poussière traîne en courbe. */
  const comets = [];
  const lump = seed => {
    const g = new THREE.IcosahedronGeometry(1, 12), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i); const f = Math.sin(v.x * 2.7 + seed) * Math.cos(v.y * 2.3) + Math.sin(v.z * 4.1 + v.x * 2 + seed) * .45 + Math.sin(v.y * 9 + v.z * 7) * .14;
      v.multiplyScalar(1 + f * .2); p.setXYZ(i, v.x * 1.4, v.y * .82, v.z * .9);
    }
    g.computeVertexNormals(); return g;
  };
  const TAILS = ribbons(2, 40, n => [n], 1);
  function comet(b, i) {
    b.mesh = new THREE.Mesh(lump(i * 3), planet({ map: tex('lune'), rim: new THREE.Vector4(0, 0, 0, 0), star: V(.62, .56, .5), amb: .01, bump: 0 }));
    const coma = new THREE.Mesh(plane, mat('uniform vec3 tint;uniform float power,core;varying vec2 vUv;void main(){float f=max(1.-length(vUv-.5)*2.,0.);gl_FragColor=vec4((tint*(pow(f,3.)*.34+pow(f,7.)*.8)+vec3(1.,.95,.85)*pow(f,26.)*3.*core)*power,1.);}', { tint: V(...b.coma), power: 1, core: 1 }, add));
    coma.renderOrder = 1; b.group.add(coma); c.facing.push([c.sol, coma]);
    const tail = mesh(TAILS, shader(`attribute float own;uniform vec3 away,lag;uniform float len;varying vec3 k;
      vec3 line(float s){float x=s*len*(own>.5?.72:1.);return away*x+lag*(own>.5?.62:.05)*x*s;}
      void main(){float s=position.x*position.x,x=s*len;vec4 p=modelViewMatrix*vec4(line(s),1.),n=modelViewMatrix*vec4(line(.6),1.),o=modelViewMatrix*vec4(0.,0.,0.,1.);
      p.xyz+=normalize(cross(n.xyz-o.xyz,o.xyz))*(position.y-.5)*2.*length(modelMatrix[0].xyz)*(own>.5?.42+.27*x:.3+.085*x);
      k=vec3(s,(position.y-.5)*2.,own);gl_Position=projectionMatrix*p;}`,
    `uniform float time,power;uniform vec3 gas;varying vec3 k;
${NOISE.split('float fbm')[0]}
void main(){float s=k.x,y=k.y,f=pow(max(1.-s,0.),1.6)*smoothstep(0.,.025,s)*exp(-y*y*(k.z>.5?3.4:4.5))*(1.-y*y);vec3 c;
      if(k.z>.5){float n=noise(vec3(y*5.,s*2.-time*.05,3.))*.6+noise(vec3(y*17.+s*2.,s*3.-time*.08,8.))*.5;c=vec3(1.,.74,.46)*(.2+n*.75)*.62;}
      else{float t=y*(1.+.25*sin(s*13.-time*.7)*s),n=noise(vec3(t*8.,s*3.-time*.35,1.))*.55+noise(vec3(t*23.,s*5.-time*.5,5.))*.6;c=gas*(.12+1.7*n*n);}
      gl_FragColor=vec4(c*f*power,1.);}`, { time: U(0), power: U(1), len: U(10), away: U(V(1, 0, 0)), lag: U(V()), gas: U(V(...b.gas)) }), b.group);
    b.awake = 0; comets.push({ b, coma, tail });
  }

  const hide = (list, on) => list.forEach(m => { m.visible = on; });
  return {
    aurora, sun, comet,
    soon(s) { if (star) { star.next = s; star.age = 99; } },
    state: () => ({ eruption: star.burst.visible, orage: star.storm, aurores: auroras.filter(a => a.m.visible).map(a => a.b.id), boucles: star.loops.visible, cometes: comets.filter(x => x.b.group.visible).map(x => [x.b.id, +x.b.awake.toFixed(2)]) }),
    /* act : scène en cours ; near(b) : rayon à l'écran en pixels ; thrift : l'appareil peine, on dessine moins */
    update({ dt, clock, act, real, near, focus, line, thrift }) {
      const quiet = act && !act.light && !act.alive, s = star, disc = near(s.b);
      s.storm *= Math.exp(-dt / 14);
      if (act?.alive) { // une scène commande elle-même l'éruption et la force des aurores
        s.age += dt * !!act.play; s.storm = act.storm; if (act.erupt) { erupt(act.erupt); act.erupt = null; }
      } else if (!quiet) {
        s.age += dt; s.next -= dt; if (s.next <= 0 && (!calm || focus === s.b)) erupt();
        if (s.age > 4 && s.age - dt <= 4) s.storm = 1; // la tempête arrive sur les planètes : les aurores redoublent
      }
      const live = !quiet && disc > 5, out = live && s.age < 9;
      s.loops.visible = live && disc > 14; hide([s.burst, s.drops, s.flash], out);
      s.loops.material.uniforms.time.value = s.burst.material.uniforms.time.value = clock % 3600;
      if (out) {
        const clear = focus === s.b ? 1 : smooth(3, 7, camera.position.distanceTo(s.b.pos) / (s.b.R * s.b.s)); // ne pas traverser l'image quand on passe tout près
        s.burst.material.uniforms.power.value = s.drops.material.uniforms.power.value = clear;
        s.burst.material.uniforms.age.value = s.drops.material.uniforms.age.value = s.age; s.drops.geometry.setDrawRange(0, thrift ? 900 : 2600);
        s.flash.position.copy(s.site).multiplyScalar(s.b.R * 1.02); s.flash.scale.setScalar(s.b.R * 1.5); s.flash.material.uniforms.power.value = clear * (calm ? .3 : 1) * smooth(0, .25, s.age) * Math.exp(-s.age * 1.3) * 1.6;
      }
      auroras.forEach(({ b, m }) => {
        m.visible = !quiet && near(b) > 22; if (!m.visible) return;
        m.material.uniforms.time.value = clock % 3600; m.material.uniforms.power.value = .85 + .75 * s.storm;
        const far = act?.alive ? act.storm : 0, u = m.material.uniforms; u.wide.value = b.aurora[3] + .5 * far; u.tall.value = b.aurora[2] * (1 + .5 * far); u.high.value.set(...b.aurora[1]).lerp(RED, far); m.geometry.setDrawRange(0, thrift ? 200 * 6 * 2 : Infinity);
      });
      comets.forEach(({ b, coma, tail }) => {
        const on = !act && real < .02, r = Math.hypot(b.au.x, b.au.y, b.au.z); b.group.visible = b.orbit.visible = on; if (!on) return;
        const k = b.awake = smooth(3.3, .9, r), d = camera.position.distanceTo(b.pos) / b.s, u = tail.material.uniforms;
        b.quiet = k < .04; tail.visible = k > .01;
        coma.scale.setScalar(Math.max(mix(.5, 3.8, k), line * d * 5)); coma.material.uniforms.power.value = mix(.35, 1, k) * mix(.12, 1, smooth(1, 7, d)); // de tout près, la chevelure s'efface devant le noyau
        coma.position.copy(camera.position).sub(b.pos).setLength(b.R * 1.6); // devant le noyau
        coma.material.uniforms.core.value = smooth(2, 9, d);
        u.time.value = clock % 3600; u.power.value = k * mix(.25, 1, smooth(1, 6, d)); u.len.value = 3 + 13 * k;
        u.away.value.copy(b.pos).normalize(); u.lag.value.copy(b.heading).negate().addScaledVector(u.away.value, b.heading.dot(u.away.value)); // en retard sur la course
      });
    },
  };
};

/* Orbites : Wikipédia, d'après le JPL. T : passages au plus près du Soleil, l'un après l'autre ; ils donnent la période */
self.LIFE.COMETS = [
  { id: 'encke', name: 'Encke', T: ['2023-10-22', '2027-02-10'], o: [2.218, .84711, 11.344, 334.01, 187.28], R: .16, tint: '#9ff0d2', sw: ['#e9fff6', '#3f8f86'], coma: [.32, 1, .72], gas: [.3, .72, 1], size: '4,9 km', turn: '3,3 ans',
    text: 'La comète qui revient le plus souvent parmi les plus connues. Ses poussières nous offrent des étoiles filantes chaque automne.' },
  { id: 'halley', name: 'Halley', T: ['1986-02-09', '2061-07-28'], o: [17.737, .96658, 161.96, 59.396, 112.05], R: .2, tint: '#a9d4ff', sw: ['#fff', '#4f7fb8'], coma: [.5, .9, 1], gas: [.28, .5, 1], size: '15 km de long', turn: '75 ans environ',
    text: 'La plus célèbre. Elle tourne à l’envers des planètes, et on la voit à l’œil nu à chacun de ses retours.' },
  { id: 'tchouri', name: 'Tchouri', T: ['2021-11-02', '2028-04-09'], o: [3.457, .64989, 3.8719, 36.33, 22.15], R: .16, tint: '#ffd9a8', sw: ['#fff3df', '#8d6b4a'], coma: [1, .85, .6], gas: [.42, .62, 1], size: '4 km de long', turn: '6,4 ans',
    text: 'En 2014, le robot Philae s’est posé dessus : une première dans l’histoire.' },
].map(b => {
  const [a, e, i, node, w] = b.o, [t0, t1] = b.T.map(d => (Date.parse(d) - Date.UTC(2000, 0, 1, 12)) / 864e5), n = 360 / (t1 - t0);
  return { ...b, comet: true, t0, P: t1 - t0, big: 2.6, thumb: 13, day: 13, tilt: 0, rim: [0, 0, 0, 0], view: 11, el: [a, e, i, node + w - n * t0, node + w, node, n * 36525] };
});
