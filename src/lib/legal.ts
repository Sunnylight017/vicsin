/** Pieces the legal pages share. */
import { organizer, yearText } from '../data/competition';

export interface Section { title: string; body: string }

/** Missing facts stay visible until they are filled in in src/data/competition.ts. */
const known = (value: string, what: string) => value || `<mark>[TO BE CONFIRMED: ${what}]</mark>`;

export const year = yearText === '[YEAR]' ? '<mark>[YEAR]</mark>' : yearText;
export const dates = `<ul>
  <li><strong>Submissions:</strong> until 23:59 Sofia time on April 30, ${year}.</li>
  <li><strong>Nominations:</strong> May ${year}.</li>
  <li><strong>Winner announcement:</strong> June ${year}.</li>
</ul>`;
export const mail = `<a href="mailto:${organizer.email}">${organizer.email}</a>`;
export const identity = `<ul>
  <li>Name: ${organizer.name}</li>
  <li>Legal form: ${known(organizer.legalForm, 'legal form')}</li>
  <li>Registration number: ${known(organizer.registrationNumber, 'registration number')}</li>
  <li>Registered address: ${known(organizer.registeredAddress, 'registered address')}</li>
  <li>Represented by: ${known(organizer.representative, 'legal representative')}</li>
  <li>Email: ${mail}</li>
</ul>`;

export const rights = `<p>Under the GDPR you can ask us to:</p>
<ul>
  <li>confirm whether we hold data about you, and give you a copy;</li>
  <li>correct data that is wrong or incomplete;</li>
  <li>delete your data, where we no longer have a reason to keep it;</li>
  <li>limit how we use your data while a question about it is settled;</li>
  <li>give you the data you provided in a common electronic format, or pass it to somebody else, where we use it under a contract or with your consent.</li>
</ul>
<p><strong>You can also object</strong>, for reasons that relate to your situation, whenever we rely on a legitimate interest. Where we rely on your consent, you can withdraw it at any time, and what was done before stays lawful.</p>
<p>Write to ${mail}. We answer within one month. If a request is complex, the law allows us two more months, and we will tell you if we need them. We may ask for something that confirms who you are. There is no charge, unless a request is clearly unfounded or excessive.</p>`;

export const complaint = `<p>You can complain to the Bulgarian supervisory authority: Commission for Personal Data Protection, 2 Prof. Tsvetan Lazarov Blvd., Sofia 1592, <a href="https://www.cpdp.bg" target="_blank" rel="noopener">www.cpdp.bg<span class="hidden"> (opens in a new tab)</span></a>. If you live or work in another EU country, you can also turn to the authority there. We would like the chance to put things right first, but you do not have to contact us before you complain.</p>`;

export const processors = `<ul>
  <li><strong>Vercel</strong> (Vercel Inc., USA) hosts the website and runs its forms.</li>
  <li><strong>Resend</strong> (Plus Five Five, Inc., USA) turns a submitted form into an email. It keeps the content of the emails it sends for a limited time, 30 days at present.</li>
  <li><strong>ImprovMX</strong> forwards email sent to ${organizer.email} to our mailbox.</li>
  <li><strong>Google</strong> (Gmail) provides the mailbox where we receive and keep messages.</li>
</ul>`;

export const transfers = `<p>Some of these companies store or handle data in the United States or in other countries outside the European Economic Area. For those transfers we rely on the safeguards in the GDPR: a decision of the European Commission that the protection is adequate, such as the EU-U.S. Data Privacy Framework for certified companies, or the standard contractual clauses approved by the Commission. Write to us if you want to know which safeguard applies to a particular company, or to get a copy.</p>`;
