// Everything a visitor reads about you and how to reach you.
// Edit the text here; components only read these values.

export type Contact = { label: string; href: string; value: string; todo?: boolean };

export const site = {
  // TODO: replace with your real name if you want it on the site (the old site used only the nickname).
  name: "ditalik54",
  role: "Full-Stack Developer",
  url: "https://ditalik54.github.io",
  description:
    "Сайти та вебзастосунки під ключ для малого бізнесу і стартапів: Next.js, React, TypeScript, AI-інтеграції. Від дизайну до запуску.",
  hero: {
    title: "Сайти та вебзастосунки, які продають.",
    accent: "Від дизайну до запуску.",
    subtitle:
      "Next.js, React і TypeScript, а коли треба, AI-інтеграції та автоматизація. Роблю для малого бізнесу і стартапів: швидко, перевірено тестами, з живим посиланням уже на першому етапі.",
    cta: "Обговорити проєкт",
  },
  about: {
    title: "Про мене",
    text: [
      "Я full-stack розробник, будую вебзастосунки разом з AI і перевіряю їх автоматичними тестами, перш ніж віддати клієнту.",
      "За плечима фінансовий щоденник зі сканером чеків, 3D-гра в браузері та застосунок обліку робочого часу з версією для Android. Усі три можна відкрити просто зараз.",
    ],
    // TODO: add your photo to public/me.jpg and set photo: "/me.jpg"
    photo: null as string | null,
  },
  contacts: {
    // TODO: your Telegram username, e.g. https://t.me/your_name
    telegram: { label: "Telegram", href: "https://t.me/", value: "TODO: @username", todo: true } as Contact,
    // TODO: your email
    email: { label: "Email", href: "mailto:", value: "TODO: email@example.com", todo: true } as Contact,
    profiles: [
      { label: "GitHub", href: "https://github.com/ditalik54", value: "github.com/ditalik54" },
      // TODO: LinkedIn and Upwork links
      { label: "LinkedIn", href: "https://www.linkedin.com/", value: "TODO", todo: true },
      { label: "Upwork", href: "https://www.upwork.com/", value: "TODO", todo: true },
    ] as Contact[],
  },
};
