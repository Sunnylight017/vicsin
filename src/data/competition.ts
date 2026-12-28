/**
 * The competitions and the organisation behind them.
 * Change a value here and it changes on the landing pages, in the forms and in
 * every legal document. An empty value shows as a marked placeholder.
 */

/** The screenplay and film competitions share one timetable: April 30, May and June of this year. */
export const year: string = '2027';

/**
 * The film competition is paused. Its pages wait in src/pages/competitions/film/_paused/
 * and its forms are refused while `active` is false. The README says how to bring it back.
 */
export const film = {
  active: false,
  prize: '$500 USD',
  maxMinutes: 15,
};

export const screenplay = {
  prize: '$150 USD',
  maxPages: 20,
};

/** The photography competition has its own timetable, is in Bulgarian and is only for people who live in Bulgaria. */
export const photography = {
  name: 'vicsin Photography Competition',
  theme: 'The World After Dark',
  prizes: [100, 30, 20],
  /** Each of the joint winners gets this when the highest final scores are equal. */
  jointPrize: 75,
  /** Midnight in Sofia (UTC+2) at the end of January 31, 2027. The voting, the judging and the gallery open then. */
  closesAt: Date.UTC(2027, 0, 31, 22),
  /** Everything except the published photographs is deleted from this day on (api/photography-cleanup.ts). */
  deleteFrom: Date.UTC(2027, 7, 9),
  dates: {
    closes: '31 януари 2027 г.',
    votingStarts: '1 февруари 2027 г.',
    voting: '1–7 февруари 2027 г.',
    votingEnds: '7 февруари 2027 г.',
    winners: '9 февруари 2027 г.',
    deleted: '9 август 2027 г.',
  },
  /** Who is responsible for the personal data. Shown only in the privacy policy of this competition. */
  controller: { name: '„Съни Лайт – Явор Алипиев“ ЕТ', registrationNumber: '205969959' },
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
 * Shown at the top of the legal pages. The dates of the competitions are
 * also recorded with every form that is sent.
 */
export const updated = {
  film: '26 December 2026',
  screenplay: '27 December 2026',
  photography: '28 декември 2026 г.',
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

export const photographyPaths = {
  landing: '/competitions/photography/',
  enter: '/competitions/photography/enter/',
  rules: '/competitions/photography/rules/',
  privacy: '/competitions/photography/privacy/',
  guardian: '/competitions/photography/guardian-consent/',
  gallery: '/competitions/photography/gallery/',
  /** For the organiser and the three photographers only. Not linked from the site. */
  panel: '/competitions/photography/panel/',
};

export const yearText = year || '[YEAR]';

export const timeline = [
  { when: 'April 30', what: 'Submissions close' },
  { when: 'May', what: 'Nominations' },
  { when: 'June', what: 'Winner announced' },
];

/** Midnight in Sofia at the end of April 30 (UTC+3), once the year is known. */
export const closesAt = year ? Date.UTC(Number(year), 3, 30, 21) : Infinity;
