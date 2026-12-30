/**
 * Everything site-wide lives here: contact details, links, navigation.
 * Change it once and it changes on every page.
 */

export const site = {
  name: 'vicsin',
  year: 2027,
  description:
    'vicsin is an independent creative initiative from Sofia, working across theatre, film and literature.',
  phone: '+359894332449',
  address: 'Gorski Patnik 19, Sofia, Bulgaria',
};

/** The two buttons under the poster on the homepage. */
export const production = {
  /** Temporary: points at the project page until there is a dedicated one. */
  learnMoreUrl: '/misc/walden-remix/',
  /** Temporary: points at a holding page until tickets are on sale. */
  ticketsUrl: '/tickets/',
};

/** The shop on Shopify. If it gets its own address, change `storeUrl` and every link follows. */
const storeUrl = 'https://cnhrmh-4j.myshopify.com';
export const shop = { url: storeUrl, originalsUrl: `${storeUrl}/collections/originals` };

export interface NavigationItem {
  label: string;
  /** Leave out for an item that only opens its own list. */
  href?: string;
  /** Puts the small award figure to the right of the label. */
  statuette?: boolean;
  /** The list that opens under the item. */
  items?: { label: string; href: string }[];
}

export const navigation: NavigationItem[] = [
  { label: 'home', href: '/' },
  { label: 'lore', href: '/lore/' },
  { label: 'misc', href: '/misc/' },
  { label: 'vicsin Awards', href: '/competitions/', statuette: true },
  {
    label: 'merch',
    items: [
      { label: 'vicsin originals', href: '/merch/originals/' },
      { label: 'vicsin store', href: shop.url },
    ],
  },
  { label: 'the hotline', href: '/the-hotline/' },
];

/**
 * The privacy policies are taken down for now, on request. While this is false, nothing on the
 * site links to them or asks people to confirm them. The README says how to bring them back.
 */
export const privacyPolicy: boolean = false;

/** The legal pages of the whole site, linked from the footer of every page. */
export const legalPages = [
  { label: 'Terms', href: '/terms/' },
  ...(privacyPolicy ? [{ label: 'Privacy', href: '/privacy/' }] : []),
  { label: 'Cookies', href: '/cookies/' },
];

/**
 * Shown on the hotline page; web addresses also appear in the footer of every page.
 * Leave `url` empty and the hotline page shows the placeholder instead.
 * For email use the form 'mailto:name@example.com'.
 */
export const channels: { label: string; text: string; url: string; placeholder: string }[] = [
  { label: 'Email', text: '', url: '', placeholder: 'Use the form above. We read everything.' },
  { label: 'Instagram', text: '@vicsin.productions', url: 'https://www.instagram.com/vicsin.productions/', placeholder: 'Handle to be announced.' },
  { label: 'YouTube', text: '@vicsin.official', url: 'https://www.youtube.com/@vicsin.official', placeholder: 'Channel to be announced.' },
  { label: 'Facebook', text: 'vicsin', url: 'https://www.facebook.com/profile.php?id=61596075763380', placeholder: 'Page to be announced.' },
];
