/** The private pages of the organiser and the three photographers. Each has a link with its own key. */
import { photography } from '../src/data/competition.js';
import { judges, takesPart, type Judge, type Role, type View } from '../src/lib/photography.js';
import { allPhotos, deleteEntry, isId, keyOf, publishGallery, readDecisions, readEntries, readPhoto, readPick, roleOf, saveDecisions, savePick } from '../src/lib/photography-store.js';
import { readForm, reply } from '../src/lib/server.js';

async function view(role: Role): Promise<View> {
  const photos = await allPhotos();
  if (role === 'organizer') {
    return {
      role, photos,
      judges: await Promise.all(judges.map(async (judge) => ({ judge, key: keyOf(judge), pick: await readPick(judge) }))),
    };
  }
  const open = Date.now() >= photography.closesAt;
  return { role, open, pick: await readPick(role), photos: open ? photos.filter(takesPart).map(({ id, number, title, description }) => ({ id, number, title, description })) : [] };
}

async function change(role: Role, input: Record<string, unknown>): Promise<Response | undefined> {
  const bad = reply(422, { error: 'invalid' });
  if (role !== 'organizer') {
    if (Date.now() < photography.closesAt) return reply(409, { error: 'not-open' });
    if (await readPick(role)) return reply(409, { error: 'final' });
    const pick = (await allPhotos()).filter(takesPart).find(({ id }) => id === input.pick);
    if (!pick) return bad;
    return void (await savePick(role, pick.id));
  }

  if (input.action === 'reopen') {
    if (!judges.includes(input.judge as Judge)) return bad;
    return void (await savePick(input.judge as Judge, null));
  }
  const decisions = await readDecisions();
  if (input.action === 'votes') {
    if (typeof input.votes !== 'object' || input.votes === null) return bad;
    const votes = Object.entries(input.votes);
    if (!votes.every(([id, n]) => isId(id) && Number.isInteger(n) && (n as number) >= 0)) return bad;
    return void (await saveDecisions({ ...decisions, votes: Object.fromEntries(votes) as Record<string, number> }));
  }
  if (!isId(input.id)) return bad;
  const { id } = input;
  if (input.action === 'admit') {
    if (typeof input.admitted !== 'boolean') return bad;
    await saveDecisions({ ...decisions, admitted: { ...decisions.admitted, [id]: input.admitted } });
    return void (await publishGallery());
  }
  if (input.action === 'delete') {
    const entry = (await readEntries()).find((e) => e.id === id);
    if (!entry) return bad;
    const { [id]: _votes, ...votes } = decisions.votes;
    const { [id]: _admitted, ...admitted } = decisions.admitted;
    await saveDecisions({ votes, admitted, removed: [...decisions.removed, entry.submittedAt + id] });
    await deleteEntry(id);
    return void (await publishGallery());
  }
  return bad;
}

const failed = (error: unknown) => {
  console.error('photography panel:', error);
  return reply(502, { error: 'failed' });
};

/** The list, or one photograph with ?photo=id. */
export async function GET(request: Request): Promise<Response> {
  try {
    const role = roleOf(request);
    if (!role) return reply(401, { error: 'unauthorised' });
    const id = new URL(request.url, 'https://vicsin.eu').searchParams.get('photo');
    if (id === null) return reply(200, { ...(await view(role)) });
    if (!isId(id)) return reply(404, { error: 'not-found' });
    if (role !== 'organizer' && Date.now() < photography.closesAt) return reply(403, { error: 'not-open' });
    const photo = await readPhoto(id);
    if (!photo?.stream) return reply(404, { error: 'not-found' });
    return new Response(photo.stream, { headers: { 'Content-Type': 'image/jpeg', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'private, max-age=3600' } });
  } catch (error) {
    return failed(error);
  }
}

/** Saves a change and answers with the new state. */
export async function POST(request: Request): Promise<Response> {
  try {
    const role = roleOf(request);
    if (!role) return reply(401, { error: 'unauthorised' });
    const input = await readForm(request, 500_000);
    if (input instanceof Response) return input;
    return (await change(role, input)) ?? reply(200, role === 'organizer' ? { ...(await view(role)) } : { ok: true });
  } catch (error) {
    return failed(error);
  }
}
