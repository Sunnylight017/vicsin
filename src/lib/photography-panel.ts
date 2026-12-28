/** The private page of the organiser and the three photographers. Runs in the browser. */
import { photographyPaths } from '../data/competition';
import { criteria, isMarks, judgeShare, rank, takesPart, type JudgeView, type Marks, type OrganizerPhoto, type OrganizerView, type View } from './photography';

type Child = Node | string | false | null | undefined;
/** Text always goes in as text, so nothing a participant wrote can run as code. */
function el<K extends keyof HTMLElementTagNameMap>(tag: K, props: Record<string, unknown> = {}, ...children: Child[]): HTMLElementTagNameMap[K] {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter((child): child is Node | string => Boolean(child)));
  return node;
}
const amount = (n: number) => n.toLocaleString('bg-BG', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
const percent = (n: number) => `${amount(n)}%`;
const euro = (n: number) => (n ? `€${amount(n)}` : '');
const time = (iso: string) => new Date(iso).toLocaleString('bg-BG', { timeZone: 'Europe/Sofia', dateStyle: 'medium', timeStyle: 'short' });
const lost = 'Връзката прекъсна и промяната не е записана. Опитай отново.';

export function start(root: HTMLElement) {
  const key = location.hash.slice(1);
  // A link opened over another one changes only the part after #.
  addEventListener('hashchange', () => location.reload());
  const say = (text: string) => root.replaceChildren(el('p', { className: 'message' }, text));

  async function call(body?: object): Promise<Response> {
    return fetch('/api/photography-panel', {
      method: body ? 'POST' : 'GET', headers: { Authorization: `Bearer ${key}`, ...(body && { 'Content-Type': 'application/json' }) }, body: body && JSON.stringify(body),
    });
  }

  /** Pictures are loaded when they are about to be seen, once each. */
  const pictures = new Map<string, Promise<string>>();
  const picture = (id: string) => {
    if (!pictures.has(id)) {
      const loading = fetch(`/api/photography-panel?photo=${id}`, { headers: { Authorization: `Bearer ${key}` } }).then(async (response) => {
        if (!response.ok) throw new Error(String(response.status));
        return URL.createObjectURL(await response.blob());
      });
      loading.catch(() => pictures.delete(id));
      pictures.set(id, loading);
    }
    return pictures.get(id)!;
  };
  const seen = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      seen.unobserve(target);
      const image = target as HTMLImageElement;
      picture(image.dataset.id!).then((url) => (image.src = url), () => (image.alt = 'Снимката не се зареди. Презареди страницата.'));
    }
  }, { rootMargin: '1200px' });
  const image = (id: string, title: string) => {
    const node = el('img', { alt: title });
    node.dataset.id = id;
    seen.observe(node);
    return node;
  };

  function judge({ role, open, photos, scores, final }: JudgeView) {
    if (!open) return say('Оценяването започва на 1 февруари 2027 г., когато приключи приемането на снимки. Отвори същия линк тогава.');
    if (!photos.length) return say('Няма снимки за оценяване.');
    // Half-filled answers stay on the page; only complete ones are saved.
    const draft = new Map(photos.map(({ id }) => [id, [...(scores[id] ?? [])] as Marks]));
    const done = () => photos.filter(({ id }) => isMarks(draft.get(id)));
    const status = el('p', { role: 'status' });
    const count = el('p');
    const finish = el('button', { type: 'button', className: 'main' }, 'Предай оценките');
    let timer = 0, saving = false, dirty = false, asked = false;

    const update = () => {
      count.textContent = `Оценени: ${done().length} от ${photos.length}`;
      finish.disabled = final || done().length < photos.length;
    };
    const save = async (last = false): Promise<boolean> => {
      clearTimeout(timer);
      if (saving) return false;
      saving = true;
      dirty = false;
      status.textContent = 'Записва се…';
      try {
        const response = await call({ scores: Object.fromEntries(done().map(({ id }) => [id, draft.get(id)])), final: last });
        if (!response.ok) throw new Error(String(response.status));
        status.textContent = `Записано в ${new Date().toLocaleTimeString('bg-BG', { hour: '2-digit', minute: '2-digit' })}`;
        return true;
      } catch {
        dirty = true;
        status.textContent = 'Не е записано. Ще опитаме отново при следващата оценка.';
        return false;
      } finally {
        saving = false;
        if (dirty && !last) timer = window.setTimeout(save, 8000);
      }
    };
    addEventListener('beforeunload', (e) => { if (dirty) e.preventDefault(); });

    finish.addEventListener('click', async () => {
      if (!asked) {
        asked = true;
        finish.textContent = 'Да, предай окончателно';
        status.textContent = 'След предаването оценките не могат да се променят.';
        return;
      }
      finish.disabled = true;
      if (await save(true)) load();
      else { finish.disabled = false; status.textContent = lost; }
    });

    root.replaceChildren(el('div', { className: 'judge' },
      el('h1', {}, 'Оценяване'),
      final
        ? el('p', { className: 'lead ok' }, 'Оценките ти са предадени. Благодарим! Ако трябва да се поправи нещо, пиши на организатора.')
        : el('p', { className: 'lead' }, 'Дай на всяка снимка оценка от 1 до 10 по четирите критерия. Твоите оценки тежат 20% от крайния резултат. Оценките се записват сами. Можеш да затвориш страницата и да продължиш по-късно със същия линк.'),
      !final && el('p', { className: 'lead' }, 'Оценявай самостоятелно. Моля, не гледай гласуването в Instagram, докато не предадеш оценките.'),
      ...photos.map(({ id, number, title, description }) => {
        const marks = draft.get(id)!;
        const total = el('p');
        const show = () => (total.textContent = isMarks(marks) ? `Средна оценка: ${amount(marks.reduce((a, b) => a + b, 0) / marks.length)} от 10` : '');
        show();
        return el('article', { className: 'photo' },
          image(id, title),
          el('div', {},
            el('p', { className: 'number' }, `Номер ${number}`), el('h3', {}, title), el('p', { className: 'description' }, description)),
          el('div', {}, ...criteria.map((criterion, i) =>
            el('fieldset', { disabled: final }, el('legend', {}, criterion),
              el('div', { className: 'marks' }, ...Array.from({ length: 10 }, (_, n) => {
                const input = el('input', { type: 'radio', name: `${id}-${i}`, value: String(n + 1), checked: marks[i] === n + 1 });
                input.addEventListener('change', () => {
                  marks[i] = n + 1;
                  show();
                  update();
                  if (!isMarks(marks)) return;
                  dirty = true;
                  clearTimeout(timer);
                  timer = window.setTimeout(save, 4000);
                });
                return el('label', {}, input, String(n + 1));
              })))), total));
      }),
      el('div', { className: 'bar' }, count, !final && finish, status)));
    update();
    document.title = `Оценяване, фотограф ${role}`;
  }

  function organizer(view: OrganizerView) {
    const { photos, judges } = view;
    const playing = photos.filter(takesPart);
    const waiting = photos.filter(({ admitted }) => admitted === null);
    const status = el('p', { role: 'status', className: 'warn' });
    const send = async (body: object) => {
      status.textContent = 'Записва се…';
      try {
        const response = await call(body);
        if (!response.ok) throw new Error(String(response.status));
        organizer((await response.json()) as OrganizerView);
      } catch {
        status.textContent = lost;
      }
    };
    /** Asks once more, in place, before something that cannot be taken back. */
    const twice = (label: string, sure: string, action: () => void) => {
      const button = el('button', { type: 'button' }, label);
      let asked = false;
      button.addEventListener('click', () => { if (asked) action(); else { asked = true; button.textContent = sure; } });
      return button;
    };

    const missing = [
      !playing.length && 'няма допуснати снимки',
      waiting.length > 0 && `чакат решение: ${waiting.length}`,
      playing.some(({ votes }) => votes === null) && `липсват гласовете за ${playing.filter(({ votes }) => votes === null).length} снимки`,
      ...judges.map((j) => (!j.final || playing.some(({ id }) => !j.scores?.[id])) && `фотограф ${j.judge} още не е предал всички оценки`),
    ].filter(Boolean);
    const result = missing.length ? [] : rank(playing.map(({ id, votes }) => ({ id, votes: votes!, marks: judges.map((j) => j.scores![id]) })));
    const byId = new Map(photos.map((p) => [p.id, p]));

    const votes = new Map<string, HTMLInputElement>();
    const saveVotes = el('button', { type: 'button', className: 'main' }, 'Запиши гласовете');
    saveVotes.addEventListener('click', () => {
      const wrong = [...votes.values()].find((input) => !input.checkValidity());
      if (wrong) return wrong.reportValidity();
      // Photographs that are out of the competition keep the votes they had.
      const kept = photos.filter((p) => !votes.has(p.id) && p.votes !== null).map((p) => [p.id, p.votes]);
      send({ action: 'votes', votes: Object.fromEntries([...kept, ...[...votes].filter(([, input]) => input.value !== '').map(([id, input]) => [id, Number(input.value)])]) });
    });

    const download = el('button', { type: 'button' }, 'Свали таблица (CSV)');
    download.addEventListener('click', () => {
      const head = ['Номер', 'Заглавие', 'Участник', 'Имейл', 'Instagram', 'Възраст', 'Участва', 'Валидни гласове', 'Публика (до 40%)', ...judges.flatMap((j) => [...criteria.map((c) => `Фотограф ${j.judge}: ${c}`), `Фотограф ${j.judge} (до 20%)`]), 'Краен резултат', 'Място', 'Награда'];
      const rows = photos.map((p) => {
        const r = result.find(({ id }) => id === p.id);
        return [p.number, p.title, p.answers.name, p.answers.email, p.answers.instagram, p.answers.age, takesPart(p) ? 'да' : p.admitted === null ? 'още не е решено' : p.admitted ? 'не, няма съгласие от родител' : 'не е допусната', p.votes ?? '', r ? percent(r.publicShare) : '',
          ...judges.flatMap((j) => { const m = j.scores?.[p.id]; return m ? [...m, percent(judgeShare(m))] : ['', '', '', '', '']; }), r ? percent(r.total) : '', r?.place ?? '', r ? euro(r.prize) + (r.trophy ? ' + трофей' : '') : ''];
      });
      // A leading apostrophe stops a spreadsheet from running text that looks like a formula.
      const cell = (value: unknown) => `"${String(value).replace(/^(?=[=+\-@\t])/, "'").replaceAll('"', '""')}"`;
      const url = URL.createObjectURL(new Blob([`\ufeff${[head, ...rows].map((row) => row.map(cell).join(';')).join('\r\n')}`], { type: 'text/csv' }));
      el('a', { href: url, download: 'vicsin-photography.csv' }).click();
    });

    const card = (p: OrganizerPhoto) => {
      const { answers } = p;
      const why = p.admitted === null ? 'Чака твоето решение.' : !p.admitted ? 'Не е допусната.' : takesPart(p) ? '' : 'Участникът е под 18 години и още няма съгласие от родител. Снимката не участва.';
      const decide = (label: string, admitted: boolean, className = '') => {
        const button = el('button', { type: 'button', className }, label);
        button.addEventListener('click', () => send({ action: 'admit', id: p.id, admitted }));
        return button;
      };
      const save = el('button', { type: 'button' }, 'Свали снимката');
      save.addEventListener('click', async () => {
        try { el('a', { href: await picture(p.id), download: `${p.number}.jpg` }).click(); } catch { status.textContent = 'Снимката не се зареди. Опитай отново.'; }
      });
      const facts: [string, Child][] = [
        ['Участник', String(answers.name)],
        ['Имейл', el('a', { href: `mailto:${answers.email}` }, String(answers.email))],
        ['Instagram', el('a', { href: `https://www.instagram.com/${answers.instagram}/`, target: '_blank', rel: 'noopener' }, `@${answers.instagram}`)],
        ['Възраст', p.needsConsent ? '16 или 17' : '18 или повече'],
        ...(p.needsConsent ? [
          ['Родител', `${answers.guardianName}, ${answers.guardianEmail}`],
          ['Съгласие', p.consent ? `${p.consent.answers.name} (${p.consent.answers.relationship}), ${p.consent.answers.email}, ${time(p.consent.submittedAt)}` : 'още няма'],
        ] as [string, Child][] : []),
        ['Получена', time(p.submittedAt)],
        ['Прие правилата от', p.documents],
      ];
      return el('article', { className: `photo${takesPart(p) ? '' : ' out'}` },
        image(p.id, p.title),
        el('div', {},
          el('p', { className: 'number' }, `Номер ${p.number}`), el('h3', {}, p.title), why ? el('p', { className: 'warn' }, why) : el('p', { className: 'ok' }, 'Участва.'),
          el('p', { className: 'description' }, p.description),
          el('dl', {}, ...facts.flatMap(([term, value]) => [el('dt', {}, term), el('dd', {}, value || '')])),
          el('div', { className: 'row' }, p.admitted !== true && decide('Допусни', true, 'main'), p.admitted !== false && decide('Не допускай', false), save,
            twice('Изтрий всички данни', 'Да, изтрий завинаги', () => send({ action: 'delete', id: p.id })))));
    };

    root.replaceChildren(el('div', { className: 'organizer' },
      el('h1', {}, 'Фотоконкурсът'),
      el('p', { className: 'lead' }, `Получени снимки: ${photos.length}. Участват: ${playing.length}. Чакат решение: ${waiting.length}. Тази страница е само за теб, не споделяй линка ѝ.`),
      status,

      el('h2', {}, 'Резултат'),
      missing.length ? el('p', {}, `Резултатът ще се появи тук, когато всичко е събрано. Засега: ${missing.join('; ')}.`)
        : el('div', { className: 'table' }, el('table', {},
          el('thead', {}, el('tr', {}, ...['Място', 'Снимка', 'Участник'].map((t) => el('th', {}, t)), ...['Публика', ...judges.map((j) => `Фотограф ${j.judge}`), 'Общо'].map((t) => el('th', { className: 'figure' }, t)), el('th', {}, 'Награда'))),
          el('tbody', {}, ...result.map((r) => el('tr', {},
            el('td', {}, String(r.place), r.joint && ' (поделено)'), el('td', {}, `${byId.get(r.id)!.title}`), el('td', {}, String(byId.get(r.id)!.answers.name)),
            ...[r.publicShare, ...r.judgeShares, r.total].map((n) => el('td', { className: 'figure' }, percent(n))),
            el('td', {}, euro(r.prize), r.trophy && ' + трофей')))))),
      el('div', { className: 'row' }, download),

      el('h2', {}, 'Гласове от Instagram'),
      el('p', {}, 'След 7 февруари, 23:59, преброй за всяка снимка коментарите, в които е написано заглавието ѝ: по един от всеки истински профил, колкото и пъти да я е написал. Запази и екранни снимки на коментарите.'),
      playing.length > 0 && el('div', { className: 'table' }, el('table', {},
        el('thead', {}, el('tr', {}, el('th', {}, 'Снимка'), el('th', {}, 'Валидни гласове'))),
        el('tbody', {}, ...playing.map((p) => {
          const input = el('input', { type: 'number', min: '0', step: '1', value: p.votes === null ? '' : String(p.votes), ariaLabel: `Гласове за „${p.title}“` });
          votes.set(p.id, input);
          return el('tr', {}, el('td', {}, p.title), el('td', {}, input));
        })))),
      playing.length > 0 && el('div', { className: 'row' }, saveVotes),

      el('h2', {}, 'Фотографите'),
      el('p', {}, 'Изпрати на всеки неговия линк. Те виждат снимките, заглавията и описанията, но не и имената, гласовете или чуждите оценки. Оценяването се отваря на 1 февруари, а ти виждаш оценките, след като ги предадат.'),
      el('ul', { className: 'links' }, ...judges.map((j) => {
        const link = `${location.origin}${photographyPaths.panel}#${j.key}`;
        const copy = el('button', { type: 'button' }, 'Копирай линка');
        copy.addEventListener('click', () => navigator.clipboard.writeText(link).then(() => (copy.textContent = 'Копирано'), () => (copy.textContent = 'Маркирай линка и го копирай')));
        return el('li', {}, el('p', {}, `Фотограф ${j.judge}: ${j.final ? 'предаде оценките' : `оценени ${j.scored} от ${playing.length}`}`), el('code', {}, link),
          el('div', { className: 'row' }, copy, j.final && twice('Позволи поправка', 'Да, отвори оценките отново', () => send({ action: 'reopen', judge: j.judge }))));
      })),

      el('h2', {}, 'Снимките'),
      el('p', {}, 'Допусни снимките, които ще участват. Не е нужно да обясняваш защо не допускаш някоя. Допуснатите се появяват в галерията на сайта на 1 февруари. Публикувай същите и в Instagram.'),
      ...(photos.length ? photos.map(card) : [el('p', {}, 'Още няма снимки.')])));
    document.title = 'Фотоконкурсът, страница за организатора';
  }

  async function load() {
    try {
      const response = await call();
      if (response.status === 401) return say('Този линк не е валиден. Провери дали е копиран целият.');
      if (!response.ok) throw new Error(String(response.status));
      const view = (await response.json()) as View;
      if (view.role === 'organizer') organizer(view);
      else judge(view);
    } catch {
      say('Страницата не се зареди. Опитай отново след малко.');
    }
  }
  if (key) load();
  else say('Тази страница се отваря само с личен линк.');
}
