/**
 * The products of the vicsin originals collection, as the shop on Shopify publishes them.
 * Read by api/merch.ts and shown on /merch/originals/.
 */
export interface Item {
  title: string;
  url: string;
  image: string;
  /** Empty when the shop did not answer in euros. */
  price: string;
  soldOut: boolean;
}

const text = (value: unknown) => (typeof value === 'string' ? value : '');
const list = (value: unknown): Record<string, unknown>[] =>
  Array.isArray(value) ? value.filter((entry) => typeof entry === 'object' && entry !== null) : [];

/** Turns the answer of /collections/<name>/products.json into items for the page. */
export function readItems(answer: unknown, storeUrl: string, currency: string): Item[] {
  const products = list((answer as { products?: unknown } | null)?.products);
  return products.flatMap((product) => {
    const title = text(product.title);
    const handle = text(product.handle);
    if (!title || !handle) return [];
    const variants = list(product.variants);
    const prices = variants.map(({ price }) => Number(price)).filter((price) => price > 0);
    const lowest = Math.min(...prices);
    const image = text(list(product.images)[0]?.src);
    return [{
      title,
      url: `${storeUrl}/products/${encodeURIComponent(handle)}`,
      image: image.startsWith('https://cdn.shopify.com/') ? image : '',
      price: currency === 'EUR' && prices.length ? `${prices.some((price) => price !== lowest) ? 'from ' : ''}€${lowest.toFixed(2)}` : '',
      soldOut: variants.length > 0 && variants.every(({ available }) => available === false),
    }];
  });
}
