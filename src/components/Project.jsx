import { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import Icon from './Icon';
import SectionHead from './SectionHead';
import { useLang } from '../lib/i18n';
import { lockScroll, useScrollFrame } from '../lib/motion';
import { getProjects } from '../data/localize';
import { projectCategories } from '../data/projectData';
import { copy } from '../data/copy';

// Pinned horizontal scroll on wide, tall-enough screens; a plain grid elsewhere.
const PIN_QUERY = '(min-width: 1024px) and (min-height: 680px)';

const isLive = (p) => p.projectLink && p.projectLink !== '#';

const ProjectCard = ({ project, index, onOpen }) => {
  const { t } = useLang();
  const c = copy.project;
  const extra = project.tags.length - 3;

  return (
    <li data-reveal="up" className="pin:w-[380px] pin:shrink-0" style={{ '--d': `${(index % 3) * 100}ms` }}>
      <button type="button" onClick={() => onOpen(project)} aria-label={`${t(c.view)}: ${project.title}`} className="card-link group flex h-full w-full flex-col overflow-hidden text-left">
        <div className="relative aspect-[16/10] overflow-hidden border-b border-line bg-soft">
          <img src={project.imgSrc} alt="" loading="lazy" className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
          <span className="absolute inset-0 grid place-items-center bg-ink/0 opacity-0 transition duration-300 group-hover:bg-ink/40 group-hover:opacity-100">
            <span className="rounded-full bg-surface px-4 py-2 text-xs font-bold text-ink">{t(c.view)}</span>
          </span>
        </div>
        <div className="flex flex-1 flex-col p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-bold uppercase tracking-wider text-muted">{project.category}</span>
            <span className={`inline-flex items-center gap-1 text-[11px] font-bold ${isLive(project) ? 'text-live' : 'text-muted'}`}>
              <Icon name={isLive(project) ? 'globe' : 'lock'} className="h-3.5 w-3.5" />
              {t(isLive(project) ? c.live : c.private)}
            </span>
          </div>
          <h3 className="mt-3 text-xl font-extrabold tracking-tight">{project.title}</h3>
          <ul className="mt-4 flex flex-wrap gap-1.5">
            {project.tags.slice(0, 3).map((tag) => (
              <li key={tag} className="chip">{tag}</li>
            ))}
            {extra > 0 && <li className="chip">+{extra}</li>}
          </ul>
          <span className="mt-auto flex items-center gap-2 pt-6 text-sm font-bold">
            <span className="link-draw">{t(c.explore)}</span>
            <Icon name="arrow" className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </span>
        </div>
      </button>
    </li>
  );
};

ProjectCard.propTypes = {
  project: PropTypes.object.isRequired,
  index: PropTypes.number.isRequired,
  onOpen: PropTypes.func.isRequired,
};

const ProjectDialog = ({ project, onClose }) => {
  const { t } = useLang();
  const c = copy.project;
  const ref = useRef(null);

  useEffect(() => {
    const d = ref.current;
    if (!project || !d) return;
    d.showModal();
    lockScroll(true);
    return () => {
      lockScroll(false);
      if (d.open) d.close();
    };
  }, [project]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-labelledby="project-modal-title"
      className="m-auto max-h-[90svh] w-[min(760px,calc(100vw-2rem))] overflow-hidden rounded-3xl border border-line bg-bg p-0 text-ink"
    >
      {project && (
        <div className="flex max-h-[90svh] flex-col">
          <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-7">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-muted">{project.category}</p>
              <p className="text-sm font-bold">{t(c.details)}</p>
            </div>
            <button type="button" onClick={onClose} aria-label={t(c.closeLabel)} className="icon-btn border border-line">
              <Icon name="close" />
            </button>
          </div>

          <div data-lenis-prevent className="overflow-y-auto overscroll-contain">
            <img src={project.imgSrc} alt={project.title} className="aspect-[16/9] w-full border-b border-line object-cover object-top" />
            <div className="space-y-8 p-5 sm:p-7">
              <div>
                <h3 id="project-modal-title" className="text-3xl font-extrabold tracking-tight">{project.title}</h3>
                <p className="mt-3 leading-relaxed text-muted">{project.fullDesc || t(c.noDesc)}</p>
              </div>

              {project.highlights?.length > 0 && (
                <div className="rounded-2xl border border-line bg-soft p-5">
                  <h4 className="text-xs font-bold uppercase tracking-wider">{t(c.features)}</h4>
                  <ul className="mt-4 space-y-2.5">
                    {project.highlights.map((h) => (
                      <li key={h} className="flex gap-3 leading-relaxed text-muted">
                        <Icon name="check" className="mt-1 h-4 w-4 shrink-0 text-ink" />
                        {h}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted">{t(c.tools)}</h4>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <li key={tag} className="chip">{tag}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
            <button type="button" onClick={onClose} className="btn-line">{t(c.close)}</button>
            {isLive(project) ? (
              <a href={project.projectLink} target="_blank" rel="noopener noreferrer" className="btn-solid">
                {t(c.live)} <Icon name="arrowUpRight" />
              </a>
            ) : (
              <p className="inline-flex items-center gap-2 text-sm text-muted">
                <Icon name="lock" /> {t(c.notPublic)}
              </p>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
};

ProjectDialog.propTypes = {
  project: PropTypes.object,
  onClose: PropTypes.func.isRequired,
};

const Project = () => {
  const { t, lang } = useLang();
  const c = copy.project;
  const [filter, setFilter] = useState('All');
  const [activeId, setActiveId] = useState(null);
  const projects = getProjects(lang);
  const active = projects.find((p) => p.id === activeId) || null;
  const shown = filter === 'All' ? projects : projects.filter((p) => p.category === filter);

  const section = useRef(null);
  const track = useRef(null);

  // Section height = one screen + the track's overflow; scroll progress through it slides the track left.
  useScrollFrame(() => {
    const sec = section.current;
    const ul = track.current;
    if (!sec) return;
    if (!ul || !window.matchMedia(PIN_QUERY).matches) {
      sec.style.height = '';
      if (ul) ul.style.transform = '';
      return;
    }
    const dist = Math.max(ul.scrollWidth - ul.parentElement.clientWidth, 0);
    sec.style.height = `${window.innerHeight + dist}px`;
    const p = Math.min(Math.max(-sec.getBoundingClientRect().top / (dist || 1), 0), 1);
    ul.style.transform = `translate3d(${(-p * dist).toFixed(1)}px, 0, 0)`;
  });

  return (
    <section id="project" ref={section} className="border-t border-line">
      <div className="py-24 pin:sticky pin:top-0 pin:flex pin:h-[100svh] pin:flex-col pin:justify-center pin:overflow-hidden pin:py-0 pin:pt-16">
        <div className="wrap w-full">
          <div className="pin:[&>div]:mb-8">
            <SectionHead index="03" eyebrow={t(c.eyebrow)} title={t(c.title)} lead={t(c.lead)} />
          </div>

          <div role="group" aria-label={t(c.filterLabel)} className="-mx-5 mb-10 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0 pin:mb-8" data-reveal="up">
            {projectCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                aria-pressed={filter === cat}
                className={`min-h-[40px] shrink-0 rounded-full border px-4 text-sm font-bold transition duration-300 ${
                  filter === cat ? 'border-ink bg-ink text-bg' : 'border-line bg-surface text-muted hover:border-ink hover:text-ink'
                }`}
              >
                {cat === 'All' ? t(c.all) : cat}
              </button>
            ))}
          </div>

          {shown.length ? (
            <div>
              <ul ref={track} key={filter} className="grid gap-6 will-change-transform sm:grid-cols-2 lg:grid-cols-3 pin:flex pin:w-max">
                {shown.map((p, i) => (
                  <ProjectCard key={p.id} project={p} index={i} onOpen={(p) => setActiveId(p.id)} />
                ))}
              </ul>
            </div>
          ) : (
            <div className="card p-10 text-center">
              <p className="text-muted">{t(c.empty)}</p>
              <button type="button" onClick={() => setFilter('All')} className="btn-line mt-6">{t(c.showAll)}</button>
            </div>
          )}
        </div>
      </div>

      <ProjectDialog project={active} onClose={() => setActiveId(null)} />
    </section>
  );
};

export default Project;
