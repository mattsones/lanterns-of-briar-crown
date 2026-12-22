import { test, expect } from "@playwright/test";
import { GENDERS, HUMAN_HERITAGES, RACES } from "../src/data/character";
import { heroNames } from "../src/data/heroNames";

test("name suggestions cover every race and human heritage without changing typed names", async ({ page }, info) => {
  test.setTimeout(90000);
  await page.goto("/");
  const button = (name: string) => page.getByRole("button", {name, exact:true});
  await button("New Adventure").click();
  const name = page.getByRole("textbox",{name:"Name"});
  const shuffle = button("Randomize");
  await expect(name).toHaveValue("Liam");
  for (const origin of [...HUMAN_HERITAGES, ...RACES.filter(r => r.id !== "human")]) {
    await name.fill("My hero");
    await page.getByRole("button",{name:new RegExp("^"+origin.name)}).first().click();
    await expect(name).toHaveValue("My hero");
    for (const gender of GENDERS) {
      await page.getByLabel("Gender").selectOption(gender);
      const pool = heroNames[origin.id][gender];
      expect(new Set(pool).size).toBeGreaterThanOrEqual(8);
      const previous = await name.inputValue();
      await shuffle.click();
      const next = await name.inputValue();
      expect(pool).toContain(next);
      expect(next).not.toEqual(previous);
    }
  }
  const pool = heroNames.moonmark.Female;
  const first = await name.inputValue();
  const cycle = new Set([first]);
  for(let i=1;i<pool.length;i++){
    await shuffle.click();
    cycle.add(await name.inputValue());
  }
  expect(cycle).toEqual(new Set(pool));
  await button("Reset hero").click();
  await expect(name).toHaveValue("Liam");
  for (const [width,height] of [[1280,720],[390,844],[320,720]]) {
    await page.setViewportSize({width,height});
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    const bounds = await shuffle.boundingBox();
    const label = await page.locator('label[for="hero-name"] span').evaluate(el => {
      const range = document.createRange();
      range.selectNodeContents(el);
      return range.getBoundingClientRect().right;
    });
    expect(bounds!.x).toBeGreaterThan(label);
    await page.screenshot({path:info.outputPath("hero-"+width+".png")});
  }
});
