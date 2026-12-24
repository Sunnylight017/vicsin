import type { Project, Row } from '../data/projects';

export interface Person {
  name: string;
  /** File name for the portrait, e.g. "Yavor Alipiev" gives "yavor-alipiev". */
  slug: string;
  roles: string[];
}

export interface Group {
  title: string;
  people: Person[];
  /** Credits nobody has been named for yet. */
  open: string[];
}

export const nameToSlug = (name: string) =>
  name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Book credits read as phrases ("Written by"); under a name they need a noun. */
const nouns: Record<string, string> = { 'Written by': 'Writer', 'Edited by': 'Editor' };

/**
 * Creative team and cast, ready for the portraits. Everyone appears once, with
 * all of their roles; somebody who is in both groups stays with the team.
 */
export function creditsOf({ team, cast = [] }: Project): Group[] {
  const everyone = new Map<string, Person>();
  const collect = (title: string, rows: Row[], role: (label: string) => string): Group => {
    const group: Group = { title, people: [], open: [] };
    for (const { label, value: name } of rows) {
      if (!name) {
        group.open.push(label);
        continue;
      }
      let person = everyone.get(name);
      if (!person) {
        person = { name, slug: nameToSlug(name), roles: [] };
        everyone.set(name, person);
        group.people.push(person);
      }
      if (!person.roles.includes(role(label))) person.roles.push(role(label));
    }
    return group;
  };
  return [
    collect('Creative team', team, (label) => nouns[label] ?? label),
    collect('Cast', cast, (label) => `as ${label}`),
  ].filter(({ people, open }) => people.length || open.length);
}
