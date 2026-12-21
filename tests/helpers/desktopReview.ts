import { type Page } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";

const seen = new WeakMap<Page, Set<string>>();
export async function desktopReview(page: Page, name: string) {
  if (!process.env.DESKTOP_REVIEW) return;
  if (!seen.has(page)) seen.set(page, new Set());
  if (seen.get(page).has(name)) return;
  seen.get(page).add(name);
  await page.getByText(/^Opening (adventure menu|scene)…$/).first().waitFor({state:"hidden",timeout:5000});
  const original = page.viewportSize();
  const dir = "review-output/desktop";
  mkdirSync(dir, { recursive: true });
  for (const [width,height] of [[1280,720],[1440,900],[1920,1080]]) {
    await page.setViewportSize({width,height});
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].filter(i => i.getClientRects().length).map(i => i.decode().catch(()=>{})));
    });
    const file = dir + "/" + name + "-" + width;
    await page.screenshot({path:file+".jpg",quality:84});
    const report = await page.evaluate(() => {
      const shown = (el:Element) => el.getClientRects().length && getComputedStyle(el).visibility !== "hidden";
      const buttons = [...document.querySelectorAll('button')].filter(shown);
      return {
        width:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight,
        focus:document.activeElement?.getAttribute("aria-label") || document.activeElement.tagName,
        offscreen:buttons.filter(el => el.getBoundingClientRect().bottom > innerHeight).map(el=>el.innerText.slice(0,35)),
        scrollers:[...document.querySelectorAll<HTMLElement>("*")].filter(el=>shown(el)&&/auto|scroll/.test(getComputedStyle(el).overflowY)&&el.scrollHeight>el.clientHeight+4)
          .map(el=>[el.dataset.testid||el.innerText.slice(0,20),el.scrollHeight-el.clientHeight]),
      };
    });
    writeFileSync(file+".json",JSON.stringify(report));
  }
  await page.setViewportSize(original);
}
