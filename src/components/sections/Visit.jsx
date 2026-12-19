import { useLanguage } from '../../context/LanguageContext';
import { site } from '../../data/site';
import Button from '../ui/Button';
import Kicker from '../ui/Kicker';
import ContactForm from './ContactForm';

export default function Visit() {
  const { t } = useLanguage();
  const lastIndex = t.visit.hours.length - 1;

  return (
    <section id="visit" aria-labelledby="visit-title" className="mx-auto max-w-[1440px] px-5 py-24 md:px-10 lg:px-20 lg:py-32">
      <div className="grid gap-14 lg:grid-cols-[1fr_1.07fr] lg:gap-20">
        <div className="flex flex-col gap-8">
          <Kicker index="03">{t.visit.kicker}</Kicker>
          <h2 id="visit-title" className="font-display text-[clamp(40px,5vw,68px)] leading-none font-bold tracking-[-0.02em]" data-reveal>
            {t.visit.title}
          </h2>

          <div data-reveal>
            <h3 className="sr-only">{t.visit.hoursLabel}</h3>
            <dl>
              {t.visit.hours.map(([day, time], i) => (
                <div key={day} className="flex justify-between gap-4 border-b border-line py-4 text-base font-medium md:text-[17px]">
                  <dt>{day}</dt>
                  <dd className={i === lastIndex ? 'text-accent-2' : 'text-muted'}>{time}</dd>
                </div>
              ))}
            </dl>
          </div>

          <dl className="flex flex-col gap-4" data-reveal>
            {[
              [t.visit.address, <span key="a">{site.address}</span>],
              [
                t.visit.phone,
                <span key="p" className="flex flex-wrap gap-x-3">
                  {site.phones.map((p) => (
                    <a key={p.href} href={p.href} className="underline-offset-4 hover:underline">
                      {p.display}
                    </a>
                  ))}
                </span>,
              ],
              [
                t.visit.email,
                <a key="e" href={`mailto:${site.email}`} className="underline-offset-4 hover:underline">
                  {site.email}
                </a>,
              ],
            ].map(([label, value]) => (
              <div key={label} className="flex flex-col gap-1 sm:flex-row sm:gap-5">
                <dt className="w-28 shrink-0 pt-1 text-xs font-semibold tracking-[0.12em] text-accent-2 uppercase">{label}</dt>
                <dd className="text-base md:text-[17px]">{value}</dd>
              </div>
            ))}
          </dl>

          <ul className="flex flex-wrap gap-2.5" data-reveal>
            {site.socials.map((s) => (
              <li key={s.name}>
                <Button href={s.href} variant="line" size="sm" target="_blank" rel="noopener noreferrer">
                  {s.name}
                </Button>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-6">
          <div className="overflow-hidden rounded-[28px] border border-line bg-surface" data-reveal>
            <iframe
              title={t.visit.mapTitle}
              src={site.mapSrc}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="block h-[260px] w-full grayscale-[0.4] dark:invert-[0.9] dark:hue-rotate-180"
            />
          </div>
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
