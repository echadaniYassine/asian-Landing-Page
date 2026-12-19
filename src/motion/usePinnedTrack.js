import { useEffect } from 'react';
import { gsap, ScrollTrigger } from './gsap';
import useReducedMotion from './useReducedMotion';

/**
 * On large screens, pins the section and turns vertical scroll into horizontal
 * movement of the track. On small screens or with reduced motion the track stays
 * a normal swipeable row.
 */
export default function usePinnedTrack(sectionRef, trackRef, deps = []) {
  const reduced = useReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (reduced || !section || !track) return undefined;

    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px)', () => {
      const distance = () => track.scrollWidth - track.clientWidth;
      if (distance() < 40) return undefined;
      track.style.scrollSnapType = 'none';
      const st = ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: () => `+=${distance()}`,
        pin: true,
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          track.scrollLeft = self.progress * distance();
        },
      });
      track.pinTrigger = st;
      return () => {
        delete track.pinTrigger;
        st.kill();
        track.style.scrollSnapType = '';
      };
    });
    ScrollTrigger.refresh();
    return () => mm.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, ...deps]);
}
