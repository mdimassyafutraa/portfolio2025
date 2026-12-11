import { useEffect, useRef } from 'react';
import SectionHead from './SectionHead';
import Icon from './Icon';
import { useLang } from '../lib/i18n';
import { useScrollFrame } from '../lib/motion';
import { copy } from '../data/copy';

const DIM = 0.2;

// One span per word, so the scroll handler can light them up in reading order.
const Words = ({ text }) =>
  (text || '').split(/\s+/).filter(Boolean).map((w, i) => (
    <span key={i} data-w className="transition-opacity duration-150" style={{ opacity: DIM }}>
      {w}{' '}
    </span>
  ));

/**
 * Words start dim and light up one after another as the text scrolls up:
 * all dim when the block's top reaches 85% of the screen, all lit when its bottom reaches 60%.
 * Kept under reduced motion on purpose: it only changes brightness, nothing moves.
 */
function useScrollHighlight(ref) {
  useScrollFrame(() => {
    const box = ref.current;
    if (!box) return;
    const words = box.querySelectorAll('[data-w]');
    const vh = window.innerHeight;
    const r = box.getBoundingClientRect();
    const p = Math.min(Math.max((vh * 0.85 - r.top) / (r.height + vh * 0.25), 0), 1);
    const lit = p * words.length;
    words.forEach((w, k) => {
      const o = (DIM + (1 - DIM) * Math.min(Math.max(lit - k, 0), 1)).toFixed(2);
      if (w.style.opacity !== o) w.style.opacity = o;
    });
  });
}

const About = ({ about: a }) => {
  const { lang, t } = useLang();
  const c = copy.about;
  const text = useRef(null);
  useScrollHighlight(text);
  // New words after a language switch: light them before the next scroll.
  useEffect(() => {
    window.dispatchEvent(new Event('scroll'));
  }, [lang]);

  return (
    <section id="about" className="section">
      <div className="wrap">
        <SectionHead index="01" eyebrow="M. Dimas Syafutra" title={t(c.title)} />

        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          <figure className="lg:col-span-5" data-reveal="left">
            <div className="group relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-line bg-soft lg:sticky lg:top-24">
              <img
                src={a.image_url || '/img/about.webp'}
                alt={`${a.name || ''} - ${a.campus || ''}`}
                width="1200"
                height="1800"
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
              <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-surface/90 px-3 py-1.5 text-xs font-bold text-ink backdrop-blur">
                <Icon name="grad" className="h-3.5 w-3.5" />
                {a.campus}
              </span>
              <figcaption className="absolute inset-x-3 bottom-3 rounded-2xl bg-surface/90 p-4 backdrop-blur">
                <p className="font-extrabold tracking-tight">{a.name}</p>
                <p className="mt-0.5 text-sm text-muted">
                  {t(a.degree)} · {t(a.honours)}
                </p>
              </figcaption>
            </div>
          </figure>

          <div className="flex flex-col lg:col-span-7" data-reveal="right">
            <p className="eyebrow">{t(c.background)}</p>
            <div ref={text} className="mt-6 space-y-5 text-base leading-relaxed text-muted sm:text-[17px]">
              {(t(a.paragraphs) || []).map((p, i) => (
                <p key={i} className={i === 0 ? 'text-lg font-medium text-ink sm:text-xl' : ''}>
                  <Words text={p} />
                </p>
              ))}
              <p className="border-l-2 border-ink pl-5 text-ink">
                <Words text={t(a.closing)} />
              </p>
            </div>

            <dl className="mt-10 grid grid-cols-3 gap-3">
              {(a.keys || []).map(({ label, value }, i) => (
                <div key={i} className="card flex flex-col-reverse p-4 sm:p-5">
                  <dt className="mt-1 text-xs font-semibold text-muted">{t(label)}</dt>
                  <dd className="text-sm font-extrabold tracking-tight sm:text-base">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
