import { useEffect, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import Wordmark from '../ui/Wordmark';
import ThemeToggle from '../ui/ThemeToggle';
import LanguageSwitch from '../ui/LanguageSwitch';
import Button from '../ui/Button';

export default function Header() {
  const { t } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const links = [
    { href: '#story', label: t.nav.story },
    { href: '#menu', label: t.nav.menu },
    { href: '#visit', label: t.nav.visit },
    { href: '#contact', label: t.nav.contact },
  ];

  return (
    <>
      <a
        href="#main"
        className="fixed top-3 left-3 z-[60] -translate-y-20 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-on-accent focus:translate-y-0"
      >
        {t.a11y.skip}
      </a>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300 ${
          scrolled || open ? 'border-b border-line bg-bg/80 backdrop-blur-md' : 'border-b border-transparent'
        }`}
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-4 md:px-10 lg:px-20 lg:py-6">
          <span className="flex items-center gap-2.5">
            <a href="#top" onClick={() => setOpen(false)}>
              <Wordmark size="sm" />
            </a>
            <a
              href="#demo-note"
              className="hidden rounded-full border border-accent-2/50 px-2.5 py-1 text-[11px] font-semibold tracking-[0.1em] text-accent-2 uppercase sm:inline-block"
            >
              {t.demo.badge}
            </a>
          </span>

          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-10">
              {links.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="text-[15px] font-medium text-muted transition-colors hover:text-ink">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2.5 md:gap-3.5">
            <LanguageSwitch />
            <ThemeToggle labels={t.a11y} />
            <span className="hidden md:block">
              <Button href="#contact" size="sm">
                {t.nav.call}
              </Button>
            </span>
            <button
              type="button"
              className="grid size-10 place-items-center rounded-full border border-line lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? t.a11y.closeMenu : t.a11y.openMenu}
              onClick={() => setOpen((o) => !o)}
            >
              <span aria-hidden="true" className="relative block h-3 w-4">
                <span className={`absolute left-0 h-[1.5px] w-4 bg-ink transition-transform duration-300 ${open ? 'top-1.5 rotate-45' : 'top-0'}`} />
                <span className={`absolute top-1.5 left-0 h-[1.5px] w-4 bg-ink transition-opacity ${open ? 'opacity-0' : ''}`} />
                <span className={`absolute left-0 h-[1.5px] w-4 bg-ink transition-transform duration-300 ${open ? 'top-1.5 -rotate-45' : 'top-3'}`} />
              </span>
            </button>
          </div>
        </div>

        <nav id="mobile-nav" aria-label="Mobile" hidden={!open} className="border-t border-line px-5 pt-2 pb-6 lg:hidden">
          <ul className="flex flex-col">
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href} onClick={() => setOpen(false)} className="block border-b border-line py-4 font-display text-2xl font-bold">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <Button href="#contact" onClick={() => setOpen(false)} className="mt-6 w-full">
            {t.nav.call}
          </Button>
        </nav>
      </header>
    </>
  );
}
