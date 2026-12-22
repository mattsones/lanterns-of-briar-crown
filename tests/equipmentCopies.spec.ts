import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { parseDiskSaveText } from "../src/game/save";
import { buildVisitedMap } from "../src/game/map";
import { learnEquipmentRecipe, performSmithyJob } from "../src/game/equipmentCrafting";
import { continueCheckpoint } from "./helpers/saveFixtures";

test("identical weapons can be swapped and only the plain copy can be sold", async ({ page }) => {
  const save = parseDiskSaveText(readFileSync("public/saves/chapter-2-playtest.json", "utf8")).payload;
  save.position = { x: 3, y: 7 };
  save.visited.bramblecross = buildVisitedMap("bramblecross", 3, 7, 10);
  save.player.gold = 100;
  save.player.equipment.weapon = "old_hatchet";
  Object.assign(save.player.inventory, { old_hatchet: 2, treated_root_fiber: 2, boar_bristles: 1 });
  const learner = learnEquipmentRecipe(save.player, "rootbound_grip");
  const copy = learner.equipmentCrafting.copies.filter(c => c.itemId === "old_hatchet")[1];
  save.player = performSmithyJob(learner, {
    recipe: "rootbound_grip", copyId: copy.id, action: "fit", method: "smith",
  }).player;
  await continueCheckpoint(page, save);
  await page.getByRole("button", { name: /Open Adventure Menu/ }).click();
  const press = (name: string) => page.getByRole("button", {name, exact: true}).click();
  await press("Inventory");
  const modified = page.locator(`[data-gear-copy="${copy.id}"]`);
  await expect(modified).toContainText("Rootbound Grip");
  await modified.click();
  await page.getByRole("button", { name: "Equip", exact: true }).click();
  await expect(modified).toContainText("Equipped");
  await press("Equipment");
  await expect(modified.getByRole("button", { name: "Equipped" })).toBeDisabled();
  const plain = page.locator("[data-gear-copy]").filter({hasText: "Unmodified"});
  await plain.getByRole("button", {name: "Replace"}).click();
  await expect(modified.getByRole("button", { name: "Replace" })).toBeEnabled();
  await press("Close Adventure Menu");
  await page.getByTestId("move-left").click();
  await press("Enter");
  await page.getByRole("tab", {name: "Sell"}).click();
  await modified.click();
  await expect(page.getByTestId("shop-modal")).toContainText("Salvage modifications");
  await expect(page.getByTestId("shop-transaction")).toHaveCount(0);
  await plain.click();
  await page.getByTestId("shop-modal").getByRole("button", { name: "Unequip here" }).click();
  await page.getByTestId("shop-modal").getByRole("button", { name: /Sell/ }).click();
  await expect(page.locator('[data-shop-sell-item="old_hatchet"]')).toHaveCount(1);
  await expect(modified).toContainText("Rootbound Grip");
});

test("equipment and battle pouch share desktop slots but stay compact on mobile", async ({page}, info) => {
  const save = parseDiskSaveText(readFileSync("public/saves/chapter-2-playtest.json","utf8")).payload;
  Object.assign(save.player.inventory, { bubbleburst_tonic: 3, healing_fizzpop: 2, trail_snack: 1 });
  save.player.battlePouch = { slot1: "bubbleburst_tonic", slot2: null };
  await continueCheckpoint(page, save);
  await page.getByRole("button",{name:/Open Adventure Menu/}).click();
  const menu = page.getByTestId("adventure-workspace");
  const press = (name:string) => menu.getByRole("button",{name,exact:true}).click();
  const slot = (name:string) => menu.locator('[data-slot="'+name+'"]');
  const capture = async (name:string) => {
    if (process.env.MENU_REVIEW) await page.screenshot({path:info.outputPath(name+".png")});
  };
  await press("Equipment");
  await expect(slot("weapon")).toHaveAttribute("aria-pressed","true");
  await expect(slot("slot1")).toContainText("×3");
  await expect(menu.locator(".gear-list article").first()).toHaveAttribute("data-current","true");
  await capture("gear");
  await slot("slot2").click();
  await expect(slot("slot2")).toHaveAttribute("aria-pressed","true");
  await capture("pouch");
  await press("Move here");
  await expect(slot("slot1")).toContainText("Empty");
  await expect(slot("slot2")).toContainText("×3");
  await press("Clear Slot");
  await expect(slot("slot2")).toContainText("Empty");
  await menu.locator("article").filter({hasText:"Healing Fizzpop"}).getByRole("button",{name:"Assign"}).click();
  await expect(slot("slot2")).toContainText("×2");
  await slot("armor").click();
  await expect(slot("armor")).toHaveAttribute("aria-pressed","true");
  for (const width of [390,320]) {
    await page.setViewportSize({width,height:844});
    for (const name of ["Equipment","Battle Pouch"]) {
      await press(name);
      await expect(menu.locator("[data-slot]:visible")).toHaveCount(name==="Equipment"?6:2);
      expect(await menu.locator(".adventure-workspace-content").evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
      await capture(name+width);
    }
  }
});

test("the journal shows equipped bonuses, learned fittings and current ingredients", async ({ page }) => {
  const save = parseDiskSaveText(readFileSync("public/saves/chapter-2-playtest.json", "utf8")).payload;
  save.player.equipment.weapon = "old_hatchet";
  Object.assign(save.player.inventory, { old_hatchet: 1, treated_root_fiber: 2, boar_bristles: 0, moonmint: 1, bubblecap: 0 });
  save.player = learnEquipmentRecipe(save.player, "rootbound_grip");
  await continueCheckpoint(page, save);
  await page.getByRole("button", { name: /Open Adventure Menu/ }).click();
  const menu = page.getByTestId("adventure-workspace");
  const tab = (name: string) => menu.getByRole("button", {name, exact:true}).click();
  await tab("Character");
  await expect(menu.locator(".stats button")).toHaveCount(12);
  await expect(menu.locator(".source")).toContainText("+1 Old Hatchet");
  await menu.getByRole("button", {name:/^Current objective/i}).click();
  await expect(menu.locator(".quest-objective")).toBeVisible();
  await tab("Recipes");
  await expect(menu.locator(".cards section")).toHaveCount(3);
  await expect(menu.locator(".cards section").first()).toContainText("Need 1 more Bubblecap Mushroom");
  await menu.getByRole("button", {name:/^Equipment ·/}).click();
  await expect(menu.locator(".cards section")).toHaveCount(1);
  await expect(menu.locator(".cards")).toContainText("Rootbound Grip");
  await expect(menu.locator(".cards")).toContainText("Need 1 more Boar Bristles");
  await expect(menu.locator(".cards")).toContainText("Smith’s fee · 5 gold");
});
