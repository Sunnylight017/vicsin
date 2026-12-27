/** TEMPORARY: exercises the real store from a preview deployment. Removed before merging. */
import { POST } from './photography.js';
import * as panel from './photography-panel.js';
import { deleteEverything, keyOf } from '../src/lib/photography-store.js';
export async function GET(request: Request) {
  if (process.env.VERCEL_ENV === 'production') return Response.json({});
  const origin = 'https://x.test', h = { origin, 'x-forwarded-host': 'x.test' };
  const out: unknown[] = [];
  const jpeg = new Uint8Array(3_900_000); jpeg.set([255, 216, 255, 224]);
  const send = async (a: object, photo = true) => { const f = new FormData(); f.set('answers', JSON.stringify(a)); if (photo) f.set('photo', new Blob([jpeg]), 'p.jpg'); const r = await POST(new Request(origin, { method: 'POST', headers: h, body: f })); out.push([r.status, await r.text()]); };
  const e = { form: 'photography', name: 'Т', email: 't@example.com', country: 'BG', instagram: '@t', photograph: 'Т', description: 'Т', age: '16 or 17', guardianName: 'Е', guardianEmail: 'e@example.com', original: true, publish: true, terms: true, privacy: true };
  const call = async (m: 'GET' | 'POST', q = '', b?: object) => panel[m](new Request(origin + '/api/photography-panel' + q, { method: m, headers: { ...h, authorization: 'Bearer ' + keyOf('organizer') }, body: b && JSON.stringify(b) }));
  try {
    await send(e); await send(e);
    await send({ form: 'photographyGuardian', name: 'Е', email: 'e@example.com', relationship: 'м', participant: 'Т', participantEmail: 'T@example.com', photograph: 'Т', authority: true, consent: true, privacy: true }, false);
    const v = await (await call('GET')).json() as { photos: { id: string; consent: unknown; number: number }[] };
    const { id } = v.photos[0];
    out.push(v.photos.length, v.photos[0].number, Boolean(v.photos[0].consent));
    const p = await call('GET', '?photo=' + id); out.push([p.status, p.headers.get('content-type'), (await p.arrayBuffer()).byteLength]);
    for (const n of [5, 6]) out.push(((await (await call('POST', '', { action: 'votes', votes: { [id]: n } })).json()) as { photos: { votes: number }[] }).photos[0].votes);
    out.push(((await (await call('POST', '', { action: 'delete', id })).json()) as { photos: unknown[] }).photos.length);
  } catch (error) { out.push(String(error)); }
  out.push(await deleteEverything());
  return Response.json({ url: request.url, out });
}
