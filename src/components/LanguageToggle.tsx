import { Globe } from 'lucide-react';
import { useLangStore, type Language } from '@/lib/i18n';

const langs: { code: Language; label: string }[] = [
  { code: 'en', label: 'EN' },
  { code: 'hi', label: 'हि' },
  { code: 'te', label: 'తె' },
];

const LanguageToggle = () => {
  const lang = useLangStore((s) => s.lang);
  const setLang = useLangStore((s) => s.setLang);

  const currentIdx = langs.findIndex((l) => l.code === lang);

  const cycle = () => {
    const next = langs[(currentIdx + 1) % langs.length];
    setLang(next.code);
  };

  return (
    <button
      onClick={cycle}
      className="flex items-center gap-1 px-2.5 py-1.5 rounded-full glass-card text-xs font-bold text-foreground hover:scale-105 active:scale-95 transition-all duration-300 shadow-sm"
      aria-label="Switch language"
    >
      <Globe size={13} className="text-primary" />
      <span>{langs[currentIdx]?.label || 'EN'}</span>
    </button>
  );
};

export default LanguageToggle;
