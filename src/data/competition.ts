/**
 * The two competitions and the organisation behind them.
 * Change a value here and it changes on the landing pages, in the forms and in
 * every legal document. An empty value shows as a marked placeholder.
 */

/** Both competitions share one timetable: April 30, May and June of this year. */
export const year: string = '2027';

export const film = {
  prize: '$500 USD',
  maxMinutes: 15,
};

export const screenplay = {
  prize: '$150 USD',
  maxPages: 20,
};

/** Legal details of the organiser. Fill in from the official registration. */
export const organizer = {
  name: 'SIN AND SUN Ltd',
  legalForm: 'Limited liability company (Ltd)',
  registrationNumber: '206033757',
  registeredAddress: 'Maria Luisa Blvd. 116A, Sofia, Bulgaria',
  representative: 'Yavor Alipiev',
  email: 'hello@vicsin.eu',
};

/**
 * Shown at the top of the legal pages. The dates of the two competitions are
 * also recorded with every form that is sent.
 */
export const updated = {
  film: '26 December 2026',
  screenplay: '27 December 2026',
  website: '27 December 2026',
  cookies: '26 December 2026',
};

export const competitionsPath = '/competitions/';

export const filmPaths = {
  landing: '/competitions/film/',
  enter: '/competitions/film/enter/',
  rules: '/competitions/film/rules/',
  privacy: '/competitions/film/privacy/',
  agreement: '/competitions/film/distribution-agreement/',
  permission: '/competitions/film/distribution-permission/',
  guardian: '/competitions/film/guardian-consent/',
};

export const screenplayPaths = {
  landing: '/competitions/screenplay/',
  enter: '/competitions/screenplay/enter/',
  rules: '/competitions/screenplay/rules/',
  privacy: '/competitions/screenplay/privacy/',
  agreement: '/competitions/screenplay/rights-agreement/',
  guardian: '/competitions/screenplay/guardian-consent/',
};

export const yearText = year || '[YEAR]';

export const timeline = [
  { when: 'April 30', what: 'Submissions close' },
  { when: 'May', what: 'Nominations' },
  { when: 'June', what: 'Winner announced' },
];

/** Midnight in Sofia at the end of April 30 (UTC+3), once the year is known. */
export const closesAt = year ? Date.UTC(Number(year), 3, 30, 21) : Infinity;
