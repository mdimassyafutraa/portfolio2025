import SectionHead from './SectionHead';
import Icon from './Icon';
import { useLang } from '../lib/i18n';
import { copy } from '../data/copy';

const About = () => {
  const { t } = useLang();
  const c = copy.about;

  return (
    <section id="about" className="section">
      <div className="wrap">
        <SectionHead index="01" eyebrow="M. Dimas Syafutra" title={t(c.title)} />

        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          <figure className="lg:col-span-5" data-reveal="left">
            <div className="group relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-line bg-soft lg:sticky lg:top-24">
              <img
                src="/img/about.webp"
                alt="M. Dimas Syafutra - Wisuda Universitas Amikom Yogyakarta"
                width="1200"
                height="1800"
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
              <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-surface/90 px-3 py-1.5 text-xs font-bold text-ink backdrop-blur">
                <Icon name="grad" className="h-3.5 w-3.5" />
                {c.campus}
              </span>
              <figcaption className="absolute inset-x-3 bottom-3 rounded-2xl bg-surface/90 p-4 backdrop-blur">
                <p className="font-extrabold tracking-tight">{c.name}</p>
                <p className="mt-0.5 text-sm text-muted">
                  {t(c.degree)} · {t(c.honours)}
                </p>
              </figcaption>
            </div>
          </figure>

          <div className="flex flex-col lg:col-span-7" data-reveal="right">
            <p className="eyebrow">{t(c.background)}</p>
            <div className="mt-6 space-y-5 text-base leading-relaxed text-muted sm:text-[17px]">
              {t(c.paragraphs).map((p, i) => (
                <p key={i} className={i === 0 ? 'text-lg font-medium text-ink sm:text-xl' : ''}>
                  {p}
                </p>
              ))}
              <p className="border-l-2 border-ink pl-5 text-ink">{t(c.closing)}</p>
            </div>

            <dl className="mt-10 grid grid-cols-3 gap-3">
              {c.keys.map(({ label, value }) => (
                <div key={value} className="card flex flex-col-reverse p-4 sm:p-5">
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
