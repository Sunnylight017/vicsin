/**
 * Receives the hotline form and forwards it by email through Resend.
 * Runs on the server (Vercel Functions), so nothing here reaches the browser.
 *
 * Environment variables, set in Vercel under Settings > Environment Variables:
 *   RESEND_API_KEY      secret key from resend.com
 *   CONTACT_TO_EMAIL    where messages are delivered
 *   CONTACT_FROM_EMAIL  optional sender, once vicsin has its own verified domain
 */
import { limits, validate, type ContactFields } from '../src/lib/contact.js';

const reply = (status: number, body: Record<string, unknown>) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

/** Only accept submissions sent from this site's own pages. */
function sameOrigin(request: Request) {
  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function POST(request: Request): Promise<Response> {
  if (!sameOrigin(request)) return reply(403, { error: 'forbidden' });

  let input: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > limits.message * 4) return reply(413, { error: 'too-long' });
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) throw new Error('not an object');
    input = parsed as Record<string, unknown>;
  } catch {
    return reply(400, { error: 'unreadable' });
  }

  const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');
  const fields: ContactFields = {
    // Line breaks are removed because the name is used in the subject line.
    name: text(input.name).replace(/\s+/g, ' '),
    email: text(input.email),
    message: text(input.message),
  };
  const errors = validate(fields);
  if (Object.keys(errors).length) return reply(422, { error: 'invalid', errors });

  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!key || !to) {
    console.error('Contact form: RESEND_API_KEY or CONTACT_TO_EMAIL is not set.');
    return reply(503, { error: 'not-configured' });
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL || 'vicsin hotline <onboarding@resend.dev>',
        to: [to],
        reply_to: fields.email,
        subject: `The hotline: ${fields.name}`,
        text: `Name: ${fields.name}\nEmail: ${fields.email}\n\n${fields.message}\n`,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      console.error('Contact form: Resend answered', response.status, await response.text());
      return reply(502, { error: 'not-delivered' });
    }
  } catch (error) {
    console.error('Contact form: Resend could not be reached.', error);
    return reply(502, { error: 'not-delivered' });
  }
  return reply(200, { ok: true });
}
