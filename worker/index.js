// Cloudflare Worker for zvillemortgage.com.
// Serves the built site from ./dist, sends www and http to https://www.zvillemortgage.com,
// and handles:
//
//   POST /api/contact  contact form -> emailed to the loan officer (Resend)
//
// Secret (set with `npx wrangler secret put RESEND_API_KEY`):
//   RESEND_API_KEY  API key from resend.com
// Vars (wrangler.jsonc):
//   CONTACT_TO      inbox that receives messages (comma-separate several)
//   CONTACT_FROM    verified sender, e.g. "Zville Mortgage <hello@zvillemortgage.com>"

const CANONICAL_HOST = 'www.zvillemortgage.com';
const INTERESTS = ['Buying a home', 'Cornerstone Flexline', 'Refinance', 'Relocating to Zionsville', 'Become a partner', 'Other'];

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

const str = (v, max) => (typeof v === 'string' ? v.trim() : '').slice(0, max + 1);

async function readJson(request) {
  if (!(request.headers.get('content-type') || '').includes('application/json')) return null;
  const raw = await request.text();
  if (raw.length > 20000) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function handleContact(request, env) {
  if (env.LIMITER) {
    const ip = request.headers.get('cf-connecting-ip') || 'unknown';
    const { success } = await env.LIMITER.limit({ key: `contact:${ip}` });
    if (!success) return json({ error: 'Too many requests. Please try again in a minute.' }, 429);
  }
  const b = await readJson(request);
  if (!b) return json({ error: 'Invalid request.' }, 400);

  // Honeypot field: bots fill it, people never see it.
  if (str(b.website, 200)) return json({ ok: true });

  // Same limits as the original form.
  const d = {
    name: str(b.name, 120),
    email: str(b.email, 200),
    phone: str(b.phone, 40),
    interest: str(b.interest, 80),
    message: str(b.message, 2000),
  };
  const ok =
    d.name && d.name.length <= 120 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email) && d.email.length <= 200 &&
    d.phone.length <= 40 &&
    INTERESTS.includes(d.interest) &&
    d.message.length <= 2000;
  if (!ok) return json({ error: 'Please enter your name and a valid email.' }, 400);

  if (!env.RESEND_API_KEY || !env.CONTACT_TO || !env.CONTACT_FROM) {
    console.error('Email is not configured: set RESEND_API_KEY, CONTACT_TO and CONTACT_FROM.');
    return json({ error: 'Not configured.' }, 500);
  }

  const received = new Date().toLocaleString('en-US', { timeZone: 'America/Indiana/Indianapolis' });
  const text = [
    'New message from the zvillemortgage.com contact form',
    '',
    `Name:              ${d.name}`,
    `Phone:             ${d.phone || '(not given)'}`,
    `Email:             ${d.email}`,
    `Interested in:     ${d.interest}`,
    '',
    'Message:',
    d.message || '(no message)',
    '',
    `Received: ${received} (Indianapolis time)`,
  ].join('\n');

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.CONTACT_FROM,
      to: env.CONTACT_TO.split(',').map((s) => s.trim()),
      reply_to: d.email,
      subject: `Website inquiry (${d.interest}): ${d.name.replace(/[\r\n]/g, ' ')}`,
      text,
    }),
  });
  if (!res.ok) {
    console.error('Resend error', res.status, await res.text());
    return json({ error: 'Could not send.' }, 502);
  }
  return json({ ok: true });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    // One address for search engines: https://www.zvillemortgage.com
    const onDomain = url.hostname === 'zvillemortgage.com' || url.hostname === CANONICAL_HOST;
    if (onDomain && (url.protocol === 'http:' || url.hostname !== CANONICAL_HOST)) {
      url.protocol = 'https:';
      url.hostname = CANONICAL_HOST;
      return Response.redirect(url.toString(), 301);
    }
    const { pathname } = url;
    if (pathname === '/api/contact') {
      if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);
      return handleContact(request, env);
    }
    if (pathname.startsWith('/api/')) return json({ error: 'Not found.' }, 404);
    return env.ASSETS.fetch(request);
  },
};
