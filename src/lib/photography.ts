/** How the photography competition is judged. Shared by the private panel and its function. */
import { photography } from '../data/competition.js';

export const criteria = ['Композиция и кадриране', 'Креативност и оригиналност', 'Техническо изпълнение', 'Емоционално въздействие и разказ'];
export const creativity = 1;
export const judges = ['1', '2', '3'] as const;
export type Judge = (typeof judges)[number];
export type Role = 'organizer' | Judge;

/** The four scores of one photographer for one photograph, each from 1 to 10. */
export type Marks = number[];
export const isMarks = (value: unknown): value is Marks =>
  Array.isArray(value) && value.length === criteria.length && value.every((n) => Number.isInteger(n) && n >= 1 && n <= 10);

const sum = (numbers: number[]) => numbers.reduce((total, n) => total + n, 0);
/** What one photographer adds to the final result, in percent: four scores make at most 40, which is worth 20. */
export const judgeShare = (marks: Marks) => sum(marks) / 2;

export interface Contender { id: string; votes: number; /** One set of marks from each photographer. */ marks: Marks[] }
export interface Placed extends Contender { /** These three are percentages. */ publicShare: number; judgeShares: number[]; total: number; /** Equal places share a number. */ place: number; joint: boolean; /** In euro. */ prize: number; trophy: boolean }

/**
 * Final result in percent = 40 × votes / most votes + up to 20 from each photographer.
 * Scores are compared as whole numbers, so that equal really means equal:
 * twice the final result times the most votes is always an integer.
 */
export function rank(contenders: Contender[]): Placed[] {
  const most = Math.max(0, ...contenders.map(({ votes }) => votes));
  const exact = ({ votes, marks }: Contender) => (most ? 80 * votes + sum(marks.flat()) * most : sum(marks.flat()));
  const jury = ({ marks }: Contender) => sum(marks.flat());
  const creative = ({ marks }: Contender) => sum(marks.map((m) => m[creativity]));
  const highest = Math.max(...contenders.map(exact));

  const winners = contenders.filter((c) => exact(c) === highest);
  /** After the first place: final score, then the photographers' part, then creativity. */
  const byRules = (a: Contender, b: Contender) => exact(b) - exact(a) || jury(b) - jury(a) || creative(b) - creative(a);
  const rest = contenders.filter((c) => exact(c) !== highest).sort(byRules);

  const placed = (c: Contender, place: number, joint: boolean, prize: number, trophy: boolean): Placed => ({
    ...c, publicShare: most ? (40 * c.votes) / most : 0, judgeShares: c.marks.map(judgeShare),
    total: exact(c) / (most ? 2 * most : 2), place, joint, prize, trophy,
  });
  const result = winners.map((c) => placed(c, 1, winners.length > 1, winners.length > 1 ? photography.jointPrize : photography.prizes[0], true));
  for (let i = 0; i < rest.length;) {
    let end = i + 1;
    while (end < rest.length && byRules(rest[i], rest[end]) === 0) end += 1;
    // Second and third place are always awarded. If they are still equal, they share the prizes of the places they take.
    const prize = sum(photography.prizes.slice(1).slice(i, end)) / (end - i);
    result.push(...rest.slice(i, end).map((c) => placed(c, i + 2, end - i > 1, prize, false)));
    i = end;
  }
  return result;
}

export interface Entry { id: string; photo: string; width: number; height: number; submittedAt: string; documents: string; answers: Record<string, string | boolean> }
export interface Consent { submittedAt: string; documents: string; answers: Record<string, string | boolean> }

/** What the panel receives. The photographers get neither names nor votes nor each other's scores. */
export interface JudgePhoto { id: string; number: number; title: string; description: string }
export interface JudgeView { role: Judge; open: boolean; photos: JudgePhoto[]; scores: Record<string, Marks>; final: boolean }
export interface OrganizerPhoto extends JudgePhoto { submittedAt: string; documents: string; answers: Entry['answers']; needsConsent: boolean; consent: Consent | null; /** The organiser decides which photographs are let in. Null until then. */ admitted: boolean | null; votes: number | null }
export interface OrganizerView {
  role: 'organizer'; photos: OrganizerPhoto[];
  judges: { judge: Judge; key: string; scored: number; final: boolean; /** Only once the photographer has finished. */ scores: Record<string, Marks> | null }[];
}
export type View = JudgeView | OrganizerView;

/** Only these photographs are published, voted for and judged. */
export const takesPart = (photo: OrganizerPhoto) => photo.admitted === true && (!photo.needsConsent || photo.consent !== null);

/** What everybody sees on the site once the voting starts. `photo` is a random name that says nothing about the author. */
export interface GalleryPhoto { photo: string; width: number; height: number; title: string; description: string; instagram: string }
