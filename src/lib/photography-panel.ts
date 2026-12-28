/** The private page of the organiser and the three photographers. Runs in the browser. */
import { photographyPaths } from '../data/competition';
import { criteria, judgeWeight, publicWeight, rank, takesPart, type JudgeView, type OrganizerPhoto, type OrganizerView, type View } from './photography';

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

  function judge({ role, open, photos, pick }: JudgeView) {
    if (!open) return say('Изборът започва на 1 февруари 2027 г., когато приключи приемането на снимки. Отвори същия линк тогава.');
    if (!photos.length) return say('Няма снимки, от които да избираш.');
    const sent = pick !== null;
    let chosen = photos.find(({ id }) => id === pick), asked = false;
    const status = el('p', { role: 'status' });
    const choice = el('p');
    const finish = el('button', { type: 'button', className: 'main' });
    const update = () => {
      choice.textContent = chosen ? `Твоят избор: „${chosen.title}“` : sent ? 'Избраната снимка вече не участва. Пиши на организатора.' : 'Още не си избрал/а снимка.';
      finish.textContent = asked ? 'Да, изпрати окончателно' : 'Изпрати избора';
      finish.disabled = !chosen;
    };

    finish.addEventListener('click', async () => {
      if (!asked) {
        asked = true;
        status.textContent = 'След изпращането изборът не може да се променя.';
        return update();
      }
      finish.disabled = true;
      status.textContent = 'Изпраща се…';
      try {
        const response = await call({ pick: chosen!.id });
        if (!response.ok) throw new Error(String(response.status));
        await load();
        scrollTo(0, 0);
      } catch {
        status.textContent = lost;
        update();
      }
    });

    root.replaceChildren(el('div', { className: 'judge' },
      el('h1', {}, 'Избери една снимка'),
      ...(sent
        ? [el('p', { className: 'lead ok' }, 'Изборът ти е изпратен. Благодарим! Ако трябва да се поправи нещо, пиши на организатора.')]
        : [
          el('p', { className: 'lead' }, `Разгледай всички снимки (${photos.length}) и избери най-силната. Тя получава ${judgeWeight}% от теб.`),
          el('p', { className: 'lead' }, `Гледай: ${criteria.map((c) => c.toLowerCase()).join(', ')}.`),
          el('p', { className: 'lead' }, 'Избирай самостоятелно. Моля, не гледай гласуването в Instagram, докато не изпратиш избора си.'),
        ]),
      ...photos.map((photo) => {
        const { id, number, title, description } = photo;
        const input = el('input', { type: 'radio', name: 'pick', value: id, checked: id === pick, disabled: sent });
        input.addEventListener('change', () => {
          chosen = photo;
          asked = false;
          status.textContent = '';
          update();
        });
        return el('article', { className: 'photo' },
          image(id, title),
          el('div', {},
            el('p', { className: 'number' }, `Номер ${number}`), el('h3', {}, title), el('p', { className: 'description' }, description),
            (!sent || id === pick) && el('label', { className: 'pick' }, input, sent ? 'Твоят избор' : 'Избирам тази снимка')));
      }),
      el('div', { className: 'bar' }, choice, !sent && finish, status)));
    update();
    document.title = `Избор на снимка, фотограф ${role}`;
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
      ...judges.map((j) => (!j.pick ? `фотограф ${j.judge} още не е избрал снимка` : !playing.some(({ id }) => id === j.pick) && `снимката, която фотограф ${j.judge} избра, вече не участва`)),
    ].filter(Boolean);
    const result = missing.length ? [] : rank(playing.map(({ id, votes }) => ({ id, votes: votes! })), judges.map(({ pick }) => pick!));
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
      const head = ['Номер', 'Заглавие', 'Участник', 'Имейл', 'Instagram', 'Възраст', 'Участва', 'Валидни гласове', `Публика (${publicWeight}%)`, ...judges.map((j) => `Фотограф ${j.judge} (${judgeWeight}%)`), 'Краен резултат', 'Място', 'Награда'];
      const rows = photos.map((p) => {
        const r = result.find(({ id }) => id === p.id);
        return [p.number, p.title, p.answers.name, p.answers.email, p.answers.instagram, p.answers.age, takesPart(p) ? 'да' : p.admitted === null ? 'още не е решено' : p.admitted ? 'не, няма съгласие от родител' : 'не е допусната', p.votes ?? '', r ? percent(r.publicShare) : '',
          ...judges.map((_, i) => (r ? percent(r.judgeShares[i]) : '')), r ? percent(r.total) : '', r?.place ?? '', r ? euro(r.prize) + (r.trophy ? ' + трофей' : '') : ''];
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
      el('p', {}, 'След 7 февруари, 23:59, преброй за всяка снимка коментарите, в които е написано заглавието ѝ: по един от всеки истински профил, колкото и пъти да я е написал. Снимката с най-много гласове получава 40%. Запази и екранни снимки на коментарите.'),
      playing.length > 0 && el('div', { className: 'table' }, el('table', {},
        el('thead', {}, el('tr', {}, el('th', {}, 'Снимка'), el('th', {}, 'Валидни гласове'))),
        el('tbody', {}, ...playing.map((p) => {
          const input = el('input', { type: 'number', min: '0', step: '1', value: p.votes === null ? '' : String(p.votes), ariaLabel: `Гласове за „${p.title}“` });
          votes.set(p.id, input);
          return el('tr', {}, el('td', {}, p.title), el('td', {}, input));
        })))),
      playing.length > 0 && el('div', { className: 'row' }, saveVotes),

      el('h2', {}, 'Фотографите'),
      el('p', {}, 'Изпрати на всеки неговия линк. Те виждат снимките, заглавията и описанията, но не и имената, гласовете или избора на другите. Всеки избира една снимка и ѝ дава 20%. Изборът се отваря на 1 февруари.'),
      el('ul', { className: 'links' }, ...judges.map((j) => {
        const link = `${location.origin}${photographyPaths.panel}#${j.key}`;
        const copy = el('button', { type: 'button' }, 'Копирай линка');
        copy.addEventListener('click', () => navigator.clipboard.writeText(link).then(() => (copy.textContent = 'Копирано'), () => (copy.textContent = 'Маркирай линка и го копирай')));
        return el('li', {}, el('p', {}, `Фотограф ${j.judge}: ${j.pick ? `избра „${byId.get(j.pick)?.title ?? 'изтрита снимка'}“` : 'още не е избрал'}`), el('code', {}, link),
          el('div', { className: 'row' }, copy, j.pick && twice('Позволи нов избор', 'Да, изтрий избора', () => send({ action: 'reopen', judge: j.judge }))));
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
