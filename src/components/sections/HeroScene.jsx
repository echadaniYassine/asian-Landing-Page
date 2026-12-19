import { useEffect, useRef, useState } from 'react';
import useReducedMotion from '../../motion/useReducedMotion';

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/**
 * 3D petals behind the hero. Three.js is loaded in its own chunk after the page
 * is idle, and not at all with reduced motion or without WebGL.
 */
export default function HeroScene() {
  const canvasRef = useRef(null);
  const reduced = useReducedMotion();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (reduced || !hasWebGL()) return undefined;
    let dispose;
    let cancelled = false;
    const start = () =>
      import('../../three/petalScene').then(({ createPetalScene }) => {
        if (cancelled || !canvasRef.current) return;
        const mobile = window.matchMedia('(max-width: 767px)').matches;
        dispose = createPetalScene(canvasRef.current, { count: mobile ? 50 : 120 });
        setReady(true);
      });
    const idle = window.requestIdleCallback ? window.requestIdleCallback(start, { timeout: 2000 }) : window.setTimeout(start, 600);
    return () => {
      cancelled = true;
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      window.clearTimeout(idle);
      dispose?.();
      setReady(false);
    };
  }, [reduced]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      // Petals fade out behind the hero copy so the text stays easy to read.
      className={`absolute inset-0 size-full transition-opacity duration-[1500ms] [mask-image:linear-gradient(to_bottom,rgb(0_0_0/0.35),black_70%)] lg:[mask-image:linear-gradient(to_right,rgb(0_0_0/0.2)_10%,black_55%)] ${
        ready ? 'opacity-100' : 'opacity-0'
      }`}
    />
  );
}
