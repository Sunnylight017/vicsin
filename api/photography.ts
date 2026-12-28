/** Receives photographs and guardian consents for the photography competition and stores them. */
import sharp from 'sharp';
import { forms, instagramName, readValues, validate, type FormName } from '../src/lib/competition.js';
import { hasEntry, idOf, publishGallery, saveConsent, saveEntry } from '../src/lib/photography-store.js';
import { deliver, reply, sameOrigin } from '../src/lib/server.js';

/** Vercel refuses requests over 4.5 MB. The page makes the photograph smaller than this before sending it. */
const maxPhoto = 4_200_000;
/** Its size in pixels, if it really is a JPG. */
async function measure(bytes: Uint8Array) {
  try {
    const { format, width, height } = await sharp(bytes).metadata();
    return format === 'jpeg' ? { width, height } : undefined;
  } catch {
    return undefined;
  }
}

/** A brake on floods: at most this many stored forms from one address in an hour. */
const perHour = 10;
const recent = new Map<string, number[]>();
function tooMany(request: Request, now: number) {
  const address = request.headers.get('x-real-ip') ?? '';
  for (const [key, times] of recent) if (times.every((time) => now - time > 3_600_000)) recent.delete(key);
  const times = (recent.get(address) ?? []).filter((time) => now - time < 3_600_000);
  if (times.length >= perHour) return true;
  recent.set(address, [...times, now]);
  return false;
}

export async function POST(request: Request): Promise<Response> {
  if (!sameOrigin(request)) return reply(403, { error: 'forbidden' });
  let input: Record<string, unknown>, upload: FormDataEntryValue | null;
  try {
    const data = await request.formData();
    input = JSON.parse(String(data.get('answers'))) as Record<string, unknown>;
    if (typeof input !== 'object' || input === null) throw new Error('not an object');
    upload = data.get('photo');
  } catch {
    return reply(400, { error: 'unreadable' });
  }
  const form = input.form as FormName;
  if (form !== 'photography' && form !== 'photographyGuardian') return reply(400, { error: 'unknown-form' });
  const now = Date.now();
  if (now >= (forms[form].closes ?? Infinity)) return reply(410, { error: 'closed' });

  const values = readValues(form, input);
  const photo = upload instanceof Blob && upload.size <= maxPhoto ? new Uint8Array(await upload.arrayBuffer()) : undefined;
  const size = photo && (await measure(photo));
  if (form === 'photography') values.photo = size ? 'photo.jpg' : '';
  const errors = validate(form, values);
  if (Object.keys(errors).length) return reply(422, { error: 'invalid', errors });

  const { documents, subject } = forms[form];
  const submittedAt = new Date(now).toISOString();
  try {
    if (form === 'photography') {
      const id = idOf(String(values.email));
      const taken = { error: 'invalid', errors: { email: 'От този имейл вече има изпратена снимка. Всеки участва с една снимка. Ако искаш да я смениш, пиши ни.' } };
      if (await hasEntry(id)) return reply(422, taken);
      if (tooMany(request, now)) return reply(429, { error: 'too-many' });
      const { photo: _name, ...answers } = values;
      answers.instagram = instagramName(String(answers.instagram));
      if (!(await saveEntry({ id, submittedAt, documents, answers, ...size! }, photo!))) return reply(422, taken);
    } else {
      if (tooMany(request, now)) return reply(429, { error: 'too-many' });
      await saveConsent(idOf(String(values.participantEmail)), { submittedAt, documents, answers: values });
      await publishGallery();
    }
  } catch (error) {
    console.error(`${form}: not stored.`, error);
    return reply(502, { error: 'not-stored' });
  }

  // The entry is safe by now. The email is only a notice, so a failure here is logged and nothing more.
  const minor = values.age === '16 or 17';
  await deliver({
    form: subject,
    sender: 'vicsin competition',
    replyTo: String(values.email),
    subject: `${subject}${minor ? ' (чака съгласие от родител)' : ''}: ${values.photograph}, ${values.name}`,
    text: form === 'photography'
      ? `${values.name} изпрати снимката „${values.photograph}“.\n${minor ? '\nУчастникът е под 18 години. Снимката участва само ако родител или настойник изпрати съгласие до крайния срок.\n' : ''}\nРазгледай я и я допусни или не в страницата за организатора.\n`
      : `${values.name} (${values.relationship}) даде съгласие за участието на ${values.participant}.\n\nСъгласието се вижда при снимката в страницата за организатора.\n`,
  });
  return reply(200, { ok: true });
}
