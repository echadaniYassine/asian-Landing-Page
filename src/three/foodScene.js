import {
  AdditiveBlending,
  AmbientLight,
  BufferAttribute,
  BufferGeometry,
  CapsuleGeometry,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  Fog,
  Group,
  InstancedMesh,
  MathUtils,
  MeshStandardMaterial,
  NormalBlending,
  Object3D,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  Scene,
  Shape,
  ShapeGeometry,
  Sprite,
  SpriteMaterial,
  Vector3,
  WebGLRenderer,
} from 'three';
import { dotTexture, fishTexture, glowTexture, noriTexture, riceTexture } from './textures';

/*
  A slow "kaiten" turntable of sushi and ingredients behind the whole page.
  As you scroll, the camera moves to a new shot for each section, like the galaxy
  in the portfolio. Every food type is one instanced mesh (one draw call).
*/

// One camera shot per section, in page order, plus the end of the page.
const SECTION_IDS = ['top', 'story', 'menu', 'visit'];
const POS = [
  [2, 5, 24], // hero: wide, slightly above
  [-15, 4, 13], // story: drift to the left
  [9, 1.5, 9], // menu: low and close to the turntable
  [0, 19, 9], // visit: top-down
  [0, 11, 32], // end: pull back
];
// Looking to one side moves the food to the other side of the screen, away from the text.
const LOOK = [
  [-6, 0, 0], // hero text is on the left, food drifts right
  [6, 0, 2], // story text is on the right, food drifts left
  [2, 0, -2],
  [-6, 0, 0], // visit details are on the left
  [0, 0, 0],
];

const UP = new Vector3(0, 1, 0);
const FILLINGS = ['#f2784b', '#e04f3c', '#8bc34a', '#f6c344'];
const FISH = ['#f28a5b', '#e8643f', '#c9302c', '#f5a37c'];

function petalGeometry() {
  const s = new Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(-0.5, 0.3, -0.45, 1, 0, 1.15);
  s.bezierCurveTo(0.45, 1, 0.5, 0.3, 0, 0);
  const g = new ShapeGeometry(s, 6);
  g.translate(0, -0.55, 0);
  return g;
}

function readTheme() {
  const css = getComputedStyle(document.documentElement);
  const get = (n, f) => new Color(css.getPropertyValue(n).trim() || f);
  return {
    dark: document.documentElement.dataset.theme !== 'light',
    bg: get('--at-bg', '#120f0d'),
    accent: get('--at-accent', '#b8322a'),
    gold: get('--at-accent-2', '#d9a54a'),
  };
}

export function createFoodScene(canvas, { lite = false, onReady } = {}) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: !lite, powerPreference: lite ? 'low-power' : 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, lite ? 1 : 1.5));

  const scene = new Scene();
  const camera = new PerspectiveCamera(50, 1, 0.1, 120);

  const ambient = new AmbientLight('#fff4e6', 1.4);
  const key = new DirectionalLight('#ffe2b8', 2.2);
  key.position.set(6, 10, 8);
  const rim = new DirectionalLight('#ff9a6b', 0.8);
  rim.position.set(-8, -2, -6);
  scene.add(ambient, key, rim);

  const disposables = [];
  const track = (x) => {
    disposables.push(x);
    return x;
  };

  // ---------- Materials ----------
  const rice = track(new MeshStandardMaterial({ map: track(riceTexture()), roughness: 0.95 }));
  const nori = track(new MeshStandardMaterial({ map: track(noriTexture()), roughness: 0.6, metalness: 0.05 }));
  const filling = track(new MeshStandardMaterial({ roughness: 0.55 }));
  const fish = track(new MeshStandardMaterial({ map: track(fishTexture()), roughness: 0.35 }));
  const edamame = track(new MeshStandardMaterial({ color: '#7fb241', roughness: 0.55 }));
  const wood = track(new MeshStandardMaterial({ color: '#c48a4f', roughness: 0.7 }));
  const ginger = track(new MeshStandardMaterial({ color: '#f3b3a2', roughness: 0.5, transparent: true, opacity: 0.9, side: DoubleSide }));

  // ---------- Geometries ----------
  const geo = {
    makiRice: track(new CylinderGeometry(0.46, 0.46, 0.56, 28)),
    makiNori: track(new CylinderGeometry(0.5, 0.5, 0.55, 28, 1, true)),
    makiFill: track(new CylinderGeometry(0.17, 0.17, 0.57, 12)),
    nigiriRice: track(new CapsuleGeometry(0.27, 0.55, 6, 14)),
    nigiriFish: track(new CapsuleGeometry(0.24, 0.75, 6, 14)),
    pod: track(new CapsuleGeometry(0.11, 0.42, 4, 10)),
    stick: track(new CylinderGeometry(0.028, 0.05, 3.4, 8)),
    petal: track(petalGeometry()),
  };
  geo.nigiriRice.rotateZ(Math.PI / 2).scale(1, 0.72, 0.9);
  geo.nigiriFish.rotateZ(Math.PI / 2).scale(1, 0.32, 1.25).translate(0, 0.28, 0);

  // ---------- Place items on the turntable ----------
  const counts = lite ? { maki: 10, nigiri: 7, pod: 6, chop: 2, ginger: 5 } : { maki: 22, nigiri: 16, pod: 14, chop: 4, ginger: 12 };
  const items = [];
  Object.entries(counts).forEach(([type, n]) => {
    for (let i = 0; i < n; i++) {
      const r = MathUtils.randFloat(3.5, 14);
      items.push({
        type,
        r,
        a: Math.random() * Math.PI * 2,
        y: MathUtils.randFloatSpread(5) * (1 - r / 18), // flatter towards the edge, like a plate
        rx: Math.random() * Math.PI * 2,
        ry: Math.random() * Math.PI * 2,
        rz: Math.random() * Math.PI * 2,
        spin: MathUtils.randFloat(0.15, 0.5) * (Math.random() < 0.5 ? -1 : 1),
        bob: Math.random() * Math.PI * 2,
        scale: (type === 'ginger' ? 0.45 : 1) * MathUtils.randFloat(0.85, 1.25),
      });
    }
  });
  const byType = (t) => items.filter((it) => it.type === t);

  const table = new Group();
  scene.add(table);

  function instanced(geometry, material, count) {
    const m = new InstancedMesh(geometry, material, count);
    m.frustumCulled = false;
    table.add(m);
    return m;
  }
  const maki = byType('maki');
  const nigiri = byType('nigiri');
  const pods = byType('pod');
  const gingers = byType('ginger');
  const chops = byType('chop');
  const meshes = [
    { list: maki, mesh: instanced(geo.makiRice, rice, maki.length) },
    { list: maki, mesh: instanced(geo.makiNori, nori, maki.length) },
    { list: maki, mesh: instanced(geo.makiFill, filling, maki.length) },
    { list: nigiri, mesh: instanced(geo.nigiriRice, rice, nigiri.length) },
    { list: nigiri, mesh: instanced(geo.nigiriFish, fish, nigiri.length) },
    { list: pods, mesh: instanced(geo.pod, edamame, pods.length) },
    { list: gingers, mesh: instanced(geo.petal, ginger, gingers.length) },
  ];
  const tint = new Color();
  maki.forEach((_, i) => meshes[2].mesh.setColorAt(i, tint.set(FILLINGS[i % FILLINGS.length])));
  nigiri.forEach((_, i) => meshes[4].mesh.setColorAt(i, tint.set(FISH[i % FISH.length])));
  const chopMesh = instanced(geo.stick, wood, chops.length * 2); // chopsticks come in pairs

  // ---------- Sesame seeds (the "stars") ----------
  const seedCount = lite ? 700 : 1800;
  const pos = new Float32Array(seedCount * 3);
  const col = new Float32Array(seedCount * 3);
  const cream = new Color('#f1e6cf');
  const black = new Color('#2a2420');
  for (let i = 0; i < seedCount; i++) {
    const r = 6 + Math.pow(Math.random(), 0.7) * 34;
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(2 * Math.random() - 1);
    pos.set([r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph) * 0.6, r * Math.sin(ph) * Math.sin(th)], i * 3);
    const c = Math.random() < 0.7 ? cream : black;
    col.set([c.r, c.g, c.b], i * 3);
  }
  const seedGeo = track(new BufferGeometry());
  seedGeo.setAttribute('position', new BufferAttribute(pos, 3));
  seedGeo.setAttribute('color', new BufferAttribute(col, 3));
  const seedMat = track(
    new PointsMaterial({ map: track(dotTexture()), size: lite ? 0.16 : 0.12, vertexColors: true, transparent: true, depthWrite: false, opacity: 0.85 })
  );
  const seeds = new Points(seedGeo, seedMat);
  scene.add(seeds);

  // ---------- Warm lantern glows ----------
  const glowTex = track(glowTexture());
  const glows = [
    { p: [0, 0, 0], s: 16, o: 0.35, c: 'gold' },
    { p: [-9, 2, -6], s: 12, o: 0.22, c: 'accent' },
    { p: [8, -1, 5], s: 9, o: 0.18, c: 'accent' },
  ].map((d) => {
    const sprite = new Sprite(track(new SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, opacity: d.o })));
    sprite.position.set(...d.p);
    sprite.scale.set(d.s, d.s, 1);
    sprite.userData = d;
    scene.add(sprite);
    return sprite;
  });

  // ---------- Theme ----------
  function applyTheme() {
    const t = readTheme();
    scene.fog = new Fog(t.bg, 12, 46);
    ambient.intensity = t.dark ? 1.3 : 2.1;
    seedMat.opacity = t.dark ? 0.85 : 0.6;
    glows.forEach((s) => {
      s.material.color.copy(t[s.userData.c]);
      s.material.blending = t.dark ? AdditiveBlending : NormalBlending;
      s.material.opacity = s.userData.o * (t.dark ? 1 : 0.45);
      s.material.needsUpdate = true;
    });
  }
  applyTheme();
  const mo = new MutationObserver(applyTheme);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  // ---------- Camera path ----------
  const posCurve = new CatmullRomCurve3(POS.map((p) => new Vector3(...p)));
  const lookCurve = new CatmullRomCurve3(LOOK.map((p) => new Vector3(...p)));
  const camPos = new Vector3();
  const camLook = new Vector3();
  let u = 0;
  let starts = [0, 1, 2, 3, 4];
  let lastMeasure = -1e9;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const onPointer = (e) => {
    pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ty = -((e.clientY / window.innerHeight) * 2 - 1);
  };
  window.addEventListener('pointermove', onPointer, { passive: true });

  function measure() {
    const y = window.scrollY;
    const vh = window.innerHeight;
    const s = SECTION_IDS.map((id) => {
      const el = document.getElementById(id);
      return el ? Math.max(0, el.getBoundingClientRect().top + y - vh * 0.5) : 0;
    });
    s.push(Math.max(document.documentElement.scrollHeight - vh, s[s.length - 1] + 1));
    starts = s;
  }

  // ---------- Size ----------
  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  // ---------- Loop ----------
  const dummy = new Object3D();
  const stick = new Object3D();
  let time = 0;
  let last = performance.now();
  let frame = 0;
  let running = true;
  let frames = 0;

  const world = new Vector3();
  function place(it, t) {
    dummy.position.set(Math.cos(it.a) * it.r, it.y + Math.sin(t * 0.8 + it.bob) * 0.25, Math.sin(it.a) * it.r);
    dummy.rotation.set(it.rx + t * it.spin * 0.6, it.ry + t * it.spin, it.rz);
    // Items shrink away when the camera gets close, so they never block the text.
    world.copy(dummy.position).applyAxisAngle(UP, table.rotation.y);
    const near = MathUtils.smoothstep(world.distanceTo(camera.position), 5, 11);
    dummy.scale.setScalar(it.scale * near);
    dummy.updateMatrix();
  }

  function tick(now) {
    frame = 0;
    if (!running) return;
    const dt = MathUtils.clamp((now - last) / 1000, 0, 0.05); // rAF time can be slightly before `last`
    last = now;
    time += dt;

    // Turntable and items
    table.rotation.y += dt * 0.05;
    seeds.rotation.y -= dt * 0.01;
    for (const { list, mesh } of meshes) {
      list.forEach((it, i) => {
        place(it, time);
        mesh.setMatrixAt(i, dummy.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    }
    chops.forEach((it, i) => {
      place(it, time);
      [-0.09, 0.09].forEach((off, k) => {
        stick.position.set(off, 0, 0);
        stick.rotation.set(0, 0, off * 0.6);
        stick.updateMatrix();
        stick.matrix.premultiply(dummy.matrix);
        chopMesh.setMatrixAt(i * 2 + k, stick.matrix);
      });
    });
    chopMesh.instanceMatrix.needsUpdate = true;

    // Camera follows the page
    if (now - lastMeasure > 250) {
      lastMeasure = now;
      measure();
    }
    const y = window.scrollY;
    let i = 0;
    for (let k = 0; k < SECTION_IDS.length; k++) if (y >= starts[k]) i = k;
    const f = MathUtils.clamp((y - starts[i]) / (starts[i + 1] - starts[i] || 1), 0, 1);
    u = MathUtils.clamp(MathUtils.damp(u, (i + f) / SECTION_IDS.length, 3, dt), 0, 1);
    posCurve.getPoint(u, camPos);
    lookCurve.getPoint(u, camLook);

    pointer.x = MathUtils.damp(pointer.x, pointer.tx, 3, dt);
    pointer.y = MathUtils.damp(pointer.y, pointer.ty, 3, dt);
    camPos.x += pointer.x * 1.4;
    camPos.y += pointer.y * 0.9;
    if (camera.aspect < 1) {
      camPos.multiplyScalar(1 + (1 - camera.aspect) * 0.5); // phones: pull back so food doesn't cover text
      camLook.x *= 0.25;
    }
    camera.position.copy(camPos);
    camera.lookAt(camLook);

    renderer.render(scene, camera);
    frames += 1;
    if (frames === 3) onReady?.();
    frame = requestAnimationFrame(tick);
  }

  const onVisibility = () => {
    running = !document.hidden;
    if (running && !frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  };
  document.addEventListener('visibilitychange', onVisibility);
  frame = requestAnimationFrame(tick);

  return () => {
    running = false;
    cancelAnimationFrame(frame);
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('pointermove', onPointer);
    ro.disconnect();
    mo.disconnect();
    disposables.forEach((d) => d.dispose());
    renderer.dispose();
  };
}
