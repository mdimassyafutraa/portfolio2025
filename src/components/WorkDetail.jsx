import { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import Icon from './Icon';
import { lockScroll, useScrollFrame } from '../lib/motion';
import { useLang } from '../lib/i18n';
import { getWorks } from '../data/localize';
import { copy } from '../data/copy';

const Lightbox = ({ photos, index, onChange, onClose }) => {
  const { t } = useLang();
  const c = copy.detail;
  const ref = useRef(null);
  const touchX = useRef(0);
  const open = index !== null;

  useEffect(() => {
    const d = ref.current;
    if (!open || !d) return;
    d.showModal();
    lockScroll(true);
    return () => {
      lockScroll(false);
      if (d.open) d.close();
    };
  }, [open]);

  const step = (dir) => onChange((index + dir + photos.length) % photos.length);
  const photo = open ? photos[index] : null;

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') step(1);
        if (e.key === 'ArrowLeft') step(-1);
      }}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
      }}
      aria-label={t(c.galleryLabel)}
      className="m-0 h-[100svh] max-h-none w-screen max-w-none bg-transparent p-0"
    >
      {photo && (
        <div className="flex h-full flex-col items-center justify-center gap-4 p-4 sm:p-10" onClick={(e) => e.target === e.currentTarget && onClose()}>
          <img src={photo.src} alt={photo.title} className="max-h-[76svh] max-w-full rounded-2xl object-contain" />
          <p className="text-center text-sm font-semibold text-white">{photo.title}</p>
          <div className="flex items-center gap-3 text-white">
            <button type="button" onClick={() => step(-1)} aria-label={t(c.prev)} className="grid h-11 w-11 place-items-center rounded-full border border-white/30 hover:border-white">
              <Icon name="chevronLeft" />
            </button>
            <p className="min-w-[4.5rem] text-center text-sm tabular-nums" aria-live="polite">
              {index + 1} / {photos.length}
            </p>
            <button type="button" onClick={() => step(1)} aria-label={t(c.next)} className="grid h-11 w-11 place-items-center rounded-full border border-white/30 hover:border-white">
              <Icon name="chevronRight" />
            </button>
            <button type="button" onClick={onClose} aria-label={t(c.closePhoto)} className="ml-3 grid h-11 w-11 place-items-center rounded-full bg-white text-black">
              <Icon name="close" />
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
};

Lightbox.propTypes = {
  photos: PropTypes.array.isRequired,
  index: PropTypes.number,
  onChange: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
};

const WorkDetail = ({ workId, onBack }) => {
  const { t, lang } = useLang();
  const c = copy.detail;
  const [photo, setPhoto] = useState(null);
  const [stageIndex, setStageIndex] = useState(-1);
  const page = useRef(null);
  const timeline = useRef(null);
  const fill = useRef(null);
  const bar = useRef(null);
  const pct = useRef(null);
  const work = getWorks(lang).find((w) => w.id === workId);

  // Page progress bar, plus the timeline fill and active stage (measured at the screen centre).
  useScrollFrame(() => {
    const doc = document.documentElement;
    const pageP = window.scrollY / Math.max(doc.scrollHeight - window.innerHeight, 1);
    if (page.current) page.current.style.transform = `scaleX(${pageP})`;

    const ol = timeline.current;
    if (!ol) return;
    const mid = window.innerHeight * 0.55;
    const r = ol.getBoundingClientRect();
    const p = Math.min(Math.max((mid - r.top) / r.height, 0), 1);
    fill.current.style.transform = `scaleY(${p})`;
    if (bar.current) bar.current.style.transform = `scaleX(${p})`;
    if (pct.current) pct.current.textContent = `${Math.round(p * 100)}%`;
    let idx = -1;
    ol.querySelectorAll(':scope > li').forEach((li, i) => {
      if (li.getBoundingClientRect().top < mid) idx = i;
    });
    setStageIndex(idx);
  });

  if (!work) {
    return (
      <section className="wrap flex min-h-[80svh] flex-col items-center justify-center pt-24 text-center">
        <h1 className="h-section">{t(c.notFound)}</h1>
        <p className="mt-4 text-muted">{t(c.notFoundLead)}</p>
        <a href="#home" className="btn-solid mt-8">
          <Icon name="back" /> {t(c.home)}
        </a>
      </section>
    );
  }

  const stages = [...work.careerStages].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const facts = [
    { icon: 'building', text: work.company },
    { icon: 'calendar', text: work.period },
    { icon: 'pin', text: work.location },
  ];

  return (
    <article className="pt-24 lg:pt-28">
      <div aria-hidden="true" className="fixed inset-x-0 top-16 z-40 h-0.5">
        <div ref={page} className="h-full origin-left scale-x-0 bg-ink" />
      </div>
      <header className="wrap">
        <button type="button" onClick={onBack} className="btn-line min-h-[40px] px-4">
          <Icon name="back" /> {t(c.back)}
        </button>

        <div className="mt-12 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="enter eyebrow" style={{ '--i': 0 }}>{t(c.eyebrow)}</p>
            <h1 className="enter h-section mt-4" style={{ '--i': 1 }}>{work.role}</h1>
            <ul className="enter mt-6 flex flex-wrap gap-2" style={{ '--i': 2 }}>
              {facts.map(({ icon, text }) => (
                <li key={icon} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-sm font-semibold">
                  <Icon name={icon} className="h-4 w-4 text-muted" /> {text}
                </li>
              ))}
            </ul>
            <p className="enter mt-6 max-w-[60ch] text-lg leading-relaxed text-muted" style={{ '--i': 3 }}>{work.summary}</p>
          </div>
          <div className="enter lg:col-span-5" style={{ '--i': 2 }}>
            <div className="aspect-[4/3] overflow-hidden rounded-[2rem] border border-line bg-soft">
              <img src={work.cover} alt={work.company} className="h-full w-full object-cover" />
            </div>
          </div>
        </div>
      </header>

      {stages.length > 0 && (
        <section className="section mt-20" aria-labelledby="stages-title">
          <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Pinned while the stages scroll past. */}
            <div className="self-start lg:sticky lg:top-28 lg:col-span-4" data-reveal="up">
              <p className="eyebrow">{t(c.stagesEyebrow)}</p>
              <h2 id="stages-title" className="h-section mt-4">{t(c.stagesTitle)}</h2>
              <p className="mt-4 text-muted">{t(c.stagesLead)}</p>

              <ol className="mt-8 hidden space-y-1 lg:block" aria-hidden="true">
                {stages.map((s, i) => (
                  <li
                    key={s.order}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition-colors duration-500 ${
                      i === stageIndex ? 'bg-ink text-bg' : i < stageIndex ? 'text-ink' : 'text-muted'
                    }`}
                  >
                    <span className="tabular-nums">{s.stepNumber}</span>
                    <span className="truncate">{s.stageTitle}</span>
                  </li>
                ))}
              </ol>
              <div className="mt-6 hidden items-center gap-3 lg:flex">
                <div className="h-1 flex-1 overflow-hidden rounded-full bg-line">
                  <div ref={bar} className="h-full origin-left scale-x-0 rounded-full bg-ink" />
                </div>
                <span ref={pct} className="w-10 text-right text-xs font-bold tabular-nums text-muted">0%</span>
              </div>
            </div>

            <div className="lg:col-span-8">
              <ol ref={timeline} className="relative space-y-8 pl-8 sm:pl-12">
                {/* Track and the fill that grows with scroll. */}
                <span aria-hidden="true" className="absolute bottom-0 left-[7px] top-0 w-px bg-line" />
                <span ref={fill} aria-hidden="true" className="absolute left-[7px] top-0 h-full w-px origin-top scale-y-0 bg-ink" />
                {stages.map((s, i) => (
                  <li key={s.order} className="relative" data-reveal="up">
                    <span
                      aria-hidden="true"
                      className={`absolute -left-8 top-7 h-[15px] w-[15px] rounded-full border-2 border-ink transition-colors duration-500 sm:-left-12 ${
                        i <= stageIndex ? 'bg-ink' : 'bg-bg'
                      }`}
                    />
                    <div className={`card p-6 transition-opacity duration-500 sm:p-8 ${i <= stageIndex ? 'opacity-100' : 'lg:opacity-50'}`}>
                      <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                        <span className="rounded-full bg-ink px-2.5 py-1 text-bg">{s.stepNumber}</span>
                        <span className="chip">{s.badge}</span>
                        <span className="text-muted">{s.period}</span>
                      </div>
                      <h3 className="mt-4 text-2xl font-extrabold tracking-tight">{s.stageTitle}</h3>
                      <p className="mt-2 leading-relaxed text-muted">{s.desc}</p>
                      <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
                        {s.responsibilities.map((r) => (
                          <li key={r} className="flex gap-2.5 text-sm leading-relaxed text-muted">
                            <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-ink" />
                            {r}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </li>
                ))}
              </ol>

              <div className="mt-14" data-reveal="up">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted">{t(c.skills)}</h3>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {work.skills.map((s) => (
                    <li key={s} className="rounded-full border border-line bg-surface px-3.5 py-1.5 text-sm font-semibold">{s}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="section" aria-labelledby="gallery-title">
        <div className="wrap">
          <h2 id="gallery-title" className="h-section mb-12" data-reveal="up">{t(c.gallery)}</h2>
          {work.gallery.length ? (
            <ul className="columns-1 gap-4 sm:columns-2 lg:columns-3 [&>li]:mb-4">
              {work.gallery.map((g, i) => (
                <li key={g.src} className="break-inside-avoid" data-reveal="up" style={{ '--d': `${(i % 3) * 90}ms` }}>
                  <button
                    type="button"
                    onClick={() => setPhoto(i)}
                    aria-label={`${t(c.viewPhoto)} ${g.title}`}
                    className="group relative block w-full overflow-hidden rounded-2xl border border-line bg-soft"
                  >
                    <img src={g.src} alt={g.title} loading="lazy" className="w-full transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
                    <span className="absolute inset-x-2 bottom-2 translate-y-2 rounded-xl bg-surface/90 px-3 py-2 text-left text-xs font-bold text-ink opacity-0 backdrop-blur transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                      {g.title}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted">{t(c.noPhotos)}</p>
          )}
        </div>
      </section>

      <Lightbox photos={work.gallery} index={photo} onChange={setPhoto} onClose={() => setPhoto(null)} />
    </article>
  );
};

WorkDetail.propTypes = {
  workId: PropTypes.string,
  onBack: PropTypes.func.isRequired,
};

export default WorkDetail;
