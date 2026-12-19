import {
  ACESFilmicToneMapping,
  AmbientLight,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  Euler,
  Group,
  InstancedMesh,
  MathUtils,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
  PMREMGenerator,
  PlaneGeometry,
  Points,
  PointsMaterial,
  Quaternion,
  RepeatWrapping,
  Scene,
  Shape,
  ShapeGeometry,
  SphereGeometry,
  Vector3,
  WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  avocadoTexture,
  cucumberTexture,
  dotTexture,
  glowTexture,
  noriTexture,
  petalTexture,
  riceTextures,
  salmonTexture,
  woodTextures,
} from './textures';

/*
  "From the counter": one sushi roll is made while you scroll down the page.

  The page marks a few empty slots with data-scene-anchor="0..3". The roll travels
  from slot to slot and each slot is one step of the recipe:
    0 hero      ingredients hover over a sheet of nori and rice on a bamboo mat
    1 story     sesame falls, the fillings drop and the mat rolls the maki
    2 craft     a knife cuts the roll and the six pieces turn to show their centre
    3 closing   the pieces are plated on a wooden board with wasabi and ginger
  Between slots the roll flies to the next one, and it shrinks away when no slot is visible.
*/

const W = 3; // roll length (along x)
const L = 3; // sheet length (rolling direction, along z)
const R0 = 0.36; // outer radius of the finished roll
const TH = 0.07; // thickness of one wrap
const PIECES = 6;

const smooth = (x, a, b) => MathUtils.smoothstep(x, a, b);
const lerp = MathUtils.lerp;

/** Position of a point of the sheet while it is being rolled. */
function curl(s, c, inset, out) {
  if (s >= c) {
    out.y = inset;
    out.z = L / 2 - s;
    return out;
  }
  const phi = (c - s) / R0;
  const r = R0 - (TH * phi) / (Math.PI * 2) - inset;
  out.y = R0 - r * Math.cos(phi);
  out.z = L / 2 - (c - r * Math.sin(phi));
  return out;
}

/** A flat sheet whose vertices remember their (x, s) so it can be rolled every frame. */
function sheet(sStart, sEnd, segments) {
  const g = new PlaneGeometry(W, sEnd - sStart, 1, segments);
  const pos = g.attributes.position;
  const coords = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    coords[i * 2] = pos.getX(i);
    coords[i * 2 + 1] = sStart + ((sEnd - sStart) / 2 - pos.getY(i));
  }
  g.userData.coords = coords;
  return g;
}

function petalGeometry({ notch = false, cup = 0 } = {}) {
  const s = new Shape();
  s.moveTo(0, 0);
  if (notch) {
    // sakura petal: round with a small notch at the tip
    s.bezierCurveTo(-0.55, 0.25, -0.55, 0.95, -0.14, 1.12);
    s.lineTo(0, 1.0);
    s.lineTo(0.14, 1.12);
    s.bezierCurveTo(0.55, 0.95, 0.55, 0.25, 0, 0);
  } else {
    s.bezierCurveTo(-0.5, 0.3, -0.45, 1, 0, 1.15);
    s.bezierCurveTo(0.45, 1, 0.5, 0.3, 0, 0);
  }
  const g = new ShapeGeometry(s, 8);
  if (cup) {
    // curl the sides up a little so it catches the light like a real petal
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setZ(i, cup * pos.getX(i) * pos.getX(i) - cup * 0.15 * pos.getY(i));
    g.computeVertexNormals();
  }
  g.rotateX(-Math.PI / 2);
  return g;
}

/** Push vertices in and out a little so shapes look hand made, not machined. */
function roughen(geo, amount, seed = 1) {
  const pos = geo.attributes.position;
  const n = (x, y, z) => {
    const h = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719 + seed) * 43758.5453;
    return (h - Math.floor(h)) * 2 - 1;
  };
  const v = new Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const k = 1 + n(Math.round(v.x * 40), Math.round(v.y * 40), Math.round(v.z * 40)) * amount;
    pos.setXYZ(i, v.x * k, v.y, v.z * k);
  }
  geo.computeVertexNormals();
  return geo;
}

export function createSushiScene(canvas, { lite = false, onReady } = {}) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: lite ? 'low-power' : 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, lite ? 1.25 : 1.75));
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;

  const scene = new Scene();
  // Soft studio reflections: makes the fish, nori and knife look like real materials.
  const pmrem = new PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.55;
  pmrem.dispose();
  const camera = new PerspectiveCamera(35, 1, 0.1, 60);
  camera.position.set(0, 0, 12);
  const ambient = new AmbientLight('#fff1e0', 0.35);
  const key = new DirectionalLight('#fff0dc', 2.2);
  key.position.set(3, 9, 5);
  const rim = new DirectionalLight('#ffc9a0', 1.2);
  rim.position.set(-6, 3, -5);
  scene.add(ambient, key, rim);

  const disposables = [envRT];
  const keep = (x) => {
    disposables.push(x);
    return x;
  };

  // ---------- Materials ----------
  const riceTex = riceTextures(lite ? 128 : 256);
  [riceTex.map, riceTex.bump].forEach((t) => keep(t).repeat.set(3, 3));
  const rice = keep(new MeshStandardMaterial({ map: riceTex.map, bumpMap: riceTex.bump, bumpScale: 2.5, roughness: 0.72, side: DoubleSide }));
  const noriMap = keep(noriTexture());
  noriMap.repeat.set(2, 1);
  const nori = keep(
    new MeshPhysicalMaterial({ map: noriMap, bumpMap: noriMap, bumpScale: 1.2, roughness: 0.5, sheen: 0.3, sheenColor: '#30472c', sheenRoughness: 0.5, envMapIntensity: 0.35, side: DoubleSide }),
  );
  const bambooTex = woodTextures('#d2b072');
  const bamboo = keep(new MeshStandardMaterial({ map: keep(bambooTex.map), bumpMap: keep(bambooTex.bump), bumpScale: 1.5, roughness: 0.55, transparent: true }));
  const salmon = keep(new MeshPhysicalMaterial({ map: keep(salmonTexture()), roughness: 0.35, clearcoat: 0.5, clearcoatRoughness: 0.35 }));
  const avocado = keep(new MeshStandardMaterial({ map: keep(avocadoTexture()), roughness: 0.45 }));
  const cucumber = keep(new MeshStandardMaterial({ map: keep(cucumberTexture()), roughness: 0.4 }));
  const FILLINGS = [salmon, avocado, cucumber];
  const steel = keep(new MeshStandardMaterial({ color: '#e4e7ea', metalness: 1, roughness: 0.18 }));
  const handle = keep(new MeshStandardMaterial({ color: '#2a1d16', roughness: 0.55 }));
  const boardTex = woodTextures('#8f5a30');
  [boardTex.map, boardTex.bump].forEach((t) => keep(t).repeat.set(1, 1.5));
  const wood = keep(new MeshStandardMaterial({ map: boardTex.map, bumpMap: boardTex.bump, bumpScale: 2, roughness: 0.62 }));
  const stickTex = woodTextures('#c9a173');
  keep(stickTex.bump);
  const stickWood = keep(new MeshStandardMaterial({ map: keep(stickTex.map), roughness: 0.5 }));
  const wasabi = keep(new MeshStandardMaterial({ color: '#8fae3a', roughness: 0.9, bumpMap: riceTex.bump, bumpScale: 1 }));
  const ginger = keep(
    new MeshPhysicalMaterial({ color: '#f4c2ae', roughness: 0.28, clearcoat: 0.6, transparent: true, opacity: 0.88, side: DoubleSide }),
  );
  const shadowMat = keep(new MeshBasicMaterial({ map: keep(glowTexture()), color: '#000000', transparent: true, opacity: 0.3, depthWrite: false }));

  // ---------- Scene graph: root (slot position) > tilt (pointer) > content ----------
  const root = new Group();
  const tilt = new Group();
  const content = new Group();
  root.add(tilt);
  tilt.add(content);
  scene.add(root);

  const shadow = new Mesh(keep(new PlaneGeometry(5.2, 3.4)), shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -0.6;
  tilt.add(shadow);

  // ---------- Stage 1: sheet, mat, fillings, sesame ----------
  const segs = lite ? 60 : 110;
  const noriGeo = keep(sheet(0, L, segs));
  const riceGeo = keep(sheet(0, L * 0.8, Math.round(segs * 0.8)));
  const noriMesh = new Mesh(noriGeo, nori);
  const riceMesh = new Mesh(riceGeo, rice);
  const rollGroup = new Group();
  rollGroup.add(noriMesh, riceMesh);
  content.add(rollGroup);

  const SLATS = lite ? 18 : 26;
  const slatGeo = keep(new CylinderGeometry(0.038, 0.038, W * 1.1, 10));
  slatGeo.rotateZ(Math.PI / 2);
  const slats = new InstancedMesh(slatGeo, bamboo, SLATS);
  const slatTint = new Color();
  for (let i = 0; i < SLATS; i++) slats.setColorAt(i, slatTint.setHSL(0.11 + Math.random() * 0.02, 0.35, 0.78 + Math.random() * 0.18));
  rollGroup.add(slats);

  const fillGeo = keep(new CylinderGeometry(1, 1, W * 0.96, 24));
  fillGeo.rotateZ(Math.PI / 2);
  const fills = [
    { s: 0.5, r: 0.12, hover: [0, 1.4, 0.2] },
    { s: 0.72, r: 0.1, hover: [0.2, 1.9, -0.2] },
    { s: 0.92, r: 0.085, hover: [-0.2, 1.65, 0.5] },
  ].map((f, i) => {
    const m = new Mesh(fillGeo, FILLINGS[i]);
    m.scale.set(1, f.r, f.r);
    rollGroup.add(m);
    return { ...f, mesh: m };
  });

  const SEEDS = lite ? 80 : 160;
  const seedXS = new Float32Array(SEEDS * 3); // x, s, delay
  for (let i = 0; i < SEEDS; i++) seedXS.set([MathUtils.randFloatSpread(W * 0.9), Math.random() * L * 0.78, Math.random()], i * 3);
  const seedGeo = keep(new BufferGeometry());
  seedGeo.setAttribute('position', new BufferAttribute(new Float32Array(SEEDS * 3), 3));
  const seedColors = new Float32Array(SEEDS * 3);
  for (let i = 0; i < SEEDS; i++) {
    const c = new Color(i % 3 === 0 ? '#2b2420' : '#f3e7cc');
    seedColors.set([c.r, c.g, c.b], i * 3);
  }
  seedGeo.setAttribute('color', new BufferAttribute(seedColors, 3));
  const seeds = new Points(seedGeo, keep(new PointsMaterial({ map: keep(dotTexture()), size: 0.06, vertexColors: true, transparent: true, depthWrite: false })));
  rollGroup.add(seeds);

  // ---------- Stage 2: knife and pieces ----------
  const knife = new Group();
  const blade = new Mesh(keep(new BoxGeometry(0.02, 1.1, 1.7)), steel);
  const grip = new Mesh(keep(new BoxGeometry(0.06, 0.22, 0.75)), handle);
  grip.position.set(0, 0.45, -1.2);
  knife.add(blade, grip);
  content.add(knife);

  const pieceRice = keep(roughen(new CylinderGeometry(R0 - 0.025, R0 - 0.025, W / PIECES - 0.04, 40, 2), 0.04, 3));
  const pieceNori = keep(new CylinderGeometry(R0, R0, W / PIECES - 0.05, 40, 1, true));
  const pieceFill = keep(roughen(new CylinderGeometry(1, 1, W / PIECES - 0.035, 18), 0.08, 7));
  const pieces = new Group();
  const riceIM = new InstancedMesh(pieceRice, rice, PIECES);
  const noriIM = new InstancedMesh(pieceNori, nori, PIECES);
  const fillIMs = FILLINGS.map((mat) => new InstancedMesh(pieceFill, mat, PIECES));
  [riceIM, noriIM, ...fillIMs].forEach((m) => {
    m.frustumCulled = false;
    pieces.add(m);
  });
  // each piece is cut by hand: a slightly different size and turn
  const pieceJitter = Array.from({ length: PIECES }, () => ({ s: 0.97 + Math.random() * 0.06, r: Math.random() * Math.PI * 2 }));
  const qSpin = new Quaternion();
  const AXIS_Y = new Vector3(0, 1, 0);
  const FILL_OFFSETS = [0, 1, 2].map((k) => {
    const a = (k / 3) * Math.PI * 2 + 0.4;
    return new Matrix4().compose(new Vector3(Math.cos(a) * 0.115, 0, Math.sin(a) * 0.115), new Quaternion(), new Vector3(0.11 - k * 0.012, 1, 0.11 - k * 0.012));
  });
  content.add(pieces);

  // ---------- Stage 3: the plate ----------
  const plate = new Group();
  const board = new Mesh(keep(new BoxGeometry(3.4, 0.16, 1.9)), wood);
  const feet = [-1.2, 1.2].map((x) => {
    const f = new Mesh(keep(new BoxGeometry(0.2, 0.22, 1.7)), wood);
    f.position.set(x, -0.18, 0);
    return f;
  });
  const wasabiBlob = new Mesh(keep(roughen(new SphereGeometry(0.2, 28, 20), 0.12, 5)), wasabi);
  wasabiBlob.scale.set(1, 0.65, 1.1);
  wasabiBlob.position.set(1.35, 0.17, 0.55);
  const gingerGroup = new Group();
  const petal = keep(petalGeometry());
  for (let i = 0; i < 4; i++) {
    const p = new Mesh(petal, ginger);
    p.scale.setScalar(0.32);
    p.position.set(-1.35 + i * 0.04, 0.1 + i * 0.03, 0.45 - i * 0.05);
    p.rotation.set(0.25 * i, i * 0.9, 0.15);
    gingerGroup.add(p);
  }
  const chopsticks = new Group();
  const stickGeo = keep(new CylinderGeometry(0.022, 0.042, 3.2, 12));
  [-0.07, 0.07].forEach((off) => {
    const st = new Mesh(stickGeo, stickWood);
    st.rotation.set(0, 0, Math.PI / 2 + off);
    st.position.set(0, off * 2, 0);
    chopsticks.add(st);
  });
  plate.add(board, ...feet, wasabiBlob, gingerGroup);
  plate.position.y = -0.55;
  content.add(plate, chopsticks);

  // ---------- Sakura petals drifting across the whole page ----------
  // They live in the scene, not in the roll, so they keep falling while the roll travels.
  const PETALS = lite ? 14 : 30;
  const petalMat = keep(
    new MeshBasicMaterial({ map: keep(petalTexture()), transparent: true, opacity: 0.42, side: DoubleSide, depthWrite: false, toneMapped: false }),
  );
  const petalsIM = new InstancedMesh(keep(petalGeometry({ notch: true, cup: 0.35 })), petalMat, PETALS);
  petalsIM.frustumCulled = false;
  petalsIM.renderOrder = 2;
  scene.add(petalsIM);
  const petalState = Array.from({ length: PETALS }, () => ({
    x: Math.random(),
    y: Math.random(),
    z: MathUtils.randFloat(-3, 3),
    size: MathUtils.randFloat(0.14, 0.24),
    fall: MathUtils.randFloat(0.18, 0.35),
    sway: MathUtils.randFloat(0.3, 0.8),
    phase: Math.random() * Math.PI * 2,
    spin: new Vector3(MathUtils.randFloatSpread(1.6), MathUtils.randFloatSpread(1.2), MathUtils.randFloatSpread(1.6)),
    tone: Math.floor(Math.random() * 3),
  }));
  const petalEuler = new Euler();
  let lastScroll = window.scrollY;

  function updatePetals(t, dt) {
    const scrollDelta = window.scrollY - lastScroll;
    lastScroll = window.scrollY;
    for (let i = 0; i < PETALS; i++) {
      const p = petalState[i];
      const depth = camera.position.z - p.z;
      const viewH = 2 * depth * Math.tan(MathUtils.degToRad(camera.fov / 2));
      const viewW = viewH * camera.aspect;
      // falling, plus a little push from scrolling so they feel part of the page
      p.y += (p.fall * dt) / viewH * 2 + (scrollDelta / window.innerHeight) * 0.25;
      if (p.y > 1.08) {
        p.y -= 1.16;
        p.x = Math.random();
      } else if (p.y < -0.08) p.y += 1.16;
      const wx = (p.x - 0.5) * viewW * 1.05 + Math.sin(t * p.sway + p.phase) * 0.35;
      const wy = (0.5 - p.y) * viewH;
      dummy.position.set(wx, wy, p.z);
      petalEuler.set(p.phase + t * p.spin.x, t * p.spin.y, p.phase * 0.5 + t * p.spin.z);
      dummy.quaternion.setFromEuler(petalEuler);
      dummy.scale.setScalar(p.size * (depth / 12));
      dummy.updateMatrix();
      petalsIM.setMatrixAt(i, dummy.matrix);
    }
    petalsIM.instanceMatrix.needsUpdate = true;
  }

  // ---------- Theme ----------
  const petalTone = new Color();
  function applyTheme() {
    const root = document.documentElement;
    const dark = root.dataset.theme !== 'light';
    renderer.toneMappingExposure = dark ? 1.0 : 1.12;
    ambient.intensity = dark ? 0.3 : 0.5;
    shadowMat.opacity = dark ? 0.45 : 0.22;
    // petals take the site colours: accent red, gold and a soft blossom pink
    const css = getComputedStyle(root);
    const tones = [css.getPropertyValue('--at-accent').trim() || '#b3302a', css.getPropertyValue('--at-accent-2').trim() || '#d9a54a', dark ? '#f2c9cf' : '#e9a7b1'];
    petalMat.opacity = dark ? 0.45 : 0.5;
    for (let i = 0; i < PETALS; i++) petalsIM.setColorAt(i, petalTone.set(tones[petalState[i].tone]));
    if (petalsIM.instanceColor) petalsIM.instanceColor.needsUpdate = true;
  }
  applyTheme();
  const mo = new MutationObserver(applyTheme);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  // ---------- Page slots ----------
  let anchors = [];
  const findAnchors = () => {
    anchors = [...document.querySelectorAll('[data-scene-anchor]')].sort((a, b) => a.dataset.sceneAnchor - b.dataset.sceneAnchor);
  };
  findAnchors();

  const target = { x: 0, y: 0, s: 0 };
  let S = 0;
  function readPage() {
    const vh = window.innerHeight;
    const vw = window.innerWidth;
    const worldH = 2 * camera.position.z * Math.tan(MathUtils.degToRad(camera.fov / 2));
    const f = worldH / vh;
    let best = null;
    let stage = 0;
    anchors.forEach((el, k) => {
      const r = el.getBoundingClientRect();
      const p = k === 0 ? MathUtils.clamp(window.scrollY / (vh * 0.8), 0, 1) : MathUtils.clamp((vh - r.top) / (vh + r.height), 0, 1);
      if (p > 0) stage = Math.max(stage, k + p);
      const visible = Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0)) / Math.min(r.height, vh);
      if (!best || visible > best.visible) best = { visible, r };
    });
    S = stage;
    if (!best || best.visible < 0.08) {
      target.s = 0;
      return;
    }
    const { r } = best;
    target.x = (r.left + r.width / 2 - vw / 2) * f;
    target.y = -(r.top + r.height / 2 - vh / 2) * f;
    target.s = (Math.min(r.width, r.height * 1.25) * f) / 5;
  }

  // ---------- Size ----------
  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    findAnchors();
  }
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const onPointer = (e) => {
    pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
  };
  window.addEventListener('pointermove', onPointer, { passive: true });

  // ---------- Per-frame update ----------
  const v = { y: 0, z: 0 };
  const dummy = new Object3D();
  const m4 = new Matrix4();
  const qLog = new Quaternion().setFromEuler(new Euler(0, 0, Math.PI / 2));
  const qFace = new Quaternion().setFromEuler(new Euler(Math.PI / 2, 0, 0));
  const qStand = new Quaternion();
  const q = new Quaternion();
  let shown = 0;

  function rollSheet(geo, c, inset) {
    const pos = geo.attributes.position;
    const co = geo.userData.coords;
    for (let i = 0; i < pos.count; i++) {
      curl(co[i * 2 + 1], c, inset, v);
      pos.setXYZ(i, co[i * 2], v.y, v.z);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  }

  function update(t, dt) {
    // Recipe progress
    const drop = smooth(S, 0.15, 0.5);
    const sesame = S;
    const roll = smooth(S, 1.15, 1.55);
    const c = L * roll;
    const matC = c * (1 - smooth(S, 1.6, 1.75));
    const matFade = 1 - smooth(S, 1.72, 1.85);
    const cutT = MathUtils.clamp((S - 2.15) / 0.2, 0, 1);
    const sliced = S >= 2.35;
    const spread = smooth(S, 2.35, 2.5);
    const plated = smooth(S, 3.1, 3.38);
    const garnish = smooth(S, 3.3, 3.45);
    const sticks = smooth(S, 3.35, 3.5);

    // Bring the rolled log to the centre
    content.position.set(0, -R0 * roll + 0.1, (L / 2) * roll);

    // Sheet, rice and mat
    rollGroup.visible = !sliced;
    if (!sliced) {
      rollSheet(noriGeo, c, 0);
      rollSheet(riceGeo, c, 0.04);
      for (let i = 0; i < SLATS; i++) {
        const s = (i / (SLATS - 1)) * L;
        curl(s, matC, -0.06, v);
        dummy.position.set(0, v.y - 0.04 * (1 - matFade), v.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(Math.max(matFade, 0.001));
        dummy.updateMatrix();
        slats.setMatrixAt(i, dummy.matrix);
      }
      slats.instanceMatrix.needsUpdate = true;
      bamboo.opacity = matFade;

      fills.forEach((f, i) => {
        curl(f.s, c, 0.04 + f.r, v);
        const bob = Math.sin(t * 1.4 + i) * 0.08 * (1 - drop);
        f.mesh.position.set(lerp(f.hover[0], 0, drop), lerp(f.hover[1], v.y, drop) + bob, lerp(f.hover[2] + v.z, v.z, drop));
        f.mesh.rotation.x = (1 - drop) * Math.sin(t * 0.7 + i) * 0.4;
      });

      const sp = seedGeo.attributes.position;
      for (let i = 0; i < SEEDS; i++) {
        const x = seedXS[i * 3];
        const s = seedXS[i * 3 + 1];
        const delay = seedXS[i * 3 + 2];
        const fall = smooth(sesame, 0.03 + delay * 0.2, 0.18 + delay * 0.2);
        curl(s, c, 0.06, v);
        sp.setXYZ(i, x, v.y + (1 - fall) * 2.2, v.z);
      }
      sp.needsUpdate = true;
      seeds.material.opacity = smooth(sesame, 0.03, 0.15);
    }

    // Knife
    knife.visible = S > 2.12 && S < 2.38;
    if (knife.visible) {
      const j = Math.min(PIECES - 2, Math.floor(cutT * (PIECES - 1)));
      const f = cutT * (PIECES - 1) - j;
      knife.position.set(-W / 2 + ((j + 1) * W) / PIECES, 0.15 + (1 - Math.sin(f * Math.PI)) * 1.1, 0);
    }

    // Pieces
    pieces.visible = sliced;
    if (sliced) {
      for (let i = 0; i < PIECES; i++) {
        const baseX = -W / 2 + W / PIECES / 2 + (i * W) / PIECES;
        const arc = i - (PIECES - 1) / 2;
        // spread out in an arc, cut faces turned to you
        let x = baseX * (1 + spread * 0.75);
        let y = Math.sin(t * 1.2 + i) * 0.06 * spread - Math.abs(arc) * 0.05 * spread;
        let z = -Math.abs(arc) * 0.25 * spread;
        q.slerpQuaternions(qLog, qFace, spread);
        // then onto the plate, two rows of three, standing
        const px = ((i % 3) - 1) * 0.95;
        const pz = i < 3 ? -0.42 : 0.42;
        x = lerp(x, px, plated);
        y = lerp(y, -0.55 + 0.08 + (W / PIECES) / 2, plated);
        z = lerp(z, pz, plated);
        if (plated > 0) q.slerp(qStand, plated);
        dummy.position.set(x, y, z);
        dummy.quaternion.copy(q).multiply(qSpin.setFromAxisAngle(AXIS_Y, pieceJitter[i].r));
        dummy.scale.set(pieceJitter[i].s, 1, pieceJitter[i].s);
        dummy.updateMatrix();
        riceIM.setMatrixAt(i, dummy.matrix);
        noriIM.setMatrixAt(i, dummy.matrix);
        for (let k = 0; k < 3; k++) {
          m4.multiplyMatrices(dummy.matrix, FILL_OFFSETS[k]);
          fillIMs[k].setMatrixAt(i, m4);
        }
      }
      [riceIM, noriIM, ...fillIMs].forEach((m) => {
        m.instanceMatrix.needsUpdate = true;
      });
    }

    // Plate, garnish and chopsticks
    plate.visible = plated > 0.001;
    plate.scale.setScalar(Math.max(plated, 0.001));
    plate.position.y = -0.55 - (1 - plated) * 0.6;
    wasabiBlob.scale.set(garnish, 0.65 * garnish, 1.1 * garnish);
    gingerGroup.scale.setScalar(Math.max(garnish, 0.001));
    chopsticks.visible = sticks > 0.001;
    chopsticks.position.set(lerp(3.5, 0.6, sticks), 0.55 + Math.sin(t * 1.5) * 0.05, lerp(1.2, 0.5, sticks));
    chopsticks.rotation.set(0.2, -0.5, -0.25);

    // Viewing angle: look down at the sheet, then at the roll, then at the plate
    const baseTilt = lerp(lerp(lerp(0.95, 0.4, smooth(S, 1.0, 1.6)), 0.15, spread), 0.6, plated);
    pointer.x = MathUtils.damp(pointer.x, pointer.tx, 3, dt);
    pointer.y = MathUtils.damp(pointer.y, pointer.ty, 3, dt);
    tilt.rotation.x = baseTilt + pointer.y * 0.12;
    tilt.rotation.y = -0.35 + Math.sin(t * 0.3) * 0.12 + pointer.x * 0.3 + spread * 0.35 * (1 - plated);

    // Follow the slot on the page
    root.position.x = MathUtils.damp(root.position.x, target.x, 5, dt);
    root.position.y = MathUtils.damp(root.position.y, target.y, 5, dt);
    shown = MathUtils.damp(shown, target.s, 5, dt);
    root.scale.setScalar(Math.max(shown, 0.0001));
    root.visible = shown > 0.01;
  }

  // ---------- Loop ----------
  let last = performance.now();
  let time = 0;
  let frame = 0;
  let running = true;
  let frames = 0;
  let lastRead = -1e9;

  function tick(now) {
    frame = 0;
    if (!running) return;
    const dt = MathUtils.clamp((now - last) / 1000, 0, 0.05);
    last = now;
    time += dt;
    if (now - lastRead > 100) {
      lastRead = now;
      readPage();
    }
    update(time, dt);
    updatePetals(time, dt);
    renderer.render(scene, camera);
    frames += 1;
    if (frames === 3) onReady?.();
    frame = requestAnimationFrame(tick);
  }

  const onScroll = () => {
    lastRead = 0;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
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
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('pointermove', onPointer);
    document.removeEventListener('visibilitychange', onVisibility);
    ro.disconnect();
    mo.disconnect();
    disposables.forEach((d) => d.dispose?.());
    renderer.dispose();
  };
}
