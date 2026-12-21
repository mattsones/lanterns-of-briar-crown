import { applyHeroGrowth, customGrowth } from "../src/game/growth";
import { syncEquipmentHp } from "../src/game/stats";
import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { parseDiskSaveText, serializeDiskSave } from "../src/game/save";
import { buildPlayer } from "../src/game/state";
import { ITEM_DB } from "../src/data/items";
import { EQUIPMENT_RECIPES, MODIFICATION_SLOTS, type EquipmentRecipeId } from "../src/data/equipmentCrafting";
import {
  hasEquippedRecipe, learnSmithyRecipes,
  equipGearCopy, learnEquipmentRecipe, performSmithyJob, previewSmithyJob,
  rootboundGripReduction, sellGearCopy, syncGear, inventoryGearRows, unequipGearSlot,
  type CraftingPlayer, type SmithyJob,
} from "../src/game/equipmentCrafting";

function legacy(): CraftingPlayer {
  const player = buildPlayer({ name: "Liam", gender: "male", raceId: "human", humanHeritageId: null, appearanceId: null });
  player.gold = 20;
  player.baseStats.Craft = 3;
  player.inventory = { old_hatchet: 2, kettle_helm: 1, warden_chain: 1, treated_root_fiber: 2, boar_bristles: 1 };
  player.equipment.weapon = "old_hatchet";
  player.equipment.trinket1 = "warden_chain";
  return player;
}
const fit: SmithyJob = { action: "fit", method: "smith", recipe: "rootbound_grip", copyId: 2 };
const salvage: SmithyJob = { ...fit, action: "salvage" };
const ready = () => learnEquipmentRecipe(legacy(), fit.recipe);

test("smiths teach by progress and material discovery, leaving clasps to companions", () => {
  const beginner = learnSmithyRecipes(legacy(), {}, "brambleSmith");
  expect(beginner.equipmentCrafting.learned.sort()).toEqual(["briarproof_weave", "bristle_padding", "rootbound_grip"]);
  const cellar = learnSmithyRecipes(beginner, { beatCellarBoss: true }, "brambleSmith");
  expect(cellar.equipmentCrafting.learned).toContain("silentweave");
  expect(cellar.equipmentCrafting.learned).not.toContain("gatebreaker_fitting");
  const advanced = learnSmithyRecipes(cellar, {}, "gatewright");
  expect(advanced.equipmentCrafting.learned).toContain("gatebreaker_fitting");
  expect(advanced.equipmentCrafting.learned).not.toContain("silverleaf_lining");
  advanced.inventory.silverleaf = 1;
  const late = learnSmithyRecipes(advanced, { chapterThreeClear: true }, "brambleSmith");
  expect(late.equipmentCrafting.learned).toContain("silverleaf_lining");
  const unknown = Object.keys(EQUIPMENT_RECIPES).filter(id => !late.equipmentCrafting.learned.includes(id as EquipmentRecipeId));
  expect(unknown.sort()).toEqual(["guardians_knot", "last_light", "second_thought"]);
  const taught = learnEquipmentRecipe(late, "second_thought");
  expect(learnSmithyRecipes(taught, {}, "gatewright").equipmentCrafting.learned).toEqual(taught.equipmentCrafting.learned);
});

test("every recipe consumes only ingredients, activates on its equipped copy and reverses cleanly", () => {
  for (const recipe of Object.keys(EQUIPMENT_RECIPES) as EquipmentRecipeId[]) {
    const plan = EQUIPMENT_RECIPES[recipe];
    for (const id of Object.keys(plan.ingredients)) expect(ITEM_DB[id]?.type, id).toBe("ingredient");
    const p = legacy();
    p.inventory = { old_hatchet: 1, kettle_helm: 1, giggleleaf_cloak: 1, briar_vest: 1, ...plan.ingredients };
    const copy = syncGear(p).copies.find(c => MODIFICATION_SLOTS[ITEM_DB[c.itemId].slot].includes(plan.slot));
    const job = { ...fit, recipe, copyId: copy.id };
    const fitted = performSmithyJob(learnEquipmentRecipe(p, recipe), job).player;
    const wearing = equipGearCopy(fitted, copy.id);
    expect(hasEquippedRecipe(wearing, recipe), recipe).toBe(true);
    const removed = unequipGearSlot(wearing, ITEM_DB[copy.itemId].slot);
    expect(hasEquippedRecipe(removed, recipe)).toBe(false);
    expect(sellGearCopy(removed, copy.id)).toBe(removed);
    const stripped = performSmithyJob(removed, { ...job, action: "salvage" }).player;
    expect(stripped.inventory).toEqual(p.inventory);
    expect(stripped.gold).toBe(p.gold - plan.fitFee - plan.salvageFee);
  }
});

test("two slots on one item work independently", () => {
  const p = learnEquipmentRecipe(ready(), "thornbound_edge");
  p.inventory.thorn_scraps = 2;
  p.inventory.treated_root_fiber++;
  p.gold = 30;
  const grip = performSmithyJob(p, fit).player;
  const both = performSmithyJob(grip, { ...fit, recipe: "thornbound_edge" }).player;
  const equipped = equipGearCopy(both, 2);
  expect(hasEquippedRecipe(equipped, "thornbound_edge")).toBe(true);
  expect(hasEquippedRecipe(equipped, "rootbound_grip")).toBe(true);
  const remaining = performSmithyJob(equipped, salvage).player;
  expect(hasEquippedRecipe(remaining, "thornbound_edge")).toBe(true);
  expect(hasEquippedRecipe(remaining, "rootbound_grip")).toBe(false);
});

test("substituting tusker bristles boosts only fitting and salvage returns the actual rare ingredient even on a miss", () => {
  const p = ready();
  p.inventory.tusker_bristles = 1;
  const fitted = personal(p, { ...fit, useTusker: true }, 2);
  expect(fitted).toMatchObject({ outcome: "success", check: { total: 8 }, materialChanges: { tusker_bristles: -1 } });
  expect(fitted.player.inventory.boar_bristles).toBe(1);
  const salvaged = personal(fitted.player, salvage, 2);
  expect(salvaged).toMatchObject({ outcome: "miss", check: { total: 7 }, materialChanges: { tusker_bristles: 1 } });
  expect(salvaged.player.inventory.boar_bristles).toBe(1);
  expect(performSmithyJob(fitted.player, salvage).player.inventory).toEqual(p.inventory);
});

test("a missed lining check only consumes common cloth", () => {
  const p = legacy();
  p.inventory = { briar_vest: 1, silverleaf: 2, seal_cloth: 1 };
  const recipe = "silverleaf_lining";
  const result = personal(learnEquipmentRecipe(p, recipe), { ...fit, recipe, copyId: 1 }, 1);
  expect(result.player.inventory).toEqual({ briar_vest: 1, silverleaf: 2, seal_cloth: 0 });
});

function personal(player: CraftingPlayer, job: SmithyJob, die: number) {
  const random = Math.random;
  try {
    Math.random = () => (die - 0.5) / 6;
    return performSmithyJob(player, { ...job, method: "personal" });
  } finally {
    Math.random = random;
  }
}

test("old saves keep existing equipment and learn a recipe only once", () => {
  const old = legacy();
  expect(syncGear(old)).toMatchObject({ worn: { weapon: 1 }, learned: [] });
  expect(syncGear(old).copies.map(c => c.itemId)).toEqual(["old_hatchet", "old_hatchet", "kettle_helm"]);
  expect(performSmithyJob(old, fit).player).toBe(old);
  const learned = learnEquipmentRecipe(old, fit.recipe);
  expect(learnEquipmentRecipe(learned, fit.recipe)).toBe(learned);
  expect(learned.equipmentCrafting.learned).toEqual([fit.recipe]);
  expect(learned.equipment).toEqual(old.equipment);
  expect(old.equipmentCrafting).toBeUndefined();
});

test("only the selected copy gets the grip, including after a sale, repurchase and reload", () => {
  const original = ready();
  const fitted = performSmithyJob(original, fit).player;
  expect(fitted.gold).toBe(15);
  expect(original.inventory.treated_root_fiber).toBe(2);
  expect(rootboundGripReduction(fitted)).toBe(0);
  const equipped = equipGearCopy(fitted, 2);
  expect(rootboundGripReduction(equipped)).toBe(2);
  expect(sellGearCopy(equipped, 2)).toBe(equipped);
  const sold = sellGearCopy(equipped, 1);
  expect(sold.inventory.old_hatchet).toBe(1);
  expect(sold.gold).toBe(18);
  const restored = JSON.parse(JSON.stringify(sold));
  expect(rootboundGripReduction(restored)).toBe(2);
  restored.inventory.old_hatchet++;
  const replacement = syncGear(restored).copies.find(c => c.itemId === "old_hatchet" && c.id !== 2);
  expect(replacement.id).toBeGreaterThan(3);
  expect(rootboundGripReduction(equipGearCopy(restored, replacement.id))).toBe(0);
  const removed = performSmithyJob(restored, salvage).player;
  expect(rootboundGripReduction(removed)).toBe(0);
  expect(removed.inventory).toEqual(original.inventory);
  expect(removed.gold).toBe(15);
  expect(performSmithyJob(removed, salvage).player).toBe(removed);
});

test("invalid work never charges gold or consumes materials", () => {
  const p = ready();
  for (const copyId of [3, 99]) expect(performSmithyJob(p, { ...fit, copyId }).player).toBe(p);
  const poor = { ...p, gold: 4 };
  expect(performSmithyJob(poor, fit).player).toBe(poor);
  const fitted = performSmithyJob(p, fit).player;
  expect(performSmithyJob(fitted, fit).player).toBe(fitted);
  expect(performSmithyJob(fitted, { ...fit, copyId: 1 }).player).toBe(fitted);
  expect(performSmithyJob(fitted, { ...salvage, copyId: 1 }).player).toBe(fitted);
});

test("a modified copy is protected even when unequipped and survives a disk save", () => {
  const player = performSmithyJob(ready(), fit).player;
  expect(sellGearCopy(player, 2)).toBe(player);
  const wearing = equipGearCopy(player, 2);
  const data = parseDiskSaveText(readFileSync("public/saves/chapter-3-complete.json", "utf8")).payload;
  const restored = parseDiskSaveText(serializeDiskSave("Two hatchets", { ...data, player: wearing })).payload.player;
  expect(restored.equipmentCrafting).toEqual(wearing.equipmentCrafting);
  expect(rootboundGripReduction(restored)).toBe(2);
  const rows = inventoryGearRows(restored, [["old_hatchet", 2]]);
  expect(rows).toMatchObject([
    { copyId: 1, count: 1, equipped: 0, modified: false, label: "Copy 1 · Unmodified" },
    { copyId: 2, count: 1, equipped: 1, modified: true, label: "Copy 2 · Rootbound Grip" },
  ]);
  const removed = unequipGearSlot(restored, "weapon");
  expect(rootboundGripReduction(removed)).toBe(0);
  expect(sellGearCopy(removed, 2)).toBe(removed);
  expect(sellGearCopy(removed, 1).inventory.old_hatchet).toBe(1);
  expect(sellGearCopy(performSmithyJob(removed, salvage).player, 2).inventory.old_hatchet).toBe(1);
});

test("ordinary inventory stacks still choose an unequipped copy and trinket counts are unchanged", () => {
  const p = ready();
  expect(inventoryGearRows(p, [["old_hatchet", 2], ["warden_chain", 1]])).toMatchObject([
    { id: "old_hatchet", copyId: 2, count: 2, equipped: 1, modified: false },
    { id: "warden_chain", copyId: undefined, count: 1, equipped: 1 },
  ]);
});

test("incomplete copy metadata cannot duplicate a fitting or inflate its salvage", () => {
  const p = performSmithyJob(ready(), fit).player;
  const saved = JSON.parse(JSON.stringify(p));
  const gear = saved.equipmentCrafting;
  gear.copies[1].fittings.grip.spent = { treated_root_fiber: 100, boar_bristles: -2, old_hatchet: 1 };
  gear.copies.push(gear.copies[1], null);
  gear.learned.push("unknown", "rootbound_grip");
  delete gear.worn;
  delete gear.nextId;
  expect(syncGear(saved)).toMatchObject({ nextId: 4, learned: ["rootbound_grip"] });
  expect(syncGear(saved).copies).toHaveLength(3);
  expect(performSmithyJob(saved, salvage).player.inventory).toMatchObject({
    treated_root_fiber: 2, boar_bristles: 0, old_hatchet: 2,
  });
});

test("personal checks use actual Craft, consume one common on a miss and salvage half per material", () => {
  const p = ready();
  expect(previewSmithyJob(p, { ...fit, method: "personal" })).toMatchObject({ fee: 0, successChance: 83, exceptionalChance: 17 });
  const missed = personal(p, fit, 1);
  expect(missed).toMatchObject({ outcome: "miss", materialChanges: { treated_root_fiber: -1 } });
  expect(missed.player.inventory.boar_bristles).toBe(1);
  expect(performSmithyJob(missed.player, salvage).player).toBe(missed.player);
  const fitted = personal(p, fit, 3).player;
  const half = personal(fitted, salvage, 3);
  expect(half.player.inventory).toMatchObject({ boar_bristles: 0, treated_root_fiber: 1 });
  expect(half.player.gold).toBe(p.gold);
  expect(personal(fitted, salvage, 5).player.inventory).toEqual(p.inventory);
  const lost = personal(fitted, salvage, 1).player;
  expect(lost.inventory).toEqual(fitted.inventory);
  expect(personal(lost, salvage, 6).player).toBe(lost);
});

test("an exceptional fit grants no extra power or reusable salvage credit", () => {
  const p = ready();
  const exceptional = personal(p, fit, 5);
  expect(exceptional).toMatchObject({ outcome: "exceptional", check: { total: 13 } });
  expect(exceptional.player.inventory).toEqual(p.inventory);
  expect(rootboundGripReduction(equipGearCopy(exceptional.player, 2))).toBe(2);
  const saved = JSON.parse(JSON.stringify(exceptional.player));
  expect(performSmithyJob(saved, salvage)).toMatchObject({ player: { gold: p.gold }, check: null, materialChanges: {} });
  const removed = personal(saved, salvage, 6).player;
  expect(removed.inventory).toEqual(p.inventory);
  expect(removed.xp).toBe(p.xp);
  expect(removed.gold).toBe(p.gold);
});

test("worn Vitality changes the HP cap without healing on equip or swap", () => {
  const p = legacy();
  p.hp = 19;
  p.inventory.briar_vest = p.inventory.ironroot_ribplate = 1;
  const vest = syncEquipmentHp({ ...p, equipment: { ...p.equipment, armor: "briar_vest" } });
  expect(vest).toMatchObject({ hp: 19, maxHp: 32 });
  const copies = syncGear(vest).copies;
  const plateId = copies.find(c => c.itemId === "ironroot_ribplate")!.id;
  const vestId = copies.find(c => c.itemId === "briar_vest")!.id;
  const plate = equipGearCopy(vest, plateId);
  expect(plate).toMatchObject({ hp: 19, maxHp: 34 });
  expect(unequipGearSlot(plate, "armor")).toMatchObject({ hp: 19, maxHp: 30 });
  const rested = { ...plate, hp: 34 };
  const lighter = equipGearCopy(rested, vestId);
  expect(lighter).toMatchObject({ hp: 32, maxHp: 32 });
  const removed = unequipGearSlot(lighter, "armor");
  expect(removed).toMatchObject({ hp: 30, maxHp: 30 });
  expect(equipGearCopy(removed, plateId)).toMatchObject({ hp: 30, maxHp: 34 });
});

test("legacy armor saves gain the bonus once and keep permanent HP on level-up", () => {
  const data = parseDiskSaveText(readFileSync("public/saves/chapter-3-complete.json", "utf8")).payload;
  const reload = (player: CraftingPlayer) => parseDiskSaveText(serializeDiskSave("Armor", { ...data, player })).payload.player;
  const p = legacy();
  p.inventory.ironroot_ribplate = 1;
  p.equipment.armor = "ironroot_ribplate";
  p.maxHp = 41;
  p.hp = 22;
  p.xp = 40;
  const restored = reload(p);
  expect(restored).toMatchObject({ hp: 22, maxHp: 45 });
  const grown = applyHeroGrowth(reload(restored), 40, customGrowth(["Vitality", "Guard"])!);
  expect(reload(grown)).toMatchObject({ hp: 28, maxHp: 51 });
  expect(reload(unequipGearSlot(grown, "armor"))).toMatchObject({ hp: 28, maxHp: 47 });
});
