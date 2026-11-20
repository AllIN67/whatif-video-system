// Hobby-Welten (ergänzt 2026-11-20, what-if-hobby-welt; additiv, Guide 18.10 c): Portale, Sportwelt, Gaming-Welt, Musikwelt.
// Alles deterministisch (eigener Zufall über seed, nie das gemeinsame rng) → bestehende Szenen bleiben bit-identisch.
//
//   const W = kit.hobby;
//   const door = W.portal({ color: 0x5fe08a }); scene.add(door.root); door.update(t, { open: k, rise: k })
//   scene.add(W.pitch({ w: 68, d: 40 })); scene.add(W.goal());
//   const scr = W.holoScreen({ w: 8, h: 4.5, kind: 'map' }); scene.add(scr.root); scr.update(t)
//   const wall = W.ledWall({ w: 14, h: 5 }); wall.update(t, energy)
//   const rings = W.soundRings({ color: 0xff7ad9 }); rings.update(t − tEreignis)
import { createRng } from '../rng.js';

export function createHobby(THREE, core, atmo) {
  const { box, cbox, group, mat } = core;
  const glow = atmo.glow;
  const TAU = Math.PI * 2;

  const canvasTex = (w, h, draw) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return { tex: t, canvas: c, g: c.getContext('2d') };
  };
  const hex = (c) => `#${c.toString(16).padStart(6, '0')}`;

  // ------------------------------------------------------------------ Portal (Tor in eine Welt)
  // Rahmen aus dunklem Metall mit Neonkante, darin eine leuchtende Membran (Farbverlauf + Wirbel). rise 0…1 hebt den Rahmen
  // aus dem Boden, open 0…1 öffnet die Membran (von der Mitte aus), glowK skaliert das Licht.
  const portal = ({ color = 0x5fe08a, color2 = 0x1b4a2c, w = 2.4, h = 3.6, depth = 0.35, light = true, lightIntensity = 40 } = {}) => {
    const root = group();
    const lift = group();
    root.add(lift);
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x23262d, roughness: 0.35, metalness: 0.6, flatShading: true });
    const post = 0.28;
    lift.add(box(post, h, depth, frameMat, [-w / 2 - post / 2, 0, 0]), box(post, h, depth, frameMat, [w / 2 + post / 2, 0, 0]), box(w + post * 2, post, depth, frameMat, [0, h, 0]));
    lift.add(box(w + post * 2 + 0.4, 0.12, depth + 0.4, frameMat, [0, 0, 0]));
    const edge = glow(color, 2.6);
    const t = 0.06;
    for (const [bw, bh, x, y] of [[t, h, -w / 2, h / 2], [t, h, w / 2, h / 2], [w, t, 0, h]]) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, depth + 0.04), edge);
      m.position.set(x, y, 0);
      lift.add(m);
    }
    const memTex = canvasTex(256, 384, (g, W, H) => {
      const gr = g.createRadialGradient(W / 2, H * 0.55, 8, W / 2, H * 0.55, H * 0.62);
      gr.addColorStop(0, '#ffffff');
      gr.addColorStop(0.18, hex(color));
      gr.addColorStop(1, hex(color2));
      g.fillStyle = gr;
      g.fillRect(0, 0, W, H);
    }).tex;
    const memMat = new THREE.MeshBasicMaterial({ map: memTex, transparent: true, opacity: 0.95, side: THREE.DoubleSide, fog: false });
    const mem = new THREE.Mesh(new THREE.PlaneGeometry(w, h), memMat);
    mem.position.set(0, h / 2, 0);
    lift.add(mem);
    const swirlTex = canvasTex(256, 256, (g, W) => {
      g.translate(W / 2, W / 2);
      for (let i = 0; i < 5; i++) {
        g.rotate(TAU / 5);
        g.strokeStyle = 'rgba(255,255,255,0.35)';
        g.lineWidth = 6;
        g.beginPath();
        for (let a = 0; a < 2.6; a += 0.05) g.lineTo(Math.cos(a) * a * 42, Math.sin(a) * a * 42);
        g.stroke();
      }
    }).tex;
    const swirlMat = new THREE.MeshBasicMaterial({ map: swirlTex, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    const swirl = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w, h) * 1.1, Math.min(w, h) * 1.1), swirlMat);
    swirl.position.set(0, h * 0.55, 0.02);
    lift.add(swirl);
    const floorGlow = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    floorGlow.rotation.x = -Math.PI / 2;
    floorGlow.scale.set(w * 0.9, 1.6, 1);
    floorGlow.position.set(0, 0.015, 0.9);
    root.add(floorGlow);
    let L = null;
    if (light) {
      L = new THREE.PointLight(color, lightIntensity, 14, 2);
      L.position.set(0, h * 0.5, 1.2);
      root.add(L);
    }
    const api = {
      root,
      membrane: mem,
      update(tt, { rise = 1, open = 1, glowK = 1 } = {}) {
        lift.position.y = -(h + post + 0.2) * (1 - rise);
        lift.visible = rise > 0.001;
        const o = Math.max(0.001, open);
        mem.scale.set(o, o, 1);
        mem.position.y = h / 2;
        mem.visible = open > 0.01;
        swirl.visible = open > 0.05;
        swirl.scale.setScalar(o);
        swirl.rotation.z = tt * 0.9;
        memMat.opacity = 0.95 * Math.min(1, glowK);
        swirlMat.opacity = 0.55 * Math.min(1, glowK);
        edge.emissiveIntensity = 2.6 * rise * glowK;
        floorGlow.material.opacity = 0.35 * open * glowK;
        if (L) L.intensity = lightIntensity * open * glowK;
        return api;
      },
    };
    return api.update(0);
  };

  // ------------------------------------------------------------------ Sportwelt
  // Fußballplatz mit gemähten Streifen und Linien. Mitte = Ursprung, Längsachse x.
  const pitch = ({ w = 68, d = 42, grass = 0x4f8a3c, grass2 = 0x467d35, line = 0xf2f2ee } = {}) => {
    const g = group();
    const n = 12;
    for (let i = 0; i < n; i++) g.add(box(w / n, 0.02, d, i % 2 ? grass : grass2, [-w / 2 + (i + 0.5) * (w / n), -0.02, 0], { cast: false }));
    const lw = 0.12;
    const L = (x, z, lx, lz) => g.add(box(lx, 0.012, lz, line, [x, 0, z], { cast: false }));
    const hw = w / 2 - 2;
    const hd = d / 2 - 2;
    L(0, -hd, hw * 2, lw);
    L(0, hd, hw * 2, lw);
    L(-hw, 0, lw, hd * 2);
    L(hw, 0, lw, hd * 2);
    L(0, 0, lw, hd * 2);
    for (const s of [-1, 1]) {
      L(s * (hw - 8), 0, lw, 20);
      L(s * (hw - 4), -10, 8, lw);
      L(s * (hw - 4), 10, 8, lw);
    }
    const ring = new THREE.Mesh(new THREE.RingGeometry(4.6, 4.72, 48), mat(line));
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.012;
    g.add(ring);
    return g;
  };

  // Tor mit Netz (Netz = Linienraster). Öffnung zeigt nach +x (bei rotation.y = 0); Breite 7,3 m, Höhe 2,44 m (FIFA).
  const goal = ({ w = 7.3, h = 2.44, depth = 2.0 } = {}) => {
    const g = group();
    const white = mat(0xf4f4f0, { roughness: 0.5 });
    const p = 0.12;
    g.add(box(p, h, p, white, [0, 0, -w / 2]), box(p, h, p, white, [0, 0, w / 2]), cbox(p, p, w + p, white, [0, h, 0]));
    const pts = [];
    const step = 0.3;
    for (let z = -w / 2; z <= w / 2 + 1e-6; z += step) pts.push(0, h, z, -depth, 0, z, -depth, 0, z, 0, 0, z);
    for (let y = 0; y <= h + 1e-6; y += step) {
      const x = -depth * (1 - y / h);
      pts.push(x, y, -w / 2, x, y, w / 2);
    }
    for (let x = 0; x >= -depth; x -= step) for (const z of [-w / 2, w / 2]) pts.push(x, 0, z, Math.min(0, x), h * (1 + x / depth), z);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const net = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xe8e8e8, transparent: true, opacity: 0.75 }));
    g.add(net);
    g.userData.net = net;
    return g;
  };

  // Laufbahn (gerade): Kunststoffbelag mit Bahnlinien. Ursprung Mitte, Länge entlang x.
  const runTrack = ({ length = 60, lanes = 6, lane = 1.22, color = 0xa8503a } = {}) => {
    const g = group();
    const wd = lanes * lane;
    g.add(box(length, 0.03, wd + 0.4, color, [0, -0.03, 0], { cast: false, mat: { roughness: 0.95 } }));
    for (let i = 0; i <= lanes; i++) g.add(box(length, 0.012, 0.05, 0xf2f2ee, [0, 0, -wd / 2 + i * lane], { cast: false }));
    for (let i = 0; i < lanes; i++) g.add(box(0.05, 0.012, lane, 0xf2f2ee, [-length / 2 + 4 + i * 0.6, 0, -wd / 2 + (i + 0.5) * lane], { cast: false }));
    return g;
  };
  const hurdle = (color = 0xf2f2ee) => group(box(0.04, 0.84, 0.04, 0x2a2a2e, [0, 0, -0.5]), box(0.04, 0.84, 0.04, 0x2a2a2e, [0, 0, 0.5]), box(0.06, 0.1, 1.08, color, [0, 0.78, 0]), box(0.05, 0.1, 1.08, 0x1d1d1f, [0, 0.68, 0]));

  // Fußball: weißes Ikosaeder mit dunklen Nähten (Kanten). r = 0,11 m
  const ball = ({ r = 0.11 } = {}) => {
    const g = group();
    const geo = new THREE.IcosahedronGeometry(r, 1);
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xf6f6f2, roughness: 0.45, flatShading: true }));
    m.castShadow = true;
    g.add(m);
    g.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: 0x1d1d1f })));
    for (const v of [[0, 1, 0], [0.9, -0.3, 0.3], [-0.6, -0.4, 0.7], [-0.3, 0.2, -0.95], [0.4, 0.5, -0.7]]) {
      const p = new THREE.Mesh(new THREE.CircleGeometry(r * 0.33, 5), mat(0x1d1d1f));
      const n = new THREE.Vector3(...v).normalize();
      p.position.copy(n.clone().multiplyScalar(r * 0.985));
      p.lookAt(n.clone().multiplyScalar(2 * r));
      g.add(p);
    }
    return g;
  };

  // Flutlichtmast: Mast + Lampenfeld (leuchtend). Ursprung Fuß. Licht setzt die Szene (spotCone).
  const floodlight = ({ h = 26, cols = 4, rows = 3 } = {}) => {
    const g = group(box(0.5, h, 0.5, 0x5a6270));
    const panel = group(box(cols * 0.75 + 0.3, rows * 0.75 + 0.3, 0.3, 0x3a3f48));
    const lamp = glow(0xfff6e2, 3.2);
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) panel.add(cbox(0.55, 0.55, 0.05, lamp, [-(cols - 1) * 0.375 + i * 0.75, 0.15 + j * 0.75, 0.17]));
    panel.position.set(0, h, 0.2);
    panel.rotation.x = 0.35;
    g.add(panel);
    return g;
  };

  // Anzeigetafel mit Spielstand (deutsche Beschriftung vom Aufrufer)
  const scoreboard = ({ w = 9, h = 3.2, home = 'HEIM', away = 'GAST', score = '2 : 1' } = {}) => {
    const { tex } = canvasTex(512, Math.round((512 * h) / w), (g, W, H) => {
      g.fillStyle = '#0b0f14';
      g.fillRect(0, 0, W, H);
      g.fillStyle = '#f5c04a';
      g.font = `700 ${Math.round(H * 0.22)}px Montserrat, sans-serif`;
      g.textAlign = 'center';
      g.fillText(home, W * 0.2, H * 0.32);
      g.fillText(away, W * 0.8, H * 0.32);
      g.fillStyle = '#ffffff';
      g.font = `700 ${Math.round(H * 0.5)}px Montserrat, sans-serif`;
      g.fillText(score, W / 2, H * 0.78);
    });
    const m = new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 1.1, roughness: 0.6 });
    return group(box(w + 0.4, h + 0.4, 0.4, 0x2a2e36, [0, -0.2, -0.25]), new THREE.Mesh(new THREE.PlaneGeometry(w, h), m).translateY(h / 2));
  };

  // ------------------------------------------------------------------ Gaming-Welt
  // Leuchtendes Rasterboden-Feld (dunkel glänzend, emissive Linien). cell in m.
  const gridFloor = ({ w = 80, d = 80, cell = 2, color = 0x3fd8ff, base = 0x0b0e1c } = {}) => {
    const px = 64;
    const { tex } = canvasTex(px, px, (g, W) => {
      g.fillStyle = '#000';
      g.fillRect(0, 0, W, W);
      g.fillStyle = '#fff';
      g.fillRect(0, 0, W, 3);
      g.fillRect(0, 0, 3, W);
    });
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(w / cell, d / cell);
    const m = new THREE.MeshStandardMaterial({ color: base, roughness: 0.25, metalness: 0.5, emissive: color, emissiveMap: tex, emissiveIntensity: 1.2 });
    const geo = new THREE.PlaneGeometry(w, d, Math.ceil(w / 12), Math.ceil(d / 12));
    const mesh = new THREE.Mesh(geo, m);
    mesh.rotation.x = -Math.PI / 2;
    mesh.receiveShadow = true;
    return { root: mesh, material: m, set: (k) => (m.emissiveIntensity = 1.2 * k) };
  };

  // Schwebende Plattform mit Neonkante; update(t) lässt sie sanft schweben.
  const floatPlatform = ({ w = 3, d = 3, h = 0.4, color = 0x3fd8ff, top = 0x1b2036, phase = 0, amp = 0.12 } = {}) => {
    const root = group();
    const inner = group(box(w, h, d, new THREE.MeshStandardMaterial({ color: top, roughness: 0.3, metalness: 0.5, flatShading: true }), [0, -h, 0]));
    const e = glow(color, 2.4);
    for (const [x, z, lx, lz] of [[0, d / 2, w, 0.06], [0, -d / 2, w, 0.06], [w / 2, 0, 0.06, d], [-w / 2, 0, 0.06, d]]) inner.add(cbox(lx, 0.06, lz, e, [x, -0.02, z], { cast: false }));
    inner.add(cbox(w * 0.6, 0.02, d * 0.6, e, [0, -h - 0.01, 0], { cast: false }));
    root.add(inner);
    return { root, update: (t) => (inner.position.y = amp * Math.sin(t * 1.3 + phase)) };
  };

  // Großer Hologramm-Bildschirm mit eigener (markenfreier) Spieloberfläche. kind: 'map' | 'score' | 'hero' | 'eq'
  const holoScreen = ({ w = 8, h = 4.5, kind = 'map', color = 0x3fd8ff, accent = 0xff4fa3, label = '', seed = 3 } = {}) => {
    const r = createRng(seed);
    const W = 512;
    const H = Math.round((W * h) / w);
    const c = canvasTex(W, H, () => {});
    const blocks = Array.from({ length: 40 }, () => [r.next(), r.next(), r.range(0.03, 0.12), r.range(0.03, 0.12)]);
    const draw = (t) => {
      const g = c.g;
      g.fillStyle = '#05070f';
      g.fillRect(0, 0, W, H);
      g.strokeStyle = hex(color);
      g.lineWidth = 6;
      g.strokeRect(6, 6, W - 12, H - 12);
      if (kind === 'map') {
        g.fillStyle = 'rgba(63,216,255,0.25)';
        for (const [x, y, bw, bh] of blocks) g.fillRect(x * W, y * H, bw * W, bh * H);
        g.fillStyle = hex(accent);
        const px = W * (0.2 + 0.6 * ((t * 0.08) % 1));
        g.beginPath();
        g.arc(px, H * (0.5 + 0.25 * Math.sin(t * 1.3)), 12, 0, TAU);
        g.fill();
      } else if (kind === 'score') {
        g.fillStyle = hex(color);
        g.font = `700 ${Math.round(H * 0.18)}px Montserrat, sans-serif`;
        g.textAlign = 'center';
        g.fillText(label || 'LEVEL', W / 2, H * 0.3);
        g.fillStyle = '#ffffff';
        g.font = `700 ${Math.round(H * 0.42)}px Montserrat, sans-serif`;
        g.fillText(String(Math.floor(1200 + t * 937) % 100000).padStart(5, '0'), W / 2, H * 0.78);
      } else if (kind === 'hero') {
        // abstrakte Spielfigur (eigene Gestaltung): Würfelheld mit Schwert, Lebensbalken
        g.fillStyle = hex(accent);
        const bx = W / 2 - 40;
        const by = H * 0.3 + 6 * Math.sin(t * 3);
        g.fillRect(bx, by, 80, 90);
        g.fillStyle = '#ffffff';
        g.fillRect(bx + 15, by + 25, 14, 14);
        g.fillRect(bx + 51, by + 25, 14, 14);
        g.fillStyle = hex(color);
        g.fillRect(bx + 90, by - 40 + 10 * Math.sin(t * 6), 12, 110);
        g.fillStyle = '#2a3348';
        g.fillRect(W * 0.15, H * 0.85, W * 0.7, 18);
        g.fillStyle = '#7cff6b';
        g.fillRect(W * 0.15, H * 0.85, W * 0.7 * (0.6 + 0.3 * Math.sin(t * 0.7)), 18);
      } else if (kind === 'eq') {
        const n = 24;
        for (let i = 0; i < n; i++) {
          const v = 0.25 + 0.7 * Math.abs(Math.sin(t * (2 + (i % 5) * 0.7) + i * 0.9));
          g.fillStyle = i % 6 === 0 ? hex(accent) : hex(color);
          g.fillRect(20 + i * ((W - 40) / n), H - 20 - v * (H - 40), (W - 40) / n - 6, v * (H - 40));
        }
      }
      c.tex.needsUpdate = true;
    };
    draw(0);
    const m = new THREE.MeshStandardMaterial({ map: c.tex, emissive: 0xffffff, emissiveMap: c.tex, emissiveIntensity: 1.25, roughness: 0.5, transparent: true, opacity: 0.94 });
    const root = group(new THREE.Mesh(new THREE.PlaneGeometry(w, h), m).translateY(h / 2), box(w + 0.2, 0.15, 0.15, 0x1b2036, [0, -0.15, 0]));
    let last = -1;
    return { root, material: m, update(t) { const q = Math.round(t * 15); if (q !== last) { last = q; draw(q / 15); } } };
  };

  // Sammel-Objekt (leuchtender Kristall mit Ring); update(t, gone 0…1) – gone 1 = eingesammelt (schrumpft, steigt)
  const pickup = ({ color = 0xf5c04a, size = 0.35 } = {}) => {
    const root = group();
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(size, 0), glow(color, 2.4));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(size * 1.5, size * 0.08, 6, 24), glow(color, 1.8));
    root.add(gem, ring);
    return {
      root,
      update(t, gone = 0) {
        root.visible = gone < 0.98;
        gem.rotation.y = t * 2.2;
        ring.rotation.x = Math.PI / 2 + 0.4 * Math.sin(t * 1.7);
        const s = 1 - gone;
        root.scale.setScalar(Math.max(0.001, s * (1 + 0.6 * gone)));
        gem.position.y = 0.15 * Math.sin(t * 2.4) + gone * 1.2;
      },
    };
  };

  // Hologramm-Riese (eigener Entwurf: kantiger Wächter aus Lichtblöcken). update(t, k) – k 0…1 baut ihn von unten auf.
  const holoGiant = ({ color = 0xff4fa3, scale = 6 } = {}) => {
    const root = group();
    const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    const em = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.95, fog: false });
    const parts = [];
    const add = (w, h, d, x, y, z) => {
      const geo = new THREE.BoxGeometry(w, h, d);
      const g = group(new THREE.Mesh(geo, m), new THREE.LineSegments(new THREE.EdgesGeometry(geo), em));
      g.position.set(x, y, z);
      root.add(g);
      parts.push({ g, y });
      return g;
    };
    add(0.5, 0.5, 0.4, -0.25, 0.25, 0); // Beine
    add(0.5, 0.5, 0.4, 0.25 + 0.05, 0.25, 0);
    add(1.2, 0.9, 0.7, 0, 0.95, 0); // Rumpf
    add(0.7, 0.55, 0.6, 0, 1.75, 0.05); // Kopf
    const armL = add(0.3, 1.0, 0.3, -0.85, 1.0, 0);
    const armR = add(0.3, 1.0, 0.3, 0.85, 1.0, 0);
    const eyeMat = glow(0xffffff, 3);
    const eyes = [-0.15, 0.15].map((x) => {
      const e = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.02), eyeMat);
      e.position.set(x, 1.8, 0.36);
      root.add(e);
      return e;
    });
    root.scale.setScalar(scale);
    return {
      root,
      update(t, k = 1) {
        root.visible = k > 0.01;
        for (const p of parts) p.g.visible = p.y <= 0.2 + k * 1.9;
        eyes.forEach((e) => (e.visible = k > 0.95));
        m.opacity = 0.32 * (0.85 + 0.15 * Math.sin(t * 9));
        armL.rotation.z = 0.25 + 0.15 * Math.sin(t * 1.6);
        armR.rotation.z = -0.25 - 0.15 * Math.sin(t * 1.6 + 1);
        root.position.y = 0.1 * Math.sin(t * 1.2);
      },
    };
  };

  // Controller (generisch, ohne Marke): Körper, zwei Griffe, Steuerkreuz, Tasten, Leuchtstreifen
  const gamepad = ({ color = 0x23262d, light = 0x3fd8ff } = {}) => {
    const g = group(cbox(0.16, 0.035, 0.08, color), cbox(0.05, 0.035, 0.07, color, [-0.07, -0.004, 0.035]), cbox(0.05, 0.035, 0.07, color, [0.07, -0.004, 0.035]));
    g.add(cbox(0.03, 0.01, 0.008, 0x111111, [-0.045, 0.021, -0.005]), cbox(0.008, 0.01, 0.03, 0x111111, [-0.045, 0.021, -0.005]));
    [[0.04, 0], [0.055, -0.012], [0.055, 0.012], [0.07, 0]].forEach(([x, z], i) => g.add(cbox(0.011, 0.01, 0.011, [0xff4fa3, 0x3fd8ff, 0x7cff6b, 0xf5c04a][i], [x, 0.021, z])));
    g.add(cbox(0.12, 0.004, 0.006, glow(light, 2.5), [0, 0.02, -0.035], { cast: false }));
    return g;
  };

  // ------------------------------------------------------------------ Musikwelt
  // LED-Wand (Spektrum + Wellenform), update(t, energie 0…1)
  const ledWall = ({ w = 14, h = 5, color = 0xff7ad9, color2 = 0xf5c04a, bars = 32 } = {}) => {
    const W = 512;
    const H = Math.round((W * h) / w);
    const c = canvasTex(W, H, () => {});
    const draw = (t, e) => {
      const g = c.g;
      g.fillStyle = '#07040c';
      g.fillRect(0, 0, W, H);
      for (let i = 0; i < bars; i++) {
        const v = e * (0.2 + 0.75 * Math.abs(Math.sin(t * (3 + (i % 7) * 0.6) + i * 0.7)) * (0.6 + 0.4 * Math.sin(i / bars * Math.PI)));
        const bw = W / bars;
        const gr = g.createLinearGradient(0, H, 0, H - v * H);
        gr.addColorStop(0, hex(color));
        gr.addColorStop(1, hex(color2));
        g.fillStyle = gr;
        g.fillRect(i * bw + 2, H - v * H, bw - 4, v * H);
      }
      g.strokeStyle = 'rgba(255,255,255,0.85)';
      g.lineWidth = 4;
      g.beginPath();
      for (let x = 0; x <= W; x += 8) g.lineTo(x, H * 0.4 + e * H * 0.18 * Math.sin(x / 30 + t * 6) * Math.sin(x / 140 + t));
      g.stroke();
      c.tex.needsUpdate = true;
    };
    draw(0, 1);
    const m = new THREE.MeshStandardMaterial({ map: c.tex, emissive: 0xffffff, emissiveMap: c.tex, emissiveIntensity: 1.3, roughness: 0.5 });
    const root = group(new THREE.Mesh(new THREE.PlaneGeometry(w, h), m).translateY(h / 2), box(w + 0.4, h + 0.4, 0.3, 0x15121c, [0, -0.2, -0.2]));
    let last = '';
    return { root, material: m, update(t, e = 1) { const q = `${Math.round(t * 15)}|${e.toFixed(2)}`; if (q !== last) { last = q; draw(Math.round(t * 15) / 15, e); } } };
  };

  // Bühne: Podest mit Lichtkante, Traversen-Rahmen, Lautsprechertürme. Ursprung Mitte Bühnenvorderkante; Bühne nach −z.
  const stage = ({ w = 18, d = 9, h = 1.4, trussH = 9, edge = 0xff7ad9 } = {}) => {
    const g = group();
    g.add(box(w, h, d, new THREE.MeshStandardMaterial({ color: 0x17141c, roughness: 0.35, metalness: 0.3, flatShading: true }), [0, 0, -d / 2]));
    g.add(cbox(w, 0.06, 0.06, glow(edge, 2.2), [0, h - 0.02, 0.01], { cast: false }));
    const truss = mat(0x9aa0a8, { metalness: 0.6, roughness: 0.4 });
    for (const x of [-w / 2 + 0.4, w / 2 - 0.4]) g.add(box(0.5, trussH, 0.5, truss, [x, h, -d + 0.6]), box(0.5, trussH, 0.5, truss, [x, h, -0.6]));
    g.add(box(w, 0.5, 0.5, truss, [0, h + trussH, -0.6]), box(w, 0.5, 0.5, truss, [0, h + trussH, -d + 0.6]));
    for (const x of [-w / 2 - 1.6, w / 2 + 1.6]) {
      for (let i = 0; i < 4; i++) {
        const sp = group(box(2.2, 1.3, 1.4, 0x111114), new THREE.Mesh(new THREE.CircleGeometry(0.45, 20), mat(0x2a2a30)).translateY(0.65).translateZ(0.71));
        sp.position.set(x, i * 1.35, -1.5);
        g.add(sp);
      }
    }
    return g;
  };
  const speaker = (s = 1) => group(box(0.5 * s, 0.8 * s, 0.45 * s, 0x16161a), new THREE.Mesh(new THREE.CircleGeometry(0.17 * s, 20), mat(0x2c2c32)).translateY(0.3 * s).translateZ(0.23 * s), new THREE.Mesh(new THREE.CircleGeometry(0.07 * s, 16), mat(0x3a3a42)).translateY(0.62 * s).translateZ(0.23 * s));

  // Mischpult mit leuchtenden Pads (Studio). Ursprung Mitte unten; Bedienseite +z.
  const mixingDesk = ({ w = 2.4, pad = 0xff7ad9 } = {}) => {
    const g = group(box(w, 0.75, 0.9, 0x24202a), box(w, 0.08, 0.95, 0x34303c, [0, 0.75, 0.0]));
    const padMat = glow(pad, 1.6);
    for (let i = 0; i < 16; i++) g.add(cbox(0.1, 0.03, 0.1, i % 5 === 0 ? glow(0xf5c04a, 1.6) : padMat, [-w / 2 + 0.3 + (i % 8) * 0.14, 0.85, 0.15 + Math.floor(i / 8) * 0.14], { cast: false }));
    for (let i = 0; i < 12; i++) g.add(cbox(0.03, 0.03, 0.2, 0xd8d8d8, [0.2 + i * 0.08, 0.85, 0.1 + 0.08 * Math.sin(i)], { cast: false }));
    return { root: g, padMat };
  };
  const micStand = () => group(box(0.04, 1.5, 0.04, 0x1d1d1f), box(0.4, 0.03, 0.4, 0x1d1d1f), cbox(0.07, 0.14, 0.07, 0x3a3a40, [0, 1.58, 0.03]));

  // Schallwellen-Ringe: wandern vom Ursprung nach außen (s = Zeit seit Auslösung, periodisch neu)
  const soundRings = ({ color = 0xff7ad9, count = 4, maxR = 6, period = 0.9, life = 1.6, tube = 0.04 } = {}) => {
    const root = group();
    const rings = Array.from({ length: count }, () => {
      const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
      const r = new THREE.Mesh(new THREE.TorusGeometry(1, tube, 6, 48), m);
      root.add(r);
      return r;
    });
    return {
      root,
      update(s, k = 1) {
        rings.forEach((r, i) => {
          const a = s - i * period * 0.25;
          const ph = a < 0 ? -1 : (a % period) / life;
          const on = a >= 0 && ph < 1 && k > 0.01;
          r.visible = on;
          if (!on) return;
          r.scale.setScalar(0.2 + maxR * ph);
          r.material.opacity = 0.85 * (1 - ph) * k;
        });
      },
    };
  };

  // Notensymbol (schwebende Musiknote, leuchtend)
  const note = ({ color = 0xf5c04a, s = 0.4 } = {}) => {
    const e = glow(color, 2.2);
    return group(cbox(0.22 * s, 0.16 * s, 0.08 * s, e, [0, 0, 0]), cbox(0.04 * s, 0.6 * s, 0.04 * s, e, [0.1 * s, 0.3 * s, 0]), cbox(0.18 * s, 0.05 * s, 0.04 * s, e, [0.18 * s, 0.56 * s, 0]));
  };

  return { portal, pitch, goal, runTrack, hurdle, ball, floodlight, scoreboard, gridFloor, floatPlatform, holoScreen, pickup, holoGiant, gamepad, ledWall, stage, speaker, mixingDesk, micStand, soundRings, note };
}
