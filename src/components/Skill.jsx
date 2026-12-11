import { useState } from 'react';
import Icon from './Icon';
import SectionHead from './SectionHead';
import { useLang } from '../lib/i18n';
import { skillIcon } from '../lib/icons';
import { copy } from '../data/copy';

const LIMIT = 8;

const Skill = ({ skills: rows }) => {
  const { t } = useLang();
  const c = copy.skill;
  const [tab, setTab] = useState('all');
  const [expanded, setExpanded] = useState(false);

  const skills = rows.map((s) => ({ ...s, label: t(s.label), desc: t(s.description) }));
  const filtered = tab === 'all' ? skills : skills.filter((s) => s.category === tab);
  const shown = expanded ? filtered : filtered.slice(0, LIMIT);
  const remaining = Math.max(filtered.length - LIMIT, 0);

  const pick = (id) => {
    setTab(id);
    setExpanded(false);
  };

  return (
    <section id="skill" className="section">
      <div className="wrap">
        <SectionHead index="04" eyebrow="Skills" title={t(c.title)} />

        <div role="group" aria-label={t(c.filterLabel)} className="-mx-5 mb-10 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" data-reveal="up">
          {c.tabs.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => pick(id)}
              aria-pressed={tab === id}
              className={`min-h-[40px] shrink-0 rounded-full border px-4 text-sm font-bold transition duration-300 ${
                tab === id ? 'border-ink bg-ink text-bg' : 'border-line bg-surface text-muted hover:border-ink hover:text-ink'
              }`}
            >
              {t(label)}
            </button>
          ))}
        </div>

        {shown.length ? (
          <ul id="skill-list" key={tab} className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {shown.map((s, i) => (
              <li key={s.id} data-reveal="up" style={{ '--d': `${(i % 4) * 70}ms` }}>
                <div className="card group flex h-full items-start gap-4 p-4 hover:-translate-y-1 hover:border-ink/40">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-line bg-soft text-sm font-extrabold transition-colors duration-300 group-hover:bg-surface">
                    <img src={skillIcon(s, s.label)} alt="" className="h-6 w-6 object-contain" loading="lazy" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-bold leading-snug">{s.label}</p>
                    <p className="mt-1 text-sm leading-snug text-muted">{s.desc}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="card p-10 text-center text-muted">{t(c.empty)}</p>
        )}

        {remaining > 0 && (
          <div className="mt-10 flex justify-center">
            <button type="button" onClick={() => setExpanded((v) => !v)} aria-expanded={expanded} aria-controls="skill-list" className="btn-line">
              {expanded ? t(c.less) : t(c.more)(remaining)}
              <Icon name="chevronDown" className={`h-4 w-4 transition-transform duration-300 ${expanded ? 'rotate-180' : ''}`} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default Skill;
