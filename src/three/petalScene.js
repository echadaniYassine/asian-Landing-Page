import {
  Color,
  DoubleSide,
  Fog,
  InstancedMesh,
  MathUtils,
  MeshBasicMaterial,
  Object3D,
  PerspectiveCamera,
  Scene,
  Shape,
  ShapeGeometry,
  WebGLRenderer,
} from 'three';

function petalGeometry() {
  // A cherry-blossom petal: rounded body with a small notch at the tip.
  const s = new Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(-0.55, 0.35, -0.5, 1.05, -0.12, 1.2);
  s.lineTo(0, 1.08);
  s.lineTo(0.12, 1.2);
  s.bezierCurveTo(0.5, 1.05, 0.55, 0.35, 0, 0);
  const g = new ShapeGeometry(s, 8);
  g.translate(0, -0.6, 0);
  g.scale(0.22, 0.22, 0.22);
  return g;
}

function readColors() {
  const css = getComputedStyle(document.documentElement);
  const get = (name) => new Color(css.getPropertyValue(name).trim() || '#ffffff');
  return { bg: get('--at-bg'), accent: get('--at-accent'), gold: get('--at-accent-2') };
}

/**
 * Floating petals drifting through the hero. Plain Three.js with one instanced
 * mesh (a single draw call), capped pixel ratio, and rendering paused whenever
 * the hero is off screen or the tab is hidden.
 */
export function createPetalScene(canvas, { count = 120 } = {}) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));

  const scene = new Scene();
  const camera = new PerspectiveCamera(45, 1, 0.1, 40);
  camera.position.set(0, 0, 10);

  const material = new MeshBasicMaterial({ side: DoubleSide, transparent: true, opacity: 0.9 });
  const mesh = new InstancedMesh(petalGeometry(), material, count);
  scene.add(mesh);

  const dummy = new Object3D();
  const petals = Array.from({ length: count }, () => ({
    x: MathUtils.randFloatSpread(18),
    y: MathUtils.randFloatSpread(12),
    z: MathUtils.randFloat(-6, 4),
    rx: Math.random() * Math.PI,
    ry: Math.random() * Math.PI,
    rz: Math.random() * Math.PI,
    vr: MathUtils.randFloat(0.3, 1.1),
    fall: MathUtils.randFloat(0.25, 0.6),
    sway: MathUtils.randFloat(0.2, 0.6),
    phase: Math.random() * Math.PI * 2,
    scale: MathUtils.randFloat(0.7, 1.4),
    tone: Math.random(),
  }));

  function applyColors() {
    const c = readColors();
    scene.fog = new Fog(c.bg, 6, 18);
    const tmp = new Color();
    petals.forEach((p, i) => {
      // Mostly lacquer red and gold, with a few pale petals.
      if (p.tone < 0.45) tmp.copy(c.accent);
      else if (p.tone < 0.8) tmp.copy(c.gold);
      else tmp.copy(c.gold).lerp(c.bg, 0.55);
      mesh.setColorAt(i, tmp);
    });
    mesh.instanceColor.needsUpdate = true;
  }
  applyColors();

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  // Pointer parallax (the camera eases toward the pointer).
  const pointer = { x: 0, y: 0 };
  const onPointer = (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  };
  window.addEventListener('pointermove', onPointer, { passive: true });

  // Re-read colours when the theme changes.
  const mo = new MutationObserver(applyColors);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  let visible = true;
  let frame = 0;
  let last = performance.now();
  let time = 0;

  function tick(now) {
    frame = 0;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    time += dt;

    camera.position.x += (pointer.x * 0.8 - camera.position.x) * 0.04;
    camera.position.y += (-pointer.y * 0.5 - camera.position.y) * 0.04;
    camera.position.y -= Math.min(window.scrollY, 1200) * 0.0008;
    camera.lookAt(0, 0, 0);

    petals.forEach((p, i) => {
      p.y -= p.fall * dt;
      p.x += Math.sin(time * p.sway + p.phase) * 0.35 * dt;
      p.rx += p.vr * dt;
      p.rz += p.vr * 0.6 * dt;
      if (p.y < -7) {
        p.y = 7;
        p.x = MathUtils.randFloatSpread(18);
      }
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(p.rx, p.ry + Math.sin(time + p.phase) * 0.6, p.rz);
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    renderer.render(scene, camera);
    if (visible) frame = requestAnimationFrame(tick);
  }

  function setVisible(v) {
    if (v === visible) return;
    visible = v;
    if (visible && !frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting && !document.hidden));
  io.observe(canvas);
  const onVisibility = () => setVisible(!document.hidden);
  document.addEventListener('visibilitychange', onVisibility);

  frame = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(frame);
    visible = false;
    io.disconnect();
    ro.disconnect();
    mo.disconnect();
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('pointermove', onPointer);
    mesh.geometry.dispose();
    material.dispose();
    renderer.dispose();
  };
}
