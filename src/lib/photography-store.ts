/**
 * Where the photography competition keeps its entries, votes and scores:
 * a private Vercel Blob store. Runs on the server only.
 *
 * Environment variables, set in Vercel under Settings > Environment Variables:
 *   BLOB_READ_WRITE_TOKEN  added by Vercel when the store was connected
 *   PHOTOGRAPHY_SECRET     the private links of the organiser and the three
 *                          photographers are made from it; a new value replaces all four
 */
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { BlobNotFoundError, del, get, list, put } from '@vercel/blob';
import { photography } from '../data/competition.js';
import { judges, takesPart, type Consent, type Entry, type GalleryPhoto, type Judge, type Marks, type OrganizerPhoto, type Role } from './photography.js';

/** Test deployments never touch the real entries. */
const root = process.env.VERCEL_ENV === 'production' ? 'production' : 'test';
const access = 'private';

/** One entry per email address, so the address decides the name of the file. */
export const idOf = (email: string) => createHash('sha256').update(email.trim().toLowerCase()).digest('hex').slice(0, 24);
export const isId = (value: unknown): value is string => typeof value === 'string' && /^[0-9a-f]{24}$/.test(value);

export function keyOf(role: Role): string {
  const secret = process.env.PHOTOGRAPHY_SECRET;
  if (!secret) throw new Error('PHOTOGRAPHY_SECRET is not set.');
  return createHmac('sha256', secret).update(role).digest('base64url');
}
export function roleOf(request: Request): Role | undefined {
  const given = Buffer.from(request.headers.get('authorization')?.replace(/^Bearer /, '') ?? '');
  return (['organizer', ...judges] as Role[]).find((role) => {
    const key = Buffer.from(keyOf(role));
    return key.length === given.length && timingSafeEqual(key, given);
  });
}

async function read<T>(path: string, useCache = false): Promise<T | null> {
  try {
    const found = await get(`${root}/${path}`, { access, useCache });
    return found?.stream ? ((await new Response(found.stream).json()) as T) : null;
  } catch (error) {
    if (error instanceof BlobNotFoundError) return null;
    throw error;
  }
}
const write = (path: string, data: unknown, allowOverwrite = true) =>
  put(`${root}/${path}`, JSON.stringify(data, null, 2), { access, allowOverwrite, contentType: 'application/json', cacheControlMaxAge: allowOverwrite ? 60 : undefined });

async function names(folder: string): Promise<string[]> {
  const found: string[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix: `${root}/${folder}`, cursor });
    found.push(...page.blobs.map(({ pathname }) => pathname.slice(root.length + 1)));
    cursor = page.cursor;
  } while (cursor);
  return found;
}
/** A few at a time: the store limits how many requests it takes per second. */
async function readAll<T>(folder: string, useCache: boolean): Promise<T[]> {
  const paths = await names(folder);
  const all: T[] = [];
  for (let i = 0; i < paths.length; i += 10)
    all.push(...(await Promise.all(paths.slice(i, i + 10).map((path) => read<T>(path, useCache)))).filter((item) => item !== null));
  return all;
}

export const hasEntry = async (id: string) => (await read(`entries/${id}.json`)) !== null;

/** Resolves only when both the photograph and the answers are stored. False if this address has already entered. */
export async function saveEntry(entry: Omit<Entry, 'photo'>, photo: Uint8Array): Promise<boolean> {
  const name = randomBytes(12).toString('hex');
  await put(`${root}/photos/${name}.jpg`, Buffer.from(photo), { access, contentType: 'image/jpeg' });
  try {
    await write(`entries/${entry.id}.json`, { ...entry, photo: name }, false);
    return true;
  } catch (error) {
    await del(`${root}/photos/${name}.jpg`);
    if (await hasEntry(entry.id)) return false;
    throw error;
  }
}
/** Entries never change once they are stored, so they can be read from the cache. */
export const readEntries = () => readAll<Entry>('entries/', true);
export const readPhoto = async (id: string) => {
  const entry = await read<Entry>(`entries/${id}.json`, true);
  return entry && readFile(entry.photo);
};
export const readFile = (photo: string) => get(`${root}/photos/${photo}.jpg`, { access });
export async function deleteEntry(id: string) {
  const entry = await read<Entry>(`entries/${id}.json`);
  if (!entry) return;
  await del([`${root}/photos/${entry.photo}.jpg`, `${root}/consents/${id}.json`]);
  await del(`${root}/entries/${id}.json`);
}

export const saveConsent = (id: string, consent: Consent) => write(`consents/${id}.json`, consent);
export async function readConsent(id: string) { return read<Consent>(`consents/${id}.json`); }

/** What the organiser decides. `removed` keeps the times of deleted entries, so the other numbers stay the same. */
export interface Decisions { votes: Record<string, number>; admitted: Record<string, boolean>; removed: string[] }
export const readDecisions = async (): Promise<Decisions> => ({ votes: {}, admitted: {}, removed: [], ...(await read<Partial<Decisions>>('decisions.json')) });
export const saveDecisions = (decisions: Decisions) => keep('organizer', 'decisions.json', decisions);

export interface Scores { scores: Record<string, Marks>; final: boolean }
export const readScores = async (judge: Judge): Promise<Scores> => (await read<Scores>(`scores/${judge}.json`)) ?? { scores: {}, final: false };
/** Unfinished scores are only saved; finished ones also go in the history. */
export const saveScores = (judge: Judge, scores: Scores, remember: boolean) =>
  remember ? keep(`photographer-${judge}`, `scores/${judge}.json`, scores) : write(`scores/${judge}.json`, scores);

/** The history is never overwritten, so the result can be checked later. */
async function keep(who: string, path: string, data: unknown) {
  await write(path, data);
  await write(`history/${new Date().toISOString().replace(/[:.]/g, '-')}-${who}.json`, data, false);
}

const sameTitle = (title: string) => title.trim().toLowerCase();

/** Every entry with everything known about it, in order of arrival. */
export async function allPhotos(): Promise<OrganizerPhoto[]> {
  const [entries, decisions] = await Promise.all([readEntries(), readDecisions()]);
  // The number is the order of arrival. Deleted entries keep their place in it.
  const order = [...entries.map(({ submittedAt, id }) => submittedAt + id), ...decisions.removed].sort();
  const titles = entries.map(({ answers }) => sameTitle(String(answers.photograph)));
  const photos = entries.map(async ({ id, submittedAt, documents, answers }): Promise<OrganizerPhoto> => {
    const needsConsent = answers.age === '16 or 17';
    const number = order.indexOf(submittedAt + id) + 1;
    const title = String(answers.photograph);
    // People vote by writing the title, so no two may be the same.
    const shared = titles.filter((other) => other === sameTitle(title)).length > 1;
    return {
      id, submittedAt, documents, answers, needsConsent, number,
      title: shared ? `${title} ${number}` : title, description: String(answers.description),
      consent: needsConsent ? await readConsent(id) : null,
      admitted: decisions.admitted[id] ?? null,
      votes: decisions.votes[id] ?? null,
    };
  });
  return (await Promise.all(photos)).sort((a, b) => a.number - b.number);
}

/**
 * The gallery on the site reads one small file, so that visitors do not use up the
 * store's monthly allowance. It is written again whenever something in it may change.
 */
export async function publishGallery() {
  // The entries are gone by then, but the gallery stays.
  if (Date.now() >= photography.deleteFrom) return;
  const [photos, entries] = await Promise.all([allPhotos(), readEntries()]);
  const gallery = photos.filter(takesPart).flatMap(({ id, title, description, answers }): GalleryPhoto[] => {
    const entry = entries.find((e) => e.id === id);
    return entry ? [{ photo: entry.photo, width: entry.width, height: entry.height, title, description, instagram: String(answers.instagram) }] : [];
  });
  await write('gallery.json', gallery);
}
export const readGallery = async (): Promise<GalleryPhoto[]> => (await read<GalleryPhoto[]>('gallery.json', true)) ?? [];

/** Answers, consents, votes, scores, history and the photographs that did not take part. The gallery stays. */
export async function deletePersonalData() {
  const gallery = (await read<GalleryPhoto[]>('gallery.json')) ?? [];
  const kept = new Set(['gallery.json', ...gallery.map(({ photo }) => `photos/${photo}.jpg`)]);
  const paths = (await names('')).filter((path) => !kept.has(path));
  for (let i = 0; i < paths.length; i += 100) await del(paths.slice(i, i + 100).map((path) => `${root}/${path}`));
  return paths.length;
}
