/**
 * Skills 3 — модель данных дерева развития.
 *
 * Всё дерево полностью управляется этим файлом. Чтобы добавить новую ветку
 * или навык — просто добавьте объект ниже, разметка отрисуется автоматически.
 *
 * Состояния узлов (node.state):
 *   "locked"    — заблокировано (тускло, серое, иконка замка)
 *   "available" — доступно (подсвечено, светящаяся рамка, можно открыть)
 *   "unlocked"  — открыто (яркое, активное, залито цветом)
 *   "mastered"  — освоено (сильное свечение, особое кольцо, звезда)
 *   "focus"     — текущий фокус (максимальный акцент)
 */

export const STATE_META = {
  locked:    { label: "Заблокировано", short: "ЗАБЛ.", desc: "Навык ещё закрыт. Откройте предыдущие узлы ветки, чтобы получить доступ." },
  available: { label: "Доступно",      short: "ДОСТ.", desc: "Можно начать прокачку прямо сейчас — узел открыт для вложения XP." },
  unlocked:  { label: "Открыто",       short: "ОТКР.", desc: "Навык активирован и развивается. Продолжайте набирать опыт." },
  mastered:  { label: "Освоено",       short: "МАСТЕР", desc: "Навык доведён до мастерства. Получено особое кольцо и звезда." },
  focus:     { label: "Текущий фокус", short: "ФОКУС", desc: "Главная цель прямо сейчас — максимальный приоритет внимания." },
};

// Порядок веток = расположение по кругу, начиная сверху и по часовой стрелке.
export const BRANCHES = [
  {
    id: "sport",
    title: "Спорт",
    icon: "sport",
    color: "#22E2A4",
    glow: "#22E2A4",
    hub: { state: "unlocked", level: 7 },
    nodes: [
      { label: "Выносливость",  state: "mastered",  level: 9,  xp: 100 },
      { label: "Сила",          state: "unlocked",  level: 6,  xp: 64 },
      { label: "Подвижность",   state: "available", level: 2,  xp: 18 },
      { label: "Гибкость",      state: "locked",    level: 0,  xp: 0 },
      { label: "Контроль тела", state: "locked",    level: 0,  xp: 0 },
    ],
  },
  {
    id: "soft",
    title: "Софт-скиллы",
    icon: "soft",
    color: "#37D6F2",
    glow: "#37D6F2",
    hub: { state: "unlocked", level: 6 },
    nodes: [
      { label: "Коммуникация",     state: "mastered",  level: 8, xp: 100 },
      { label: "Уверенность",      state: "unlocked",  level: 5, xp: 52 },
      { label: "Эмоц. интеллект",  state: "available", level: 3, xp: 30 },
      { label: "Лидерство",        state: "locked",    level: 0, xp: 0 },
      { label: "Переговоры",       state: "locked",    level: 0, xp: 0 },
    ],
  },
  {
    id: "hard",
    title: "Хард-скиллы",
    icon: "hard",
    color: "#5B8CFF",
    glow: "#5B8CFF",
    hub: { state: "unlocked", level: 8 },
    nodes: [
      { label: "Код",        state: "focus",     level: 7, xp: 78 },
      { label: "Дизайн",     state: "unlocked",  level: 5, xp: 60 },
      { label: "Аналитика",  state: "available", level: 2, xp: 22 },
      { label: "Монтаж",     state: "locked",    level: 0, xp: 0 },
      { label: "Продажи",    state: "locked",    level: 0, xp: 0 },
    ],
  },
  {
    id: "mindset",
    title: "Мышление",
    icon: "mindset",
    color: "#A86BFF",
    glow: "#A86BFF",
    hub: { state: "unlocked", level: 7 },
    nodes: [
      { label: "Фокус",         state: "mastered",  level: 8, xp: 100 },
      { label: "Дисциплина",    state: "unlocked",  level: 6, xp: 70 },
      { label: "Стойкость",     state: "available", level: 3, xp: 34 },
      { label: "Стратегия",     state: "locked",    level: 0, xp: 0 },
      { label: "Самоосознание", state: "locked",    level: 0, xp: 0 },
    ],
  },
  {
    id: "money",
    title: "Деньги",
    icon: "money",
    color: "#F6C544",
    glow: "#F6C544",
    hub: { state: "available", level: 4 },
    nodes: [
      { label: "Доход",           state: "unlocked",  level: 5, xp: 56 },
      { label: "Сбережения",      state: "available", level: 3, xp: 28 },
      { label: "Инвестиции",      state: "available", level: 1, xp: 12 },
      { label: "Фин. грамотность",state: "locked",    level: 0, xp: 0 },
      { label: "Мышл. активов",   state: "locked",    level: 0, xp: 0 },
    ],
  },
  {
    id: "media",
    title: "Медиа",
    icon: "media",
    color: "#FF6FB5",
    glow: "#FF6FB5",
    hub: { state: "available", level: 3 },
    nodes: [
      { label: "Контент",      state: "unlocked",  level: 4, xp: 44 },
      { label: "Личный бренд", state: "available", level: 2, xp: 20 },
      { label: "Сторителлинг", state: "locked",    level: 0, xp: 0 },
      { label: "Копирайтинг",  state: "locked",    level: 0, xp: 0 },
      { label: "Аудитория",    state: "locked",    level: 0, xp: 0 },
    ],
  },
  {
    id: "health",
    title: "Здоровье",
    icon: "health",
    color: "#2FE0C8",
    glow: "#2FE0C8",
    hub: { state: "unlocked", level: 6 },
    nodes: [
      { label: "Сон",            state: "mastered",  level: 8, xp: 100 },
      { label: "Питание",        state: "unlocked",  level: 5, xp: 58 },
      { label: "Энергия",        state: "available", level: 3, xp: 32 },
      { label: "Осанка",         state: "locked",    level: 0, xp: 0 },
      { label: "Восстановление", state: "locked",    level: 0, xp: 0 },
    ],
  },
  {
    id: "discipline",
    title: "Дисциплина",
    icon: "discipline",
    color: "#FF8A4C",
    glow: "#FF8A4C",
    hub: { state: "unlocked", level: 7 },
    nodes: [
      { label: "Рутина",          state: "mastered",  level: 8, xp: 100 },
      { label: "Постоянство",     state: "unlocked",  level: 6, xp: 66 },
      { label: "Тайм-менеджмент", state: "available", level: 3, xp: 36 },
      { label: "Планирование",    state: "locked",    level: 0, xp: 0 },
      { label: "Ответственность", state: "locked",    level: 0, xp: 0 },
    ],
  },
];

// Центральный узел.
export const CORE = {
  title: "ТЫ СЕЙЧАС",
  subtitle: "Уровень персонажа",
  level: 12,
};
