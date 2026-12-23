const T = THREE, $ = id => document.getElementById(id), rnd = (a, b) => a + Math.random() * (b - a);
const renderer = new T.WebGLRenderer({ canvas: $('c'), antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
const scene = new T.Scene(), camera = new T.PerspectiveCamera(60, 1, .1, 300);
scene.fog = new T.Fog(0, 20, 70);
scene.add(new T.HemisphereLight(0xffeaf6, 0x6a4a9a, .9));
const sun = new T.DirectionalLight(0xffd0e8, .6); sun.position.set(5, 10, 7); scene.add(sun);
function resize() {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.fov = camera.aspect < 1 ? 75 : 55;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

/* ---------- helpers ---------- */
let g, clicks = [], tick = null, cur = 0, busy = true, timeline = null;
const done = [], cam = { a: 0, r: 16, h: 6, x: 0, y: 2, z: 0 };
const dot = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'), d = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  d.addColorStop(0, '#fff'); d.addColorStop(.3, '#fffa'); d.addColorStop(1, '#fff0');
  x.fillStyle = d; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c);
})();
const sphere = new T.SphereGeometry(1, 16, 12), cone = new T.ConeGeometry(1, 1, 10), cyl = new T.CylinderGeometry(1, 1, 1, 12);
function mesh(geo, color, p, s, parent = g, extra = {}) {
  const m = new T.Mesh(geo, new T.MeshStandardMaterial({ color, roughness: .6, ...extra }));
  m.position.set(...p); m.scale.set(...(s.length ? s : [s, s, s])); parent.add(m); return m;
}
function glow(color, p, s, parent = g) {
  const m = new T.Sprite(new T.SpriteMaterial({ map: dot, color, transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
  m.position.set(...p); m.scale.set(s, s, 1); parent.add(m); return m;
}
function cloud(n, color, size, place) {
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set(place(i), i * 3);
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(a, 3));
  const p = new T.Points(geo, new T.PointsMaterial({ color, size, map: dot, transparent: true, depthWrite: false }));
  g.add(p); return p;
}
function flower(p, color, s = 1) {
  const f = new T.Group(), head = new T.Group(); f.position.set(...p); f.scale.setScalar(s); g.add(f);
  mesh(cyl, 0x5f9e72, [0, .5, 0], [.05, 1, .05], f);
  head.position.y = 1.1; f.add(head);
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3;
    mesh(sphere, color, [Math.cos(a) * .3, 0, Math.sin(a) * .3], [.28, .12, .2], head).rotation.y = -a;
  }
  mesh(sphere, 0xffe28a, [0, .08, 0], .18, head);
  head.scale.setScalar(.6); f.userData.head = head; return f;
}
function bloom(f) {
  gsap.to(f.userData.head.scale, { x: 1.5, y: 1.5, z: 1.5, duration: 1, ease: 'elastic.out(1,.5)' });
  glow(0xff9fd0, [0, 1.2, 0], 2.2, f);
}
function tree(x, z, s, color = 0xffa8d0) {
  mesh(cyl, 0x7a4a58, [x, 1.5 * s, z], [.25 * s, 3 * s, .25 * s]);
  for (let i = 0; i < 6; i++) mesh(sphere, color, [x + rnd(-1, 1) * s, (3.2 + rnd(-.5, .9)) * s, z + rnd(-1, 1) * s], rnd(.7, 1.2) * s);
}
const island = (y, r, color) => {
  mesh(cyl, color, [0, y - .25, 0], [r, .5, r]);
  mesh(cone, 0x8b6a9e, [0, y - 2.5, 0], [r, 4, r]).rotation.x = Math.PI;
};
function click(o, fn) { o.userData.fn = fn; clicks.push(o); return o; }
let msgTimer;
function say(t) {
  $('msg').textContent = t; $('msg').classList.add('on'); clearTimeout(msgTimer);
  msgTimer = setTimeout(() => $('msg').classList.remove('on'), 4500);
}
function finish(i, text) {
  done[i] = true;
  if (i !== cur) return;
  if (text) say('✨ ' + text);
  ui();
}

/* ---------- rooms: [name, intro, guide, sky, build] ---------- */
const rooms = [
['The Magical Portal', 'Every beautiful journey begins somewhere...', 'Tap the portal to activate it. Watch it light up and open.', 0x3a1c58, i => {
  island(0, 6, 0xb78bd0);
  const p = new T.Group(); p.position.y = 3.2; g.add(p);
  const ring = mesh(new T.TorusGeometry(2.6, .3, 12, 48), 0x9a70b8, [0, 0, 0], 1, p, { emissive: 0xff5fb0, emissiveIntensity: 0 });
  const core = mesh(new T.CircleGeometry(2.4, 40), 0xffc4e6, [0, 0, 0], .05, p, { emissive: 0xff70bc, transparent: true, opacity: .85, side: 2 });
  for (let k = 0; k < 24; k++) flower([Math.cos(k) * rnd(3, 5.5), 0, Math.sin(k) * rnd(3, 5.5)], 0xff8fc4, .7);
  for (let k = 0; k < 5; k++) mesh(cone, 0xc39ad8, [Math.cos(k * 1.3) * 11, rnd(-1, 6), Math.sin(k * 1.3) * 11], [1.5, 2, 1.5]).rotation.x = Math.PI;
  const sw = cloud(250, 0xff9fd6, .25, () => [rnd(-8, 8), rnd(-3, 5), rnd(-4, 4)]); sw.position.y = 3;
  let on = 0;
  click(p, () => {
    if (on++) return;
    gsap.to(ring.material, { emissiveIntensity: 1.2, duration: 2 });
    gsap.to(sw.scale, { x: .3, y: .5, z: .3, duration: 2.5 });
    gsap.to(core.scale, { x: 1, y: 1, duration: 1.5, delay: 1.8, ease: 'back.out', onComplete: () => finish(i, 'Welcome to a world made just for you.') });
  });
  return t => { ring.rotation.z = t * .3; sw.rotation.z = t * (on ? 1.5 : .15); };
}],
['The Garden of Memories', 'Some moments are too beautiful to forget.', 'Tap all 5 glowing flowers to bloom them. Butterflies follow your finger.', 0x8a4f7e, i => {
  island(0, 11, 0x8fbf8a);
  mesh(cyl, 0x8fd0ff, [0, .02, -2], [1, .05, 10], g, { emissive: 0x335588 }).scale.set(10, .05, .9);
  [[-7, -4], [7, -4], [-6, 3], [7, 4], [0, -8]].forEach(a => tree(...a, 1.1));
  const notes = ['Your smile is my favorite view.', 'I love how you make ordinary days special.', 'Every memory with you is a treasure.', 'You make my heart feel at home.', 'I would choose you again and again.'];
  let n = 0;
  notes.forEach((m, k) => {
    const f = flower([(k - 2) * 1.5, 0, k % 2 ? 1 : 3], 0xff74b4);
    click(f, () => { if (!f.userData.open) { f.userData.open = 1; n++; bloom(f); } say(m); if (n === 5) finish(i); });
  });
  const flies = [0, 1, 2, 3].map(k => {
    const b = new T.Group(); g.add(b);
    [-1, 1].forEach(s => mesh(sphere, k % 2 ? 0xffffff : 0xc9a0ff, [s * .2, 0, 0], [.2, .03, .15], b));
    return b;
  });
  const petals = cloud(220, 0xffc0dd, .3, () => [rnd(-9, 9), rnd(0, 9), rnd(-7, 7)]);
  return t => {
    flies.forEach((b, k) => {
      b.position.lerp(new T.Vector3(mouse.x * 4 + Math.sin(t * 2 + k * 2), 3 + mouse.y * 2 + Math.cos(t * 3 + k), 2), .03);
      b.children.forEach((w, s) => w.rotation.z = Math.sin(t * 15) * (s ? -.8 : .8));
    });
    fall(petals, mouse.x * .03);
  };
}],
['The Lake of Wishes', 'If I could make one wish, it would be to see you happy.', 'Tap the water to make ripples and release a lantern. Release 4 wishes.', 0x6a4a9a, i => {
  mesh(new T.CircleGeometry(40, 48), 0x8a74d8, [0, 0, 0], 1, g, { metalness: .6, roughness: .2, emissive: 0x3a2466 }).rotation.x = -Math.PI / 2;
  for (let k = 0; k < 14; k++) tree(Math.cos(k * .45) * 17, -Math.abs(Math.sin(k * .45)) * 17, 1.2);
  glow(0xffc8a0, [0, 6, -28], 16);
  const wishes = ['May you always smile.', 'May your dreams come true.', 'May you feel loved every day.', 'May we make many more memories.'];
  const up = [], waves = []; let n = 0;
  const water = mesh(new T.CircleGeometry(12, 32), 0xffffff, [0, .05, 0], 1, g, { transparent: true, opacity: .02 });
  water.rotation.x = -Math.PI / 2;
  click(water, hit => {
    const r = mesh(new T.TorusGeometry(1, .04, 6, 40), 0xffd8f0, [hit.x, .1, hit.z], .2, g, { emissive: 0xff90d0, transparent: true });
    r.rotation.x = Math.PI / 2; waves.push(r);
    const l = new T.Group(); l.position.set(hit.x, .6, hit.z); g.add(l);
    mesh(cyl, 0xffd29a, [0, 0, 0], [.35, .7, .35], l, { emissive: 0xff8844 }); glow(0xffaa66, [0, 0, 0], 2.5, l); up.push(l);
    say('🏮 ' + wishes[n % 4]); if (++n === 4) finish(i);
  });
  return () => {
    up.forEach(l => { if (l.position.y < 14) l.position.y += .02; });
    waves.forEach(r => { r.scale.multiplyScalar(1.02); r.material.opacity -= .008; r.visible = r.material.opacity > 0; });
  };
}],
['The Starry Observatory', 'Even among billions of stars, you would always be my favorite.', 'Tap all 8 bright stars to connect them into a heart constellation.', 0x0e0a30, i => {
  island(0, 5, 0xd8c8f0);
  mesh(new T.SphereGeometry(2, 20, 10, 0, 7, 0, 1.6), 0xb89ae8, [-3, 0, -3], 1, g, { metalness: .5 });
  mesh(cyl, 0xffd9a0, [-2.3, 2, -2], [.3, 2.5, .3]).rotation.z = -.8;
  cloud(900, 0xffffff, .5, () => [rnd(-50, 50), rnd(-10, 45), rnd(-50, -12)]).material.fog = false;
  for (let k = 0; k < 40; k++) mesh(sphere, 0xc8b0e8, [rnd(-14, 14), rnd(-5, -2), rnd(-14, 6)], [2, .7, 1.5], g, { transparent: true, opacity: .5 });
  const pts = [[0, 4], [1.3, 5.4], [2.7, 4.7], [2.2, 3], [0, 1.4], [-2.2, 3], [-2.7, 4.7], [-1.3, 5.4]].map(([x, y]) => new T.Vector3(x, y + 1, 0));
  const line = new T.Line(new T.BufferGeometry(), new T.LineBasicMaterial({ color: 0xff9fd6 })); g.add(line);
  const chosen = [];
  pts.forEach(v => {
    const s = glow(0xaaaaff, v.toArray(), 1);
    click(s, () => {
      if (chosen.includes(v)) return;
      chosen.push(v); s.material.color.set(0xff77bb); gsap.to(s.scale, { x: 1.7, y: 1.7, duration: .4 });
      line.geometry.setFromPoints(chosen);
      if (chosen.length === 8) {
        line.geometry.dispose(); line.geometry = new T.BufferGeometry().setFromPoints([...pts, pts[0]]);
        glow(0xff4f9f, [0, 4.5, -.5], 8);
        finish(i, 'Secret: you are the brightest light in my sky.');
      }
    });
  });
}],
['The Flower Palace', 'I wish I could give you every beautiful thing in this world.', 'Tap the music box to open it and find the hidden letter.', 0x74386a, i => {
  mesh(cyl, 0xf2d0e8, [0, -.3, 0], [12, .5, 12]);
  for (let k = -3; k <= 3; k++) {
    mesh(cyl, 0xffc4e4, [k * 3, 4, -7], [.4, 8, .4], g, { transparent: true, opacity: .6, metalness: .4 });
    mesh(new T.TorusGeometry(1.5, .15, 8, 24, Math.PI), 0xffffff, [k * 3 + 1.5, 8, -7], 1);
  }
  for (let k = 0; k < 7; k++) mesh(cyl, 0xe8b8d8, [6, k * .5, -1 - k * .7], [2, .2, .5]);
  [-5, 5].forEach(x => { for (let k = 0; k < 8; k++) glow(0xffe0a0, [x + Math.cos(k * .8), 7, Math.sin(k * .8) - 2], 1.2); });
  for (let k = 0; k < 16; k++) flower([(k % 2 ? 1 : -1) * rnd(3, 7), 0, rnd(-5, 4)], 0xffffff, .8);
  const box = new T.Group(); box.position.set(0, 0, 1); g.add(box);
  const cube = new T.BoxGeometry(1, 1, 1);
  mesh(cube, 0xb0487c, [0, .6, 0], [2.4, 1.2, 1.6], box);
  const lid = new T.Group(); lid.position.set(0, 1.2, -.8); box.add(lid);
  mesh(cube, 0xffc46b, [0, .15, .8], [2.5, .3, 1.7], lid);
  let open = 0;
  click(box, () => {
    if (open++) return;
    gsap.to(lid.rotation, { x: -1.9, duration: 1.8 });
    for (let k = 0; k < 9; k++) {
      const f = flower([0, 0, 1], 0xff8fc4, .6); bloom(f);
      gsap.to(f.position, { x: Math.cos(k * .7) * 2.5, y: rnd(1, 4), z: 1 + Math.sin(k * .7), duration: 2.5, delay: 1 });
    }
    const letter = mesh(cube, 0xfffaf0, [0, .8, 0], [1.5, 1, .06], box, { emissive: 0x665555 });
    mesh(sphere, 0xe0306f, [0, 0, .6], [.1, .15, 1], letter);
    gsap.to(letter.position, { y: 3.4, duration: 2, delay: 1.5, onComplete: () => finish(i, 'My dearest Panang, you make my world bloom. — N3') });
  });
}],
['The Sky of Dreams', 'Wherever life takes us, I hope there will always be beautiful moments.', 'Tap all 6 floating hearts. Each one reveals a word.', 0xd8708a, i => {
  island(0, 7, 0x9fd09a);
  [-5, 5].forEach(x => mesh(cyl, 0xbfeaff, [x, -5, 2], [.6, 10, .15], g, { emissive: 0x4488aa, transparent: true, opacity: .7 }));
  const drops = cloud(200, 0xffffff, .25, k => [(k % 2 ? 5 : -5) + rnd(-.7, .7), rnd(-10, 0), 2.3]);
  glow(0xffd080, [0, 5, -30], 22); tree(-4, -3, .9); tree(4.5, -2, .7, 0xc9a0ff);
  const shape = new T.Shape(); shape.moveTo(0, -.8); shape.bezierCurveTo(-1.6, .2, -.7, 1.3, 0, .5); shape.bezierCurveTo(.7, 1.3, 1.6, .2, 0, -.8);
  const hg = new T.ExtrudeGeometry(shape, { depth: .25, bevelSize: .1, bevelThickness: .1 });
  const words = ['You', 'are', 'my', 'favorite', 'beautiful', 'dream.'], got = [];
  const hearts = words.map((w, k) => {
    const h = mesh(hg, 0xff5f9e, [((k % 3) - 1) * 2.3, k < 3 ? 5 : 2.5, k % 2 * 1.5], .8, g, { emissive: 0x992255 });
    click(h, () => {
      if (got[k]) return;
      got[k] = w; h.userData.got = 1; say('💗 ' + w);
      gsap.to(h.scale, { x: 0, y: 0, z: 0, duration: .7, ease: 'back.in' });
      if (Object.keys(got).length === 6) finish(i, words.join(' '));
    });
    return h;
  });
  return t => { hearts.forEach((h, k) => { h.position.y += Math.sin(t * 2 + k) * .004; h.rotation.y = Math.sin(t + k) * .5; }); fall(drops, 0, -10, 0, .1); };
}],
['The Final Garden', 'The last flowers are waiting for you...', 'Tap all 6 glowing flowers to awaken the great tree. Then just watch.', 0x2c1446, i => {
  island(0, 11, 0x6f9f7a);
  tree(0, -3, 2.2, 0xd880b8);
  for (let k = 0; k < 60; k++) { const a = rnd(0, 6.3), r = rnd(4, 10); mesh(sphere, 0xff5f98, [Math.cos(a) * r, .3, Math.sin(a) * r], .22); }
  const stars = cloud(400, 0xffe0f4, .25, () => [rnd(-12, 12), rnd(0, 14), rnd(-12, 8)]);
  let n = 0, heart = null;
  const end = () => {
    busy = true; ui(); $('guide').hidden = true;
    const glowTree = glow(0xff90c8, [0, 7, -2], 1);
    const from = stars.geometry.attributes.position.array.slice();
    const to = from.map((v, j) => {
      const k = j / 3 | 0, a = k / 400 * 6.283, f = j % 3;
      return f === 0 ? 16 * Math.sin(a) ** 3 * .32 : f === 1 ? 13 + (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * .32 : rnd(-.5, .5);
    });
    const mix = { v: 0 };
    timeline = gsap.timeline()
      .to(glowTree.scale, { x: 16, y: 16, duration: 3 })
      .to(cam, { r: 11, h: 7, y: 6, a: 0, duration: 4, ease: 'power2.inOut' }, 0)
      .to(scene.background, { r: 1, g: .6, b: .78, duration: 5 }, 2)
      .to(scene.fog.color, { r: 1, g: .6, b: .78, duration: 5 }, 2)
      .to(cam, { r: 24, h: 14, y: 12, duration: 6, ease: 'power1.inOut' }, 4)
      .add(() => { heart = true; music.swell(); }, 5)
      .to(mix, { v: 1, duration: 5, onUpdate() {
        const p = stars.geometry.attributes.position;
        p.array.forEach((_, j) => p.array[j] = from[j] + (to[j] - from[j]) * mix.v); p.needsUpdate = true;
        stars.material.size = .25 + mix.v * .5;
      } }, 5)
      .add(() => { done[i] = true; $('final').classList.add('on'); petalRain(); }, 10);
  };
  [-3, -1.8, -.6, .6, 1.8, 3].forEach((x, k) => {
    const f = flower([x, 0, k % 2 ? 2 : 4], 0xffb0dc, .9);
    click(f, () => {
      if (f.userData.open) return;
      f.userData.open = 1; bloom(f);
      const l = new T.PointLight(0xff80c0, .6, 9); l.position.set(x, 2, 2); g.add(l);
      if (++n === 6) end();
    });
  });
  return t => { if (!heart) stars.rotation.y = Math.sin(t * .2) * .2; else stars.rotation.y *= .95; };
}]
];

function fall(p, wind, low = 0, high = 9, speed = .015) {
  const a = p.geometry.attributes.position;
  for (let k = 0; k < a.count; k++) {
    let y = a.getY(k) - speed, x = a.getX(k) + wind;
    if (y < low) y = high;
    if (Math.abs(x) > 9) x = -x * .95;
    a.setXY(k, x, y);
  }
  a.needsUpdate = true;
}
function petalRain() {
  for (let k = 0; k < 35; k++) {
    const p = document.createElement('i'); p.className = 'petal';
    p.style.cssText = `left:${rnd(0, 100)}%;animation-duration:${rnd(5, 10)}s;animation-delay:${rnd(0, 6)}s`;
    document.body.append(p);
  }
}

/* ---------- soft piano (generated, no audio file) ---------- */
const music = (() => {
  let ac, out, step = 0, gap = 650, loud = .08;
  const chords = [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 67]];
  function note(m, v) {
    const o = ac.createOscillator(), a = ac.createGain(), t = ac.currentTime;
    o.type = 'triangle'; o.frequency.value = 440 * 2 ** ((m - 69) / 12);
    a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(v, t + .02); a.gain.exponentialRampToValueAtTime(.001, t + 2.2);
    o.connect(a).connect(out); o.start(t); o.stop(t + 2.3);
  }
  function play() {
    const c = chords[(step / 4 | 0) % 4];
    note(c[step % 4] + 12, loud);
    if (step % 4 === 0) note(c[0] - 12, loud);
    if (gap < 500) note(c[(step + 2) % 4] + 24, loud * .5);
    step++; setTimeout(play, gap);
  }
  return {
    start() { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.destination; ac.resume(); play(); },
    swell() { gap = 420; loud = .12; },
    calm() { gap = 650; loud = .08; }
  };
})();

/* ---------- navigation ---------- */
function ui() {
  $('name').textContent = rooms[cur][0];
  $('count').textContent = `${cur + 1} / 7`;
  $('bar').style.width = done.filter(Boolean).length / 7 * 100 + '%';
  $('back').disabled = busy && !timeline || cur === 0;
  $('next').disabled = busy || !done[cur] || cur === 6;
  $('next').classList.toggle('ready', !$('next').disabled);
}
function load(i) {
  cur = i;
  if (timeline) { timeline.kill(); timeline = null; }
  if (g) {
    scene.remove(g);
    g.traverse(o => { if (o.material) o.material.dispose(); if (o.geometry && ![sphere, cone, cyl].includes(o.geometry)) o.geometry.dispose(); });
  }
  g = new T.Group(); scene.add(g); clicks = [];
  $('final').classList.remove('on'); document.querySelectorAll('.petal').forEach(p => p.remove()); music.calm();
  const [, intro, guide, sky, build] = rooms[i];
  scene.background = new T.Color(sky); scene.fog.color.set(sky);
  tick = build(i);
  $('gtext').textContent = guide; $('guide').hidden = false;
  $('intro').textContent = intro; $('intro').classList.add('on'); setTimeout(() => $('intro').classList.remove('on'), 3500);
  $('msg').classList.remove('on');
  // unique camera introduction per room: [angle, radius, height]
  const [a, r, h] = [[-1.2, 28, 2], [1.5, 6, 2], [0, 24, 18], [-.8, 10, 0], [.9, 20, 9], [-2, 22, 12], [2.5, 14, 2]][i];
  gsap.killTweensOf(cam);
  Object.assign(cam, { a, r, h, x: 0, y: 2, z: 0 });
  gsap.to(cam, { a: 0, r: 12, h: i === 3 ? 3 : 6, y: i === 3 ? 4 : 2, duration: 4, ease: 'power2.inOut' });
  busy = false; ui();
}
function go(i) {
  if (busy && !timeline) return;
  busy = true; $('fade').classList.add('on');
  setTimeout(() => { load(i); $('fade').classList.remove('on'); }, 550);
}
$('next').onclick = () => go(cur + 1);
$('back').onclick = () => go(cur - 1);
$('help').onclick = () => $('guide').hidden = !$('guide').hidden;
$('gx').onclick = () => $('guide').hidden = true;
$('go').onclick = () => { $('start').remove(); music.start(); load(0); };
$('go').disabled = false; $('go').textContent = 'Enter the world';

/* ---------- touch + render ---------- */
const mouse = new T.Vector2(), ray = new T.Raycaster();
const point = e => mouse.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2);
$('c').addEventListener('pointermove', point);
$('c').addEventListener('pointerdown', e => {
  point(e);
  if (busy) return;
  ray.setFromCamera(mouse, camera);
  const hit = ray.intersectObjects(clicks, true)[0];
  if (!hit) return;
  let o = hit.object;
  while (o && !o.userData.fn) o = o.parent;
  if (!o) return;
  $('guide').hidden = true;
  o.userData.fn(hit.point);
  // camera pauses and leans toward the object
  if (!timeline) gsap.to(cam, { x: hit.point.x * .25, r: 11, duration: 1.2 });
});
renderer.setAnimationLoop(ms => {
  const t = ms / 1000;
  if (tick) tick(t);
  const a = cam.a + Math.sin(t * .25) * .08;
  camera.position.set(cam.x + Math.sin(a) * cam.r, cam.h + Math.sin(t * .6) * .2, cam.z + Math.cos(a) * cam.r);
  camera.lookAt(cam.x, cam.y, cam.z);
  renderer.render(scene, camera);
});
