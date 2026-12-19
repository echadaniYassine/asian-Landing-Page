import { useEffect, useRef, useState } from 'react';
import useReducedMotion from '../../motion/useReducedMotion';

/* No 3D for reduced motion, data saver, or devices without WebGL. */
function canRender3D() {
  if (navigator.connection?.saveData) return false;
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/**
 * The 3D sushi roll that is made as you scroll (see three/sushiScene.js).
 * Three.js loads in its own chunk: after the page is idle on desktop, and after the
 * first touch or scroll (or 4 s) on phones, so it never delays the first paint.
 * Until it is ready, and whenever it is off, the photos in the slots are shown instead.
 */
export default function SceneBackground() {
  const canvasRef = useRef(null);
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (reduced || !canRender3D()) return undefined;
    let dispose;
    let cancelled = false;
    const lite =
      window.matchMedia('(pointer: coarse)').matches ||
      window.innerWidth < 768 ||
      (navigator.hardwareConcurrency ?? 8) <= 4 ||
      (navigator.deviceMemory ?? 8) <= 4;

    const start = () =>
      import('../../three/sushiScene')
        .then(({ createSushiScene }) => {
          if (cancelled || !canvasRef.current) return;
          dispose = createSushiScene(canvasRef.current, {
            lite,
            onReady: () => {
              document.documentElement.dataset.scene = 'on';
              setVisible(true);
            },
          });
        })
        .catch((err) => console.warn('3D scene disabled:', err));

    let cleanupStart;
    if (lite) {
      const events = ['scroll', 'touchstart', 'pointerdown', 'keydown'];
      const go = () => {
        cleanupStart();
        start();
      };
      const timer = window.setTimeout(go, 4000);
      events.forEach((e) => window.addEventListener(e, go, { passive: true }));
      cleanupStart = () => {
        clearTimeout(timer);
        events.forEach((e) => window.removeEventListener(e, go));
      };
    } else {
      const idle = window.requestIdleCallback ? window.requestIdleCallback(start, { timeout: 1500 }) : window.setTimeout(start, 600);
      cleanupStart = () => (window.cancelIdleCallback ? window.cancelIdleCallback(idle) : window.clearTimeout(idle));
    }

    return () => {
      cancelled = true;
      cleanupStart();
      dispose?.();
      delete document.documentElement.dataset.scene;
      setVisible(false);
    };
  }, [reduced]);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-x-0 top-0 z-20 h-lvh transition-opacity duration-700 ${visible ? 'opacity-100' : 'opacity-0'}`}
    >
      <canvas ref={canvasRef} className="block size-full" />
    </div>
  );
}
