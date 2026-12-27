/**
 * Shared by the functions in api/: checks where a form came from, reads it,
 * and forwards it by email through Resend. Runs on the server only.
 *
 * Environment variables, set in Vercel under Settings > Environment Variables:
 *   RESEND_API_KEY      secret key from resend.com
 *   CONTACT_TO_EMAIL    where every form on the site is delivered
 *   CONTACT_FROM_EMAIL  optional sender, once vicsin has its own verified domain
 *   BLOB_READ_WRITE_TOKEN, PHOTOGRAPHY_SECRET: see src/lib/photography-store.ts
 */
export const reply = (status: number, body: Record<string, unknown>) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

/** Only accept submissions sent from this site's own pages. */
export function sameOrigin(request: Request) {
  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** The submitted JSON object, or the error response to send back. */
export async function readForm(request: Request, maxLength = 20000): Promise<Record<string, unknown> | Response> {
  if (!sameOrigin(request)) return reply(403, { error: 'forbidden' });
  try {
    const raw = await request.text();
    if (raw.length > maxLength) return reply(413, { error: 'too-long' });
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) throw new Error('not an object');
    return parsed as Record<string, unknown>;
  } catch {
    return reply(400, { error: 'unreadable' });
  }
}

interface Mail { form: string; sender: string; replyTo: string; subject: string; text: string }

/** Answers with ok only once Resend has accepted the message. */
export async function deliver({ form, sender, replyTo, subject, text }: Mail): Promise<Response> {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!key || !to) {
    console.error(`${form}: RESEND_API_KEY or CONTACT_TO_EMAIL is not set.`);
    return reply(503, { error: 'not-configured' });
  }
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL || `${sender} <onboarding@resend.dev>`,
        to: [to],
        reply_to: replyTo,
        subject,
        text,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      console.error(`${form}: Resend answered`, response.status, await response.text());
      return reply(502, { error: 'not-delivered' });
    }
  } catch (error) {
    console.error(`${form}: Resend could not be reached.`, error);
    return reply(502, { error: 'not-delivered' });
  }
  return reply(200, { ok: true });
}
