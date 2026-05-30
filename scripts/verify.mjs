import { chromium } from "playwright";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1600, height: 950 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.goto("http://localhost:8123/index.html", { waitUntil: "networkidle" });
await page.waitForTimeout(1200);

const r = await page.evaluate(() => {
  const out = {};
  const wrap = document.getElementById("canvas-wrap").getBoundingClientRect();

  // позиции всех узлов в координатах wrap
  const nodes = [...document.querySelectorAll(".node")].map((n) => {
    const b = n.getBoundingClientRect();
    return { cls: n.className, cx: b.x + b.width / 2 - wrap.x, cy: b.y + b.height / 2 - wrap.y, w: b.width, h: b.height };
  });
  out.nodeCount = nodes.length;

  // ядро близко к центру области
  const core = nodes.find((n) => n.cls.includes("size-core"));
  out.coreOffset = { dx: Math.round(core.cx - wrap.width / 2), dy: Math.round(core.cy - wrap.height / 2) };

  // все узлы внутри области (с небольшим допуском)
  out.outOfBounds = nodes.filter((n) => n.cx < -20 || n.cy < -20 || n.cx > wrap.width + 20 || n.cy > wrap.height + 20).length;

  // проверка наличия свечения у активных узлов
  const sample = document.querySelector(".node.s-mastered .node-dot");
  out.masteredShadow = sample ? getComputedStyle(sample).boxShadow.slice(0, 30) : null;

  // состояние присутствует у каждого узла
  const states = {};
  document.querySelectorAll(".node").forEach((n) => {
    const m = n.className.match(/s-(\w+)/);
    if (m) states[m[1]] = (states[m[1]] || 0) + 1;
  });
  out.states = states;

  // шрифты загружены
  out.fontsExo = document.fonts.check('700 16px "Exo 2"');
  out.fontsOrbitron = document.fonts.check('800 16px "Orbitron"');

  // цвет применён к hub Спорт (зелёный)
  const hub = [...document.querySelectorAll(".node.size-hub")].find((n) => n.textContent.includes("Спорт"));
  out.sportColor = hub ? getComputedStyle(hub).getPropertyValue("--c").trim() : null;
  return out;
});

// тест взаимодействия: клик по узлу обновляет панель
await page.click(".node.is-focus");
const detail = await page.evaluate(() => ({
  hidden: document.getElementById("detail-body").hidden,
  name: document.getElementById("detail-name").textContent,
  xp: document.getElementById("detail-xp").textContent,
}));

// тест зума
const before = await page.evaluate(() => document.getElementById("viewport").style.transform);
await page.click("#zoom-in");
const after = await page.evaluate(() => document.getElementById("viewport").style.transform);

console.log(JSON.stringify({ ...r, detail, zoomChanged: before !== after, errors }, null, 2));
await browser.close();
