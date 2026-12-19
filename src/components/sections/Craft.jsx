import { useLanguage } from '../../context/LanguageContext';

/** "From the counter": the stage where the 3D roll is cut into pieces. */
export default function Craft() {
  const { t } = useLanguage();
  return (
    <section aria-labelledby="craft-title" className="mx-auto flex max-w-[1440px] flex-col items-center px-5 py-20 text-center md:px-10 lg:px-20 lg:py-28">
      <div data-scene-anchor="2" className="relative grid aspect-[16/9] w-full max-w-[880px] place-items-center">
        <div aria-hidden="true" className="absolute inset-[12%_18%] rounded-full bg-[radial-gradient(circle,var(--at-glow),transparent_65%)]" />
        <img
          src="/images/california-roll.webp"
          width="400"
          height="403"
          loading="lazy"
          decoding="async"
          alt={t.craft.imageAlt}
          data-scene-fallback
          className="relative w-[46%] max-w-[400px]"
        />
      </div>
      <p className="mt-6 text-[13px] font-semibold tracking-[0.12em] text-accent-2 uppercase" data-reveal>
        {t.craft.kicker}
      </p>
      <h2 id="craft-title" className="mt-4 font-display text-[clamp(40px,5vw,68px)] leading-none font-bold tracking-[-0.02em]" data-reveal>
        {t.craft.title}
      </h2>
      <p className="mt-5 max-w-[560px] text-lg leading-relaxed text-muted" data-reveal>
        {t.craft.text}
      </p>
    </section>
  );
}
