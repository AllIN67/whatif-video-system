// Was wäre, wenn dein Hobby deine Welt bestimmt? – System V3 (Guide 18.13), Rezept B1, Entdeckungsreise durch drei Welten.
// Alle Zeiten aus beats.json (kit.beatClock), Positionen aus beats[].data. Bildtexte auf Deutsch (Guide 18.14 D11).
// Farbhierarchie: jede Welt hat EINE Lichtfarbe (Sport: warmes Flutlicht/Grün, Gaming: Cyan, Musik: Magenta/Gold);
// Akzent über alle Welten = dein orangefarbener Hoodie (Hauptfigur bleibt dasselbe Objekt).
import { createKit } from '/pipeline/runtime/kit/index.js';
import { createRng } from '/pipeline/runtime/rng.js';

export async function build({ THREE, scene, camera, renderer, rng, timeline }) {
  const kit = createKit({ THREE, scene, renderer, rng });
  const { atmo, masses, props: P, hobby: W, ramp, clamp01, lerp, smooth } = kit;
  const B = kit.beatClock(timeline);
  const ev = B.ev;
  const lights = kit.setupLook({ scene, renderer }, 'interior');
  const R = createRng(67);

  const sets = {};
  const set = (name) => {
    if (!sets[name]) {
      sets[name] = new THREE.Group();
      scene.add(sets[name]);
    }
    return sets[name];
  };
  const add = (name, ...objs) => objs.forEach((o) => set(name).add(o.root || o));
  const D = (id) => B.beat(id).data || {};
  const pos = (o, x, y, z, ry = 0) => {
    (o.root || o).position.set(x, y, z);
    (o.root || o).rotation.y = ry;
    return o;
  };
  const faceTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);
  const ease = (x) => smooth(clamp01(x));

  // ---------------------------------------------------------------- Hauptfigur (ein Objekt für alle Welten)
  const HOODIE = 0xe8742a;
  const you = kit.human({ shirt: HOODIE, pants: 0x2a2f3a, shoes: 0xf2f2f2, hair: 'spiky', hairColor: 0x2b1d16, skin: kit.SKIN[1] });
  scene.add(you.root);
  const me = kit.firstPerson({ camera, scene, sleeve: HOODIE, skin: kit.SKIN[1] });
  const povPad = W.gamepad();
  me.hold(povPad, 'R', { pos: [-0.06, 0.02, -0.05], rot: [0.9, 0, 0], scale: 1.15 });
  const povLight = new THREE.PointLight(0xbfefff, 1.5, 2, 2);
  povLight.position.set(0.1, 0.3, -0.2);
  camera.add(povLight);

  // ================================================================ 1) ZIMMER + ZWISCHENWELT (Ursprung 0)
  // Boden-Insel des Zimmers bleibt in der Zwischenwelt stehen (dein Zimmer, aufgeklappt).
  add('room', pos(atmo.ground('planks', 5.2, 4.8, { color: 0xb08660, perMeter: 0.9 }), 0, 0, -0.1));
  const rug = kit.box(2.2, 0.02, 1.5, 0x5f7090, [0.1, 0, 0.5], { cast: false });
  add('room', rug);
  const bed = P.bed({ sheet: 0x7f97b8 });
  pos(bed, -1.55, 0, -1.2, Math.PI / 2);
  add('room', bed);
  const desk = P.desk();
  pos(desk, 1.45, 0, -1.55, -0.2);
  add('room', desk);
  const monitorTex = (() => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 80;
    const g = c.getContext('2d');
    g.fillStyle = '#0b1830';
    g.fillRect(0, 0, 128, 80);
    g.fillStyle = '#3fd8ff';
    for (let i = 0; i < 9; i++) g.fillRect(10 + i * 12, 60 - (i % 4) * 9, 8, 8);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  const monitor = kit.group(kit.box(0.72, 0.44, 0.05, 0x1d1d1f), kit.box(0.06, 0.2, 0.06, 0x1d1d1f, [0, -0.2, 0]));
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.38), new THREE.MeshStandardMaterial({ map: monitorTex, emissive: 0xffffff, emissiveMap: monitorTex, emissiveIntensity: 1.1 }));
  screen.position.set(0, 0.22, 0.03);
  monitor.add(screen);
  pos(monitor, 1.45, 0.98, -1.75, -0.2);
  add('room', monitor);
  const shelf = kit.group(kit.box(0.9, 0.04, 0.28, 0x8a5a36));
  pos(shelf, 1.6, 1.6, -2.0);
  const roomSpeaker = W.speaker(0.55);
  pos(roomSpeaker, 1.85, 1.62, -2.0);
  const roomBall = W.ball();
  add('room', shelf, roomSpeaker);
  const lamp = atmo.lampPool({ pos: [-1.9, 1.5, -1.9], color: 0xffc98a, intensity: 10, dist: 6, bulb: 0.07 });
  add('room', lamp);
  const plant = P.plant();
  pos(plant, -2.0, 0, 0.9);
  add('room', plant);

  // Wände als Klappflügel: drei Rückwand-Felder (kippen nach hinten) + zwei Seitenwände (kippen nach außen)
  const WALL = 0xcbd2d8;
  const wallH = 2.8;
  const panelW = 1.6;
  const backZ = -2.4;
  const mkPanel = (x) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, 0, backZ);
    pivot.add(kit.box(panelW - 0.02, wallH, 0.14, WALL, [0, 0, 0]));
    add('room', pivot);
    return pivot;
  };
  const panels = [-panelW, 0, panelW].map(mkPanel);
  const mkSide = (sx) => {
    const pivot = new THREE.Group();
    pivot.position.set(sx * 2.45, 0, -0.1);
    pivot.add(kit.box(0.14, wallH, 4.8, WALL, [0, 0, 0]));
    add('room', pivot);
    return pivot;
  };
  const sides = [-1, 1].map(mkSide);
  // Fensterbild links (Tageslicht) + Poster
  const win = kit.group(kit.box(0.9, 0.9, 0.04, 0xf2f2f2), kit.box(0.8, 0.8, 0.02, 0xd8ecff, [0, 0.05, 0.02], { mat: { emissive: 0xd8ecff, emissiveIntensity: 0.6 } }));
  win.position.set(0.09, 1.2, 1.0);
  win.rotation.y = Math.PI / 2;
  sides[0].add(win);
  // Fugen (glühen ab Frame 0) – zwischen den Feldern und an der Oberkante
  const seamMat = atmo.glow(0xffd27a, 2.2);
  const seams = [];
  for (const x of [-panelW * 1.5, -panelW / 2, panelW / 2, panelW * 1.5]) {
    const m = kit.cbox(0.07, wallH, 0.03, seamMat, [x, wallH / 2, backZ + 0.085], { cast: false });
    add('room', m);
    seams.push(m);
  }
  // Wand-Überzüge (wachsen von unten nach oben): Rasen | Neon-Raster | LED-Wand
  const overlayTex = (draw) => {
    const c = document.createElement('canvas');
    c.width = 160;
    c.height = 280;
    draw(c.getContext('2d'), 160, 280);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const grassTex = overlayTex((g, w, h) => {
    for (let i = 0; i < 8; i++) {
      g.fillStyle = i % 2 ? '#4f8a3c' : '#457d34';
      g.fillRect(0, (i * h) / 8, w, h / 8);
    }
    g.strokeStyle = '#f2f2ee';
    g.lineWidth = 4;
    g.strokeRect(20, 150, 120, 110);
    g.beginPath();
    g.arc(80, 150, 30, 0, Math.PI);
    g.stroke();
  });
  const gridTex = overlayTex((g, w, h) => {
    g.fillStyle = '#060a18';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#3fd8ff';
    g.lineWidth = 2;
    for (let x = 0; x <= w; x += 20) g.strokeRect(x, 0, 0.5, h);
    for (let y = 0; y <= h; y += 20) g.strokeRect(0, y, w, 0.5);
    g.fillStyle = '#ff4fa3';
    g.fillRect(60, 100, 20, 20);
    g.fillStyle = '#f5c04a';
    g.fillRect(100, 180, 20, 20);
  });
  const mkOverlay = (tex, i, emissive) => {
    const geo = new THREE.PlaneGeometry(panelW - 0.06, wallH).translate(0, wallH / 2, 0);
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, emissive: emissive ? 0xffffff : 0x000000, emissiveMap: emissive ? tex : null, emissiveIntensity: emissive ? 1.1 : 0, roughness: 0.85 }));
    m.position.set(0, 0, 0.08);
    panels[i].add(m);
    return m;
  };
  const ovGrass = mkOverlay(grassTex, 0, false);
  const ovGrid = mkOverlay(gridTex, 1, true);
  const led = W.ledWall({ w: panelW - 0.06, h: wallH - 0.1, bars: 12 });
  led.root.position.set(0, 0.05, 0.09);
  panels[2].add(led.root);
  // Ereignis-Objekte: Fußball, Pixelwürfel, Schallringe, Noten
  const flyBall = W.ball();
  add('room', flyBall);
  add('room', roomBall);
  roomBall.visible = false;
  const pixelMats = [0x3fd8ff, 0xff4fa3, 0xf5c04a, 0x7cff6b].map((c) => atmo.glow(c, 2.2));
  const pixels = Array.from({ length: 34 }, (_, i) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.09), pixelMats[i % 4]);
    m.userData = { a: R.range(-1, 1), b: R.range(0.2, 1), c: R.range(0.4, 1.4), d: R.next() * Math.PI * 2, e: R.range(0.6, 1.4) };
    add('room', m);
    return m;
  });
  const rings = W.soundRings({ color: 0xff7ad9, count: 4, maxR: 1.6, period: 0.8, life: 1.3, tube: 0.025 });
  rings.root.position.set(panelW, 1.5, backZ + 0.2);
  add('room', rings);
  const notes = Array.from({ length: 7 }, (_, i) => {
    const n = W.note({ color: i % 2 ? 0xf5c04a : 0xff7ad9, s: 0.5 });
    n.userData = { a: R.range(-0.6, 0.6), sp: R.range(0.5, 0.9), ph: i * 0.23 };
    add('room', n);
    return n;
  });
  const roomKey = atmo.spotCone({ pos: [1.5, 3.6, 2.6], target: [0, 1.0, 0.3], color: 0xfff0dc, intensity: 22, angle: 0.5, coneOpacity: 0.0, housing: false });
  add('room', roomKey);

  // Zwischenwelt: endloser dunkler Raum mit leuchtendem Raster, Dunst, drei Tore
  const hubFloor = W.gridFloor({ w: 120, d: 120, cell: 2, color: 0x7f86ff, base: 0x0c0c1c });
  pos(hubFloor, 0, -0.005, -20);
  add('hub', hubFloor);
  const hubDust = atmo.dust({ center: [0, 3, -4], size: [16, 6, 14], count: 260, color: 0xd8d0ff, seed: 71 });
  add('hub', hubDust);
  const DOORS = D('b_doors').doors;
  const doorDefs = [
    { color: 0x6fe89a, color2: 0x163d22 },
    { color: 0x3fd8ff, color2: 0x0b1d48 },
    { color: 0xff5fc8, color2: 0x3a0f3a },
  ];
  const doors = DOORS.map((p, i) => {
    const d = W.portal({ ...doorDefs[i], w: 2.2, h: 3.4, lightIntensity: 35 });
    pos(d, p[0], p[1], p[2], faceTo(p, [0, 0, 0.3]));
    add('hub', d);
    return d;
  });
  // Symbole über den Toren: Ball, Controller, Note
  const icons = [W.ball({ r: 0.42 }), W.gamepad(), W.note({ color: 0xf5c04a, s: 1.6 })];
  icons[1].scale.setScalar(6);
  icons.forEach((ic, i) => {
    ic.position.set(DOORS[i][0], 4.5, DOORS[i][2]);
    add('hub', ic);
  });
  const hubKey = atmo.spotCone({ pos: [0, 7, 3], target: [0, 0, 0], color: 0xe8e0ff, intensity: 60, angle: 0.35, coneOpacity: 0.05, housing: false });
  add('hub', hubKey);

  // ================================================================ 2) SPORTWELT (Ursprung 300)
  const S0 = 300;
  add('sport', pos(atmo.ground('grass', 170, 150, { color: 0x4a7f38, perMeter: 0.3 }), S0, -0.03, -20));
  add('sport', pos(W.pitch({ w: 68, d: 42 }), S0, 0, -24));
  const standBack = masses.stands({ width: 78, rows: 20, crowd: 0.92, anim: 'cheer', seed: 81, palette: [0xd8342c, 0xf2f2f2, 0xd8342c, 0x2f5fb0, 0xe8e2d6] });
  pos(standBack, S0, 0, -49);
  const standL = masses.stands({ width: 46, rows: 16, crowd: 0.9, anim: 'cheer', seed: 83, palette: [0xd8342c, 0xf2f2f2, 0x2f5fb0, 0xe8e2d6] });
  pos(standL, S0 - 40, 0, -24, Math.PI / 2);
  const standR = masses.stands({ width: 46, rows: 16, crowd: 0.9, anim: 'cheer', seed: 85, palette: [0xd8342c, 0xf2f2f2, 0x2f5fb0, 0xe8e2d6] });
  pos(standR, S0 + 40, 0, -24, -Math.PI / 2);
  add('sport', standBack, standL, standR);
  const roofMat = kit.mat(0xdfe3e8);
  add('sport', kit.box(84, 0.6, 10, roofMat, [S0, 13.5, -62]), kit.box(10, 0.6, 50, roofMat, [S0 - 52, 11.5, -24]), kit.box(10, 0.6, 50, roofMat, [S0 + 52, 11.5, -24]));
  for (const [x, z] of [[-46, -56], [46, -56], [-46, 6], [46, 6]]) {
    const f = W.floodlight({ h: 24 });
    pos(f, S0 + x, 0, z, faceTo([S0 + x, 0, z], [S0, 0, -24]));
    add('sport', f);
  }
  const flood = [[-46, -56], [46, -56]].map(([x, z]) => {
    const s = atmo.spotCone({ pos: [S0 + x, 24, z], target: [S0 + x * 0.25, 0, -24], color: 0xfff1d6, intensity: 900, angle: 0.4, coneOpacity: 0.05, housing: false });
    add('sport', s);
    return s;
  });
  const board = W.scoreboard({ home: 'HEIM', away: 'GAST', score: '2 : 1' });
  pos(board, S0, 10.5, -67);
  add('sport', board);
  add('sport', masses.skyline({ center: [S0, 0, -10], radius: 120, color: 0xa89a88, seed: 87 }));
  // Spieler auf dem Rasen (laufen Bahnen)
  const players = Array.from({ length: 8 }, (_, i) => {
    const h = kit.human({ shirt: i % 2 ? 0xf2f2f2 : 0x2f5fb0, pants: i % 2 ? 0x2f5fb0 : 0xf2f2f2, hair: ['short', 'bald', 'spiky', 'short'][i % 4], hairColor: kit.HAIR[i % 6], skin: kit.SKIN[(i * 2) % 6] });
    h.userData = { x0: S0 - 20 + i * 5.5, z0: -30 + (i % 3) * 7, r: 4 + (i % 3) * 2, sp: 0.35 + (i % 4) * 0.06, ph: i * 0.8 };
    add('sport', h);
    return h;
  });
  const sportDoor = W.portal({ color: 0x6fe89a, color2: 0x163d22, w: 2.2, h: 3.4, lightIntensity: 30 });
  pos(sportDoor, S0, 0, -1.6);
  add('sport', sportDoor);
  // Trainingsbahn vorn (z = 12)
  add('sport', pos(W.runTrack({ length: 80, lanes: 6 }), S0, 0, 12));
  const TR = D('b_training').run;
  const hurdleX = [TR[0] + 12 * (1.6 / 3.0), TR[0] + 12 * (0.55 / 3.0) + 7.5];
  for (const hx of hurdleX) for (const z of [8.34, 9.56, 10.78, 12.0]) add('sport', pos(W.hurdle(), hx, 0, z));
  const athletes = [10.78, 9.56, 8.34].map((z, i) => {
    const h = kit.human({ shirt: [0x2f5fb0, 0xf2f2f2, 0x3a8a5a][i], pants: 0x1d1d1f, hair: ['bun', 'short', 'bald'][i], hairColor: kit.HAIR[i + 1], skin: kit.SKIN[(i * 2 + 3) % 6] });
    h.userData = { z, k: [0.96, 0.93, 0.9][i] };
    add('sport', h);
    return h;
  });
  // Torschuss
  const GL = D('b_goal').goal;
  const goalObj = W.goal();
  pos(goalObj, GL[0], 0, GL[2], Math.PI);
  add('sport', goalObj);
  const keeper = kit.human({ shirt: 0xf5c04a, pants: 0x1d1d1f, hair: 'short', hairColor: 0x1d1d1f, skin: kit.SKIN[3] });
  add('sport', keeper);
  const kickBall = W.ball();
  add('sport', kickBall);
  const goalConfetti = atmo.confetti({ center: [GL[0] + 4, 9, GL[2]], spread: [14, 14], count: 320, colors: [0xd8342c, 0xf2f2f2, 0xf5c04a], fall: 1.6, seed: 89, life: 5 });
  add('sport', goalConfetti);

  // ================================================================ 3) GAMING-WELT (Ursprung 600)
  const G0 = 600;
  const gGrid = W.gridFloor({ w: 160, d: 160, cell: 2.5, color: 0x3fd8ff, base: 0x070a16 });
  // Boden wächst vom Betrachter aus nach hinten (Ursprung an der Vorderkante z = +8)
  gGrid.root.geometry.translate(0, 80, 0);
  gGrid.root.position.set(G0, 0, 8);
  add('game', gGrid);
  const sweep = new THREE.Mesh(new THREE.BoxGeometry(160, 0.05, 0.4), atmo.glow(0xbff4ff, 4));
  add('game', sweep);
  const PATH = D('b_jump').path;
  const pColors = [0x3fd8ff, 0xff4fa3, 0xf5c04a, 0x3fd8ff];
  const platforms = PATH.map((p, i) => {
    const f = W.floatPlatform({ w: 2.6, d: 2.6, color: pColors[i], phase: i * 1.3, amp: 0.0 });
    pos(f, p[0], p[1], p[2]);
    add('game', f);
    return f;
  });
  const deco = [];
  for (let i = 0; i < 16; i++) {
    const f = W.floatPlatform({ w: R.range(2, 4), d: R.range(2, 4), color: [0x3fd8ff, 0xff4fa3, 0x7c6bff][i % 3], phase: i, amp: 0.25 });
    pos(f, G0 + R.range(-26, 26), R.range(1.5, 9), R.range(-34, -12));
    f.base = f.root.position.y;
    add('game', f);
    deco.push(f);
  }
  const screens = [
    [W.holoScreen({ w: 16, h: 9, kind: 'hero', seed: 5 }), [G0, 3, -44], 0],
    [W.holoScreen({ w: 12, h: 6.75, kind: 'map', seed: 7 }), [G0 - 24, 3, -34], 0.55],
    [W.holoScreen({ w: 12, h: 6.75, kind: 'score', label: 'LEVEL 7', seed: 9 }), [G0 + 24, 3, -34], -0.55],
    [W.holoScreen({ w: 9, h: 5, kind: 'eq', seed: 11, color: 0x7c6bff }), [G0, 14, -44], 0],
  ].map(([s, p, ry]) => {
    pos(s, p[0], p[1], p[2], ry);
    add('game', s);
    return s;
  });
  const gStandB = masses.stands({ width: 70, rows: 14, crowd: 0.9, anim: 'wave', seed: 91, palette: [0x3fd8ff, 0x1d2440, 0xff4fa3, 0x2a2f3a, 0xe8e8f0] });
  pos(gStandB, G0, 0, -52);
  const gStandL = masses.stands({ width: 50, rows: 12, crowd: 0.9, anim: 'wave', seed: 93, palette: [0x3fd8ff, 0x1d2440, 0xff4fa3, 0x2a2f3a] });
  pos(gStandL, G0 - 36, 0, -18, Math.PI / 2);
  const gStandR = masses.stands({ width: 50, rows: 12, crowd: 0.9, anim: 'wave', seed: 95, palette: [0x3fd8ff, 0x1d2440, 0xff4fa3, 0x2a2f3a] });
  pos(gStandR, G0 + 36, 0, -18, -Math.PI / 2);
  add('game', gStandB, gStandL, gStandR);
  for (const [x, z] of [[0, -42], [-26, -18], [26, -18]]) add('game', atmo.lampPool({ pos: [G0 + x, 8, z], color: 0x9fb8ff, intensity: 220, dist: 26, bulb: 0 }));
  for (const [x, z, c, w] of [[0, -48, 0x3fd8ff, 70], [-31, -18, 0xff4fa3, 50], [31, -18, 0xff4fa3, 50]]) {
    const n = atmo.neonStrip({ w, color: c, light: false, intensity: 3 });
    pos(n, G0 + x, 0.9, z, Math.abs(x) > 1 ? Math.PI / 2 : 0);
    add('game', n);
  }
  add('game', masses.skyline({ center: [G0, 0, -10], radius: 110, night: true, color: 0x141a30, seed: 97, windowColor: 0x7fe0ff }));
  for (const x of [-14, 14]) {
    const n = atmo.neonStrip({ shape: 'rect', w: 3, h: 22, color: 0x7c6bff, light: false });
    pos(n, G0 + x, 11, -40);
    add('game', n);
  }
  const pickups = [[596.6, 3.5, -8], [600, 4.1, -8], [603.4, 4.2, -8]].map((p, i) => {
    const pk = W.pickup({ color: [0xf5c04a, 0x7cff6b, 0xff4fa3][i] });
    pos(pk, ...p);
    add('game', pk);
    return pk;
  });
  const giant = W.holoGiant({ color: 0xff4fa3, scale: 5.2 });
  pos(giant, 603, 0, -18, 0.15);
  add('game', giant);
  const gLights = [
    atmo.lampPool({ pos: [G0, 6, -4], color: 0x3fd8ff, intensity: 120, dist: 30, bulb: 0 }),
    atmo.lampPool({ pos: [G0 + 8, 5, -12], color: 0xff4fa3, intensity: 90, dist: 26, bulb: 0 }),
    atmo.lampPool({ pos: [607.5, 4.5, -4.5], color: 0xfff0e0, intensity: 45, dist: 10, bulb: 0 }),
    atmo.lampPool({ pos: [595, 4.5, -5], color: 0xfff0e0, intensity: 40, dist: 9, bulb: 0 }),
  ];
  add('game', ...gLights);
  const gDust = atmo.dust({ center: [G0, 4, -14], size: [40, 8, 30], count: 400, color: 0x9feaff, seed: 99 });
  add('game', gDust);
  const coinBurst = kit.fx.burst({ color: 0xf5c04a, count: 18, speed: 2.4 });
  add('game', coinBurst);

  // ================================================================ 4) STUDIO (Ursprung 900)
  const M0 = 900;
  const studio = kit.group(kit.box(6, 0.1, 5.2, 0x2a2430, [0, -0.1, 0]), kit.box(6, 3, 0.15, 0x24202a, [0, 0, -2.5]), kit.box(0.15, 3, 5.2, 0x24202a, [-3, 0, 0]), kit.box(0.15, 3, 5.2, 0x24202a, [3, 0, 0]));
  for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) studio.add(kit.box(0.7, 0.6, 0.12, (i + j) % 2 ? 0x3a3240 : 0x2f2836, [-2.2 + i * 0.88, 0.6 + j * 0.75, -2.38]));
  pos(studio, M0, 0, 0);
  add('studio', studio);
  const sNeon = atmo.neonStrip({ w: 5.6, color: 0xff5fc8, lightIntensity: 25, lightDist: 7 });
  pos(sNeon, M0, 2.75, -2.35);
  const sNeon2 = atmo.neonStrip({ w: 4.6, color: 0xf5c04a, light: false, intensity: 2.2 });
  sNeon2.root.rotation.z = Math.PI / 2;
  sNeon2.root.position.set(M0 - 2.88, 1.6, -0.6);
  sNeon2.root.rotation.y = Math.PI / 2;
  add('studio', sNeon, sNeon2);
  const mdesk = W.mixingDesk({ w: 2.6 });
  pos(mdesk, M0, 0, 1.15, Math.PI);
  add('studio', mdesk);
  const sp1 = W.speaker(0.8);
  const sp2 = W.speaker(0.8);
  pos(sp1, M0 - 1.05, 0.83, 1.3, Math.PI);
  pos(sp2, M0 + 1.05, 0.83, 1.3, Math.PI);
  add('studio', sp1, sp2);
  const bigSp = [-2.4, 2.4].map((x) => {
    const s = W.speaker(1.8);
    pos(s, M0 + x, 0, -2.0);
    add('studio', s);
    return s;
  });
  const sRings = [-2.4, 2.4].map((x) => {
    const r = W.soundRings({ color: 0xff7ad9, count: 4, maxR: 3.2, period: 0.75, life: 1.3, tube: 0.03 });
    r.root.position.set(M0 + x, 1.45, -1.7);
    add('studio', r);
    return r;
  });
  const sNotes = Array.from({ length: 8 }, (_, i) => {
    const n = W.note({ color: i % 2 ? 0xf5c04a : 0xff7ad9, s: 0.45 });
    n.userData = { x: M0 + (i % 2 ? 2.4 : -2.4) + R.range(-0.3, 0.3), sp: R.range(0.35, 0.6), ph: i * 0.3 };
    add('studio', n);
    return n;
  });
  const winTex = (() => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 96;
    const g = c.getContext('2d');
    g.fillStyle = '#120c24';
    g.fillRect(0, 0, 128, 96);
    for (let i = 0; i < 14; i++) {
      const x = i * 9;
      const h = 30 + ((i * 37) % 50);
      g.fillStyle = '#231c3a';
      g.fillRect(x, 96 - h, 8, h);
      g.fillStyle = i % 3 ? '#ffd9a0' : '#ff7ad9';
      for (let y = 96 - h + 4; y < 92; y += 7) if ((x + y) % 3) g.fillRect(x + 2, y, 2, 2);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  const sWin = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.3), new THREE.MeshStandardMaterial({ map: winTex, emissive: 0xffffff, emissiveMap: winTex, emissiveIntensity: 1.0 }));
  sWin.position.set(M0 + 2.92, 1.6, -0.6);
  sWin.rotation.y = -Math.PI / 2;
  add('studio', sWin);
  add('studio', atmo.lampPool({ pos: [M0 - 1.2, 2.4, 0.9], color: 0xffc080, intensity: 14, dist: 6, bulb: 0.06 }), atmo.lampPool({ pos: [M0 + 0.6, 1.3, 2.2], color: 0xffd0e8, intensity: 6, dist: 4, bulb: 0 }));
  const studioDust = atmo.dust({ center: [M0, 1.6, -0.5], size: [5, 2.5, 3.5], count: 140, color: 0xffd9a0, seed: 103 });
  add('studio', studioDust);

  // ================================================================ 5) BÜHNE (Ursprung 1100)
  const T0 = 1100;
  add('stage', pos(atmo.ground('concrete', 120, 120, { color: 0x2a2630, perMeter: 0.3 }), T0, -0.02, 20));
  const stg = W.stage({ w: 22, d: 10, h: 1.4, trussH: 9 });
  pos(stg, T0, 0, 0);
  add('stage', stg);
  const bigLed = W.ledWall({ w: 18, h: 7.5, bars: 36 });
  pos(bigLed, T0, 1.4, -9.4);
  add('stage', bigLed);
  const mic = W.micStand();
  pos(mic, T0, 1.4, -2.0);
  add('stage', mic);
  const concertCrowd = masses.crowd({ count: 1500, area: [T0 - 34, T0 + 34, 3, 44], face: [T0, 0, -3], anim: 'cheer', palette: [0x2a2f3a, 0x3a3346, 0x5b6470, 0xe8e2d6, 0x8a5a9a, 0x1d1d1f], seed: 105 });
  add('stage', concertCrowd);
  const cityBack = masses.skyline({ center: [0, 0, 0], radius: 120, night: true, color: 0x1a1428, seed: 107, windowColor: 0xffc0e0 });
  cityBack.root.rotation.y = Math.PI;
  cityBack.root.position.set(T0, 0, 0);
  add('stage', cityBack);
  // Moving Heads: Kegel an der Traverse, Wrapper dreht sich (Schwenk über die Menge)
  const heads = [-9, -5.5, -2, 2, 5.5, 9].map((x, i) => {
    const wrap = new THREE.Group();
    wrap.position.set(T0 + x, 10.2, -0.8);
    const s = atmo.spotCone({ pos: [0, 0, 0], target: [0, -10, 16], color: i % 2 ? 0xff5fc8 : 0xfff0d0, intensity: 260, angle: 0.13, coneOpacity: 0.09, housing: true });
    wrap.add(s.root);
    add('stage', wrap);
    return { wrap, s, ph: i * 0.9 };
  });
  const stageKey = atmo.spotCone({ pos: [T0, 9.5, 8], target: [T0, 1.4, -2.5], color: 0xffe2c0, intensity: 160, angle: 0.18, coneOpacity: 0.04, housing: false });
  add('stage', stageKey);
  add('stage', atmo.lampPool({ pos: [T0, 4, -6], color: 0xff5fc8, intensity: 80, dist: 16, bulb: 0 }), atmo.lampPool({ pos: [T0 - 10, 7, 14], color: 0xffc8e8, intensity: 260, dist: 30, bulb: 0 }), atmo.lampPool({ pos: [T0 + 10, 7, 14], color: 0xc8b8ff, intensity: 260, dist: 30, bulb: 0 }));
  const stageConfetti = atmo.confetti({ center: [T0, 12, 12], spread: [30, 20], count: 500, colors: [0xff5fc8, 0xf5c04a, 0xffffff, 0x7c6bff], fall: 1.3, seed: 109, life: 6 });
  add('stage', stageConfetti);
  const stageDust = atmo.dust({ center: [T0, 5, 10], size: [40, 8, 30], count: 400, color: 0xffd0f0, seed: 111 });
  add('stage', stageDust);

  // ================================================================ 6) MUSIKSTADT (Ursprung 1400, Dach auf 18 m)
  const C0 = 1400;
  const roof = kit.group(kit.box(5, 18, 5, 0x3a3450, [0, 0, 1]), kit.box(5.4, 0.4, 5.4, 0x6a6078, [0, 18, 1]), kit.box(5.4, 0.9, 0.12, 0x8a8098, [0, 18.4, 3.65]));
  pos(roof, C0, 0, 0);
  add('city', roof);
  const roofSp = [-1.8, 1.8].map((x) => {
    const s = W.speaker(1.2);
    pos(s, C0 + x, 18.4, -0.8);
    add('city', s);
    return s;
  });
  const towers = [];
  const towerCols = [0x2a2440, 0x302a48, 0x231e36, 0x3a3150];
  for (let i = 0; i < 46; i++) {
    const x = C0 + R.range(-60, 60);
    const z = R.range(-95, -16);
    if (Math.abs(x - C0) < 18 && z > -58) continue;
    const h = R.range(8, 10 + Math.abs(z) * 0.38);
    const tw = P.tower({ w: R.range(7, 12), h, d: R.range(7, 12), color: towerCols[i % 4], win: 0x3a3456, lit: 0.9 });
    pos(tw, x, 0, z);
    add('city', tw);
    towers.push({ tw, x, z, h });
  }
  add('city', pos(atmo.ground('asphalt', 220, 200, { color: 0x1a1824, perMeter: 0.2 }), C0, 0, -50));
  const signs = [['LIVE', '#ff5fc8', -18, 26, -24], ['STUDIOS', '#f5c04a', 16, 30, -30], ['BÜHNE 3', '#7fe0ff', -30, 20, -44], ['PLATTEN', '#ff9a5f', 30, 18, -46]].map(([txt, c, x, y, z]) => {
    const s = atmo.glowSign({ text: txt, w: 9, h: 2.4, color: c, bg: '#0c0816', intensity: 2.0 });
    pos(s, C0 + x, y, z);
    add('city', s);
    return s;
  });
  const cityLeds = [[-30, 12, -46, 14, 8], [28, 10, -64, 12, 7]].map(([x, y, z, w, h]) => {
    const l = W.ledWall({ w, h, bars: 24, color: 0x7fe0ff, color2: 0xff5fc8 });
    pos(l, C0 + x, y, z);
    add('city', l);
    return l;
  });
  const beams = [[-20, -30], [-8, -60], [10, -50], [26, -34], [40, -70], [-40, -66]].map(([x, z], i) => {
    const s = atmo.spotCone({ pos: [C0 + x, 0.5, z], target: [C0 + x * 1.1, 120, z - 20], color: i % 2 ? 0xff5fc8 : 0x9fe8ff, intensity: 0, angle: 0.035, coneOpacity: 0.16, housing: false });
    add('city', s);
    return s;
  });
  const plazaRings = W.soundRings({ color: 0xff5fc8, count: 4, maxR: 26, period: 1.0, life: 2.0, tube: 0.012 });
  plazaRings.root.rotation.x = Math.PI / 2;
  plazaRings.root.position.set(C0, 0.6, -45);
  add('city', plazaRings);
  for (const [x, z, w, ry] of [[0, -30, 120, 0], [0, -62, 120, 0], [-18, -50, 90, Math.PI / 2], [18, -50, 90, Math.PI / 2]]) {
    const n = atmo.neonStrip({ w, color: 0xffb070, light: false, intensity: 2.0, thick: 0.25 });
    pos(n, C0 + x, 0.15, z, ry);
    add('city', n);
  }
  for (const [x, z] of [[-10, -35], [10, -55], [0, -45]]) add('city', atmo.lampPool({ pos: [C0 + x, 6, z], color: 0xff9ad8, intensity: 160, dist: 22, bulb: 0 }));
  add('city', masses.skyline({ center: [C0, 0, 0], radius: 170, night: true, color: 0x1a1428, seed: 113, windowColor: 0xffc0e0 }));
  add('city', atmo.lampPool({ pos: [C0 + 1.5, 20.4, 3.4], color: 0xffc080, intensity: 26, dist: 8, bulb: 0 }));
  const cityPulse = atmo.lampPool({ pos: [C0, 30, -45], color: 0xff5fc8, intensity: 0, dist: 90, bulb: 0 });
  add('city', cityPulse);

  // ---------------------------------------------------------------- Licht je Ort
  const SET_OF = { b_room: 'room', b_split: 'room', b_doors: 'hub', b_enter_sport: 'sport', b_stadium: 'sport', b_training: 'sport', b_goal: 'sport', b_enter_game: 'game', b_arena: 'game', b_jump: 'game', b_boss: 'game', b_studio: 'studio', b_stage: 'stage', b_city: 'city', b_return: 'hub', b_close: 'hub', b_end: 'hub' };
  const ORIGIN = { room: [0, 0, 0], hub: [0, 0, -3], sport: [S0, 0, -12], game: [G0, 0, -8], studio: [M0, 0, 0], stage: [T0, 0, 4], city: [C0, 0, -20] };
  const LOOK = {
    room: { sky: 0xd9dee4, fog: null, hemi: [0xfff6ea, 0x9a8f86, 1.35], sun: [0xfff0d8, 1.9], exposure: 1.0 },
    hub: { sky: 0x12102a, fog: [0x1c1838, 14, 70], hemi: [0x9c96e0, 0x1a1626, 0.9], sun: [0xcfc8ff, 0.7], exposure: 1.12 },
    sport: { ...kit.LOOKS.goldenHour, sky: 0xe8c9a0, fog: [0xe2c49e, 40, 190], hemi: [0xffe9cc, 0x5d5249, 1.15] },
    game: { sky: 0x070a1a, fog: [0x0e1430, 25, 120], hemi: [0x5a70c8, 0x0c0c18, 0.65], sun: [0x8aa8ff, 0.35], exposure: 1.15 },
    studio: { sky: 0x100c1c, fog: null, hemi: [0x9a80c0, 0x1a1420, 0.7], sun: [0xffc8a0, 0.35], exposure: 1.2 },
    stage: { sky: 0x0e0a1e, fog: [0x1c1230, 20, 110], hemi: [0x8a6ab8, 0x120c1c, 0.55], sun: [0xb8a0ff, 0.3], exposure: 1.18 },
    city: { sky: 0x1c1236, fog: [0x3a2650, 45, 220], hemi: [0x9a88d8, 0x20182c, 1.0], sun: [0xc0a8ff, 0.5], exposure: 1.25 },
  };
  const FX = {
    room: { grade: { saturation: 0.92, contrast: 1.04, tint: [1.03, 1.0, 0.97] } },
    hub: { bloom: 0.75, bloomThreshold: 0.75, grade: { saturation: 0.95, contrast: 1.06, tint: [0.99, 0.98, 1.04] } },
    sport: { bloom: 0.45, bloomThreshold: 0.85, grade: { saturation: 0.92, contrast: 1.06, tint: [1.04, 1.0, 0.95] } },
    game: { bloom: 0.9, bloomThreshold: 0.72, grade: { saturation: 0.95, contrast: 1.08, tint: [0.97, 1.0, 1.05] } },
    studio: { bloom: 0.7, bloomThreshold: 0.75, grade: { saturation: 0.92, contrast: 1.06, tint: [1.03, 0.98, 1.02] } },
    stage: { bloom: 0.9, bloomThreshold: 0.72, grade: { saturation: 0.95, contrast: 1.1, tint: [1.02, 0.97, 1.05] } },
    city: { bloom: 0.85, bloomThreshold: 0.72, grade: { saturation: 0.93, contrast: 1.08, tint: [1.0, 0.97, 1.06] } },
  };

  // ---------------------------------------------------------------- Zeiten
  const tBall = ev('e_ball');
  const tPix = ev('e_pixels');
  const tNotes = ev('e_notes');
  const tSplit = ev('e_split');
  const tDoor = [ev('e_door_sport'), ev('e_door_game'), ev('e_door_music')];
  const tStep = ev('e_step_sport');
  const tKick = ev('e_kick');
  const tGoal = ev('e_goal');
  const tCel = ev('e_celebrate');
  const tGrid = ev('e_grid');
  const tScreens = ev('e_screens');
  const tCrowdG = ev('e_arena_crowd');
  const tLevel = ev('e_level');
  const tCoins = [ev('e_coin1'), ev('e_coin2'), ev('e_coin3')];
  const tGiant = ev('e_giant');
  const tReady = ev('e_ready');
  const tPad = ev('e_pad');
  const tNotesFly = ev('e_notes_fly');
  const tLights = ev('e_lightshow');
  const tJumpC = ev('e_crowd_jump');
  const tPulse = ev('e_city_pulse');
  const tBeams = ev('e_beams');
  const tThree = ev('e_three');
  const tClose = ev('e_closing');
  const tLook = ev('e_look');
  const tTurn = ev('e_turn');
  const tChoice = ev('e_choice');
  const bDoors = B.beat('b_doors');
  const bRet = B.beat('b_return');
  const bClose = B.beat('b_close');
  const bEnd = B.beat('b_end');
  const BEAT = 60 / 118;

  return {
    update({ t }) {
      const b = B.active(t);
      const S = SET_OF[b.id];
      const inHub = S === 'hub';
      for (const [k, g] of Object.entries(sets)) g.visible = k === S || (k === 'room' && (S === 'hub' || b.id === 'b_split')) || (k === 'hub' && b.id === 'b_split');
      const lt = B.local(t, b.id);

      // Licht: im Zimmer bis zum Aufklappen Tageslicht, dann Überblendung in die Zwischenwelt
      if (b.id === 'b_split') kit.applyLook({ scene, renderer, ...lights }, LOOK.room, LOOK.hub, ease((t - tSplit) / 1.2));
      else kit.applyLook({ scene, renderer, ...lights }, LOOK[S]);
      if (S === 'sport') atmo.sunBehind(lights.sun, [S0, 0, -12], [S0, 2, 20], { height: 0.3 });
      else kit.sunAt(lights.sun, ORIGIN[S]);
      me.setVisible(b.id === 'b_enter_game');
      povLight.visible = b.id === 'b_enter_game';
      you.root.visible = b.id !== 'b_enter_game';

      // ------------------------------------------------ Zimmer / Zwischenwelt
      if (S === 'room' || inHub || b.id === 'b_split') {
        const wallsK = ease((t - tSplit) / 0.9);
        const goneK = ease((t - tSplit - 0.9) / 0.8);
        panels.forEach((p, i) => {
          p.rotation.x = -1.5 * wallsK;
          p.rotation.y = (i - 1) * 0.35 * wallsK;
          p.position.y = -3.2 * goneK;
          p.visible = goneK < 0.99;
        });
        sides.forEach((p, i) => {
          p.rotation.z = (i ? -1 : 1) * 1.45 * wallsK;
          p.position.y = -3.2 * goneK;
          p.visible = goneK < 0.99;
        });
        seamMat.emissiveIntensity = t < tSplit ? 2.2 + 0.8 * Math.sin(t * 7) + 2.5 * ramp(t, 0, 4.6) : 3.5 * (1 - wallsK);
        // Überzüge wachsen von unten
        const gk = Math.max(0.1 + 0.08 * Math.sin(t * 5), ease((t - tBall + 0.25) / 0.5));
        ovGrass.scale.y = Math.max(0.001, gk);
        ovGrass.visible = gk > 0.002;
        const xk = ease((t - tPix + 0.2) / 0.5);
        ovGrid.scale.y = Math.max(0.001, xk);
        ovGrid.visible = xk > 0.002;
        const lk = ease((t - tNotes + 0.2) / 0.5);
        led.root.scale.y = Math.max(0.001, lk);
        led.root.visible = lk > 0.002;
        led.update(t, 0.4 + 0.6 * lk);
        screen.material.emissiveIntensity = 1.1 + 2.5 * Math.max(0, 1 - Math.abs(t - tPix) * 2);
        // Fußball aus der Wand: Flug, Aufprall neben dir, ausrollen
        const sb = t - tBall;
        if (sb < 0) flyBall.visible = false;
        else {
          flyBall.visible = true;
          const p0 = [-1.6, 1.5, backZ + 0.1];
          const p1 = [-0.75, 0.11, 0.35];
          const p2 = [-1.25, 0.11, 1.9];
          let x, y, z;
          if (sb < 0.4) {
            const k = sb / 0.4;
            x = lerp(p0[0], p1[0], k);
            z = lerp(p0[2], p1[2], k);
            y = lerp(p0[1], p1[1], k) + 0.6 * Math.sin(Math.PI * k);
          } else {
            const k = clamp01((sb - 0.4) / 1.4);
            const e = 1 - Math.pow(1 - k, 2);
            x = lerp(p1[0], p2[0], e);
            z = lerp(p1[2], p2[2], e);
            y = 0.11 + 0.45 * Math.abs(Math.sin(Math.PI * 2.5 * k)) * (1 - k);
          }
          flyBall.position.set(x, y, z);
          flyBall.rotation.set(sb * 9, sb * 4, 0);
        }
        // Pixelwürfel aus dem mittleren Feld / Monitor
        const sp = t - tPix;
        pixels.forEach((m, i) => {
          const u = m.userData;
          const k = clamp01(sp / u.e);
          m.visible = sp > i * 0.02 && !inHub;
          const r = 0.4 + 1.6 * k * u.b;
          m.position.set(u.a * r, 1.2 + k * u.c + 0.15 * Math.sin(t * 2 + u.d), backZ + 0.2 + k * 1.6 * u.b);
          m.rotation.set(t * 2 + u.d, t * 1.5, 0);
        });
        rings.update(t - tNotes, inHub ? 0 : 1);
        notes.forEach((n) => {
          const u = n.userData;
          const s = t - tNotes - u.ph;
          n.visible = s > 0 && !inHub;
          const k = (s * u.sp) % 1.6;
          n.position.set(panelW + u.a + 0.2 * Math.sin(s * 3), 1.3 + k * 1.2, backZ + 0.4 + k * 1.2);
          n.rotation.y = Math.sin(s * 2) * 0.6;
        });
        roomBall.visible = false;
        hubDust.update(t, 1);
        // Tore steigen auf
        const doorScale = inHub && t >= bClose.from ? 1 - 0.45 * ease((t - tClose) / 3.0) : 1;
        const flare = 1 + 1.4 * Math.max(0, 1 - Math.abs(t - tChoice) * 2.5) * (t >= tChoice - 0.4 ? 1 : 0);
        const flicker = t >= tClose && t < tChoice ? 0.85 + 0.15 * Math.sin(t * 23) : 1;
        doors.forEach((d, i) => {
          const rise = ease((t - tDoor[i]) / 0.7);
          const open = ease((t - tDoor[i] - 0.3) / 0.6) * (t >= tChoice ? 1 - 0.45 * ease((tChoice - tClose) / 3.0) : doorScale);
          d.update(t, { rise, open, glowK: flicker * flare });
          const ic = icons[i];
          ic.visible = rise > 0.5;
          const orbit = t >= bRet.from ? 0.5 * Math.sin(t * 1.2 + i * 2) : 0;
          ic.position.set(DOORS[i][0] + orbit, 4.2 + 0.25 * Math.sin(t * 1.5 + i), DOORS[i][2]);
          ic.rotation.y = t * 1.2 + i;
          ic.scale.setScalar((i === 1 ? 6 : 1) * ease((t - tDoor[i] - 0.4) / 0.5) * (t >= tThree ? 1 + 0.15 * Math.max(0, 1 - Math.abs(t - tThree) * 2) : 1));
        });
        hubFloor.set(0.35 + 0.25 * ease((t - tSplit) / 1.5));
      }

      // Hauptfigur in Zimmer / Zwischenwelt
      if (b.id === 'b_room' || b.id === 'b_split' || b.id === 'b_doors') {
        const turn = b.id === 'b_doors' ? ease((t - bDoors.from - 0.2) / 0.9) : 0;
        you.setPosition(0, 0, 0.3, Math.PI * turn);
        you.act([
          { t: 0, pose: 'stand', mood: 'neutral', look: [0, 0] },
          { t: tBall + 0.05, pose: 'recoil', mood: 'shock', blend: 0.1, look: [0.5, 0] },
          { t: tBall + 0.7, pose: 'stand', blend: 0.4, look: [0.15, 0.05] },
          { t: tPix + 0.1, mood: 'shock', look: [-0.1, -0.1], blend: 0.3 },
          { t: tNotes + 0.1, pose: 'lookUp', mood: 'happy', look: [-0.35, -0.1], blend: 0.4 },
          { t: tSplit + 0.1, pose: 'recoil', mood: 'shock', blend: 0.1, look: [0, 0] },
          { t: tSplit + 0.8, pose: 'stand', mood: 'laugh', blend: 0.5 },
          { t: bDoors.from + 0.2, pose: 'walk', speed: 0.8, blend: 0.3 },
          { t: bDoors.from + 1.1, pose: 'stand', mood: 'happy', blend: 0.4, look: [0, -0.05] },
          { t: tDoor[2] + 0.2, pose: 'armsUp', blend: 0.5 },
        ], t);
      } else if (inHub) {
        // Rückkehr: Blick auf die Tore; Entscheidung; am Ende drehst du dich zum Zuschauer
        const turnBack = t >= bEnd.from ? ease((t - tTurn) / 0.8) : 0;
        you.setPosition(0, 0, 0, Math.PI * (1 - turnBack));
        const lookLR = t >= tLook && t < bEnd.from ? 0.75 * Math.sin((t - tLook) * 2.4) : 0;
        you.act([
          { t: bRet.from, pose: 'stand', mood: 'neutral', look: [0, 0] },
          { t: tThree + 0.2, pose: 'lookUp', mood: 'happy', blend: 0.5 },
          { t: bClose.from, pose: 'stand', mood: 'worried', blend: 0.4 },
          { t: tClose + 0.1, pose: 'recoil', mood: 'worried', blend: 0.12 },
          { t: tClose + 0.7, pose: 'think', blend: 0.4, look: [lookLR, 0] },
          { t: bEnd.from, pose: 'stand', mood: 'neutral', blend: 0.3, look: [0, 0] },
          { t: tChoice - 0.15, pose: 'point', mood: 'smug', blend: 0.25 },
        ], t);
        if (t >= tLook && t < bEnd.from) you.look(lookLR, 0);
      }

      // ------------------------------------------------ Sportwelt
      if (S === 'sport') {
        standBack.update(t, { k: 0.5 + 0.5 * ramp(t, tGoal, tGoal + 0.3) });
        standL.update(t + 0.3, { k: 0.6 });
        standR.update(t + 0.6, { k: 0.5 + 0.5 * ramp(t, tGoal, tGoal + 0.3) });
        const fk = b.id === 'b_stadium' ? ease((lt - 0.6) / 0.6) : 1;
        flood.forEach((f) => f.set(0.25 + 0.75 * fk));
        sportDoor.update(t, { rise: 1, open: b.id === 'b_enter_sport' ? 1 - ease((t - tStep - 1.6) / 1.0) : 0, glowK: 1 });
        sportDoor.root.visible = b.id === 'b_enter_sport';
        players.forEach((h) => {
          const u = h.userData;
          const a = t * u.sp + u.ph;
          h.setPosition(u.x0 + u.r * Math.cos(a), 0, u.z0 + u.r * 0.6 * Math.sin(a), Math.atan2(-Math.sin(a), 0.6 * Math.cos(a)));
          h.act([{ t: 0, pose: 'run', speed: 1.6, mood: 'happy' }], t);
        });
        if (b.id === 'b_enter_sport') {
          const F = D('b_enter_sport');
          const k = ease((t - tStep) / 2.6);
          you.setPosition(lerp(F.from[0], F.to[0], k), 0, lerp(F.from[2], F.to[2], k), 0);
          you.act([
            { t: B.beat('b_enter_sport').from, pose: 'walk', speed: 1.1, mood: 'shock', look: [0, -0.15] },
            { t: tStep + 0.5, mood: 'laugh', blend: 0.3, look: [0.4, -0.1] },
            { t: tStep + 1.6, pose: 'cheer', blend: 0.4, look: [0, -0.05] },
          ], t);
        } else if (b.id === 'b_stadium') {
          // du läufst mit dem Ball über den Rasen
          const a = lt * 0.5;
          you.setPosition(S0 - 4 + lt * 1.6, 0, -16 + Math.sin(a) * 1.5, Math.PI / 2 - 0.3);
          you.act([{ t: 0, pose: 'run', speed: 1.5, mood: 'happy' }], t);
        } else if (b.id === 'b_training') {
          const t0 = B.beat('b_training').from;
          // Läufer: x linear über den Beat; Sprung, wenn eine Hürde erreicht ist
          const runner = (h, x0, x1, mood, speed) => {
            h.setPosition(lerp(x0, x1, lt / 3.0), 0, h === you ? TR[2] : h.userData.z, Math.PI / 2);
            const keys = [{ t: 0, pose: 'run', speed, mood }];
            for (const hx of hurdleX) {
              const th = t0 + ((hx - x0) / (x1 - x0)) * 3.0;
              keys.push({ t: th - 0.27, pose: 'jump', local: true, blend: 0.08 }, { t: th + 0.3, pose: 'run', speed, blend: 0.1 });
            }
            keys.sort((a, c) => a.t - c.t);
            h.act(keys, t);
          };
          runner(you, TR[0], TR[1], lt > 1.9 ? 'laugh' : 'happy', 2.4);
          athletes.forEach((h, i) => runner(h, TR[0] - 0.3 * i, TR[0] + 12 * h.userData.k, 'worried', 2.3 + i * 0.1));
        }
        if (b.id === 'b_goal') {
          const SH = D('b_goal').shooter;
          const runK = ease((t - B.beat('b_goal').from) / (tKick - B.beat('b_goal').from));
          const toCam = faceTo(SH, [307, 0, -23.8]);
          const rot = t < tCel ? Math.PI / 2 : lerp(Math.PI / 2, toCam, ease((t - tCel) / 0.5));
          you.setPosition(SH[0] - 1.2 * (1 - runK), 0, SH[2] - 0.5, rot);
          you.act([
            { t: B.beat('b_goal').from, pose: 'run', speed: 2.0, mood: 'happy' },
            { t: tKick - 0.3, pose: 'kick', local: true, blend: 0.08 },
            { t: tCel, pose: 'cheer', mood: 'laugh', blend: 0.3 },
          ], t);
          const sb = t - tKick;
          const b0 = [SH[0] + 0.45, 0.11, SH[2]];
          const b1 = [GL[0] + 0.9, 1.75, GL[2] + 1.6];
          if (sb < 0) kickBall.position.set(...b0);
          else if (t < tGoal) {
            const k = sb / (tGoal - tKick);
            kickBall.position.set(lerp(b0[0], b1[0], k), lerp(b0[1], b1[1], k) + 0.8 * Math.sin(Math.PI * k), lerp(b0[2], b1[2], k));
          } else {
            const k = clamp01((t - tGoal) / 0.6);
            kickBall.position.set(b1[0] + 0.4 * k, lerp(b1[1], 0.11, k * k), b1[2]);
          }
          kickBall.rotation.set(sb * 12, sb * 5, 0);
          const bulge = Math.max(0, 1 - Math.abs(t - tGoal - 0.1) * 3);
          goalObj.userData.net.scale.set(1 + 0.25 * bulge, 1, 1);
          keeper.setPosition(GL[0] - 0.6, 0, GL[2] - 0.3 - 2.4 * ease((t - tKick) / 0.4), -Math.PI / 2);
          keeper.act([{ t: 0, pose: 'crouch', mood: 'worried' }, { t: tKick + 0.05, pose: 'reach', mood: 'shock', blend: 0.15 }], t);
          goalConfetti.update(t - tGoal);
        } else {
          kickBall.position.set(0, -50, 0);
          keeper.setPosition(GL[0] - 0.6, 0, GL[2], -Math.PI / 2);
          keeper.act([{ t: 0, pose: 'crouch', mood: 'neutral' }], t);
          goalConfetti.update(-1);
        }
      }

      // ------------------------------------------------ Gaming-Welt
      if (S === 'game') {
        const gk = b.id === 'b_enter_game' ? ease((t - tGrid) / 1.2) : 1;
        gGrid.root.scale.set(1, Math.max(0.001, gk), 1);
        gGrid.set(0.6 + 0.6 * gk);
        sweep.visible = b.id === 'b_enter_game' && gk > 0.01 && gk < 0.99;
        sweep.position.set(G0, 0.03, 8 - 160 * gk);
        const sk = b.id === 'b_enter_game' ? ease((t - tScreens) / 0.6) : 1;
        screens.forEach((s, i) => {
          s.root.scale.set(1, Math.max(0.001, sk), 1);
          s.root.visible = sk > 0.01;
          s.update(t + i);
        });
        platforms.forEach((f, i) => {
          f.root.position.y = PATH[i][1] - 6 * (1 - ease((t - tScreens - i * 0.15) / 0.7)) * (b.id === 'b_enter_game' ? 1 : 0);
          f.update(t);
        });
        const lvl = b.id === 'b_arena' ? ease((t - tLevel) / 1.0) : b.id === 'b_enter_game' ? sk : 1;
        deco.forEach((f, i) => {
          f.root.position.y = f.base - 10 * (1 - lvl) * (i % 2);
          f.update(t);
        });
        gStandB.update(t, { k: b.id === 'b_arena' ? 0.3 + 0.7 * ramp(t, tCrowdG, tCrowdG + 0.3) : 0.8 });
        gStandL.update(t + 0.4, { k: 0.8 });
        gStandR.update(t + 0.8, { k: 0.8 });
        gDust.update(t, 1);
        pickups.forEach((pk, i) => pk.update(t, ease((t - tCoins[i]) / 0.35)));
        const lastCoin = tCoins.filter((c) => c <= t).pop();
        coinBurst.update(lastCoin != null ? t - lastCoin : -1, lastCoin != null ? [[596.6, 3.5, -8], [600, 4.1, -8], [603.4, 4.2, -8]][tCoins.indexOf(lastCoin)] : [0, 0, 0]);
        giant.update(t, b.id === 'b_boss' ? ease((t - tGiant) / 0.9) : 0);
        if (b.id === 'b_enter_game') {
          me.act([{ t: 0, gesture: 'hold' }, { t: tGrid + 0.1, gesture: 'show', blend: 0.4 }, { t: tScreens + 0.2, gesture: 'hold', blend: 0.5 }], t);
        } else if (b.id === 'b_arena') {
          you.setPosition(PATH[0][0], PATH[0][1], PATH[0][2], 0.4);
          you.act([{ t: B.beat('b_arena').from, pose: 'lookUp', mood: 'happy', look: [0, -0.1] }, { t: tCrowdG + 0.2, pose: 'cheer', mood: 'laugh', blend: 0.4 }], t);
        } else if (b.id === 'b_jump') {
          // Sprünge entlang der Plattformen, synchron zur Kamerafahrt (x linear wie track)
          const k = lt / 3.2;
          const x = lerp(PATH[0][0], PATH[3][0], k);
          let seg = 0;
          for (let i = 0; i < 3; i++) if (x >= PATH[i][0]) seg = i;
          const a = PATH[seg];
          const c = PATH[seg + 1];
          const kk = clamp01((x - a[0]) / (c[0] - a[0]));
          const hop = 0.9 * Math.sin(Math.PI * clamp01((kk - 0.25) / 0.6));
          const y = kk < 0.25 ? a[1] : kk > 0.85 ? c[1] : lerp(a[1], c[1], (kk - 0.25) / 0.6) + hop;
          you.setPosition(x, y, -8, Math.PI / 2);
          const air = kk > 0.25 && kk < 0.85;
          if (air) you.act([{ t: t - ((kk - 0.25) / 0.6) * 0.55, pose: 'jump', local: true, mood: 'laugh' }], t);
          else you.act([{ t: 0, pose: 'run', speed: 2.2, mood: 'laugh' }], t);
        } else if (b.id === 'b_boss') {
          const Y = D('b_boss').you;
          you.setPosition(Y[0], Y[1], Y[2], 0.25);
          you.act([
            { t: B.beat('b_boss').from, pose: 'stand', mood: 'happy', look: [0, 0] },
            { t: tGiant + 0.25, pose: 'recoil', mood: 'shock', blend: 0.12, look: [1.1, -0.25] },
            { t: tReady, pose: 'gamepad', mood: 'smug', blend: 0.4, look: [0.3, -0.1] },
          ], t);
        }
      }

      // ------------------------------------------------ Studio
      if (S === 'studio') {
        const Y = D('b_studio').you;
        you.setPosition(Y[0], Y[1], Y[2] - 0.15, 0);
        you.act([
          { t: B.beat('b_studio').from, pose: 'play', speed: 1.97, mood: 'neutral', look: [0, 0.15] },
          { t: tPad + 0.1, mood: 'relief', blend: 0.4 },
          { t: tNotesFly, mood: 'happy', blend: 0.4, look: [0, -0.05] },
        ], t);
        mdesk.padMat.emissiveIntensity = 1.6 + 3 * Math.max(0, 1 - Math.abs(t - tPad) * 3) + 0.8 * Math.max(0, Math.sin((t / BEAT) * Math.PI * 2));
        sRings.forEach((r) => r.update(t - tPad));
        bigSp.forEach((s, i) => s.scale.setScalar(1.8 / 1.8 * (1 + 0.03 * Math.max(0, Math.sin((t / BEAT) * Math.PI * 2 + i)) * (t > tPad ? 1 : 0))));
        sNotes.forEach((n) => {
          const u = n.userData;
          const s = t - tNotesFly - u.ph;
          n.visible = s > 0;
          const k = (s * u.sp) % 2.0;
          n.position.set(u.x + 0.25 * Math.sin(s * 2.5), 1.6 + k * 0.7, -1.6 + k * 1.0);
          n.rotation.y = Math.sin(s * 2) * 0.7;
        });
        studioDust.update(t, 1);
      }

      // ------------------------------------------------ Bühne
      if (S === 'stage') {
        const Y = D('b_stage').you;
        you.setPosition(Y[0], Y[1], Y[2], 0);
        you.act([{ t: B.beat('b_stage').from, pose: 'sing', speed: 1.97, mood: 'happy' }, { t: tJumpC, pose: 'cheer', mood: 'laugh', blend: 0.4 }], t);
        const showK = ease((t - tLights) / 0.4);
        bigLed.update(t, 0.35 + 0.65 * showK);
        heads.forEach((h, i) => {
          h.wrap.rotation.y = 0.5 * Math.sin(t * 0.9 + h.ph) * showK;
          h.wrap.rotation.x = 0.15 * Math.sin(t * 1.3 + h.ph);
          h.s.set(0.15 + 0.85 * showK);
        });
        concertCrowd.update(t, { k: 0.4 + 0.6 * ramp(t, tJumpC, tJumpC + 0.4) });
        stageConfetti.update(t - tJumpC);
        stageDust.update(t, 1);
      }

      // ------------------------------------------------ Musikstadt
      if (S === 'city') {
        const Y = D('b_city').you;
        you.setPosition(Y[0], Y[1] + 0.4, Y[2], Math.PI);
        you.act([{ t: B.beat('b_city').from, pose: 'armsUp', mood: 'happy' }, { t: tBeams, pose: 'cheer', mood: 'laugh', blend: 0.5 }], t);
        const beat = Math.max(0, Math.cos((t / BEAT) * Math.PI * 2)) ** 3 * ease((t - tPulse) / 0.3);
        cityPulse.set(0);
        cityPulse.light.intensity = 900 * beat;
        signs.forEach((s, i) => (s.material.emissiveIntensity = 1.4 + 1.6 * beat * (i % 2 ? 1 : 0.7)));
        cityLeds.forEach((l) => l.update(t, 0.5 + 0.5 * beat));
        roofSp.forEach((s) => s.scale.setScalar(1 + 0.05 * beat));
        plazaRings.update(t - tPulse);
        beams.forEach((s, i) => {
          s.set(ease((t - tBeams - i * 0.12) / 0.4));
          s.light.intensity = 0;
        });
      }

      return { fx: FX[S] };
    },
  };
}
