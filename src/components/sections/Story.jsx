import { useLanguage } from '../../context/LanguageContext';
import Button from '../ui/Button';
import Kicker from '../ui/Kicker';

export default function Story() {
  const { t } = useLanguage();
  return (
    <section id="story" aria-labelledby="story-title" className="mx-auto max-w-[1440px] px-5 py-24 md:px-10 lg:px-20 lg:py-36">
      <div className="grid items-center gap-14 lg:grid-cols-2 lg:gap-24">
        <div className="relative isolate aspect-square overflow-hidden rounded-[40px] bg-surface" data-reveal data-scene-anchor="1">
          <span aria-hidden="true" data-speed="0.2" className="absolute top-4 right-6 font-display text-[clamp(120px,16vw,220px)] leading-none font-bold text-ink opacity-5">
            物語
          </span>
          <div aria-hidden="true" data-speed="0.1" className="absolute inset-[18%_15%_12%] rounded-full bg-accent" />
          <img
            data-speed="-0.06"
            src="/images/story-boat.webp"
            srcSet="/images/story-boat.webp 600w, /images/story-boat-1000.webp 1000w"
            sizes="(min-width: 1024px) 600px, 92vw"
            width="600"
            height="583"
            loading="lazy"
            decoding="async"
            alt={t.story.imageAlt}
            data-scene-fallback
            className="relative m-auto h-auto w-[90%] pt-[5%]"
          />
        </div>

        <div className="flex flex-col gap-7">
          <Kicker index="01">{t.story.kicker}</Kicker>
          <h2 id="story-title" className="font-display text-[clamp(44px,5vw,68px)] leading-none font-bold tracking-[-0.02em]" data-reveal>
            {t.story.title}
          </h2>
          <p className="text-lg leading-[1.65] text-muted" data-reveal>
            {t.story.text}
          </p>
          <ol className="flex flex-col">
            {t.story.benefits.map((b, i) => (
              <li key={b.title} className="flex gap-6 border-b border-line py-5" data-reveal>
                <span className="font-display text-[22px] font-medium text-accent-2">0{i + 1}</span>
                <span className="flex flex-col gap-1.5">
                  <span className="text-lg font-semibold">{b.title}</span>
                  <span className="text-base text-muted">{b.text}</span>
                </span>
              </li>
            ))}
          </ol>
          <div data-reveal>
            <Button href="#menu" variant="line">
              {t.story.cta}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
