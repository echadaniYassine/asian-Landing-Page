import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import en from '../i18n/en';
import fr from '../i18n/fr';

const dictionaries = { en, fr };
const STORAGE_KEY = 'asian-taste-lang';
const LanguageContext = createContext(null);

function getInitialLang() {
  if (typeof window === 'undefined') return 'en';
  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (saved && dictionaries[saved]) return saved;
  return window.navigator.language?.toLowerCase().startsWith('fr') ? 'fr' : 'en';
}

export function LanguageProvider({ children, initialLang }) {
  const [lang, setLang] = useState(() => initialLang || getInitialLang());

  useEffect(() => {
    document.documentElement.lang = lang;
    document.querySelector('meta[name="description"]')?.setAttribute('content', dictionaries[lang].meta.description);
    window.localStorage.setItem(STORAGE_KEY, lang);
  }, [lang]);

  const value = useMemo(() => ({ lang, setLang, t: dictionaries[lang], languages: Object.keys(dictionaries) }), [lang]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider');
  return ctx;
}
