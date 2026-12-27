/** Receives the forms of both competitions and forwards them by email. Settings: src/lib/server.ts. */
import { closesAt } from '../src/data/competition.js';
import { askedFields, forms, plain, validate, type FormName, type Values } from '../src/lib/competition.js';
import { deliver, readForm, reply } from '../src/lib/server.js';

export async function POST(request: Request): Promise<Response> {
  const input = await readForm(request);
  if (input instanceof Response) return input;

  if (typeof input.form !== 'string' || !Object.hasOwn(forms, input.form)) return reply(400, { error: 'unknown-form' });
  const form = input.form as FormName;
  const now = Date.now();
  if (forms[form].closes && now >= closesAt) return reply(410, { error: 'closed' });

  const values: Values = {};
  for (const { name, type } of forms[form].fields) {
    const value = input[name];
    if (type === 'statement') values[name] = value === true;
    else {
      const text = typeof value === 'string' ? value.trim() : '';
      // One-line answers lose their line breaks: some are used in the subject line.
      values[name] = type === 'textarea' ? text : text.replace(/\s+/g, ' ');
    }
  }
  const errors = validate(form, values);
  if (Object.keys(errors).length) return reply(422, { error: 'invalid', errors });

  const waiting = values.age === '16 or 17';
  const lines = askedFields(form, values).map((field) => {
    const value = values[field.name];
    if (field.type === 'statement') return `[${value ? 'YES' : 'NO'}] ${plain(field.label)}`;
    return field.type === 'textarea' ? `\n${field.label}:\n${value}\n` : `${field.label}: ${value}`;
  });
  if (waiting) lines.unshift('UNDER 18: not final until the parent or guardian has sent the consent form.\n');
  lines.push('', `Received: ${new Date(now).toISOString()}`, `Documents as updated on: ${forms[form].documents}`);

  return deliver({
    form: forms[form].subject,
    sender: 'vicsin competition',
    replyTo: String(values.email),
    subject: `${forms[form].subject}${waiting ? ' (guardian consent needed)' : ''}: ${values[forms[form].work]}, ${values.name}`,
    text: `${lines.join('\n')}\n`,
  });
}
