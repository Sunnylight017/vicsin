/** How the photography competition is judged. Shared by the private panel and its function. */
import { photography } from '../data/competition.js';

/** What the photographers are asked to look at when they choose. */
export const criteria = ['Композиция и кадриране', 'Креативност и оригиналност', 'Техническо изпълнение', 'Емоционално въздействие и разказ'];
export const judges = ['1', '2', '3'] as const;
export type Judge = (typeof judges)[number];
export type Role = 'organizer' | Judge;

/** In percent. The public's share goes whole to the photograph with the most votes, a photographer's to the one they chose. */
export const publicWeight = 40;
export const judgeWeight = 20;

const sum = (numbers: number[]) => numbers.reduce((total, n) => total + n, 0);

export interface Contender { id: string; votes: number }
export interface Placed extends Contender { /** These three are percentages. */ publicShare: number; judgeShares: number[]; total: number; /** Equal places share a number. */ place: number; joint: boolean; /** In euro. */ prize: number; trophy: boolean }

/** `picks` holds the photograph each photographer chose. If several have the most votes, each of them gets the public's share. */
export function rank(contenders: Contender[], picks: string[]): Placed[] {
  const most = Math.max(0, ...contenders.map(({ votes }) => votes));
  const counted = contenders.map((c) => {
    const publicShare = most > 0 && c.votes === most ? publicWeight : 0;
    const judgeShares = picks.map((pick) => (pick === c.id ? judgeWeight : 0));
    return { ...c, publicShare, judgeShares, total: publicShare + sum(judgeShares) };
  });
  const highest = Math.max(...counted.map(({ total }) => total));

  const winners = counted.filter(({ total }) => total === highest);
  /** After the first place: final result, then the number of votes. */
  const byRules = (a: (typeof counted)[number], b: (typeof counted)[number]) => b.total - a.total || b.votes - a.votes;
  const rest = counted.filter(({ total }) => total !== highest).sort(byRules);

  const joint = winners.length > 1;
  const result: Placed[] = winners.map((c) => ({ ...c, place: 1, joint, prize: joint ? photography.jointPrize : photography.prizes[0], trophy: true }));
  for (let i = 0; i < rest.length;) {
    let end = i + 1;
    while (end < rest.length && byRules(rest[i], rest[end]) === 0) end += 1;
    // Second and third place are always awarded. If they are still equal, they share the prizes of the places they take.
    const prize = sum(photography.prizes.slice(1).slice(i, end)) / (end - i);
    result.push(...rest.slice(i, end).map((c) => ({ ...c, place: i + 2, joint: end - i > 1, prize, trophy: false })));
    i = end;
  }
  return result;
}

export interface Entry { id: string; photo: string; width: number; height: number; submittedAt: string; documents: string; answers: Record<string, string | boolean> }
export interface Consent { submittedAt: string; documents: string; answers: Record<string, string | boolean> }

/** What the panel receives. The photographers get neither names nor votes nor each other's choices. */
export interface JudgePhoto { id: string; number: number; title: string; description: string }
export interface JudgeView { role: Judge; open: boolean; photos: JudgePhoto[]; /** The photograph they chose. Null until they have sent it. */ pick: string | null }
export interface OrganizerPhoto extends JudgePhoto { submittedAt: string; documents: string; answers: Entry['answers']; needsConsent: boolean; consent: Consent | null; /** The organiser decides which photographs are let in. Null until then. */ admitted: boolean | null; votes: number | null }
export interface OrganizerView {
  role: 'organizer'; photos: OrganizerPhoto[];
  judges: { judge: Judge; key: string; pick: string | null }[];
}
export type View = JudgeView | OrganizerView;

/** Only these photographs are published, voted for and judged. */
export const takesPart = (photo: OrganizerPhoto) => photo.admitted === true && (!photo.needsConsent || photo.consent !== null);

/** What everybody sees on the site once the voting starts. `photo` is a random name that says nothing about the author. */
export interface GalleryPhoto { photo: string; width: number; height: number; title: string; description: string; instagram: string }
