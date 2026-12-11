import * as simpleIcons from 'simple-icons';

// Icons already shipped in /public/img/icon (LinkedIn is not in simple-icons, so these come first).
const LOCAL = {
  bootstrap: 'bootstrap', clerk: 'clerk', figma: 'figma', git: 'git', github: 'github', gmail: 'gmail',
  instagram: 'instagram', javascript: 'javascript', laravel: 'laravel', linkedin: 'linkedin', mysql: 'mysql',
  nextjs: 'next-js', php: 'php', react: 'react', supabase: 'supabase', tailwindcss: 'tailwindcss',
  whatsapp: 'whatsapp', wordpress: 'wordpress',
};
const ALIASES = { email: 'gmail', mail: 'gmail', ig: 'instagram', wa: 'whatsapp', reactjs: 'react', gitgithub: 'github', twitter: 'x', tailwind: 'tailwindcss' };

const norm = (s) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g, '');

// Built once per server instance: normalized slug and title -> icon.
const index = new Map();
for (const icon of Object.values(simpleIcons)) {
  if (!icon?.path) continue;
  index.set(icon.slug, icon);
  if (!index.has(norm(icon.title))) index.set(norm(icon.title), icon);
}

const headers = { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'public, max-age=86400, s-maxage=604800' };
const esc = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

export async function GET(request, { params }) {
  const raw = decodeURIComponent((await params).name || '').slice(0, 60);
  let key = norm(raw);
  key = ALIASES[key] || key;

  if (LOCAL[key]) return Response.redirect(new URL(`/img/icon/${LOCAL[key]}.svg`, request.url), 308);

  const icon = index.get(key);
  if (icon) {
    return new Response(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><title>${esc(icon.title)}</title><path fill="#${icon.hex}" d="${icon.path}"/></svg>`,
      { headers }
    );
  }

  // No brand icon: the first letter, as the old site did for skills without a logo.
  const letter = esc((raw.trim()[0] || '?').toUpperCase());
  return new Response(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><text x="12" y="17" text-anchor="middle" font-family="system-ui,sans-serif" font-size="15" font-weight="800" fill="#6b6b68">${letter}</text></svg>`,
    { headers }
  );
}
