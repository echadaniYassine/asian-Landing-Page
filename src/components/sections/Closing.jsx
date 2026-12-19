import { useLanguage } from '../../context/LanguageContext';
import { site } from '../../data/site';
import Button from '../ui/Button';

/** "Ready to taste?": the stage where the 3D pieces are plated. */
export default function Closing() {
  const { t } = useLanguage();
  const whatsapp = site.socials.find((s) => s.name === 'WhatsApp');
  return (
    <section aria-labelledby="closing-title" className="mx-auto max-w-[1440px] px-5 py-24 md:px-10 lg:px-20 lg:py-32">
      <div className="grid items-center gap-10 overflow-hidden rounded-[40px] border border-line bg-surface/70 p-6 md:p-12 lg:grid-cols-[1fr_1.1fr] lg:p-16">
        <div className="flex flex-col gap-6">
          <p className="text-[13px] font-semibold tracking-[0.12em] text-accent-2 uppercase" data-reveal>
            {t.closing.kicker}
          </p>
          <h2 id="closing-title" className="font-display text-[clamp(40px,5vw,68px)] leading-none font-bold tracking-[-0.02em]" data-reveal>
            {t.closing.title}
          </h2>
          <p className="max-w-[460px] text-lg leading-relaxed text-muted" data-reveal>
            {t.closing.text}
          </p>
          <div className="flex flex-col gap-3 sm:flex-row" data-reveal>
            <Button href={site.phones[0].href}>{t.nav.call}</Button>
            <Button href={whatsapp.href} variant="line" target="_blank" rel="noopener noreferrer">
              {t.closing.whatsapp}
            </Button>
          </div>
        </div>
        <div data-scene-anchor="3" className="relative grid aspect-[4/3] place-items-center">
          <div aria-hidden="true" className="absolute inset-[8%] rounded-full bg-[radial-gradient(circle,var(--at-glow),transparent_65%)]" />
          <img
            src="/images/sashimi-platter.webp"
            width="400"
            height="409"
            loading="lazy"
            decoding="async"
            alt={t.closing.imageAlt}
            data-scene-fallback
            className="relative w-[70%] max-w-[400px]"
          />
        </div>
      </div>
    </section>
  );
}
