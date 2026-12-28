/** The photographs that take part, for the public gallery. Closed until the voting starts. */
import sharp from 'sharp';
import { photography } from '../src/data/competition.js';
import { readFile, readGallery } from '../src/lib/photography-store.js';
import { reply } from '../src/lib/server.js';

/** Kept by Vercel's cache, so most visitors never reach the storage. */
const cached = (seconds: number) => `public, max-age=300, s-maxage=${seconds}, stale-while-revalidate=${seconds}`;

/** The list, or one photograph with ?photo=name, made smaller for the screen. */
export async function GET(request: Request): Promise<Response> {
  if (Date.now() < photography.closesAt) return reply(200, { photos: [] });
  try {
    const gallery = await readGallery();
    const name = new URL(request.url, 'https://vicsin.eu').searchParams.get('photo');
    if (name === null) return Response.json({ photos: gallery }, { headers: { 'Cache-Control': cached(900) } });
    const file = gallery.some(({ photo }) => photo === name) ? await readFile(name) : null;
    if (!file?.stream) return reply(404, { error: 'not-found' });
    const small = await sharp(await new Response(file.stream).arrayBuffer()).resize(1600, 1600, { fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 82 }).toBuffer();
    return new Response(new Uint8Array(small), { headers: { 'Content-Type': 'image/jpeg', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': cached(86_400) } });
  } catch (error) {
    console.error('photography gallery:', error);
    return reply(502, { error: 'failed' });
  }
}
