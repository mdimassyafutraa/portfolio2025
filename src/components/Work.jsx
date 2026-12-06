import PropTypes from 'prop-types';
import Icon from './Icon';
import SectionHead from './SectionHead';
import { useLang } from '../lib/i18n';
import { getWorks } from '../data/localize';
import { copy } from '../data/copy';

const Work = ({ onSelectWork }) => {
  const { t, lang } = useLang();
  const c = copy.work;

  return (
    <section id="work" className="section">
      <div className="wrap">
        <SectionHead index="02" eyebrow="Work" title={t(c.title)} lead={t(c.lead)} />

        <ul className="grid gap-6 md:grid-cols-2">
          {getWorks(lang).map((w, i) => (
            <li key={w.id} data-reveal={i % 2 ? 'right' : 'left'}>
              <a
                href={`#/work/${w.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onSelectWork(w);
                }}
                className="card-link group flex h-full flex-col overflow-hidden p-2"
              >
                <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-soft">
                  <img
                    src={w.cover}
                    alt={w.company}
                    loading="lazy"
                    data-parallax="0.08"
                    className="h-full w-full scale-110 object-cover transition-transform duration-700 ease-out group-hover:scale-[1.14]"
                  />
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-surface/90 px-3 py-1.5 text-xs font-bold text-ink backdrop-blur">
                    <Icon name="calendar" className="h-3.5 w-3.5" />
                    {w.period}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted">
                    <Icon name="building" className="h-3.5 w-3.5" />
                    {w.company}
                  </p>
                  <h3 className="mt-3 text-2xl font-extrabold tracking-tight">{w.displayRole}</h3>
                  <p className="mt-3 leading-relaxed text-muted">{w.summary}</p>
                  <div className="mt-auto flex items-center justify-between border-t border-line pt-5 text-sm font-bold">
                    <span className="link-draw">
                      {t(c.more)} <span className="font-medium text-muted">({w.gallery.length} {t(c.photos)})</span>
                    </span>
                    <span className="grid h-9 w-9 place-items-center rounded-full border border-line transition duration-300 group-hover:border-ink group-hover:bg-ink group-hover:text-bg">
                      <Icon name="arrow" />
                    </span>
                  </div>
                </div>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

Work.propTypes = {
  onSelectWork: PropTypes.func.isRequired,
};

export default Work;
