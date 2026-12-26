/**
 * The horror short film competition and the organisation behind it.
 * Change a value here and it changes on the landing page, in the forms and in
 * every legal document. An empty value shows as a marked placeholder.
 */
export const competition = {
  /** The year of the deadline, nominations and winner, e.g. '2027'. */
  year: '2027',
  prize: '$500 USD',
  maxMinutes: 15,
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

/** Shown at the top of each legal page, and recorded with every submission. */
export const documentsUpdated = '26 December 2026';

export const paths = {
  landing: '/competition/',
  enter: '/competition/enter/',
  rules: '/competition/rules/',
  privacy: '/competition/privacy/',
  agreement: '/competition/distribution-agreement/',
  permission: '/competition/distribution-permission/',
  guardian: '/competition/guardian-consent/',
};

export const yearText = competition.year || '[YEAR]';

/** Midnight in Sofia at the end of April 30 (UTC+3), once the year is known. */
export const closesAt = competition.year ? Date.UTC(Number(competition.year), 3, 30, 21) : Infinity;
