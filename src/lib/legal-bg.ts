/** Pieces the Bulgarian legal pages share. The English ones are in legal.ts. */
import { organizer } from '../data/competition';

export const mail = `<a href="mailto:${organizer.email}">${organizer.email}</a>`;
export const identity = `<ul>
  <li>Наименование: <span lang="en">${organizer.name}</span></li>
  <li>Правна форма: дружество с ограничена отговорност (<span lang="en">Ltd</span>)</li>
  <li>ЕИК: ${organizer.registrationNumber}</li>
  <li>Адрес: бул. „Мария Луиза“ 116А, София, България</li>
  <li>Представител: Явор Алипиев</li>
  <li>Имейл: ${mail}</li>
</ul>`;
