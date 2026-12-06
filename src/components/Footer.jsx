import PropTypes from 'prop-types';
import Icon from './Icon';
import { navLinks } from '../data/navLinks';
import { useLang } from '../lib/i18n';
import { copy } from '../data/copy';

const socials = [
  { label: 'WhatsApp', href: 'https://wa.me/628137995558' },
  { label: 'Email', href: 'mailto:mdimassyafutra10@gmail.com' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/m-dimas-syafutra' },
  { label: 'GitHub', href: 'https://github.com/mdimassyafutraa' },
];

const Footer = ({ onNavigate }) => {
  const { t } = useLang();
  const c = copy.footer;
  const go = (e, id) => {
    e.preventDefault();
    onNavigate(id);
  };

  return (
    <footer className="border-t border-line">
      <div className="wrap py-16 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6" data-reveal="up">
            <p className="eyebrow">{t(c.eyebrow)}</p>
            <h2 className="h-section mt-4">{t(c.title)}</h2>
            <p className="mt-4 max-w-[46ch] leading-relaxed text-muted">{t(c.lead)}</p>
            <a href="#contact" onClick={(e) => go(e, 'contact')} className="btn-solid mt-8">
              {t(c.cta)} <Icon name="arrow" />
            </a>
          </div>

          <nav aria-label={t(c.nav)} className="lg:col-span-3" data-reveal="up" style={{ '--d': '100ms' }}>
            <p className="text-xs font-bold uppercase tracking-wider text-muted">{t(c.nav)}</p>
            <ul className="mt-4 grid gap-1">
              {navLinks.map(({ id, label }) => (
                <li key={id}>
                  <a href={`#${id}`} onClick={(e) => go(e, id)} className="link-draw inline-flex min-h-[36px] items-center font-semibold">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-3" data-reveal="up" style={{ '--d': '200ms' }}>
            <p className="text-xs font-bold uppercase tracking-wider text-muted">{t(c.connect)}</p>
            <ul className="mt-4 grid gap-1">
              {socials.map(({ label, href }) => (
                <li key={label}>
                  <a
                    href={href}
                    target={href.startsWith('http') ? '_blank' : undefined}
                    rel="noopener noreferrer"
                    className="group inline-flex min-h-[36px] items-center gap-1.5 font-semibold"
                  >
                    <span className="link-draw">{label}</span>
                    <Icon name="arrowUpRight" className="h-3.5 w-3.5 text-muted transition group-hover:text-ink" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-line pt-8 text-sm sm:flex-row sm:items-center sm:justify-between">
          <a href="#home" onClick={(e) => go(e, 'home')} aria-label={t(c.home)} className="flex items-center gap-3">
            <img src="/img/icon/logo.svg" alt="" width={28} height={28} loading="lazy" className="dark:invert" />
            <span>
              <span className="block font-extrabold">M. Dimas Syafutra</span>
              <span className="block text-xs text-muted">{c.role}</span>
            </span>
          </a>
          <p className="text-muted">© {new Date().getFullYear()} M. Dimas Syafutra.</p>
        </div>
      </div>
    </footer>
  );
};

Footer.propTypes = {
  onNavigate: PropTypes.func.isRequired,
};

export default Footer;
