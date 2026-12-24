/**
 * The single source for every project on the site.
 *
 * The homepage reel, lore, misc and the individual pages all read this list,
 * in this order. To add a project, copy one entry and change it: its page is
 * created automatically at /misc/<slug>/.
 *
 * To add a picture, put a file named after the slug in src/assets/projects/
 * (for example walden-remix.jpg). It replaces the placeholder everywhere.
 */

export type Look = 'lunar' | 'roadside' | 'fever' | 'ransom' | 'echo' | 'plain';

export interface Credit {
  role: string;
  /** Leave empty while unknown; the page prints a placeholder. */
  name: string;
}

export interface Project {
  slug: string;
  title: string;
  category: string;
  /** Used on every page. */
  description: string[];
  /** Extra facts for the project page. */
  information: { label: string; value: string }[];
  notes: string[];
  credits: Credit[];
  /** Visual treatment of the project page. */
  look: Look;

  /* Optional sections. Each one appears on the page only once it is filled. */
  synopsis?: string[];
  /** Embed address, e.g. https://www.youtube-nocookie.com/embed/VIDEO_ID */
  trailerUrl?: string;
  /** Pictures from the public/ folder, e.g. /photos/walden-01.jpg */
  gallery?: { src: string; alt: string; caption?: string }[];
  recognition?: { title: string; detail: string }[];
  materials?: { label: string; url: string }[];
}

const stageCredits: Credit[] = [
  { role: 'Directed by', name: '' },
  { role: 'Cast', name: '' },
  { role: 'Design', name: '' },
  { role: 'Produced by', name: '' },
];

const screenCredits: Credit[] = [
  { role: 'Written by', name: '' },
  { role: 'Directed by', name: '' },
  { role: 'Cast', name: '' },
  { role: 'Cinematography', name: '' },
  { role: 'Produced by', name: '' },
];

const bookCredits: Credit[] = [
  { role: 'Written by', name: '' },
  { role: 'Edited by', name: '' },
  { role: 'Cover', name: '' },
];

export const projects: Project[] = [
  {
    slug: 'walden-remix',
    title: 'WALDEN (remix)',
    category: 'Theatre',
    look: 'lunar',
    description: [
      'A young woman becomes the first human to inhabit a lunar colony, accompanied by an artificial intelligence that slowly begins to develop a personality of its own.',
      'Inspired by Henry David Thoreau’s Walden and Civil Disobedience, the play explores isolation, climate justice, social responsibility, technology and what it means to be human.',
    ],
    information: [
      { label: 'Premiere', value: 'March 2027' },
      { label: 'Characters', value: 'H; Larry Bird, an artificial intelligence' },
      { label: 'Inspired by', value: 'The works of Henry David Thoreau' },
      { label: 'Venue', value: '' },
    ],
    notes: [
      'The story also explores H’s relationships with her friends and family as she gradually becomes increasingly isolated.',
    ],
    // The author is credited on the production poster.
    credits: [{ role: 'By', name: 'KJ Sanchez' }, ...stageCredits],
  },
  {
    slug: 'halfway-there',
    title: 'HALFWAY THERE',
    category: 'Short Film / Screenplay',
    look: 'roadside',
    description: [
      'At a lonely bus stop, a seventeen-year-old runaway meets an elderly stranger with a troubled past and a few secrets of his own.',
      'Through a sharp, unexpected conversation about love, regret, survival and growing up, two very different generations find more common ground than either expected.',
    ],
    information: [
      { label: 'Characters', value: 'The young girl; Elias' },
      { label: 'Tone', value: 'Dark humour, sarcasm, emotional drama' },
      { label: 'Running time', value: '' },
    ],
    notes: ['The story centres on the encounter between the young girl and Elias.'],
    credits: screenCredits,
  },
  {
    slug: 'holiday-heart-syndrome',
    title: 'HOLIDAY HEART SYNDROME',
    category: 'Fiction / Novella',
    look: 'fever',
    description: [
      'What begins as an ordinary rainy afternoon turns into an increasingly bizarre journey through strange creatures, shifting timelines and a world that refuses to follow the rules.',
      'Blending surreal fantasy, dark humour and personal reflection, Holiday Heart Syndrome explores friendship, memory, mortality and the unpredictable nature of existence.',
    ],
    information: [
      { label: 'Characters', value: 'Mr. Crow, Jay Jay J, Dani, Siana, Mother' },
      { label: 'Tone', value: 'Absurd humour, surreal storytelling, darker psychological moments' },
      { label: 'Publication', value: '' },
    ],
    notes: [
      'Its identity lies in the combination of absurd humour, surreal storytelling and darker psychological moments.',
    ],
    credits: bookCredits,
  },
  {
    slug: 'cons-impro',
    title: 'CON’S IMPRO',
    category: 'Short Film / Screenplay',
    look: 'ransom',
    description: [
      'Two aspiring actresses attempt an unconventional kidnapping to get their hands on some easy money.',
      'But when their plan starts falling apart, a sudden death, an unexpected visitor and a rather complicated blackmail scheme turn the night into an increasingly chaotic game of survival.',
    ],
    information: [
      { label: 'Characters', value: 'Kara, Maddie, Jay, Frankie' },
      { label: 'Tone', value: 'Crime comedy, theatrical references, improvisation' },
      { label: 'Running time', value: '' },
    ],
    notes: ['Expect a certain amount of meta-humour about acting.'],
    credits: screenCredits,
  },
  {
    slug: 'echoes-of-tomorrow',
    title: 'ECHOES OF TOMORROW',
    category: 'Fiction / Philosophical Novella',
    look: 'echo',
    description: [
      'Through a series of conversations with Dr. Victor, a young boy named Leo begins exploring some of humanity’s biggest questions: time, free will, determinism, parallel universes, quantum physics, religion and the meaning of existence.',
      'What starts as a curious exchange gradually becomes a journey into the mysteries of reality, mortality and everything we may never fully understand.',
    ],
    information: [
      { label: 'Characters', value: 'Leo; Dr. Victor' },
      { label: 'Subjects', value: 'Time, free will, parallel universes, the meaning of existence' },
      { label: 'Publication', value: '' },
    ],
    notes: [
      'The relationship between Leo and Dr. Victor allows complex scientific and philosophical ideas to be explored through personal conversations and everyday questions.',
    ],
    credits: bookCredits,
  },
];

export const projectUrl = (project: Project) => `/misc/${project.slug}/`;
