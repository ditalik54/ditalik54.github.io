// Case studies: one card on the home page and one page at /work/[slug].
// All facts below come from the real projects and their test reports; keep new numbers checkable.

export type Case = {
  slug: string;
  title: string;
  kind: string;
  color: string; // accent of the project's own UI, used sparingly on its card
  cover: string; // path inside /public
  coverSize: [number, number];
  coverAlt: string;
  summary: string;
  task: string;
  solution: string[];
  result: string[];
  stack: string[];
  live: { label: string; href: string }[];
  // TODO: add more key screens per project (put files in public/work/ and list them here)
  screens: { src: string; alt: string; size: [number, number] }[];
};

const site = "https://ditalik54.github.io";

export const cases: Case[] = [
  {
    slug: "kitty",
    title: "Kitty",
    kind: "Фінансовий щоденник, PWA",
    color: "#ff5c8a",
    cover: "/work/kitty.jpg",
    coverSize: [1556, 652],
    coverAlt: "Kitty: баланс у злотих, гаманці PLN, USD і EUR, швидкі дії та останні записи на прикладових даних",
    summary: "Гаманці в трьох валютах, борги, обмін за курсом NBP і сканер чеків прямо в браузері.",
    task: "Вести особисті фінанси в PLN, USD та EUR без таблиць і без сервера: швидко додавати витрати, бачити борги і не втрачати дані.",
    solution: [
      "Сканування чеків повністю в браузері: розпізнавання тексту Tesseract (польська й англійська), фото нікуди не надсилаються.",
      "Точна десяткова арифметика (decimal.js) замість чисел з плаваючою комою, баланс завжди рахується із записів.",
      "Дані на пристрої в IndexedDB із запасним localStorage, резервна копія та експорт CSV, встановлюється як застосунок.",
    ],
    result: [
      "Працює як PWA на телефоні й комп'ютері, без акаунта і без сервера.",
      "Сценарні тести Vitest: точні суми, обмін валют, борги, перезавантаження, резервна копія і CSV.",
    ],
    stack: ["React 19", "TypeScript", "Tailwind CSS", "IndexedDB", "Tesseract.js", "Vitest"],
    live: [
      { label: "Відкрити Kitty", href: `${site}/kitty/` },
      { label: "Код на GitHub", href: "https://github.com/ditalik54/kitty-finance-diary" },
    ],
    screens: [],
  },
  {
    slug: "pet-world",
    title: "PET WORLD",
    kind: "3D-гра в браузері",
    color: "#7bd88f",
    cover: "/work/pet-world.jpg",
    coverSize: [1440, 900],
    coverAlt: "PET WORLD: герой і цуценя на площі острова Bloomhaven, зі смугою прогресу, монетами та меню гри",
    summary: "Low-poly гра про летючі острови й улюбленців, яка працює просто у вкладці браузера.",
    task: "Зробити повноцінну 3D-гру, що відкривається за посиланням на комп'ютері й телефоні, без платних ресурсів і без сервера.",
    solution: [
      "Усі 3D-моделі, звуки та інтерфейс створені в коді на Three.js.",
      "15 улюбленців з 3 островів, яйця з відкритою таблицею шансів, 10 завдань, портали та збереження прогресу.",
      "Джойстик для телефона і керування з клавіатури на комп'ютері.",
    ],
    result: [
      "Шанси яєць перевірені на 200 000 кидках, нагорода за завдання видається лише раз.",
      "Юніт-тести Vitest і end-to-end тести Playwright на продакшн-збірці.",
    ],
    stack: ["Three.js", "TypeScript", "Vite", "Vitest", "Playwright"],
    live: [
      { label: "Грати", href: `${site}/pet-world/` },
      { label: "Детальний кейс", href: `${site}/pet-world/case-study/` },
    ],
    screens: [],
  },
  {
    slug: "worktime",
    title: "WorkTime",
    kind: "Облік годин і зарплати + Android",
    color: "#3fb57a",
    cover: "/work/worktime.jpg",
    coverSize: [1372, 596],
    coverAlt: "WorkTime: панель поточного періоду з годинами, брутто, податками, нетто, найближчою виплатою і розподілом за об'єктами, на прикладових даних",
    summary: "Години на об'єктах, брутто, податок і нетто, фактичні виплати. Веб-версія і застосунок для Android.",
    task: "Рахувати години на різних об'єктах і зарплату за період зі шведськими податками, а також бачити, що вже фактично виплачено.",
    solution: [
      "Податковий рушій для Швеції, звірений з 30 рядками офіційних таблиць Skatteverket на 2026 рік.",
      "Supabase з Row Level Security: один користувач ніколи не бачить даних іншого.",
      "Окрема версія для Android на Capacitor з базою на телефоні, працює без інтернету.",
    ],
    result: [
      "285 автоматичних перевірок: 133 юніт і UI, 102 перевірки бази, 19 інтеграційних, 31 крок end-to-end.",
      "Підписаний APK v1.0.0 опублікований як реліз на GitHub.",
    ],
    stack: ["React", "TypeScript", "Supabase", "PostgreSQL", "Capacitor", "Playwright"],
    live: [
      { label: "Завантажити APK", href: "https://github.com/ditalik54/worktime-salary-tracker/releases/tag/v1.0.0" },
      { label: "Веб-версія", href: `${site}/worktime/` },
      { label: "Код на GitHub", href: "https://github.com/ditalik54/worktime-salary-tracker" },
    ],
    screens: [],
  },
];

export const getCase = (slug: string) => cases.find((c) => c.slug === slug);
