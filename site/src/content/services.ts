// The four pinned service sections. `scene` picks the animation shown beside the text.

export type Service = {
  num: string;
  scene: "sites" | "apps" | "ai" | "automation";
  title: string;
  lead: string;
  points: string[];
};

export const services: Service[] = [
  {
    num: "01",
    scene: "sites",
    title: "Сайти",
    lead: "Лендінги та корпоративні сайти, які швидко вантажаться і ведуть до заявки.",
    points: ["Дизайн під ваш бренд, без шаблонів", "Адаптив від 360 px і швидке завантаження", "SEO-основа, метатеги, аналітика"],
  },
  {
    num: "02",
    scene: "apps",
    title: "Вебзастосунки",
    lead: "Кабінети, CRM і дашборди, де дані рахуються правильно і не губляться.",
    points: ["Авторизація і ролі", "База даних Supabase / PostgreSQL", "Графіки, таблиці, звіти"],
  },
  {
    num: "03",
    scene: "ai",
    title: "AI-інтеграції",
    lead: "AI-асистент, що відповідає вашим клієнтам за секунди, вдень і вночі.",
    points: ["Чат-боти на сайті й у Telegram", "Відповіді за вашою базою знань", "Передача складних питань людині"],
  },
  {
    num: "04",
    scene: "automation",
    title: "Автоматизація",
    lead: "Рутина, яку раніше робили руками: документи, таблиці, повідомлення.",
    points: ["Розпізнавання чеків і документів", "Дані одразу в таблицю чи CRM", "Інтеграції між сервісами через API"],
  },
];
