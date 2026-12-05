'use client';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { UI, type Key, type Lang } from '@/lib/i18n';

interface Ctx { lang: Lang; setLang: (l: Lang) => void; t: (k: Key) => string }
const LangContext = createContext<Ctx>({ lang: 'el', setLang: () => {}, t: (k) => UI.el[k] });

export const useLang = () => useContext(LangContext);

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('el');

  useEffect(() => {
    try {
      const saved = localStorage.getItem('lang');
      if (saved === 'en' || saved === 'el') setLangState(saved);
    } catch {}
  }, []);

  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try { localStorage.setItem('lang', l); } catch {}
  }, []);

  const t = useCallback((k: Key) => UI[lang][k], [lang]);
  return <LangContext.Provider value={{ lang, setLang, t }}>{children}</LangContext.Provider>;
}
