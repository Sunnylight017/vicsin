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
import { judges, type Consent, type Entry, type Judge, type Marks, type Role } from './photography.js';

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
  const name = `${entry.id}-${randomBytes(6).toString('hex')}.jpg`;
  await put(`${root}/photos/${name}`, Buffer.from(photo), { access, contentType: 'image/jpeg' });
  try {
    await write(`entries/${entry.id}.json`, { ...entry, photo: name }, false);
    return true;
  } catch (error) {
    await del(`${root}/photos/${name}`);
    if (await hasEntry(entry.id)) return false;
    throw error;
  }
}
/** Entries never change once they are stored, so they can be read from the cache. */
export const readEntries = () => readAll<Entry>('entries/', true);
export const readPhoto = async (id: string) => {
  const entry = await read<Entry>(`entries/${id}.json`, true);
  return entry && get(`${root}/photos/${entry.photo}`, { access });
};
export async function deleteEntry(id: string) {
  const entry = await read<Entry>(`entries/${id}.json`);
  if (!entry) return;
  await del([`${root}/photos/${entry.photo}`, `${root}/consents/${id}.json`]);
  await del(`${root}/entries/${id}.json`);
}

export const saveConsent = (id: string, consent: Consent) => write(`consents/${id}.json`, consent);
export async function readConsent(id: string) { return read<Consent>(`consents/${id}.json`); }

/** What the organiser decides. `removed` keeps the times of deleted entries, so the other numbers stay the same. */
export interface Decisions { votes: Record<string, number>; excluded: Record<string, string>; removed: string[] }
export const readDecisions = async (): Promise<Decisions> => (await read<Decisions>('decisions.json')) ?? { votes: {}, excluded: {}, removed: [] };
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

/** Photographs, answers, consents, votes, scores and history: everything the competition stored. */
export async function deleteEverything() {
  const paths = await names('');
  for (let i = 0; i < paths.length; i += 100) await del(paths.slice(i, i + 100).map((path) => `${root}/${path}`));
  return paths.length;
}
