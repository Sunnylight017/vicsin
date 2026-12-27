# vicsin

Сайтът на vicsin. Направен е с [Astro](https://astro.build): статични страници, без база данни.

## Какво къде се променя

Всичко може да се редактира направо в GitHub (моливчето горе вдясно на файла).

| Искам да… | Къде |
| --- | --- |
| сменя телефон, адрес, социални мрежи | `src/data/site.ts` |
| сменя линковете на бутоните „learn more“ и „tickets“ | `src/data/site.ts`, `production` |
| редактирам описание, екип, информация за проект | `src/data/projects.ts` |
| добавя нов проект | `src/data/projects.ts`: копирай един запис и смени `slug`. Страницата му се създава сама |
| сложа снимка на проект | качи файл в `src/assets/projects/` с името на проекта |
| сложа портрет на човек | качи файл в `src/assets/people/` с името му, например `yavor-alipiev.jpg`. Появява се във всички проекти, в които участва |
| сменя плаката на началната страница | замени `src/assets/walden-poster.png` (и текста в `alt` в `src/pages/index.astro`) |
| попълня годината и данните на SIN AND SUN | `src/data/competition.ts`. Сменят се навсякъде: в страницата, формите и документите |
| сменя награда, година, максимални минути или страници на конкурсите | `src/data/competition.ts` |
| редактирам правилата и документите на конкурсите | `src/pages/competitions/film/` и `src/pages/competitions/screenplay/`. След промяна обнови датата в `updated` в `src/data/competition.ts` |
| редактирам общите условия, поверителността и бисквитките | `src/pages/terms.astro`, `privacy.astro`, `cookies.astro` |
| добавя нова страница | нов файл в `src/pages/`, после ред в `navigation` в `src/data/site.ts` |

### Имена на снимките

`walden-remix.jpg`, `halfway-there.jpg`, `holiday-heart-syndrome.jpg`, `cons-impro.jpg`, `echoes-of-tomorrow.jpg`
(може и `.png` или `.webp`). Снимката заменя рисунката навсякъде в сайта. Важното да е в средата, защото се изрязва различно на различните страници.

### Допълнителни секции на проект

`synopsis`, `trailerUrl`, `gallery` и `recognition` в `projects.ts` не са задължителни. Всяка секция се появява на страницата, щом се попълни.

Празна стойност (`value: ''`) се показва като „TBD“.

## Формата за контакт

Страницата `the hotline` изпраща съобщенията през `api/contact.ts` (Vercel Function) и услугата [Resend](https://resend.com). Ключовете стоят само във Vercel: проект vicsin, Settings, Environment Variables.

| Променлива | Какво е |
| --- | --- |
| `RESEND_API_KEY` | таен ключ от Resend |
| `CONTACT_TO_EMAIL` | адресът, на който пристигат съобщенията |
| `CONTACT_FROM_EMAIL` | по желание: подател от собствен домейн, потвърден в Resend |

Без собствен домейн Resend доставя само до имейла, с който е направен акаунтът там, затова двата адреса трябва да съвпадат. След промяна на променлива сайтът трябва да се публикува наново (Redeploy).

## Конкурсите

`/competitions/` води към двата конкурса: филми (`/competitions/film/`) и сценарии (`/competitions/screenplay/`). Старите адреси `/competition/...` се пренасочват към филмовия конкурс (`vercel.json`).

Всички форми минават през `api/competition.ts` и пристигат на същия адрес като формата за контакт. Темата на имейла казва за кой конкурс са: „Film competition entry“ или „Screenplay competition entry“. Въпросите и проверките са в `src/lib/competition.ts`.

Двата конкурса имат общ срок. Формите за кандидатстване се затварят сами след 30 април, 23:59 софийско време, в годината от `year` в `src/data/competition.ts`.

## Бисквитки

Сайтът не ползва бисквитки и затова няма банер. Ако добавиш статистика, реклама или вградено видео (`trailerUrl` в `projects.ts`), първо трябва банер за съгласие и промяна в `src/pages/cookies.astro`.

## Локално

```
npm install
npm run dev      # http://localhost:4321
npm run check    # проверка на типовете
npm run build    # готовият сайт отива в dist/
```
