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
