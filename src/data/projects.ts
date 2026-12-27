/**
 * The single source for every project on the site.
 *
 * The homepage reel, lore, misc and the individual pages all read this list,
 * in this order. To add a project, copy one entry and change it: its page is
 * created automatically at /misc/<slug>/.
 *
 * To add a picture, put a file named after the slug in src/assets/projects/
 * (for example walden-remix.jpg). It replaces the drawing everywhere.
 *
 * Anything still unknown is left as an empty string and prints as "TBD".
 */

export type Look = 'lunar' | 'roadside' | 'fever' | 'ransom' | 'echo' | 'plain';

/** A line such as "Director: name". */
export interface Row {
  label: string;
  value: string;
}

export interface Project {
  slug: string;
  title: string;
  category: string;
  /** Short version for the listings on lore and misc, and for search engines. */
  description: string[];
  /** ABOUT THE PROJECT. The first paragraph is set large. */
  about: string[];
  /** PRODUCTION DETAILS */
  details: Row[];
  /** CREATIVE TEAM */
  team: Row[];
  /** CAST: the part, then the actor. */
  cast?: Row[];
  /** CHARACTERS: shown in place of the cast for books. */
  characters?: string[];
  /** ADDITIONAL INFORMATION */
  notes: string[];
  links?: { label: string; url: string }[];
  /** Visual treatment of the project page. */
  look: Look;

  /* Optional sections. Each one appears on the page only once it is filled. */
  synopsis?: string[];
  /** Embed address, e.g. https://www.youtube-nocookie.com/embed/VIDEO_ID */
  trailerUrl?: string;
  /** Pictures from the public/ folder, e.g. /photos/walden-01.jpg */
  gallery?: { src: string; alt: string; caption?: string }[];
  recognition?: Row[];
}

export const projects: Project[] = [
  {
    slug: 'walden-remix',
    title: 'WALDEN (remix)',
    category: 'Stage Play',
    look: 'lunar',
    description: [
      'A young woman becomes the first human to inhabit a lunar colony, accompanied by an artificial intelligence that slowly begins to develop a personality of its own.',
      'Inspired by Henry David Thoreau’s Walden and Civil Disobedience, the play explores isolation, climate justice, social responsibility, technology and what it means to be human.',
    ],
    about: [
      'H is a young woman and the first human to inhabit a lunar colony. With her is Larry Bird, an artificial intelligence that gradually develops a personality of its own.',
      'As H becomes increasingly isolated, the play turns to her relationships with friends and family, and to the boundary between human and artificial intelligence. It asks where one ends and the other begins.',
      'Inspired by Henry David Thoreau’s Walden and Civil Disobedience, it takes his questions a good deal further from the pond: what isolation does to us, what we owe the climate and one another, what technology is for, and what it means to be human.',
    ],
    details: [
      { label: 'Format', value: 'Stage play' },
      { label: 'Original work', value: 'KJ Sanchez' },
      { label: 'Translation', value: 'Yavor Alipiev, from the original text by KJ Sanchez' },
      { label: 'Planned premiere', value: 'March 2027' },
      { label: 'Venue', value: 'Theatre O3, Sofia' },
      { label: 'Performance dates', value: '' },
    ],
    team: [
      { label: 'Director', value: 'Diana Milusheva' },
      { label: 'Set Decoration & Costumes', value: 'Natali-Yoana Raykova' },
      { label: 'Original Text', value: 'KJ Sanchez' },
      { label: 'Translator', value: 'Yavor Alipiev' },
      { label: 'Producer', value: 'Yavor Alipiev' },
      { label: 'Composer', value: 'Aleks Asenov' },
    ],
    cast: [
      { label: 'H', value: 'Nia Lyubenova' },
      { label: 'Larry Bird', value: 'Iliyan Markov' },
      { label: 'Emily / Lucy', value: 'Mariya-Alesiya Porku' },
      { label: 'Alex / Mar', value: 'Kalin Dinev' },
    ],
    notes: [
      'The original text of WALDEN (remix) is by KJ Sanchez. For this production, it was translated by Yavor Alipiev.',
      'The production will be presented at Theatre O3, with the premiere planned for March 2027.',
    ],
    links: [
      { label: 'Theatre O3 on Facebook', url: 'https://www.facebook.com/o3.theater' },
      { label: 'KJ Sanchez — Official Website', url: 'https://www.kjsanchez.com/' },
    ],
  },
  {
    slug: 'halfway-there',
    title: 'HALFWAY THERE',
    category: 'Short Film',
    look: 'roadside',
    description: [
      'At a lonely bus stop, a seventeen-year-old runaway meets an elderly stranger with a troubled past and a few secrets of his own.',
      'Through a sharp, unexpected conversation about love, regret, survival and growing up, two very different generations find more common ground than either expected.',
    ],
    about: [
      'A lonely bus stop. A seventeen-year-old runaway. An elderly stranger named Elias, with a troubled past and secrets of his own.',
      'What follows is a conversation neither of them saw coming: about love, regret, survival and growing up, which turns out to have no age limit.',
      'Told with dark humour, sarcasm and a good deal of feeling, HALFWAY THERE lets two people from very different generations find common ground.',
    ],
    details: [
      { label: 'Format', value: 'Short film' },
      { label: 'Setting', value: 'A lonely bus stop' },
      { label: 'Tone', value: 'Dark humour, sarcasm, emotional drama' },
      { label: 'Shoot', value: 'Four days' },
      { label: 'Running time', value: '23 minutes' },
      { label: 'Release year', value: '2027' },
    ],
    team: [
      { label: 'Director, Screenwriter & Producer', value: 'Yavor Alipiev' },
      { label: 'Director of Photography', value: 'Kaloyan Balabanov' },
      { label: 'Sound', value: 'Yoana Shopova' },
      { label: 'Make-up & Costumes', value: 'Kristina Miltcheva' },
      { label: 'Assistant Camera', value: 'Boris Shopov' },
      { label: 'Second Assistant Camera', value: 'Kristian Petkov' },
    ],
    cast: [
      { label: 'The Girl', value: 'Kristina Angelova' },
      { label: 'The Man', value: 'Yavor Kunovski' },
      { label: 'Tough Guy', value: 'Mihail Hege' },
      { label: 'Passenger 1', value: 'Tony Pashova' },
      { label: 'Passenger 2', value: 'Borislav Vassilev' },
    ],
    notes: ['The film was shot over four days.'],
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
    about: [
      'It starts as an ordinary rainy afternoon. The rain is the last ordinary thing about it.',
      'What follows is a bizarre journey through strange creatures, shifting timelines and a world that refuses to follow its own rules, in the company of Mr. Crow, Jay Jay J, Dani, Siana and Mother.',
      'HOLIDAY HEART SYNDROME combines surreal fantasy and absurd humour with darker psychological moments, often without warning. Underneath is a personal reflection on friendship, memory, mortality and the unpredictable nature of existence.',
    ],
    details: [
      { label: 'Format', value: 'Novella' },
      { label: 'Genre', value: 'Surreal fantasy' },
      { label: 'Tone', value: 'Absurd humour, surreal storytelling, darker psychological moments' },
      { label: 'Publication year', value: '2027' },
    ],
    team: [
      { label: 'Written by', value: 'Yavor Alipiev' },
      { label: 'Edited by', value: 'Yavor Alipiev' },
      { label: 'Cover Photo', value: '' },
      { label: 'Illustrations', value: '' },
    ],
    notes: ['The novella explores friendship, memory, mortality and the unpredictable nature of existence.'],
  },
  {
    slug: 'cons-impro',
    title: 'CON’S IMPRO',
    category: 'Short Film',
    look: 'ransom',
    description: [
      'Two aspiring actresses attempt an unconventional kidnapping to get their hands on some easy money.',
      'But when their plan starts falling apart, a sudden death, an unexpected visitor and a rather complicated blackmail scheme turn the night into an increasingly chaotic game of survival.',
    ],
    about: [
      'Two aspiring actresses want some easy money. Their method is an unconventional kidnapping. Naturally, it does not go as rehearsed.',
      'A sudden death, an unexpected visitor and a complicated blackmail scheme turn the night into a chaotic fight for survival, with Kara, Maddie, Jay and Frankie all caught up in it.',
      'CON’S IMPRO is a crime comedy built on theatrical references, improvisation and jokes about acting, a profession in which panic can still pass for a choice.',
    ],
    details: [
      { label: 'Format', value: 'Short film' },
      { label: 'Genre', value: 'Crime comedy' },
      { label: 'Tone', value: 'Theatrical references, improvisation, meta-humour about acting' },
      { label: 'Running time', value: '' },
      { label: 'Release year', value: '' },
    ],
    team: [
      { label: 'Director', value: 'Yavor Alipiev' },
      { label: 'Screenwriter', value: 'Yavor Alipiev' },
      { label: 'Producer', value: 'Yavor Alipiev' },
      { label: 'Director of Photography', value: '' },
      { label: 'Sound', value: '' },
      { label: 'Make-up & Costumes', value: '' },
    ],
    cast: [
      { label: 'Kara', value: '' },
      { label: 'Maddie', value: '' },
      { label: 'Jay', value: '' },
      { label: 'Frankie', value: '' },
    ],
    notes: ['Casting and further crew will be listed here once they are confirmed. Improvisation only goes so far.'],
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
    about: [
      'Leo is a young boy with very large questions. Dr. Victor is the person he brings them to.',
      'Their conversations move through time, free will, determinism, parallel universes, quantum physics, religion and the meaning of life, usually by way of something small and everyday.',
      'What begins as a series of questions gradually becomes a journey into the mysteries of reality, mortality and the things humanity may never fully understand. ECHOES OF TOMORROW is less interested in having the answers than in asking well.',
    ],
    details: [
      { label: 'Format', value: 'Philosophical novella' },
      { label: 'Subjects', value: 'Time, free will, determinism, parallel universes, quantum physics, religion' },
      { label: 'Tone', value: 'Thoughtful, philosophical, conversational' },
      { label: 'Publication year', value: '2028' },
    ],
    team: [
      { label: 'Written by', value: 'Yavor Alipiev' },
      { label: 'Edited by', value: 'Yavor Alipiev' },
    ],
    characters: ['Leo', 'Dr. Victor'],
    notes: [
      'The relationship between Leo and Dr. Victor allows complex scientific and philosophical ideas to be explored through personal conversations and everyday questions.',
    ],
  },
];

export const projectUrl = (project: Project) => `/misc/${project.slug}/`;
