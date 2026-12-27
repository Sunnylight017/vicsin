/** The private pages of the organiser and the three photographers. Each has a link with its own key. */
import { photography } from '../src/data/competition.js';
import { isMarks, judges, takesPart, type Judge, type OrganizerPhoto, type Role, type View } from '../src/lib/photography.js';
import { deleteEntry, isId, keyOf, readConsent, readDecisions, readEntries, readPhoto, readScores, roleOf, saveDecisions, saveScores } from '../src/lib/photography-store.js';
import { readForm, reply } from '../src/lib/server.js';

async function allPhotos(): Promise<OrganizerPhoto[]> {
  const [entries, decisions] = await Promise.all([readEntries(), readDecisions()]);
  // The number is the order of arrival. Deleted entries keep their place in it.
  const order = [...entries.map(({ submittedAt, id }) => submittedAt + id), ...decisions.removed].sort();
  const photos = entries.map(async ({ id, submittedAt, documents, answers }): Promise<OrganizerPhoto> => {
    const needsConsent = answers.age === '16 or 17';
    return {
      id, submittedAt, documents, answers, needsConsent,
      number: order.indexOf(submittedAt + id) + 1,
      title: String(answers.photograph), description: String(answers.description),
      consent: needsConsent ? await readConsent(id) : null,
      excluded: decisions.excluded[id] ?? null,
      votes: decisions.votes[id] ?? null,
    };
  });
  return (await Promise.all(photos)).sort((a, b) => a.number - b.number);
}

async function view(role: Role): Promise<View> {
  const photos = await allPhotos();
  if (role === 'organizer') {
    return {
      role, photos,
      judges: await Promise.all(judges.map(async (judge) => {
        const { scores, final } = await readScores(judge);
        return { judge, key: keyOf(judge), scored: photos.filter((p) => takesPart(p) && scores[p.id]).length, final, scores: final ? scores : null };
      })),
    };
  }
  const open = Date.now() >= photography.closesAt;
  const { scores, final } = await readScores(role);
  return { role, open, scores, final, photos: open ? photos.filter(takesPart).map(({ id, number, title, description }) => ({ id, number, title, description })) : [] };
}

async function change(role: Role, input: Record<string, unknown>): Promise<Response | undefined> {
  const bad = reply(422, { error: 'invalid' });
  if (role !== 'organizer') {
    if (Date.now() < photography.closesAt) return reply(409, { error: 'not-open' });
    if ((await readScores(role)).final) return reply(409, { error: 'final' });
    if (typeof input.scores !== 'object' || input.scores === null) return bad;
    const photos = (await allPhotos()).filter(takesPart);
    const given = input.scores as Record<string, unknown>;
    const scores = Object.fromEntries(photos.flatMap(({ id }) => { const marks = given[id]; return isMarks(marks) ? [[id, marks]] : []; }));
    const final = input.final === true;
    if (final && Object.keys(scores).length !== photos.length) return bad;
    await saveScores(role, { scores, final }, final);
    return;
  }

  if (input.action === 'reopen') {
    if (!judges.includes(input.judge as Judge)) return bad;
    const judge = input.judge as Judge;
    return void (await saveScores(judge, { ...(await readScores(judge)), final: false }, true));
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
  if (input.action === 'exclude') {
    const reason = typeof input.reason === 'string' ? input.reason.trim().slice(0, 500) : '';
    if (!reason) return bad;
    return void (await saveDecisions({ ...decisions, excluded: { ...decisions.excluded, [id]: reason } }));
  }
  const { [id]: _reason, ...excluded } = decisions.excluded;
  if (input.action === 'include') return void (await saveDecisions({ ...decisions, excluded }));
  if (input.action === 'delete') {
    const entry = (await readEntries()).find((e) => e.id === id);
    if (!entry) return bad;
    const { [id]: _votes, ...votes } = decisions.votes;
    await saveDecisions({ votes, excluded, removed: [...decisions.removed, entry.submittedAt + id] });
    return void (await deleteEntry(id));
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
