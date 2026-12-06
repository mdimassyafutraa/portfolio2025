import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import PropTypes from 'prop-types';

const LangContext = createContext(null);

const initialLang = () => {
  try {
    const saved = localStorage.getItem('lang');
    if (saved === 'id' || saved === 'en') return saved;
  } catch {
    /* storage blocked: fall through */
  }
  return 'id';
};

export const LangProvider = ({ children }) => {
  const [lang, setLangState] = useState(initialLang);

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

  // t({ id, en }) picks the current language; plain strings pass through.
  const t = useCallback(
    (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v[lang] ?? v.id : v),
    [lang]
  );

  return <LangContext.Provider value={{ lang, setLang, t }}>{children}</LangContext.Provider>;
};

LangProvider.propTypes = { children: PropTypes.node };

// eslint-disable-next-line react-refresh/only-export-components
export const useLang = () => useContext(LangContext);
