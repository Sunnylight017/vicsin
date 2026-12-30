# vicsin

Сайтът на vicsin. Направен е с [Astro](https://astro.build): статични страници. Само фотоконкурсът пази данни, в затворено хранилище (Vercel Blob).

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
| сменя плаката на началната страница | замени `src/assets/walden-poster.png` (и текста в `alt` в `src/pages/index.astro`; на телефон се показва само средата, а имената под нея идват от `src/data/projects.ts`) |
| попълня годината и данните на SIN AND SUN | `src/data/competition.ts`. Сменят се навсякъде: в страницата, формите и документите |
| сменя награда, година, максимални минути или страници на конкурсите | `src/data/competition.ts` |
| редактирам правилата и документите на конкурсите | `src/pages/competitions/screenplay/` и `src/pages/competitions/photography/`. След промяна обнови датата в `updated` в `src/data/competition.ts` |
| редактирам общите условия, поверителността и бисквитките | `src/pages/terms.astro`, `_privacy.astro`, `cookies.astro` |
| сменя адреса на магазина | `src/data/site.ts`, `storeUrl` |
| добавя мърч на страницата vicsin originals | в Shopify: сложи продукта в колекцията vicsin originals. Появява се на сайта сам до пет минути (`api/merch.ts`) |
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

`/competitions/` води към трите конкурса: сценарии (`/competitions/screenplay/`), филми (`/competitions/film/`, в пауза) и фотография (`/competitions/photography/`, на български).

Формата за сценарии минава през `api/competition.ts` и пристига на същия адрес като формата за контакт, с тема „Screenplay competition entry“. Въпросите и проверките на всички форми са в `src/lib/competition.ts`. Формата за сценарии се затваря сама след 30 април, 23:59 софийско време, в годината от `year` в `src/data/competition.ts`.

### Филмовият конкурс е в пауза

На адреса му стои страницата „Something is brewing“, а старите му адреси водят към нея (`vercel.json`). Страниците му са запазени в `src/pages/competitions/film/_paused/`. За да се върне:

1. премести файловете от `_paused/` в `src/pages/competitions/film/` (върху сегашния `index.astro`) и махни по едно `../` от пътищата в `import`;
2. смени `active` на `true` във `film` в `src/data/competition.ts` и провери годината и сроковете;
3. махни пренасочването `/competitions/film/(.+)` от `vercel.json`;
4. обнови картата му в `src/pages/competitions/index.astro` и добави документите му в `src/pages/terms.astro` и `_privacy.astro`.

### Фотоконкурсът

Само за хора, които живеят в България. Датите и наградите са в `photography` в `src/data/competition.ts`. Датите са написани и в текстовете на `src/pages/competitions/photography/`.

Снимките и данните се пазят в затвореното хранилище `vicsin-photography` (Vercel, Storage), а при всяка снимка идва и известие по имейл (`api/photography.ts`). Организаторът и тримата фотографи работят на `/competitions/photography/panel/`, всеки със свой таен линк (`api/photography-panel.ts`). Организаторът допуска снимките там и там са линковете на фотографите. Изчисляването на резултата е в `src/lib/photography.ts`.

Допуснатите снимки се появяват в `/competitions/photography/gallery/` от 1 февруари 2027 г. (`api/photography-gallery.ts`).

| Променлива | Какво е |
| --- | --- |
| `BLOB_READ_WRITE_TOKEN` | достъп до хранилището, добавя се от Vercel |
| `PHOTOGRAPHY_SECRET` | от нея се правят четирите тайни линка. Нова стойност сменя и четирите |

На 9 август 2027 г. имената, имейлите, гласовете, изборът на фотографите и недопуснатите снимки се изтриват автоматично (`api/photography-cleanup.ts`), както обещават правилата. Галерията остава. Преди това свали таблицата с резултатите от страницата на организатора.

Безплатният план на Vercel стига за около 400 снимки (1 GB). При повече трябва платен план, иначе хранилището спира за 30 дни.

## Политиката за поверителност

Засега е свалена от сайта. Текстовете са запазени в `_privacy.astro` в `src/pages/`, `src/pages/competitions/screenplay/` и `src/pages/competitions/photography/` (Astro не публикува файлове, които започват с `_`). За да се върне:

1. преименувай трите файла на `privacy.astro`, след като ги прочетеш и допълниш;
2. смени `privacyPolicy` на `true` в `src/data/site.ts`. Линковете и отметките във формите се връщат сами.

## Бисквитки

Сайтът не ползва бисквитки и затова няма банер. Ако добавиш статистика, реклама или вградено видео (`trailerUrl` в `projects.ts`), първо трябва банер за съгласие и промяна в `src/pages/cookies.astro`.

## Локално

```
npm install
npm run dev      # http://localhost:4321
npm run check    # проверка на типовете
npm run build    # готовият сайт отива в dist/
```
