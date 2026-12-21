import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { parseDiskSaveText } from "../src/game/save";

test("desktop combat keeps four targets, the log and actions visible together", async ({ page }) => {
  const payload = parseDiskSaveText(readFileSync("tests/fixtures/chapter5-alerted-owner.json","utf8")).payload;
  await page.goto("/");
  await page.getByRole("button", { name: "Load Save Slot", exact: true }).click();
  await page.locator('input[type="file"]').setInputFiles({ name: "owner.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(payload)) });
  await page.getByRole("button", { name: "Resume the fight" }).click();
  const battle = page.getByRole("dialog", { name: /Battle/ });
  await expect(battle.getByRole("button",{name:"Items",exact:true})).toBeEnabled();
  for (const [width,height] of [[1280,720],[1440,900],[1920,1080]]) {
    await page.setViewportSize({width,height});
    await page.screenshot({path:test.info().outputPath("live-"+width+".png")});
    expect(await battle.evaluate(e=>e.scrollHeight-e.clientHeight)).toBeLessThanOrEqual(1);
    await expect(battle.getByRole("log")).toBeInViewport({ratio:1});
    await expect(battle.getByTestId("battle-action-dock")).toBeInViewport({ratio:1});
    expect(await battle.getByRole("log").evaluate(e=>e.getBoundingClientRect().left)).toBeGreaterThan(width/2);
  }
  const currentRound = await battle.getByText(/^Round \d+$/).innerText();
  const selected=battle.locator('[aria-pressed=true]');
  const first=await selected.textContent();
  await page.keyboard.press("ArrowRight");
  await expect(selected).not.toHaveText(first);
  await page.keyboard.press("ArrowLeft");
  await expect(selected).toHaveText(first);
  const orders = battle.getByRole("combobox",{name:/Orders for Rowan/});
  await orders.selectOption("Attack Freely");
  await expect(battle.getByText(/^Round \d+$/)).toHaveText(currentRound);
  await expect(orders).toBeEnabled();
  await battle.getByRole("button",{name:"Attack guide"}).click();
  await expect(battle.getByText(/Precision counters/)).toBeVisible();
  await page.keyboard.press("Escape");
  await battle.getByRole("button",{name:"Items",exact:true}).click();
  await expect(battle.getByText("Battle Pouch")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(battle.getByText("Battle Pouch")).toHaveCount(0);
  await page.keyboard.press("1");
  await expect(battle.getByRole("log")).toContainText("Rowan Reedshield uses Linebreaker");
  await expect(orders).toBeEnabled();
  await expect(orders).toHaveValue("Attack Freely");
});
