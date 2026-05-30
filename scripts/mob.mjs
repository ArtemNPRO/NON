import { chromium } from "playwright";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 390, height: 844 } });
const errs = []; p.on("pageerror", (e) => errs.push(e.message));
await p.goto("http://localhost:8123/index.html", { waitUntil: "networkidle" });
await p.waitForTimeout(800);
const ok = await p.evaluate(() => ({
  nodes: document.querySelectorAll(".node").length,
  sidebar: !!document.querySelector(".sidebar"),
  bodyScroll: document.body.scrollHeight > window.innerHeight,
}));
console.log(JSON.stringify({ ...ok, errs }));
await b.close();
