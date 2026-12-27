/**
 * Runs on the first day of every month (vercel.json). From the day promised in the
 * privacy policy it deletes everything stored for the photography competition. Before that day it does nothing, whoever calls it.
 */
import { photography } from '../src/data/competition.js';
import { deleteEverything } from '../src/lib/photography-store.js';
import { reply } from '../src/lib/server.js';

export async function GET(): Promise<Response> {
  if (Date.now() < photography.deleteFrom) return reply(200, { due: false });
  try {
    return reply(200, { due: true, deleted: await deleteEverything() });
  } catch (error) {
    console.error('photography cleanup:', error);
    return reply(502, { error: 'failed' });
  }
}
