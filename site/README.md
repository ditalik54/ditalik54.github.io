# Портфоліо ditalik54

Сайт-портфоліо на Next.js (статичний експорт) з анімаціями на скрол (GSAP + ScrollTrigger, Lenis).
Живе на https://ditalik54.github.io/ і викладається автоматично через GitHub Actions.

## Запуск локально

```bash
cd site
npm install       # один раз: ставить залежності
npm run dev       # http://localhost:3000, сторінка оновлюється сама
npm run build     # збирає готовий сайт у папку out/
npm run typecheck # перевірка TypeScript без збірки
```

## Де міняти тексти

Усі тексти лежать у `src/content/`, компоненти тільки читають їх:

| Файл | Що там |
| --- | --- |
| `src/content/site.ts` | ім'я, заголовок і підзаголовок hero, «Про мене», контакти |
| `src/content/services.ts` | 4 послуги (01–04) |
| `src/content/cases.ts` | кейси: задача, рішення, результат, стек, посилання, скриншоти |
| `src/content/process.ts` | 5 етапів роботи |
| `src/content/stack.ts` | стек, згрупований за призначенням |

Картинки кладіть у `public/` (наприклад `public/work/…`), а в коді пишіть шлях від кореня: `/work/kitty.jpg`.

## Що треба заповнити (TODO)

- [ ] `src/content/site.ts` → `contacts.telegram`: ваш Telegram, `href: "https://t.me/ваш_нік"`, `value: "@ваш_нік"`, приберіть `todo: true`.
      Від нього залежать усі кнопки «Обговорити проєкт».
- [ ] `src/content/site.ts` → `contacts.email`: `href: "mailto:…"`, `value: "…"`.
- [ ] `src/content/site.ts` → `contacts.profiles`: посилання на LinkedIn і Upwork (або видаліть рядки).
- [ ] `src/content/site.ts` → `name`: справжнє ім'я, якщо хочете його на сайті.
- [ ] Фото: покладіть `public/me.jpg` (вертикальне, 4:5) і поставте `about.photo: "/me.jpg"`.
- [ ] `src/content/cases.ts` → `screens`: додаткові ключові екрани кожного кейсу (тільки з вигаданими даними).

## Як влаштовано

- `src/app/` — сторінки: головна, `/work/[slug]/` для кожного кейсу (генеруються з `cases.ts`), 404.
- `src/components/` — секції; `scenes/` — 4 анімовані сцени послуг.
- `src/lib/motion.ts` — `useScene`: на комп'ютері секція закріплюється і анімація йде за скролом,
  на телефоні сцена коротша і програється один раз, без закріплення.
  З увімкненим «зменшити рух» (prefers-reduced-motion) анімації не створюються, видно фінальний стан.
- Анімуються тільки `transform` і `opacity`.

## Деплой

Файл `.github/workflows/deploy.yml` у корені репозиторію: при кожному push у `main` він збирає цей сайт
і додає до нього інші застосунки з кореня репозиторію (`kitty/`, `worktime/`, `pet-world/` …), щоб їхні адреси працювали.

Потрібне одноразове налаштування: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
Повернутися до старого сайту: поставити Source назад на «Deploy from a branch» (`main`, `/ (root)`).
