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
 * The 3D turntable behind the whole site. Three.js loads in its own chunk:
 * after the page is idle on desktop, and after the first touch or scroll (or 4 s)
 * on phones, so it never delays the first paint.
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
      import('../../three/foodScene')
        .then(({ createFoodScene }) => {
          if (cancelled || !canvasRef.current) return;
          dispose = createFoodScene(canvasRef.current, { lite, onReady: () => setVisible(true) });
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
      setVisible(false);
    };
  }, [reduced]);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-x-0 top-0 z-0 h-lvh transition-opacity duration-1000 ${visible ? 'opacity-60 dark:opacity-80' : 'opacity-0'}`}
    >
      <canvas ref={canvasRef} className="block size-full" />
    </div>
  );
}
