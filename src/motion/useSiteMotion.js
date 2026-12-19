import { useEffect } from 'react';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from './gsap';
import useReducedMotion from './useReducedMotion';

const HEADER_OFFSET = -88;

/**
 * Page-wide motion: smooth scroll, hero intro, parallax layers, section reveals,
 * and desktop-only pointer effects. Does nothing when the user prefers reduced motion.
 */
export default function useSiteMotion() {
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return undefined;

    // Smooth scroll, driven by the GSAP ticker so ScrollTrigger stays in sync.
    const lenis = new Lenis({ anchors: { offset: HEADER_OFFSET }, autoRaf: false });
    const raf = (time) => lenis.raf(time * 1000);
    window.lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      // Hero intro
      const intro = gsap.timeline({ defaults: { ease: 'power4.out' } });
      intro
        .from('[data-hero-line]', { yPercent: 110, duration: 1.2, stagger: 0.12 })
        .from('[data-hero-visual]', { scale: 0.92, y: 30, duration: 1.4 }, 0.1)
        .from('[data-hero-fade]', { y: 24, opacity: 0, duration: 0.9, stagger: 0.1 }, 0.45);

      // Parallax layers: data-speed > 0 moves slower than the page, < 0 faster.
      gsap.utils.toArray('[data-speed]').forEach((el) => {
        const speed = parseFloat(el.dataset.speed) || 0;
        const section = el.closest('section') || el;
        gsap.fromTo(
          el,
          { y: () => -speed * 120 },
          {
            y: () => speed * 240,
            ease: 'none',
            scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
          }
        );
      });

      // Section reveals, batched so items that enter together stagger.
      // Opacity only (not visibility), so hidden items stay in the accessibility tree.
      gsap.set('[data-reveal]', { y: 36, opacity: 0 });
      ScrollTrigger.batch('[data-reveal]', {
        start: 'top 88%',
        once: true,
        onEnter: (els) => gsap.to(els, { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out', stagger: 0.08, overwrite: true }),
      });
    });

    // Desktop pointer effects (fine pointer only): magnetic buttons and card tilt.
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    let onMove;
    let onLeave;
    if (fine) {
      onMove = (e) => {
        const magnet = e.target.closest?.('[data-magnetic]');
        if (magnet) {
          const r = magnet.getBoundingClientRect();
          gsap.to(magnet, { x: (e.clientX - r.left - r.width / 2) * 0.25, y: (e.clientY - r.top - r.height / 2) * 0.35, duration: 0.4, ease: 'power3.out' });
        }
        const card = e.target.closest?.('[data-tilt]');
        if (card) {
          const r = card.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5;
          const py = (e.clientY - r.top) / r.height - 0.5;
          gsap.to(card, { rotateY: px * 8, rotateX: -py * 8, transformPerspective: 900, duration: 0.5, ease: 'power3.out' });
        }
      };
      onLeave = (e) => {
        const el = e.target.closest?.('[data-magnetic], [data-tilt]');
        if (el && !el.contains(e.relatedTarget)) {
          gsap.to(el, { x: 0, y: 0, rotateX: 0, rotateY: 0, duration: 0.6, ease: 'elastic.out(1, 0.5)' });
        }
      };
      document.addEventListener('pointermove', onMove, { passive: true });
      document.addEventListener('pointerout', onLeave, { passive: true });
    }

    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => {
      if (fine) {
        document.removeEventListener('pointermove', onMove);
        document.removeEventListener('pointerout', onLeave);
      }
      ctx.revert();
      gsap.ticker.remove(raf);
      lenis.destroy();
      delete window.lenis;
    };
  }, [reduced]);
}
