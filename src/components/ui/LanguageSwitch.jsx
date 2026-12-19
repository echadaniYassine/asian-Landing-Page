import { useLanguage } from '../../context/LanguageContext';

export default function LanguageSwitch() {
  const { lang, setLang, languages, t } = useLanguage();
  return (
    <div role="group" aria-label={t.a11y.language} className="flex rounded-full border border-line p-1">
      {languages.map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => setLang(code)}
          aria-pressed={lang === code}
          className={`rounded-full px-3 py-1.5 text-xs font-semibold uppercase transition-colors ${
            lang === code ? 'bg-surface-2 text-ink' : 'text-muted hover:text-ink'
          }`}
        >
          {code}
        </button>
      ))}
    </div>
  );
}
