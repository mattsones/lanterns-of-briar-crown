import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { HERO_GROWTH_OPTIONS, STAT_ORDER } from "../src/data/character";
import { getHeroGrowthArtwork } from "../src/data/growthArtwork";
import { applyHeroGrowth, customGrowth } from "../src/game/growth";
import { getHeroXpTarget } from "../src/game/progression";
import { parseDiskSaveText } from "../src/game/save";
import { continueCheckpoint } from "./helpers/saveFixtures";

function fixture() {
  const payload = parseDiskSaveText(readFileSync("public/saves/chapter-2-playtest.json", "utf8")).payload;
  payload.player.xp = getHeroXpTarget(payload.player.level)! + 1;
  payload.player.hp -= 7;
  return payload;
}

test("all 66 pairs are legal, match presets and preserve prior HP and equipment", () => {
  const { player } = fixture();
  const target = getHeroXpTarget(player.level)!;
  expect(HERO_GROWTH_OPTIONS.flatMap(p => Object.keys(p.bonuses)).sort()).toEqual([...STAT_ORDER].sort());
  const pairs = STAT_ORDER.flatMap((a, i) => STAT_ORDER.slice(i + 1).map(b => [a, b]));
  expect(pairs).toHaveLength(66);
  for (const pair of pairs) {
    const result = applyHeroGrowth(player, target, customGrowth(pair)!);
    const gain = pair.includes("Vitality") ? 6 : 4;
    expect(result).toEqual({
      ...player, xp: 1, level: player.level + 1, hp: player.hp + gain, maxHp: player.maxHp + gain,
      baseStats: Object.fromEntries(STAT_ORDER.map(s => [s, player.baseStats[s] + Number(pair.includes(s))])),
    });
    expect(applyHeroGrowth(result, target, customGrowth(pair)!)).toBe(result);
  }
  for (const preset of HERO_GROWTH_OPTIONS) {
    expect(applyHeroGrowth(player, target, preset)).toEqual(
      applyHeroGrowth(player, target, customGrowth(Object.keys(preset.bonuses))!)
    );
  }
  for (const invalid of [[], ["Will"], ["Wit", "Wit"], ["Wit", "Luck"], ["Wit", "Will", "Heart"]]) {
    expect(customGrowth(invalid)).toBeNull();
  }
});

test("a missing Finesse painting preserves the feather and the selectable preset", async ({page}) => {
  await page.route("**/level-up-finesse-*.png*", route => route.abort());
  await continueCheckpoint(page, fixture());
  const card = page.getByRole("button", { name: /^Finesse/ });
  await expect(card).toContainText("🪶");
  await card.click();
  await expect(card).toHaveAttribute("aria-pressed", "true");
});

for (const width of [390, 1280]) {
  test(`all six growth cards fit the panel at ${width}px and remain selectable`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await continueCheckpoint(page, fixture());
    const modal = page.getByRole("dialog", { name: "Level Up!" });
    const cards = modal.getByRole("group", { name: "Growth presets" }).getByRole("button");
    await expect(cards).toHaveCount(6);
    const paintings = HERO_GROWTH_OPTIONS.filter(option => getHeroGrowthArtwork(option.artwork));
    await expect(modal.locator("img")).toHaveCount(paintings.length);
    await modal.evaluate(async el => Promise.all(Array.from(el.querySelectorAll("img"), img => img.decode())));
    await modal.screenshot({path: `review-output/growth-${width}.png`, animations: "disabled"});
    for (const card of await cards.all()) {
      await card.click();
      await expect(card).toHaveAttribute("aria-pressed", "true");
      expect(await card.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
      await expect(modal.getByRole("button", { name: /Confirm growth/ })).toBeInViewport();
    }
  });
}

test("phone preview can change from a preset to two custom attributes before committing once", async ({ page }) => {
  await page.setViewportSize({width: 390, height: 844});
  const payload = fixture();
  await continueCheckpoint(page, payload);
  const modal = page.getByRole("dialog", { name: "Level Up!" });
  const button = (name: RegExp) => modal.getByRole("button", { name });
  const confirm = button(/Confirm growth/);
  await expect(confirm).toBeDisabled();
  await button(/^Fortitude/).click();
  await expect(modal).toContainText("HP 39/46 → 45/52");
  await expect(modal).toContainText("Strike ");
  await button(/^Customize/).click();
  await button(/^Agility/).click();
  await expect(confirm).toBeDisabled();
  await button(/^Charm/).click();
  await expect(button(/^Wit/)).toBeDisabled();
  await button(/^Agility/).click();
  await expect(confirm).toBeDisabled();
  await button(/^Wit/).click();
  await expect(modal).toContainText("HP 39/46 → 43/50");
  expect(await modal.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  await confirm.click();
  await expect(modal).toHaveCount(0);
  const status = page.getByLabel("Adventure status and menu");
  await expect(status).toContainText("Lv 4");
  await expect(status).toContainText("43/50 HP");
});
