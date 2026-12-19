import { useLanguage } from '../../context/LanguageContext';
import { site } from '../../data/site';
import Wordmark from '../ui/Wordmark';

export default function Footer() {
  const { t } = useLanguage();
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-6 px-5 py-10 md:flex-row md:items-center md:justify-between md:px-10 lg:px-20">
        <Wordmark size="sm" />
        <p className="text-sm text-muted">
          © {year} {t.footer.rights} · {site.address}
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
