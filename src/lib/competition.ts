/**
 * The forms of both competitions: their questions, wording and rules.
 * Shared by the pages and by api/competition.ts, so both always agree.
 */
import { film as filmFacts, filmPaths, screenplay as script, screenplayPaths, updated } from '../data/competition.js';

interface Base { name: string; label: string; hint?: string; optional?: boolean; /** Only asked when another answer has this value. */ when?: [name: string, value: string] }
interface Text extends Base { type: 'text' | 'email' | 'textarea' | 'duration' | 'pages'; max: number; autocomplete?: string; missing: string }
interface Choice extends Base { type: 'choice'; options: { value: string; label: string }[]; missing: string }
/** In a statement, [text](/path/) becomes a link. */
interface Statement extends Base { type: 'statement'; missing?: string }
export type Field = Text | Choice | Statement;

export interface Form { subject: string; send: string; /** The answer that names the work, for the subject line. */ work: 'film' | 'screenplay'; /** An application: refused after the deadline. */ closes?: boolean; /** Date of the documents that were accepted. */ documents: string; fields: Field[]; /** At least one of these must be ticked. */ anyOf?: { names: string[]; missing: string } }
export type FormName = 'entry' | 'permission' | 'guardian' | 'screenplay' | 'screenplayGuardian';
export type Values = Record<string, string | boolean>;

const name: Text = { name: 'name', label: 'Full name', type: 'text', max: 120, autocomplete: 'name', missing: 'Please enter your full name.' };
const email: Text = { name: 'email', label: 'Email address', type: 'email', max: 254, autocomplete: 'email', missing: 'Please enter your email address.' };
const film: Text = { name: 'film', label: 'Film title', type: 'text', max: 200, missing: 'Please enter the title of the film.' };
const title: Text = { name: 'screenplay', label: 'Screenplay title', type: 'text', max: 200, missing: 'Please enter the title of the screenplay.' };
const country: Text = { name: 'country', label: 'Country of residence', type: 'text', max: 80, autocomplete: 'country-name', missing: 'Please enter your country of residence.' };
const age: Choice = {
  name: 'age', label: 'Your age', type: 'choice', missing: 'Please confirm your age. Participants must be at least 16.',
  hint: 'You must be at least 16 to take part. If you are 16 or 17, a parent or legal guardian has to give consent.',
  options: [{ value: '18 or over', label: 'I am 18 or over' }, { value: '16 or 17', label: 'I am 16 or 17' }],
};
const isMinor: [string, string] = ['age', '16 or 17'];
const guardian: Text[] = [
  { name: 'guardianName', label: 'Parent or guardian’s full name', type: 'text', max: 120, when: isMinor, missing: 'Please enter the name of your parent or guardian.' },
  { name: 'guardianEmail', label: 'Parent or guardian’s email address', type: 'email', max: 254, when: isMinor, missing: 'Please enter the email address of your parent or guardian.' },
];

/** The parent or guardian who fills in a consent form, and the participant it is for. */
const consenting: Text[] = [
  { ...name, label: 'Your full name' }, { ...email, label: 'Your email address' },
  { name: 'relationship', label: 'Your relationship to the participant', hint: 'For example mother, father or legal guardian.', type: 'text', max: 80, missing: 'Please enter your relationship to the participant.' },
  { name: 'participant', label: 'Participant’s full name', type: 'text', max: 120, missing: 'Please enter the name of the participant.' },
  { name: 'participantEmail', label: 'Participant’s email address', hint: 'The address used in the application.', type: 'email', max: 254, missing: 'Please enter the email address used in the application.' },
];
const authority: Statement = { name: 'authority', label: 'I am 18 or over, and I am the participant’s parent or legal guardian.', type: 'statement', missing: 'Only a parent or legal guardian can give this consent.' };

export const forms: Record<FormName, Form> = {
  entry: {
    subject: 'Film competition entry',
    work: 'film', closes: true, documents: updated.film,
    send: 'Send application',
    fields: [
      name, email,
      country,
      film,
      { name: 'synopsis', label: 'Short synopsis', type: 'textarea', max: 1500, missing: 'Please describe the film in a few sentences.' },
      { name: 'duration', label: 'Film duration', hint: `Minutes and seconds, for example 12:30. The maximum is ${filmFacts.maxMinutes}:00, credits included.`, type: 'duration', max: 5, missing: 'Please enter the duration of the film.' },
      { name: 'language', label: 'Film language', type: 'text', max: 80, missing: 'Please enter the language of the film.' },
      age, ...guardian,
      { name: 'english', label: 'The film is in English or has English subtitles.', type: 'statement', missing: 'The film must be in English or have English subtitles.' },
      { name: 'rights', label: 'I own or control the rights needed to submit this film.', type: 'statement', missing: 'Please confirm that you have the rights to submit the film.' },
      { name: 'terms', label: `I accept the [Competition Terms and Conditions](${filmPaths.rules}).`, type: 'statement', missing: 'Please accept the Competition Terms and Conditions to apply.' },
      { name: 'privacy', label: `I have read the [Competition Privacy Policy](${filmPaths.privacy}).`, type: 'statement', missing: 'Please confirm that you have read the Competition Privacy Policy.' },
    ],
  },
  permission: {
    subject: 'Film distribution permission',
    work: 'film', documents: updated.film,
    send: 'Send permission',
    fields: [
      name, email, film, age, ...guardian,
      { name: 'online', label: 'I allow Vicsin to promote the film and publish it online.', type: 'statement', optional: true },
      { name: 'cinema', label: 'I allow Vicsin to show the film at public cinema screenings in Bulgaria.', type: 'statement', optional: true },
      { name: 'rights', label: 'I own the film, or I am authorised to grant this licence for it.', type: 'statement', missing: 'Please confirm that you are able to grant the licence.' },
      { name: 'copyright', label: 'I understand that copyright in the film stays with the filmmaker.', type: 'statement', missing: 'Please confirm that you understand this point.' },
      { name: 'agreement', label: `I accept the [Distribution and Screening Agreement](${filmPaths.agreement}).`, type: 'statement', missing: 'Please accept the agreement to give permission.' },
    ],
    anyOf: { names: ['online', 'cinema'], missing: 'Please choose at least one permission. If you want to give neither, you do not need this form.' },
  },
  guardian: {
    subject: 'Film guardian consent',
    work: 'film', documents: updated.film,
    send: 'Send consent',
    fields: [
      ...consenting,
      film,
      authority,
      { name: 'consent', label: `I consent to the participant entering the competition under the [Competition Terms and Conditions](${filmPaths.rules}).`, type: 'statement', missing: 'Please give your consent, or close this page if you do not agree.' },
      { name: 'privacy', label: `I have read the [Competition Privacy Policy](${filmPaths.privacy}).`, type: 'statement', missing: 'Please confirm that you have read the Competition Privacy Policy.' },
      { name: 'distribution', label: `I also consent to the participant granting the permissions they choose under the [Distribution and Screening Agreement](${filmPaths.agreement}).`, type: 'statement', optional: true },
    ],
  },
  screenplay: {
    subject: 'Screenplay competition entry',
    work: 'screenplay', closes: true, documents: updated.screenplay,
    send: 'Send application',
    fields: [
      name, email, country, title,
      { name: 'synopsis', label: 'Short synopsis', type: 'textarea', max: 1500, missing: 'Please describe the story in a few sentences.' },
      { name: 'genre', label: 'Genre', hint: 'Any genre is welcome.', type: 'text', max: 80, missing: 'Please enter the genre.' },
      { name: 'pages', label: 'Page count', hint: `The maximum is ${script.maxPages} pages, not counting the title page.`, type: 'pages', max: 3, missing: 'Please enter the number of pages.' },
      age, ...guardian,
      { name: 'location', label: 'The whole story takes place in one physical location.', type: 'statement', missing: 'The story must take place in one physical location.' },
      { name: 'english', label: 'The screenplay is written in English.', type: 'statement', missing: 'The screenplay must be written in English.' },
      { name: 'rights', label: 'The screenplay is original, and I own the necessary rights.', type: 'statement', missing: 'Please confirm that the screenplay is original and that you own the rights.' },
      { name: 'terms', label: `I accept the [Screenplay Competition Terms and Conditions](${screenplayPaths.rules}), including the [Submission and Rights Agreement](${screenplayPaths.agreement}).`, type: 'statement', missing: 'Please accept the Terms and Conditions to apply.' },
      { name: 'privacy', label: `I have read the [Screenplay Competition Privacy Policy](${screenplayPaths.privacy}).`, type: 'statement', missing: 'Please confirm that you have read the Privacy Policy.' },
    ],
  },
  screenplayGuardian: {
    subject: 'Screenplay guardian consent',
    work: 'screenplay', documents: updated.screenplay,
    send: 'Send consent',
    fields: [
      ...consenting, title, authority,
      { name: 'consent', label: `I consent to the participant entering the competition under the [Screenplay Competition Terms and Conditions](${screenplayPaths.rules}) and the [Submission and Rights Agreement](${screenplayPaths.agreement}).`, type: 'statement', missing: 'Please give your consent, or close this page if you do not agree.' },
      { name: 'privacy', label: `I have read the [Screenplay Competition Privacy Policy](${screenplayPaths.privacy}).`, type: 'statement', missing: 'Please confirm that you have read the Privacy Policy.' },
    ],
  },
};

const isAsked = (field: Field, values: Values) => !field.when || values[field.when[0]] === field.when[1];
export const askedFields = (form: FormName, values: Values) => forms[form].fields.filter((field) => isAsked(field, values));

export const plain = (label: string) => label.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');

function problem(field: Field, value: string | boolean | undefined): string | undefined {
  if (field.type === 'statement') return field.optional || value === true ? undefined : field.missing;
  const text = typeof value === 'string' ? value.trim() : '';
  if (field.type === 'choice') return field.options.some((option) => option.value === text) ? undefined : field.missing;
  if (!text) return field.missing;
  if (field.type === 'duration') {
    const [, minutes, seconds] = text.match(/^(\d{1,2}):([0-5]\d)$/) ?? [];
    if (!minutes) return 'Please write the duration as minutes and seconds, for example 12:30.';
    const total = Number(minutes) * 60 + Number(seconds);
    if (total === 0) return field.missing;
    return total > filmFacts.maxMinutes * 60 ? `The film can be at most ${filmFacts.maxMinutes} minutes long, credits included.` : undefined;
  }
  if (field.type === 'pages') {
    if (!/^\d+$/.test(text) || Number(text) === 0) return 'Please write the page count as a number, for example 12.';
    return Number(text) > script.maxPages ? `The screenplay can be at most ${script.maxPages} pages long.` : undefined;
  }
  if (text.length > field.max) return `Please keep this under ${field.max} characters.`;
  if (field.type === 'email' && !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;.]{2,}$/.test(text))
    return 'Please enter a full email address, such as name@example.com.';
}

export function validate(form: FormName, values: Values) {
  const errors: Record<string, string> = {};
  for (const field of askedFields(form, values)) {
    const message = problem(field, values[field.name]);
    if (message) errors[field.name] = message;
  }
  const { anyOf } = forms[form];
  if (anyOf && !anyOf.names.some((n) => values[n] === true)) errors[anyOf.names[0]] = anyOf.missing;
  return errors;
}
