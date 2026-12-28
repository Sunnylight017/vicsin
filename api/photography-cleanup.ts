/**
 * Runs once a year, on August 9 (vercel.json). From the day promised in the
 * competition rules it deletes the personal data stored for the photography competition. The
 * published photographs stay. Before that day it does nothing, whoever calls it.
 */
import { photography } from '../src/data/competition.js';
import { deletePersonalData } from '../src/lib/photography-store.js';
import { reply } from '../src/lib/server.js';

export async function GET(): Promise<Response> {
  if (Date.now() < photography.deleteFrom) return reply(200, { due: false });
  try {
    return reply(200, { due: true, deleted: await deletePersonalData() });
  } catch (error) {
    console.error('photography cleanup:', error);
    return reply(502, { error: 'failed' });
  }
}
