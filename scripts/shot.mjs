import { chromium } from "playwright";

const url = process.argv[2] || "http://localhost:8123/index.html";
const out = process.argv[3] || "/tmp/skills3.png";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1600, height: 950 } });
const errors = [];
page.on("console", (m) => { if (m.type() === "error") errors.push("CONSOLE: " + m.text()); });
page.on("pageerror", (e) => errors.push("PAGEERROR: " + e.message));

await page.goto(url, { waitUntil: "networkidle" });
await page.waitForTimeout(1500);

const counts = await page.evaluate(() => ({
  nodes: document.querySelectorAll(".node").length,
  paths: document.querySelectorAll("#tree path").length,
  legend: document.querySelectorAll("#legend li").length,
  branches: document.querySelectorAll("#branch-legend li").length,
  progress: document.getElementById("stat-progress")?.textContent,
}));

await page.screenshot({ path: out });
console.log("COUNTS:", JSON.stringify(counts));
console.log("ERRORS:", errors.length ? errors.join("\n") : "none");
await browser.close();
