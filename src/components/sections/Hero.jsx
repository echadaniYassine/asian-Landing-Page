import { useLanguage } from '../../context/LanguageContext';
import { site } from '../../data/site';
import Button from '../ui/Button';
import Kicker from '../ui/Kicker';
import HeroScene from './HeroScene';

function SplitWord({ word }) {
  return (
    <span className="block overflow-hidden pb-[0.08em]">
      <span className="block" data-hero-line>
        {word}
      </span>
    </span>
  );
}

export default function Hero() {
  const { t } = useLanguage();

  return (
    <section id="top" className="relative isolate overflow-hidden" aria-labelledby="hero-title">
      {/* Ambient glows and kanji watermark */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div data-speed="0.15" className="absolute -top-48 right-[-20%] size-[1200px] max-w-none rounded-full bg-[radial-gradient(circle,var(--at-glow),transparent_65%)]" />
        <div data-speed="-0.1" className="absolute bottom-[-30%] left-[-20%] size-[700px] rounded-full bg-[radial-gradient(circle,var(--at-glow-2),transparent_65%)]" />
        <span data-speed="0.3" className="absolute top-16 right-[-4%] font-display text-[clamp(300px,40vw,560px)] leading-none font-bold text-ink opacity-[0.05]">
          味
        </span>
        <HeroScene />
      </div>

      <div className="mx-auto grid min-h-svh max-w-[1440px] items-center gap-10 px-5 pt-28 pb-16 md:px-10 lg:grid-cols-[1.05fr_1fr] lg:px-20 lg:pt-32">
        <div className="flex flex-col gap-6 lg:gap-8">
          <Kicker index="寿司">{t.hero.kicker}</Kicker>
          <h1 id="hero-title" className="font-display text-[clamp(76px,11vw,150px)] leading-[0.88] font-bold tracking-[-0.02em]">
            <SplitWord word={t.hero.title1} />
            <SplitWord word={t.hero.title2} />
          </h1>
          <p className="max-w-[500px] text-[17px] leading-relaxed text-muted md:text-xl" data-hero-fade>
            {t.hero.text}
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:gap-3.5" data-hero-fade>
            <Button href="#menu">{t.hero.cta}</Button>
            <Button href={site.phones[0].href} variant="line">
              {site.phones[0].display}
            </Button>
          </div>
        </div>

        <div className="relative mx-auto aspect-square w-full max-w-[640px]" data-hero-visual>
          <div data-speed="0.05" aria-hidden="true" className="absolute inset-[-6%] rounded-full border border-accent-2/35" />
          <div data-speed="0.1" aria-hidden="true" className="absolute inset-[3%] rounded-full border-[1.5px] border-accent-2" />
          <div data-speed="0.18" aria-hidden="true" className="absolute inset-[11%] rounded-full bg-accent" />
          <Steam />
          <img
            data-speed="-0.08"
            src="/images/hero-bowl.webp"
            srcSet="/images/hero-bowl.webp 640w, /images/hero-bowl-760.webp 760w"
            sizes="(min-width: 1024px) 640px, 92vw"
            width="640"
            height="632"
            alt={t.hero.imageAlt}
            fetchPriority="high"
            className="relative h-auto w-full drop-shadow-2xl"
          />
          <p className="absolute right-0 bottom-[6%] flex items-center gap-2.5 rounded-full border border-line bg-surface px-4 py-3 text-sm font-medium shadow-lg">
            <span aria-hidden="true" className="size-2 rounded-full bg-accent-2" />
            {t.hero.location}
          </p>
        </div>
      </div>

      <a href="#story" className="absolute bottom-8 left-5 hidden items-center gap-3.5 text-[13px] font-medium tracking-[0.08em] text-muted uppercase md:left-10 md:flex lg:left-20">
        <span aria-hidden="true" className="relative h-9 w-px overflow-hidden bg-line">
          <span className="absolute inset-x-0 top-0 h-1/2 animate-[scroll-cue_2s_ease-in-out_infinite] bg-ink" />
        </span>
        {t.hero.scroll}
      </a>
    </section>
  );
}

function Steam() {
  return (
    <svg aria-hidden="true" viewBox="0 0 200 200" className="absolute top-[-4%] left-1/2 z-10 w-[34%] -translate-x-1/2 text-ink opacity-30" fill="none">
      {[60, 100, 140].map((x, i) => (
        <path
          key={x}
          d={`M${x} 190 C ${x - 20} 150, ${x + 20} 120, ${x} 80 S ${x - 15} 30, ${x} 10`}
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          className="animate-[steam_6s_ease-in-out_infinite]"
          style={{ animationDelay: `${i * 1.4}s` }}
        />
      ))}
    </svg>
  );
}
