import { useCallback, useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { categories, dishes } from '../../data/menu';
import Kicker from '../ui/Kicker';
import DishCard from './DishCard';
import usePinnedTrack from '../../motion/usePinnedTrack';

export default function Menu() {
  const { t } = useLanguage();
  const [filter, setFilter] = useState('all');
  const [progress, setProgress] = useState(0);
  const trackRef = useRef(null);
  const sectionRef = useRef(null);

  const visible = dishes.filter((d) => filter === 'all' || d.category === filter);

  const updateProgress = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setProgress(max > 0 ? el.scrollLeft / max : 1);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return undefined;
    el.scrollLeft = 0;
    updateProgress();
    el.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    return () => {
      el.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, [filter, updateProgress]);

  usePinnedTrack(sectionRef, trackRef, [filter]);

  const scrollByCard = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.querySelector('article');
    const step = card ? card.offsetWidth + 24 : 360;
    const st = el.pinTrigger;
    if (st) {
      // Pinned on desktop: move the page, which moves the track.
      const max = el.scrollWidth - el.clientWidth;
      const next = Math.min(1, Math.max(0, (el.scrollLeft + dir * step) / max));
      const top = st.start + next * (st.end - st.start);
      if (window.lenis) window.lenis.scrollTo(top);
      else window.scrollTo({ top, behavior: 'smooth' });
      return;
    }
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  const shown = Math.min(visible.length, Math.max(1, Math.round(progress * (visible.length - 1)) + 1));

  return (
    <section ref={sectionRef} id="menu" aria-labelledby="menu-title" className="overflow-hidden bg-surface" data-menu-section>
      <div className="mx-auto flex max-w-[1440px] flex-col gap-10 py-24 lg:gap-12 lg:py-32">
        <div className="flex flex-col justify-between gap-8 px-5 md:px-10 lg:flex-row lg:items-end lg:px-20">
          <div className="flex flex-col gap-6">
            <Kicker index="02">{t.menu.kicker}</Kicker>
            <h2 id="menu-title" className="font-display text-[clamp(40px,5vw,68px)] leading-none font-bold tracking-[-0.02em]" data-reveal>
              {t.menu.title}
            </h2>
          </div>
          <div role="group" aria-label={t.menu.kicker} className="flex flex-wrap gap-2.5">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={filter === c}
                onClick={() => setFilter(c)}
                className={`rounded-full px-5 py-3 text-sm font-semibold transition-colors ${
                  filter === c ? 'bg-ink text-bg' : 'border border-line text-ink hover:border-ink'
                }`}
              >
                {c === 'all' ? t.menu.all : t.menu.categories[c]}
              </button>
            ))}
          </div>
        </div>

        <div
          ref={trackRef}
          data-menu-track
          tabIndex={0}
          aria-label={t.menu.title}
          className="flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-4 [scrollbar-width:none] md:scroll-px-10 md:gap-6 md:px-10 lg:scroll-px-20 lg:px-20 [&::-webkit-scrollbar]:hidden"
        >
          {visible.map((d) => (
            <DishCard key={d.id} dish={d} description={t.menu.dishes[d.id]} categoryLabel={t.menu.categories[d.category]} currency={t.menu.currency} piecesLabel={t.menu.pieces} />
          ))}
          <span aria-hidden="true" className="w-1 shrink-0" />
        </div>

        <div className="flex items-center justify-between gap-6 px-5 md:px-10 lg:px-20">
          <div className="relative h-0.5 flex-1 bg-line" aria-hidden="true">
            <div className="absolute inset-y-0 left-0 bg-accent-2 transition-[width] duration-200" style={{ width: `${Math.max(progress, 1 / visible.length) * 100}%` }} />
          </div>
          <p className="text-sm font-medium text-muted tabular-nums" aria-live="polite">
            {String(shown).padStart(2, '0')} / {String(visible.length).padStart(2, '0')}
          </p>
          <div className="flex gap-2">
            {[
              [-1, t.a11y.prev, 'M15 18l-6-6 6-6'],
              [1, t.a11y.next, 'M9 6l6 6-6 6'],
            ].map(([dir, label, d]) => (
              <button
                key={dir}
                type="button"
                onClick={() => scrollByCard(dir)}
                aria-label={label}
                className="grid size-12 place-items-center rounded-full border border-line transition-colors hover:border-ink"
              >
                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d={d} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
