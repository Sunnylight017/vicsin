/**
 * Lists the products of the vicsin originals collection for /merch/originals/.
 * New products in the shop appear on the site by themselves, within five minutes.
 * While the shop is behind a password it has no public list, and this answers with none.
 */
import { shop } from '../src/data/site.js';
import { readItems } from '../src/lib/merch.js';

const read = async (url: string): Promise<unknown> => {
  const response = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(6000) });
  const isJson = response.headers.get('content-type')?.includes('json');
  // The password page is an ordinary page, not JSON.
  if (response.ok && !isJson) return null;
  if (response.status === 401 || response.status === 404) return null;
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  return response.json();
};

export async function GET(): Promise<Response> {
  try {
    const [products, cart] = await Promise.all([
      read(`${shop.originalsUrl}/products.json?limit=250`),
      read(`${shop.url}/cart.js`),
    ]);
    const currency = (cart as { currency?: unknown } | null)?.currency;
    const items = readItems(products, shop.url, typeof currency === 'string' ? currency : '');
    return Response.json({ items }, { headers: { 'Cache-Control': 'public, max-age=0, s-maxage=300, stale-while-revalidate=3600' } });
  } catch (error) {
    console.error('Merch: the shop could not be read.', error);
    return Response.json({ error: 'unavailable' }, { status: 502, headers: { 'Cache-Control': 'no-store' } });
  }
}
