'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const LangContext = createContext(null);

const empty = (x) => x == null || x === '' || (Array.isArray(x) && x.length === 0);

export const LangProvider = ({ children }) => {
  // Server render is Indonesian; a saved English choice applies right after load.
  const [lang, setLangState] = useState('id');

  useEffect(() => {
    try {
      if (localStorage.getItem('lang') === 'en') setLangState('en');
    } catch {
      /* storage blocked */
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next) => {
    setLangState(next);
    try {
      localStorage.setItem('lang', next);
    } catch {
      /* the choice lasts this visit only */
    }
  }, []);

  // t({ id, en }) picks the current language and falls back to Indonesian when English is empty.
  const t = useCallback(
    (v) => {
      if (!v || typeof v !== 'object' || Array.isArray(v)) return v ?? '';
      return empty(v[lang]) ? v.id ?? '' : v[lang];
    },
    [lang]
  );

  return <LangContext.Provider value={{ lang, setLang, t }}>{children}</LangContext.Provider>;
};

export const useLang = () => useContext(LangContext);
