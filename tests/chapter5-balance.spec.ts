import { expect, test, type Locator } from "@playwright/test";
import { followStoryPages } from "./helpers/chapter5Rooms";
test.beforeEach(async ({page}) => followStoryPages(page));
import { readFileSync } from "node:fs";
import { parseDiskSaveText, STORAGE_KEY } from "../src/game/save";
import { COMPANION_OPTIONS } from "../src/data/companions";
import { buildChapter5SaveState } from "../src/game/chapter5Runtime";

test.describe.configure({ mode: "parallel" });

// Byte-for-byte copy of the owner's pending-boss export, not a boosted fixture.
const checkpoint = () => parseDiskSaveText(readFileSync("tests/fixtures/chapter5-alerted-owner.json", "utf8")).payload;

// Use only the warning shown to the player. Hammer-first favors breaking
// defenses, while mixed prefers Rootbind whenever the enemy is unguarded.
async function attack(battle: Locator, preferHammer: boolean) {
  const slam = battle.getByRole("button", { name: /^Pebbleknock Slam/ });
  const bind = battle.getByRole("button", { name: /^Rootbind/ });
  const preferred = preferHammer ? slam : bind;
  const anticipated = await preferred.filter({ hasText: "Anticipated" }).isVisible();
  await (anticipated ? (preferHammer ? bind : slam) : preferred).click();
  return Number(anticipated);
}

for (const attackStyle of ["hammer-first", "mixed"] as const) for (const seed of [11, 23, 41]) {
  test(`exact owner checkpoint remains winnable with ${attackStyle} attacks and mixed targets, seed ${seed}`, async ({ page }) => {
    test.slow();
    const phone = attackStyle === "mixed" && seed === 41;
    if (phone) await page.setViewportSize({ width: 390, height: 844 });
    await page.clock.install();
    await page.addInitScript(initial => {
      let rng = initial >>> 0;
      Math.random = () => { rng = (Math.imul(rng, 1664525) + 1013904223) >>> 0; return rng / 4294967296; };
    }, seed);
    const payload = checkpoint();
    await page.goto("/");
    await page.getByRole("button", { name: "Load Save Slot", exact: true }).click();
    await page.locator('input[type="file"]').setInputFiles({ name: "owner-checkpoint.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(payload)) });
    await page.getByRole("button", { name: "Resume the fight", exact: true }).click();
    await page.clock.runFor(1600);
    const battle = page.getByRole("dialog", { name: /Battle/ });
    await expect(battle).toContainText("4 of 4 enemies");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const hp = async (label: string) => Number((await battle.getByText(label, { exact: true }).locator("..").innerText()).match(/(\d+)\/\d+/)![1]);
    const initialRowanHP = payload.companion.hp;
    let rowanWasHit = false;
    let rowanDowns = 0;
    let rowanWasDown = false;
    let itemsUsed = 0;
    let switches = 0;
    let turns = 0;
    for (; turns < 60; turns++) {
      const heroHP = await hp("Hero HP");
      const rowanHP = await hp("Companion HP");
      rowanWasHit ||= rowanHP < initialRowanHP;
      if (rowanHP === 0 && !rowanWasDown) rowanDowns++;
      rowanWasDown = rowanHP === 0;
      if (await battle.getByRole("button", { name: "Claim Victory", exact: true }).isVisible()) break;
      expect(heroHP, `Exact checkpoint lost with ${attackStyle}, seed ${seed}, turn ${turns}`).toBeGreaterThan(0);
      const respite = battle.getByRole("button", { name: /^Rootbread Respite/ });
      const healWho = rowanHP <= 6 && heroHP > 16 ? "Give to Rowan Reedshield" : heroHP <= 14 && !(await respite.isEnabled()) ? "Use on Liam" : null;
      let usedItem = false;
      if (healWho) {
        if (await battle.getByRole("button", { name: "Items", exact: true }).isVisible()) await battle.getByRole("button", { name: "Items", exact: true }).click();
        for (const item of [/^Healing Fizzpop\s*×/, /^Fizzberry Handpie\s*×/]) {
          const heal = battle.getByText(item).locator("..").getByRole("button", { name: healWho, exact: true });
          if (await heal.isEnabled()) { await heal.click(); usedItem = true; itemsUsed++; break; }
        }
      }
      if (!usedItem) {
        if (await respite.isEnabled()) await respite.click();
        else {
          const sentry = battle.getByRole("button", { name: /Thornroot Sentry/ });
          const bracken = battle.getByRole("button", { name: /Bracken Voss/ });
          const guards = battle.getByRole("button", { name: /Thornseal Guard/ });
          const target = await sentry.isEnabled() ? sentry : await bracken.isEnabled() ? bracken :
            await guards.nth(0).isEnabled() ? guards.nth(0) : guards.nth(1);
          await target.click();
          const targetGuard = Number((await target.innerText()).match(/Guard:\s*(\d+)/)?.[1] || 0);
          switches += await attack(battle, attackStyle === "hammer-first" || targetGuard > 0);
        }
      }
      await page.clock.runFor(1600);
    }
    await expect(battle.getByRole("button", { name: "Claim Victory", exact: true })).toBeVisible();
    expect(rowanWasHit, "The RNG must exercise attacks on Rowan, not only Liam").toBe(true);
    if (attackStyle === "hammer-first") expect(switches, "Trained enemies should anticipate repeated hammer blows").toBeGreaterThan(0);
    const result = { attackStyle, seed, turns, heroHP: await hp("Hero HP"), rowanHP: await hp("Companion HP"), itemsUsed, rowanDowns, switches };
    console.log("OWNER_BOSS_RESULT", JSON.stringify(result));
    if (seed === 23 && attackStyle === "mixed") {
      await battle.evaluate(element => { element.scrollTop = 0; });
      await page.screenshot({ path: test.info().outputPath("ch5-owner-checkpoint-victory.png") });
    }
    if (phone) {
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await battle.evaluate(element => { element.scrollTop = 0; });
      await page.screenshot({ path: test.info().outputPath("ch5-owner-checkpoint-phone.png") });
    }
    await battle.getByRole("button", { name: "Claim Victory", exact: true }).click();
    await expect(page.locator('[data-choice-id="ch5-rescue-step"]')).toBeVisible();
    const saved = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), STORAGE_KEY);
    expect(saved.player.baseStats).toEqual(payload.player.baseStats);
    expect(saved.player.equipment).toEqual(payload.player.equipment);
    expect(saved.player.maxHp).toBe(payload.player.maxHp);
    expect(saved.chapter5.bossProfile).toEqual(payload.chapter5!.bossProfile);
  });
}

const companionCases = {
  rowan: { command: "Defend Me", ability: "Shielding Step" },
  tilda: { command: "Use Support Skills", ability: "Pocket Tricks" },
  moss: { command: "Use Support Skills", ability: "Field Mending" },
} as const;

for (const setup of ["prepared", "unprepared"] as const) {
  for (const id of ["rowan", "tilda", "moss"] as const) {
    if (setup === "prepared" && id === "rowan") continue; // Covered by the exact checkpoint above.
    for (const seed of [11, 23, 41]) {
      test(`${id} can win the ${setup} four-enemy alerted fight, seed ${seed}`, async ({ page }) => {
        test.slow();
        const prepared = setup === "prepared";
        const owner = checkpoint();
        const payload = owner;
        const { name, style, role, icon, maxHp } = COMPANION_OPTIONS[id];
        const { command, ability } = companionCases[id];
        const companionHP = id === "rowan" ? payload.companion.maxHp : maxHp;
        payload.companion = { ...payload.companion, recruited: true, id, name, style, role, icon, command, hp: companionHP, maxHp: companionHP,
          ...(id === "rowan" ? {} : { level: 1, xp: 0 }) };
        payload.flags.companionChoice = id;
        payload.companionRoster = { [id]: payload.companion };
        if (!prepared) {
          payload.player.hp = payload.player.maxHp; // Recoverable at the overlook.
          const start = buildChapter5SaveState();
          payload.chapter5 = { ...start, started: true, node: "crown", view: "crown", lioSeen: true,
            briarhold: { ...start.briarhold, entry: "culvert", alert: "alerted", innerDoorOpened: true } };
        }
        await page.clock.install();
        await page.addInitScript(initial => {
          let rng = initial >>> 0;
          Math.random = () => { rng = (Math.imul(rng, 1664525) + 1013904223) >>> 0; return rng / 4294967296; };
        }, seed);
        await page.goto("/");
        await page.getByRole("button", { name: "Load Save Slot", exact: true }).click();
        await page.locator('input[type="file"]').setInputFiles({ name: "alerted-companion.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(payload)) });
        if (prepared) await page.getByRole("button", { name: "Resume the fight", exact: true }).click();
        else {
          await page.locator('[data-choice-id="ch5-answer-bracken"]').click();
          await page.locator('[data-choice-id="ch5-fight-bracken"]').click();
        }
        await page.clock.runFor(1600);
        const battle = page.getByRole("dialog", { name: /Battle/ });
        await expect(battle).toContainText("4 of 4 enemies");
        await expect(battle).toContainText(ability);
        const readHP = async (label: string) => Number((await battle.getByText(label, { exact: true }).locator("..").innerText()).match(/(\d+)\/\d+/)![1]);
        const claim = battle.getByRole("button", { name: "Claim Victory", exact: true });
        let itemsUsed = 0;
        let switches = 0;
        let companionItemsUsed = 0;
        let turns = 0;
        let minCompanionHP = companionHP;
        for (; turns < 60 && !await claim.isVisible(); turns++) {
          const [heroHP, currentCompanionHP] = await Promise.all([readHP("Hero HP"), readHP("Companion HP")]);
          minCompanionHP = Math.min(minCompanionHP, currentCompanionHP);
          expect(heroHP, `${name}, ${setup}, seed ${seed}, turn ${turns}, ${itemsUsed} items used`).toBeGreaterThan(0);
          const recovery = battle.getByRole("button", { name: /^Rootbread Respite/ });
          const canRecover = await recovery.isEnabled();
          // Moss heals himself each turn. Reserve the second of his two items for a revival.
          const companionNeedsItem = currentCompanionHP <= 5 &&
            (id !== "moss" || companionItemsUsed === 0 || currentCompanionHP === 0);
          const healWho = !canRecover && heroHP <= 23 ? `Use on ${payload.player.name}`
            : !canRecover && companionNeedsItem && heroHP >= 28 && companionItemsUsed < 2 ? `Give to ${name}` : null;
          let usedItem = false;
          if (healWho) {
            const items = battle.getByRole("button", { name: "Items", exact: true });
            if (await items.isVisible()) await items.click();
            for (const item of [/^Healing Fizzpop\s*×/, /^Fizzberry Handpie\s*×/]) {
              const heal = battle.getByText(item).locator("..").getByRole("button", { name: healWho, exact: true });
              if (await heal.isEnabled()) {
                await heal.click();
                usedItem = true;
                itemsUsed++;
                if (healWho.startsWith("Give")) companionItemsUsed++;
                break;
              }
            }
          }
          if (!usedItem) {
            if (canRecover) await recovery.click();
            else {
              const sentry = battle.getByRole("button", { name: /Thornroot Sentry/ });
              const bracken = battle.getByRole("button", { name: /Bracken Voss/ });
              const guards = battle.getByRole("button", { name: /Thornseal Guard/ });
              const firstGuard = await guards.nth(0).isEnabled() ? guards.nth(0) : guards.nth(1);
              const target = id === "tilda" && await firstGuard.isEnabled() ? firstGuard :
                await sentry.isEnabled() ? sentry : await bracken.isEnabled() ? bracken : firstGuard;
              await target.click();
              const targetGuard = Number((await target.innerText()).match(/Guard:\s*(\d+)/)?.[1] || 0);
              switches += await attack(battle, targetGuard > 0);
            }
          }
          await page.clock.runFor(1600);
        }
        await expect(claim).toBeVisible();
        console.log("COMPANION_BOSS_RESULT", JSON.stringify({ id, setup, seed, turns, itemsUsed, minCompanionHP, switches,
          heroHP: await readHP("Hero HP"), companionHP: await readHP("Companion HP") }));
        await claim.click();
        await expect(page.locator('[data-choice-id="ch5-rescue-step"]')).toBeVisible();
        const saved = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), STORAGE_KEY);
        expect(saved.player.baseStats).toEqual(payload.player.baseStats);
        expect(saved.player.equipment).toEqual(payload.player.equipment);
        expect(saved.player.maxHp).toBe(payload.player.maxHp);
        expect(saved.companion).toMatchObject({ id, command, maxHp: companionHP });
        expect(saved.chapter5.briarhold.alert).toBe("alerted");
        expect(saved.chapter5.bossProfile).toMatchObject({
          enemyIds: ["bracken_voss", "thornroot_sentry", "thornseal_guard", "thornseal_guard"],
          falseOrderPenalty: prepared ? 0 : 2,
          sentryRepairAvailable: !prepared,
        });
      });
    }
  }
}
