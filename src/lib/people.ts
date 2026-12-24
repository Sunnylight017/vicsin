import type { Project } from '../data/projects';

export interface Person {
  name: string;
  /** File name for the portrait, e.g. "Yavor Alipiev" gives "yavor-alipiev". */
  slug: string;
  roles: string[];
}

export const nameToSlug = (name: string) =>
  name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Book credits read as phrases ("Written by"); under a name they need a noun. */
const nouns: Record<string, string> = { 'Written by': 'Writer', 'Edited by': 'Editor' };

/** Everyone credited on a project, once each, with all of their roles together. */
export function peopleOf({ team, cast = [] }: Project): Person[] {
  const people = new Map<string, Person>();
  const add = (name: string, role: string) => {
    if (!name) return;
    const person = people.get(name) ?? { name, slug: nameToSlug(name), roles: [] };
    if (!person.roles.includes(role)) person.roles.push(role);
    people.set(name, person);
  };
  team.forEach(({ label, value }) => add(value, nouns[label] ?? label));
  cast.forEach(({ label, value }) => add(value, `as ${label}`));
  return [...people.values()];
}
