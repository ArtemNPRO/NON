/**
 * Минималистичные линейные иконки категорий.
 * Каждая иконка нарисована в системе координат 24×24 (центр 12,12),
 * использует currentColor, чтобы перекрашиваться под цвет ветки.
 */

export const ICONS = {
  // Спорт — гантель
  sport: `<path d="M4 9v6M6.5 7.5v9M17.5 7.5v9M20 9v6M6.5 12h11" />`,

  // Софт-скиллы — диалог
  soft: `<path d="M4 6.5h11a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H9l-3.5 3v-3H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2Z" transform="translate(2.5 0)"/>`,

  // Хард-скиллы — код </>
  hard: `<path d="M9 8l-4 4 4 4M15 8l4 4-4 4M13 6l-2 12" />`,

  // Мышление — мозг/искра
  mindset: `<path d="M12 3a4 4 0 0 0-4 4 3.5 3.5 0 0 0-1 6.8V17a3 3 0 0 0 5 2 3 3 0 0 0 5-2v-3.2A3.5 3.5 0 0 0 16 7a4 4 0 0 0-4-4ZM12 7v12" />`,

  // Деньги — монета
  money: `<circle cx="12" cy="12" r="7.5"/><path d="M12 7.5v9M14.5 9.5a2.5 2 0 0 0-2.5-1.3c-1.6 0-2.6.8-2.6 1.9 0 2.6 5.2 1.4 5.2 4 0 1.2-1.1 2-2.6 2a3 3 0 0 1-2.6-1.3"/>`,

  // Медиа — play в круге
  media: `<circle cx="12" cy="12" r="8"/><path d="M10.5 9l5 3-5 3V9Z"/>`,

  // Здоровье — сердце+пульс
  health: `<path d="M12 19s-6.5-4-6.5-8.3A3.5 3.5 0 0 1 12 8a3.5 3.5 0 0 1 6.5 2.7C18.5 15 12 19 12 19Z"/><path d="M8 12.5h2l1-2 1.5 3 1-1.5H16" stroke-width="1.4"/>`,

  // Дисциплина — щит с галочкой
  discipline: `<path d="M12 3l7 2.5v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9v-5L12 3Z"/><path d="M9 12l2 2 4-4.5"/>`,

  // Ядро — звезда «ты»
  core: `<path d="M12 3l2.4 5.6L20 9.3l-4.2 3.7 1.3 5.7L12 15.8 6.9 18.7l1.3-5.7L4 9.3l5.6-.7L12 3Z"/>`,

  // Замок — для заблокированных
  lock: `<rect x="6" y="11" width="12" height="9" rx="2"/><path d="M9 11V8a3 3 0 0 1 6 0v3"/>`,

  // Звезда мастера
  star: `<path d="M12 4l2 4.2 4.6.6-3.3 3.2.8 4.6L12 14.4 7.9 16.6l.8-4.6L5.4 8.8 10 8.2 12 4Z"/>`,
};

/** Вернуть готовый <svg> markup иконки нужного размера. */
export function iconSVG(name, size = 24, strokeWidth = 1.6) {
  const body = ICONS[name] || "";
  return `<svg class="ico" viewBox="0 0 24 24" width="${size}" height="${size}"
      fill="none" stroke="currentColor" stroke-width="${strokeWidth}"
      stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}
