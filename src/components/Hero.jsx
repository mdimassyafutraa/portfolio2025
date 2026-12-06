import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import Icon from './Icon';
import { useLang } from '../lib/i18n';
import { copy } from '../data/copy';

/** Types `text` one character at a time; restarts when the text changes (language switch). */
const useTyping = (text, { speed = 22, delay = 700 } = {}) => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    setCount(0);
    let id;
    const start = setTimeout(() => {
      id = setInterval(() => setCount((n) => (n >= text.length ? (clearInterval(id), n) : n + 1)), speed);
    }, delay);
    return () => {
      clearTimeout(start);
      clearInterval(id);
    };
  }, [text, speed, delay]);
  return text.slice(0, count);
};

const Hero = ({ onNavigate }) => {
  const { t } = useLang();
  const c = copy.hero;
  const lead = t(c.lead);
  const typed = useTyping(lead);

  const go = (e, id) => {
    e.preventDefault();
    onNavigate(id);
  };

  return (
    <section id="home" className="flex min-h-[100svh] items-center pb-16 pt-28 lg:pb-10 lg:pt-24">
      <div className="wrap grid items-center gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7" data-parallax="-0.06">
          <p className="enter inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-bold" style={{ '--i': 0 }}>
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-live opacity-60" />
              <span className="blink relative inline-flex h-2 w-2 rounded-full bg-live" />
            </span>
            {t(c.badge)}
          </p>

          <h1 className="enter mt-6 max-w-[14ch] text-[2.75rem] font-extrabold leading-[1.02] tracking-[-0.045em] sm:text-6xl lg:text-[4.5rem]" style={{ '--i': 1 }}>
            {t(c.title)}
          </h1>

          {/* The invisible full text holds the height so nothing jumps while typing. */}
          <p className="relative mt-6 max-w-[54ch] text-base leading-relaxed text-muted sm:text-lg">
            <span className="sr-only">{lead}</span>
            <span aria-hidden="true" className="invisible">{lead}</span>
            <span aria-hidden="true" className="caret absolute inset-0">{typed}</span>
          </p>

          <div className="enter mt-9 flex flex-col gap-3 sm:flex-row" style={{ '--i': 3 }}>
            <a href="#contact" onClick={(e) => go(e, 'contact')} className="btn-solid">
              {t(c.contact)} <Icon name="arrow" />
            </a>
            <a href="#about" onClick={(e) => go(e, 'about')} className="btn-line">
              {t(c.scroll)} <Icon name="arrowDown" />
            </a>
          </div>
        </div>

        <div className="enter mx-auto w-full max-w-[400px] lg:col-span-5 lg:max-w-[440px]" style={{ '--i': 2 }}>
          <img src="/img/hero.webp" alt="M. Dimas Syafutra" width="880" height="1174" data-parallax="0.12" className="h-auto w-full [mask-image:linear-gradient(to_bottom,black_86%,transparent)]" />
        </div>
      </div>
    </section>
  );
};

Hero.propTypes = {
  onNavigate: PropTypes.func.isRequired,
};

export default Hero;
