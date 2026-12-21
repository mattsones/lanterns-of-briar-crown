// Standalone layout study. No game server or player checkpoint is required.
import { chromium } from "playwright";
import { strict as assert } from "node:assert";
import { mkdirSync } from "node:fs";

const out = "review-output/combat-layout";
mkdirSync(out, { recursive:true });
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", err => errors.push(err.message));
  page.on("requestfailed", request => errors.push(request.url()));
  page.setDefaultTimeout(4000);
  await page.goto(new URL("../../docs/planning/combat-preview.html", import.meta.url).href);
  for (const mode of ["boss","boar","anticipated"]) {
    await page.selectOption("#mode",mode);
    for (const [width,height] of [[1280,720],[1366,768],[1440,900],[1920,1080]]) {
      await page.setViewportSize({width,height});
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all([...document.images].map(i=>i.decode()));
      });
      const issues = await page.evaluate(() => {
        const problems = [];
        if (document.body.scrollHeight > innerHeight || document.body.scrollWidth > innerWidth)
          problems.push("page scroll");
        for (const el of document.querySelectorAll(".skills button,.enemy,.party article,.intent,.health,.choose")) {
          const r = el.getBoundingClientRect();
          if (r.bottom > innerHeight || r.right > innerWidth || r.top < 0 ||
              el.scrollHeight > el.clientHeight + 2 || el.scrollWidth > el.clientWidth + 2)
            problems.push(el.innerText);
        }
        return problems;
      });
      assert.deepEqual(issues, [], mode + " at " + width + " px: " + issues);
      await page.screenshot({path:out + "/" + mode + "-" + width + ".png"});
    }
  }
  await page.click('[data-move="1"]');
  assert.match(await page.innerText("#journal"), /Focus Step/);
  await page.selectOption("#mode","boss");
  await page.locator('[data-foe="2"]').click();
  await page.keyboard.press("ArrowLeft");
  assert.equal(await page.innerText("#target"), "Thornroot Sentry");
  await page.keyboard.press("3");
  await page.keyboard.press("6");
  await page.keyboard.press("Escape");
  assert.equal(await page.innerText("#round"), "Round 4");
  await page.keyboard.press("6");
  await page.locator('[data-who="1"]').first().click();
  await page.keyboard.press("4");
  assert(await page.locator('[data-move="3"]').isDisabled());
  await page.click("#reset");
  await page.selectOption("#mode","boar");
  for (let i=0;i<4;i++) await page.keyboard.press("3");
  await page.click("#finish");
  assert.equal(await page.innerText("#round"), "Round 1");
  assert.deepEqual(errors, []);
  console.log("12 desktop layouts, targeting, keyboard, items, cooldown and restart passed.");
} finally {
  await browser.close();
}
