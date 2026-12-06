import { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import Icon from './Icon';
import { useScrollFrame } from '../lib/motion';
import { useLang } from '../lib/i18n';
import { navLinks } from '../data/navLinks';
import { copy } from '../data/copy';

const ThemeToggle = () => {
  const { t } = useLang();
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));

  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next ? '#0a0a0a' : '#fafaf9');
    try {
      localStorage.setItem('theme', next ? 'dark' : 'light');
    } catch {
      /* private mode: the choice lasts this visit only */
    }
  };

  return (
    <button type="button" onClick={toggle} aria-label={t(dark ? copy.toLight : copy.toDark)} className="icon-btn">
      <Icon name={dark ? 'sun' : 'moon'} className="h-[18px] w-[18px]" />
    </button>
  );
};

const languages = [
  { id: 'id', label: 'Bahasa Indonesia' },
  { id: 'en', label: 'English' },
];

const LangMenu = () => {
  const { lang, setLang, t } = useLang();
  const [open, setOpen] = useState(false);
  const box = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => !box.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="true"
        aria-controls="lang-menu"
        aria-label={t(copy.langSwitch)}
        className="flex h-10 items-center gap-1.5 rounded-full px-3 text-xs font-bold uppercase transition hover:bg-soft"
      >
        <Icon name="globe" className="h-4 w-4 text-muted" />
        {lang}
        <Icon name="chevronDown" className={`h-3.5 w-3.5 text-muted transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
      </button>

      <ul
        id="lang-menu"
        hidden={!open}
        className="absolute right-0 top-full mt-2 w-48 rounded-2xl border border-line bg-surface p-1.5 shadow-xl"
      >
        {languages.map(({ id, label }) => (
          <li key={id}>
            <button
              type="button"
              lang={id}
              aria-current={lang === id}
              onClick={() => {
                setLang(id);
                setOpen(false);
              }}
              className={`flex min-h-[40px] w-full items-center justify-between rounded-xl px-3 text-left text-sm font-semibold transition hover:bg-soft ${
                lang === id ? 'text-ink' : 'text-muted hover:text-ink'
              }`}
            >
              {label}
              {lang === id && <Icon name="check" className="h-4 w-4" />}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

const Header = ({ onNavigate, isHome }) => {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('home');
  const pill = useRef(null);
  const nav = useRef(null);

  // Scroll spy: the section whose top has passed a third of the screen is active.
  useScrollFrame(() => {
    setScrolled(window.scrollY > 16);
    if (!isHome) return;
    let current = 'home';
    for (const { id } of navLinks) {
      const el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.35) current = id;
    }
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = 'contact';
    setActive(current);
  });

  // The pill slides under the active link. Measured on the <li>: the link's own
  // offsetLeft is 0 because its <li> is the offset parent.
  const current = isHome ? active : 'work';
  const placePill = () => {
    const item = nav.current?.querySelector(`[data-id="${current}"]`)?.parentElement;
    if (!item || !pill.current) return;
    Object.assign(pill.current.style, {
      width: `${item.offsetWidth}px`,
      transform: `translateX(${item.offsetLeft}px)`,
      opacity: '1',
    });
  };
  useEffect(() => {
    placePill();
    document.fonts?.ready.then(placePill);
    window.addEventListener('resize', placePill);
    return () => window.removeEventListener('resize', placePill);
  }, [current]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const go = (e, id) => {
    e.preventDefault();
    setOpen(false);
    onNavigate(id);
  };

  return (
    <>
      <a href="#main" className="fixed left-4 top-3 z-[60] -translate-y-20 rounded-lg bg-ink px-4 py-2 text-sm font-bold text-bg focus:translate-y-0">
        {t(copy.skip)}
      </a>

      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled || open ? 'border-b border-line bg-bg/80 backdrop-blur-xl' : 'border-b border-transparent'
        }`}
      >
        <div className="wrap flex h-16 items-center justify-between gap-4">
          <a href="#home" onClick={(e) => go(e, 'home')} className="flex min-h-[44px] items-center gap-2.5 text-[15px] font-extrabold tracking-tight">
            <img src="/img/logo.webp" alt="" className="h-7 w-7 rounded-lg object-contain" />
            M. Dimas Syafutra
          </a>

          <nav aria-label="Navigasi utama" className="hidden lg:block">
            <ul ref={nav} className="relative flex items-center rounded-full border border-line bg-surface/70 p-1 text-sm font-semibold">
              <span ref={pill} aria-hidden="true" className="absolute left-0 top-1 h-[calc(100%-0.5rem)] rounded-full bg-ink opacity-0 transition-all duration-500 ease-out" />
              {navLinks.map(({ id, label }) => {
                const on = (isHome ? active : 'work') === id;
                return (
                  <li key={id} className="relative">
                    <a
                      href={`#${id}`}
                      data-id={id}
                      onClick={(e) => go(e, id)}
                      aria-current={on ? 'true' : undefined}
                      className={`block rounded-full px-4 py-2 transition-colors duration-300 ${on ? 'text-bg' : 'text-muted hover:text-ink'}`}
                    >
                      {label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-1">
            <LangMenu />
            <ThemeToggle />
            <a href="#contact" onClick={(e) => go(e, 'contact')} className="btn-solid ml-2 hidden min-h-[40px] px-4 xl:inline-flex">
              {t(copy.connect)} <Icon name="arrowUpRight" />
            </a>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={t(open ? copy.menuClose : copy.menuOpen)}
              className="icon-btn lg:hidden"
            >
              <Icon name={open ? 'close' : 'menu'} className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div id="mobile-menu" hidden={!open} className="border-t border-line lg:hidden">
          <nav aria-label="Menu" className="wrap py-4">
            <ul className="grid gap-1">
              {navLinks.map(({ id, label }, i) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    onClick={(e) => go(e, id)}
                    className="enter flex min-h-[48px] items-center justify-between rounded-xl px-3 text-lg font-bold transition hover:bg-soft"
                    style={{ '--i': i * 0.5 }}
                  >
                    {label}
                    <Icon name="arrow" className="h-4 w-4 text-muted" />
                  </a>
                </li>
              ))}
            </ul>
            <a href="#contact" onClick={(e) => go(e, 'contact')} className="btn-solid mt-4 w-full">
              {t(copy.connect)} <Icon name="arrowUpRight" />
            </a>
          </nav>
        </div>
      </header>
    </>
  );
};

Header.propTypes = {
  onNavigate: PropTypes.func.isRequired,
  isHome: PropTypes.bool,
};

export default Header;
