# vicsin

Сайтът на vicsin. Направен е с [Astro](https://astro.build): статични страници, без база данни.

## Какво къде се променя

Всичко може да се редактира направо в GitHub (моливчето горе вдясно на файла).

| Искам да… | Къде |
| --- | --- |
| сменя телефон, адрес, имейл, социални мрежи | `src/data/site.ts` |
| сменя линковете на бутоните „learn more“ и „tickets“ | `src/data/site.ts`, `production` |
| редактирам описание, екип, информация за проект | `src/data/projects.ts` |
| добавя нов проект | `src/data/projects.ts`: копирай един запис и смени `slug`. Страницата му се създава сама |
| сложа снимка на проект | качи файл в `src/assets/projects/` с името на проекта |
| сменя плаката на началната страница | замени `src/assets/walden-poster.png` (и текста в `alt` в `src/pages/index.astro`) |
| добавя нова страница | нов файл в `src/pages/`, после ред в `navigation` в `src/data/site.ts` |

### Имена на снимките

`walden-remix.jpg`, `halfway-there.jpg`, `holiday-heart-syndrome.jpg`, `cons-impro.jpg`, `echoes-of-tomorrow.jpg`
(може и `.png` или `.webp`). Снимката заменя рисунката навсякъде в сайта. Важното да е в средата, защото се изрязва различно на различните страници.

### Допълнителни секции на проект

`synopsis`, `trailerUrl`, `gallery`, `recognition` и `materials` в `projects.ts` не са задължителни. Всяка секция се появява на страницата, щом се попълни.

## Локално

```
npm install
npm run dev      # http://localhost:4321
npm run check    # проверка на типовете
npm run build    # готовият сайт отива в dist/
```
