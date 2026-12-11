import { supabase } from '@/lib/supabase';

const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|lighthouse|pingdom|vercel/i;
const done = () => new Response(null, { status: 204 });

// Records one page view. Called by the site once per browser session.
export async function POST(request) {
  const ua = request.headers.get('user-agent') || '';
  if (!ua || BOT.test(ua)) return done();

  let body;
  try {
    body = await request.json();
  } catch {
    return new Response('bad json', { status: 400 });
  }

  const vid = typeof body?.vid === 'string' && /^[a-zA-Z0-9-]{8,64}$/.test(body.vid) ? body.vid : null;
  if (!vid) return new Response('bad visitor id', { status: 400 });

  // Keep only the referring site's name, never the full URL.
  let referrer = '';
  try {
    const host = new URL(body.referrer).hostname.replace(/^www\./, '');
    if (host !== new URL(request.url).hostname) referrer = host.slice(0, 300);
  } catch {
    /* direct visit */
  }

  const { error } = await supabase.from('visits').insert({
    visitor_id: vid,
    path: String(body.path || '/').slice(0, 200),
    referrer,
    country: (request.headers.get('x-vercel-ip-country') || '').slice(0, 8) || null,
    device: /mobi|android|iphone|ipad/i.test(ua) ? 'mobile' : 'desktop',
  });
  if (error) console.error('visit insert failed', error.message);
  return done();
}
