/* =========================================================
   Skills 3 — рендер дерева, состояния, взаимодействие
   ========================================================= */
import { BRANCHES, CORE, STATE_META } from "./data.js";
import { iconSVG } from "./icons.js";

const SVG_NS = "http://www.w3.org/2000/svg";

// Геометрия холста (логические координаты viewport: 1700×1700)
const CX = 850;
const CY = 850;
const HUB_R = 270;       // радиус узлов-хабов веток
const LEAF_R0 = 500;     // базовый радиус листьев
const LEAF_STAGGER = 86; // смещение каждого второго листа для «органичности»
const SECTOR = 29;       // угловой разброс листьев внутри ветки (градусы)

const tree = document.getElementById("tree");
const nodesLayer = document.getElementById("nodes-layer");

const deg2rad = (d) => (d * Math.PI) / 180;
const polar = (cx, cy, r, angDeg) => {
  const a = deg2rad(angDeg);
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
};

/* ---------- Вычисление позиций ---------- */
function computeLayout() {
  return BRANCHES.map((branch, i) => {
    const angle = -90 + i * (360 / BRANCHES.length); // старт сверху, по часовой
    const hub = polar(CX, CY, HUB_R, angle);

    const n = branch.nodes.length;
    const leaves = branch.nodes.map((node, j) => {
      const offset = n > 1 ? (j - (n - 1) / 2) * (SECTOR / (n - 1)) : 0;
      const r = LEAF_R0 + (j % 2 === 0 ? 0 : LEAF_STAGGER);
      const pos = polar(CX, CY, r, angle + offset);
      return { ...node, ...pos, angle: angle + offset, branch };
    });

    return { ...branch, angle, hub: { ...branch.hub, ...hub, branch }, leaves };
  });
}

/* ---------- SVG: соединители ---------- */
function makePath(d, opts = {}) {
  const p = document.createElementNS(SVG_NS, "path");
  p.setAttribute("d", d);
  p.setAttribute("fill", "none");
  p.setAttribute("stroke", opts.stroke || "rgba(255,255,255,0.2)");
  p.setAttribute("stroke-width", opts.width || 2);
  p.setAttribute("stroke-linecap", "round");
  if (opts.dash) p.setAttribute("stroke-dasharray", opts.dash);
  if (opts.opacity != null) p.setAttribute("opacity", opts.opacity);
  if (opts.glow) p.setAttribute("filter", `url(#${opts.glow})`);
  return p;
}

// Кубическая кривая, выходящая из A по направлению angA и входящая в B по направлению angB
function curve(ax, ay, bx, by, angA, angB) {
  const dist = Math.hypot(bx - ax, by - ay);
  const k = dist * 0.42;
  const c1 = polar(ax, ay, k, angA);
  const c2 = polar(bx, by, k, angB + 180);
  return `M ${ax} ${ay} C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${bx} ${by}`;
}

const ACTIVE_STATES = new Set(["unlocked", "mastered", "focus", "available"]);

function buildDefs() {
  const defs = document.createElementNS(SVG_NS, "defs");
  defs.innerHTML = `
    <filter id="lineGlow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="3" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>`;
  BRANCHES.forEach((b) => {
    const g = document.createElementNS(SVG_NS, "linearGradient");
    g.id = `grad-${b.id}`;
    g.innerHTML = `
      <stop offset="0%" stop-color="rgba(150,180,255,0.55)"/>
      <stop offset="100%" stop-color="${b.color}"/>`;
    defs.appendChild(g);
  });
  tree.appendChild(defs);
}

function renderConnectors(branches) {
  branches.forEach((b) => {
    const hubActive = ACTIVE_STATES.has(b.hub.state);
    tree.appendChild(
      makePath(curve(CX, CY, b.hub.x, b.hub.y, b.angle, b.angle), {
        stroke: hubActive ? `url(#grad-${b.id})` : "rgba(120,135,180,0.18)",
        width: hubActive ? 3.4 : 2,
        dash: hubActive ? null : "5 7",
        opacity: hubActive ? 0.95 : 0.6,
        glow: hubActive ? "lineGlow" : null,
      })
    );
    b.leaves.forEach((leaf) => {
      const active = ACTIVE_STATES.has(leaf.state);
      tree.appendChild(
        makePath(curve(b.hub.x, b.hub.y, leaf.x, leaf.y, b.angle, leaf.angle), {
          stroke: active ? b.color : "rgba(120,135,180,0.16)",
          width: active ? 2.4 : 1.6,
          dash: active ? null : "4 7",
          opacity: active ? 0.85 : 0.5,
          glow: active ? "lineGlow" : null,
        })
      );
    });
  });
}

/* ---------- HTML-узлы ---------- */
function nodeEl({ x, y, sizeClass, state, color, html, data, focus }) {
  const el = document.createElement("div");
  el.className = `node ${sizeClass} s-${state}` + (focus ? " is-focus" : "");
  el.style.left = `${(x / 1700) * 100}%`;
  el.style.top = `${(y / 1700) * 100}%`;
  el.style.setProperty("--c", color);
  el.innerHTML = html;
  el.dataset.payload = JSON.stringify(data);
  return el;
}

const badgeFor = (state) =>
  state === "mastered" ? `<span class="node-badge">${iconSVG("star", 18, 1.4)}</span>` : "";

const dotInner = (state, iconName) =>
  state === "locked" ? iconSVG("lock", 22, 1.7) : iconSVG(iconName, 26, 1.7);

function renderNodes(branches) {
  // Центральный узел
  const core = nodeEl({
    x: CX, y: CY, sizeClass: "size-core", state: "unlocked", color: "#7fb4ff",
    html: `<div class="node-dot"><div class="core-inner">
        ${iconSVG("core", 30, 1.6)}
        <div class="core-title">${CORE.title}</div>
        <div class="core-lvl">LVL ${CORE.level}</div>
        <div class="core-sub">${CORE.subtitle}</div>
      </div></div>`,
    data: { kind: "core", title: CORE.title, branch: "Центр прогрессии", state: "unlocked",
      level: CORE.level, xp: 73, color: "#7fb4ff", icon: "core",
      desc: "Это вы прямо сейчас. От этого узла растут все ветки развития. Прокачивайте навыки, чтобы поднимать общий уровень персонажа." },
  });
  nodesLayer.appendChild(core);

  branches.forEach((b) => {
    const hub = nodeEl({
      x: b.hub.x, y: b.hub.y, sizeClass: "size-hub", state: b.hub.state, color: b.color,
      html: `<div class="node-dot">${dotInner(b.hub.state, b.icon)}${badgeFor(b.hub.state)}
          ${b.hub.state !== "locked" ? `<span class="node-lvl">${b.hub.level}</span>` : ""}</div>
        <div class="node-label">${b.title}</div>`,
      data: { kind: "hub", title: b.title, branch: b.title, state: b.hub.state, level: b.hub.level,
        xp: b.hub.state === "locked" ? 0 : 100, color: b.color, icon: b.icon,
        desc: `Ядро ветки «${b.title}». Открывает доступ к навыкам направления и суммирует их прогресс.` },
    });
    nodesLayer.appendChild(hub);

    b.leaves.forEach((leaf) => {
      const el = nodeEl({
        x: leaf.x, y: leaf.y, sizeClass: "size-leaf", state: leaf.state, color: b.color,
        focus: leaf.state === "focus",
        html: `<div class="node-dot">${dotInner(leaf.state, b.icon)}${badgeFor(leaf.state)}
            ${leaf.state !== "locked" ? `<span class="node-lvl">${leaf.level}</span>` : ""}</div>
          <div class="node-label">${leaf.label}</div>`,
        data: { kind: "leaf", title: leaf.label, branch: b.title, state: leaf.state, level: leaf.level,
          xp: leaf.xp, color: b.color, icon: b.icon, desc: descFor(leaf.state, leaf.label) },
      });
      nodesLayer.appendChild(el);
    });
  });
}

const descFor = (state, label) => `«${label}». ${STATE_META[state].desc}`;

/* ---------- Боковые панели ---------- */
function renderLegend() {
  const order = ["locked", "available", "unlocked", "mastered", "focus"];
  document.getElementById("legend").innerHTML = order.map((s) => `
    <li>
      <span class="swatch ${s}"></span>
      <div><span class="l-name">${STATE_META[s].label}</span>
      <span class="l-desc">${STATE_META[s].desc}</span></div>
    </li>`).join("");
}

function renderBranchLegend() {
  document.getElementById("branch-legend").innerHTML = BRANCHES.map((b) =>
    `<li><span class="bdot" style="background:${b.color};color:${b.color}"></span>${b.title}</li>`
  ).join("");
}

/* ---------- Глобальная статистика ---------- */
function renderStats(branches) {
  let total = 0, done = 0;
  branches.forEach((b) => b.leaves.forEach((l) => {
    total++;
    if (["mastered", "unlocked", "focus"].includes(l.state)) done++;
  }));
  document.getElementById("stat-progress").textContent = Math.round((done / total) * 100) + "%";
}

/* ---------- Панель деталей ---------- */
function showDetail(data) {
  document.getElementById("detail-empty").hidden = true;
  document.getElementById("detail-body").hidden = false;

  const icon = document.getElementById("detail-icon");
  icon.innerHTML = iconSVG(data.icon || "core", 26, 1.7);
  icon.style.color = data.color;

  document.getElementById("detail-name").textContent = data.title;
  document.getElementById("detail-branch").textContent =
    data.kind === "leaf" ? `Ветка: ${data.branch}` : data.branch;

  const stateEl = document.getElementById("detail-state");
  stateEl.textContent = STATE_META[data.state].label;
  stateEl.style.color = data.color;
  stateEl.style.borderColor = data.color;
  stateEl.style.background = `color-mix(in srgb, ${data.color} 14%, transparent)`;

  document.getElementById("detail-desc").textContent = data.desc;
  document.getElementById("detail-level").textContent = data.level;
  document.getElementById("detail-xp").textContent = data.xp + "%";
  const fill = document.getElementById("detail-xp-fill");
  fill.style.width = data.xp + "%";
  fill.style.background = `linear-gradient(90deg, ${data.color}, #ffffff88)`;
}

function wireNodeSelection() {
  let selected = null;
  nodesLayer.addEventListener("click", (e) => {
    const node = e.target.closest(".node");
    if (!node) return;
    if (selected) selected.classList.remove("selected");
    node.classList.add("selected");
    selected = node;
    showDetail(JSON.parse(node.dataset.payload));
  });
}

/* ---------- Pan & Zoom ---------- */
function wirePanZoom() {
  const wrap = document.getElementById("canvas-wrap");
  const vp = document.getElementById("viewport");
  let scale = 1, tx = 0, ty = 0;
  let pointerDown = false, dragging = false, sx = 0, sy = 0, startTx = 0, startTy = 0, pid = null;

  const apply = () => { vp.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`; };

  function clampToFit() {
    const rect = wrap.getBoundingClientRect();
    scale = Math.min(rect.width / 1700, rect.height / 1700) * 0.96;
    tx = (rect.width - 1700 * scale) / 2;
    ty = (rect.height - 1700 * scale) / 2;
    apply();
  }

  wrap.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    pointerDown = true; dragging = false;
    sx = e.clientX; sy = e.clientY; startTx = tx; startTy = ty; pid = e.pointerId;
  });
  wrap.addEventListener("pointermove", (e) => {
    if (!pointerDown) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (!dragging && Math.abs(dx) + Math.abs(dy) > 5) {
      dragging = true;
      wrap.classList.add("grabbing");
      try { wrap.setPointerCapture(pid); } catch (_) {}
    }
    if (dragging) { tx = startTx + dx; ty = startTy + dy; apply(); }
  });
  function endDrag() {
    if (dragging) { try { wrap.releasePointerCapture(pid); } catch (_) {} }
    pointerDown = false; dragging = false; wrap.classList.remove("grabbing");
  }
  wrap.addEventListener("pointerup", endDrag);
  wrap.addEventListener("pointercancel", endDrag);
  // подавить клик по узлу, если это было перетаскивание
  nodesLayer.addEventListener("click", (e) => { if (dragging) e.stopPropagation(); }, true);

  wrap.addEventListener("wheel", (e) => {
    e.preventDefault();
    const rect = wrap.getBoundingClientRect();
    const mx = e.clientX - rect.left, my = e.clientY - rect.top;
    const ns = Math.min(2.5, Math.max(0.35, scale * (e.deltaY < 0 ? 1.12 : 1 / 1.12)));
    tx = mx - (mx - tx) * (ns / scale);
    ty = my - (my - ty) * (ns / scale);
    scale = ns; apply();
  }, { passive: false });

  function zoomBy(f) {
    const rect = wrap.getBoundingClientRect();
    const mx = rect.width / 2, my = rect.height / 2;
    const ns = Math.min(2.5, Math.max(0.35, scale * f));
    tx = mx - (mx - tx) * (ns / scale);
    ty = my - (my - ty) * (ns / scale);
    scale = ns; apply();
  }
  document.getElementById("zoom-in").addEventListener("click", () => zoomBy(1.2));
  document.getElementById("zoom-out").addEventListener("click", () => zoomBy(1 / 1.2));
  document.getElementById("zoom-reset").addEventListener("click", clampToFit);

  clampToFit();
}

/* ---------- Фоновые частицы ---------- */
function startParticles() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const canvas = document.getElementById("particles");
  const ctx = canvas.getContext("2d");
  let w, h, parts;
  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    const count = Math.min(90, Math.floor((w * h) / 26000));
    parts = Array.from({ length: count }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      r: Math.random() * 1.6 + 0.3,
      vx: (Math.random() - 0.5) * 0.18,
      vy: (Math.random() - 0.5) * 0.18,
      a: Math.random() * 0.5 + 0.15,
      hue: Math.random() > 0.5 ? "150,200,255" : "150,120,255",
    }));
  }
  function tick() {
    ctx.clearRect(0, 0, w, h);
    for (const p of parts) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = w; if (p.x > w) p.x = 0;
      if (p.y < 0) p.y = h; if (p.y > h) p.y = 0;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.hue},${p.a})`;
      ctx.fill();
    }
    requestAnimationFrame(tick);
  }
  resize();
  window.addEventListener("resize", resize);
  tick();
}

/* ---------- Bootstrap ---------- */
function init() {
  const branches = computeLayout();
  buildDefs();
  renderConnectors(branches);
  renderNodes(branches);
  renderLegend();
  renderBranchLegend();
  renderStats(branches);
  wireNodeSelection();
  wirePanZoom();
  startParticles();

  const core = nodesLayer.querySelector(".size-core");
  if (core) showDetail(JSON.parse(core.dataset.payload));
}

document.addEventListener("DOMContentLoaded", init);
