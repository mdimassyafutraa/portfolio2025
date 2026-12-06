import { useState } from 'react';
import Icon from './Icon';
import SectionHead from './SectionHead';
import { useLang } from '../lib/i18n';
import { copy } from '../data/copy';

const EMAIL = 'mdimassyafutra10@gmail.com';
const PHONE = '0813-7995-558';
const WHATSAPP = 'https://wa.me/628137995558';

const socials = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/m-dimas-syafutra', icon: '/img/icon/linkedin.svg' },
  { label: 'GitHub', href: 'https://github.com/mdimassyafutraa?tab=repositories', icon: '/img/icon/github.svg' },
  { label: 'Instagram', href: 'https://www.instagram.com/_mdimas.s/', icon: '/img/icon/instagram.svg' },
];

const field =
  'mt-2 w-full rounded-xl border border-line bg-bg px-4 py-3 text-ink placeholder:text-muted/70 transition focus:border-ink focus:outline-none';

const Contact = () => {
  const { t } = useLang();
  const c = copy.contact;
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', message: '' });

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const sendWhatsApp = () => {
    const text = [
      `${t(c.waIntro)} ${form.name.trim() || t(c.waDefaultName)}.`,
      `Email: ${form.email.trim() || '-'}`,
      `${t(c.waMessage)}: ${form.message.trim() || t(c.waDefault)}`,
    ].join('\n');
    window.open(`${WHATSAPP}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <section id="contact" className="section">
      <div className="wrap">
        <SectionHead index="05" eyebrow={t(c.eyebrow)} title={t(c.title)} lead={t(c.lead)} />

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="grid gap-4 lg:col-span-5" data-reveal="left">
            <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" aria-label={`${t(c.waLabel)} ${PHONE}`} className="card-link group flex items-center gap-4 p-5">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-line bg-soft">
                <img src="/img/icon/whatsapp.svg" alt="" width={24} height={24} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-bold uppercase tracking-wider text-muted">WhatsApp</span>
                <span className="block text-lg font-extrabold tracking-tight">{PHONE}</span>
                <span className="block text-sm text-muted">{t(c.waNote)}</span>
              </span>
              <Icon name="arrowUpRight" className="h-5 w-5 text-muted transition group-hover:text-ink" />
            </a>

            <div className="card p-5">
              <div className="flex items-center gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-line bg-soft">
                  <img src="/img/icon/gmail.svg" alt="" width={24} height={24} />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-bold uppercase tracking-wider text-muted">Email</span>
                  <span className="block break-all font-extrabold tracking-tight sm:text-lg">{EMAIL}</span>
                  <span className="block text-sm text-muted">{t(c.emailNote)}</span>
                </span>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-2">
                <a href={`mailto:${EMAIL}`} className="btn-solid min-h-[44px] px-3">
                  <Icon name="send" /> {t(c.sendEmail)}
                </a>
                <button type="button" onClick={copyEmail} className="btn-line min-h-[44px] px-3">
                  <Icon name={copied ? 'check' : 'copy'} />
                  <span aria-live="polite">{t(copied ? c.copied : c.copy)}</span>
                </button>
              </div>
            </div>

            <div className="card p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-muted">{t(c.online)}</p>
              <ul className="mt-3 divide-y divide-line">
                {socials.map(({ label, href, icon }) => (
                  <li key={label}>
                    <a href={href} target="_blank" rel="noopener noreferrer" className="group flex min-h-[48px] items-center gap-3 font-bold">
                      <img src={icon} alt="" width={18} height={18} loading="lazy" className="dark:invert-[.85]" />
                      <span className="link-draw">{label}</span>
                      <Icon name="arrowUpRight" className="ml-auto h-4 w-4 text-muted transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <form action="https://getform.io/f/alllpmpa" method="POST" className="card p-6 sm:p-8 lg:col-span-7" data-reveal="right">
            <h3 className="text-2xl font-extrabold tracking-tight">{t(c.formTitle)}</h3>
            <p className="mt-2 leading-relaxed text-muted">{t(c.formLead)}</p>

            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="c-name" className="text-sm font-bold">{t(c.name)}</label>
                <input id="c-name" name="name" required autoComplete="name" value={form.name} onChange={onChange} placeholder={t(c.namePh)} className={field} />
              </div>
              <div>
                <label htmlFor="c-email" className="text-sm font-bold">{t(c.email)}</label>
                <input id="c-email" name="email" type="email" required autoComplete="email" value={form.email} onChange={onChange} placeholder={t(c.emailPh)} className={field} />
              </div>
            </div>
            <div className="mt-5">
              <label htmlFor="c-message" className="text-sm font-bold">{t(c.message)}</label>
              <textarea id="c-message" name="message" required rows={6} value={form.message} onChange={onChange} placeholder={t(c.messagePh)} className={`${field} resize-none`} />
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <button type="submit" className="btn-solid">
                <Icon name="send" /> {t(c.send)}
              </button>
              <button type="button" onClick={sendWhatsApp} className="btn-line">
                <img src="/img/icon/whatsapp.svg" alt="" width={18} height={18} /> {t(c.sendWa)}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};

export default Contact;
