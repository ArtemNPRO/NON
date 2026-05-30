import { chromium } from "playwright";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1600, height: 950 } });
await page.goto("http://localhost:8123/index.html", { waitUntil: "networkidle" });
await page.waitForTimeout(1000);

const overlaps = await page.evaluate(() => {
  const rects = [...document.querySelectorAll(".node")].map((n) => {
    const dot = n.querySelector(".node-dot").getBoundingClientRect();
    const label = n.querySelector(".node-label")?.getBoundingClientRect();
    return { name: n.querySelector(".node-label,.core-title")?.textContent?.trim(), dot, label };
  });
  const inter = (a, b) => !(a.right < b.left || b.right < a.left || a.bottom < b.top || b.bottom < a.top);
  const hits = [];
  for (let i = 0; i < rects.length; i++)
    for (let j = i + 1; j < rects.length; j++) {
      // пересечение кружков (важнее всего)
      if (inter(rects[i].dot, rects[j].dot)) hits.push([rects[i].name, rects[j].name, "dot"]);
    }
  return hits;
});
console.log("DOT OVERLAPS:", overlaps.length, JSON.stringify(overlaps));
await browser.close();
