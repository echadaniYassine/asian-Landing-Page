import { useLanguage } from '../../context/LanguageContext';
import { site } from '../../data/site';
import Wordmark from '../ui/Wordmark';

export default function Footer() {
  const { t } = useLanguage();
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-line">
      <p id="demo-note" className="mx-auto max-w-[1440px] px-5 pt-8 text-sm leading-relaxed text-muted md:px-10 lg:px-20">
        <span className="mr-2 rounded-full border border-accent-2/50 px-2 py-0.5 text-[11px] font-semibold tracking-[0.1em] text-accent-2 uppercase">
          {t.demo.badge}
        </span>
        {t.demo.note}
      </p>
      <div className="mx-auto flex max-w-[1440px] flex-col gap-6 px-5 py-10 md:flex-row md:items-center md:justify-between md:px-10 lg:px-20">
        <Wordmark size="sm" />
        <p className="text-sm text-muted">
          © {year} {t.footer.rights} · {site.area}
        </p>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-7 text-sm font-medium">
            <li><a href="#story" className="hover:text-accent-2">{t.nav.story}</a></li>
            <li><a href="#menu" className="hover:text-accent-2">{t.nav.menu}</a></li>
            <li><a href="#visit" className="hover:text-accent-2">{t.nav.visit}</a></li>
            <li><a href="#top" className="hover:text-accent-2">{t.footer.top} ↑</a></li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
