// Default icons: an uploaded icon wins; otherwise /api/icon/<name> draws one (brand logo or first letter).

const HOST_ALIASES = { wa: 'whatsapp', t: 'telegram', youtu: 'youtube', fb: 'facebook', twitter: 'x' };

/** Icon name for a social link, from its URL: instagram.com -> instagram, wa.me -> whatsapp, mailto: -> gmail. */
export function socialKey(url = '', label = '') {
  if (/^mailto:/i.test(url)) return 'gmail';
  try {
    const parts = new URL(url).hostname.replace(/^www\./, '').split('.');
    const base = parts.length > 1 ? parts[parts.length - 2] : parts[0];
    return HOST_ALIASES[base] || base;
  } catch {
    return label;
  }
}

export const defaultIcon = (name) => `/api/icon/${encodeURIComponent(String(name || '?').slice(0, 60))}`;

export const skillIcon = (skill, labelText) => skill.icon_url || defaultIcon(labelText);

export const socialIcon = (social) => social.icon_url || defaultIcon(socialKey(social.url, social.label));
