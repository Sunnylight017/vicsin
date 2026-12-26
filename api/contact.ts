/** Receives the hotline form and forwards it by email. Settings: src/lib/server.ts. */
import { validate, type ContactFields } from '../src/lib/contact.js';
import { deliver, readForm, reply } from '../src/lib/server.js';

export async function POST(request: Request): Promise<Response> {
  const input = await readForm(request);
  if (input instanceof Response) return input;

  const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');
  const fields: ContactFields = {
    // Line breaks are removed because the name is used in the subject line.
    name: text(input.name).replace(/\s+/g, ' '),
    email: text(input.email),
    message: text(input.message),
  };
  const errors = validate(fields);
  if (Object.keys(errors).length) return reply(422, { error: 'invalid', errors });

  return deliver({
    form: 'Contact form',
    sender: 'vicsin hotline',
    replyTo: fields.email,
    subject: `The hotline: ${fields.name}`,
    text: `Name: ${fields.name}\nEmail: ${fields.email}\n\n${fields.message}\n`,
  });
}
