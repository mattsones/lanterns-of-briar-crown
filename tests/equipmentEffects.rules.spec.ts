import { expect, test } from "@playwright/test";
import { EQUIPMENT_RECIPES, MODIFICATION_SLOTS, type EquipmentRecipeId, type ModificationSlot, type ModifiableSlot } from "../src/data/equipmentCrafting";
import { buildDefaultCompanion, buildPlayer } from "../src/game/state";
import { finishCompanionRest } from "../src/game/companionTraining";
import { equipGearCopy, learnEquipmentRecipe, performSmithyJob, syncGear } from "../src/game/equipmentCrafting";
import { defendRound, itemHeal, moonmintHeal, weaponFitting } from "../src/game/equipmentEffects";

// Fit a real copy through the bench, with a second plain copy for swaps.
const items = { weapon: "old_hatchet", helm: "kettle_helm", armor: "briar_vest", cloak: "giggleleaf_cloak" };
function wearing(...recipes: EquipmentRecipeId[]) {
  let p = buildPlayer({ name: "Liam", gender: "male", raceId: "human", humanHeritageId: null, appearanceId: null });
  p.gold = 500;
  p.hp = p.maxHp = 100;
  p.inventory = Object.fromEntries(Object.values(items).map(item => [item, 2]));
  for (const recipe of recipes) {
    const plan = EQUIPMENT_RECIPES[recipe];
    const slot = (Object.keys(items) as ModifiableSlot[]).find(key =>
      (MODIFICATION_SLOTS[key] as readonly ModificationSlot[]).includes(plan.slot));
    const copyId = syncGear(p).copies.find(copy => copy.itemId === items[slot]).id;
    Object.assign(p.inventory, plan.ingredients);
    const result = performSmithyJob(learnEquipmentRecipe(p, recipe), { method: "smith", action: "fit", recipe, copyId });
    expect(result.error, recipe).toBeNull();
    p = equipGearCopy(result.player, copyId);
  }
  return p;
}
function wearPlain(p: ReturnType<typeof wearing>, slot: ModifiableSlot) {
  const plain = syncGear(p).copies.find(c => c.itemId === items[slot] && !Object.keys(c.fittings).length);
  return equipGearCopy(p, plain.id);
}
const foe = { name: "Thorny Hound", intent: "Snap Lunge", battleId: "hound" };
const hit = { power: 6, note: "", dodged: false };
const dodge = { power: 0, note: "Full dodge", dodged: true };
const partial = { power: 3, note: "Partial dodge", dodged: false };

test("Counterbalanced Grip and Thornbound Edge stack only on the qualifying weapon attack", () => {
  const p = wearing("counterbalanced_grip", "thornbound_edge");
  expect(weaponFitting(p, "strike", 0, true).bonus).toBe(4);
  expect(weaponFitting(p, "scrappy_chop", 0, false).bonus).toBe(2);
  expect(weaponFitting(p, "scrappy_chop", 2, true).bonus).toBe(2);
  expect(weaponFitting(p, "strike", 2, false).bonus).toBe(0);
  expect(weaponFitting(p, "guard", 0, true).bonus).toBe(0);
  expect(weaponFitting(wearPlain(p, "weapon"), "scrappy_chop", 0, true).bonus).toBe(0);
});

test("Gatebreaker strips at most three Guard and never more than the target has", () => {
  const p = wearing("gatebreaker_fitting");
  expect([0, 2, 6].map(g => weaponFitting(p, "scrappy_chop", g, false).strip)).toEqual([0, 2, 3]);
  expect(weaponFitting(p, "guard", 5, false).strip).toBe(0);
  expect(weaponFitting(wearPlain(p, "weapon"), "strike", 5, false).strip).toBe(0);
});

test("Silverleaf improves healing items only and Moonmint stops after two defeats per battle", () => {
  const p = wearing("silverleaf_lining", "moonmint_cushioning");
  expect(itemHeal(p, 0)).toBe(0);
  expect(itemHeal(p, 6)).toBe(8);
  expect(itemHeal(wearPlain(p, "armor"), 6)).toBe(6);
  expect(moonmintHeal(p, 0, 0)).toBe(0);
  expect(moonmintHeal(p, 0, 1)).toBe(2);
  expect(moonmintHeal(p, 1, 2)).toBe(2);
  expect(moonmintHeal(p, 3, 1)).toBe(0);
  expect(moonmintHeal(p, 0, 3)).toBe(4);
  expect(moonmintHeal(wearPlain(p, "helm"), 0, 1)).toBe(0);
});

test("Bristle Padding halves the critical bonus before defense and leaves regular damage alone", () => {
  const p = wearing("bristle_padding");
  const critical = { ...hit, power: 9, note: "Critical hit" };
  const round = defendRound(p);
  expect(round.heroHit(foe, critical, 6, 2).damage).toBe(5);
  expect(round.heroHit(foe, hit, 6, 2).damage).toBe(4);
  expect(defendRound(wearPlain(p, "armor")).heroHit(foe, critical, 6, 2).damage).toBe(7);
});

test("Ironroot protects three damaging hits per battle and Briarproof counts only thorn damage that gets through", () => {
  const p = wearing("ironroot_reinforcement", "briarproof_weave");
  const first = defendRound(p);
  expect(first.heroHit(foe, dodge, 6, 0).damage).toBe(0);
  expect(first.heroHit(foe, hit, 6, 5).damage).toBe(0);
  expect(first.heroHit({ ...foe, name: "Boar" }, hit, 6, 0).damage).toBe(4);
  expect(first.state.ironHits).toBe(2);
  expect(first.state.thornHits ?? 0).toBe(0);
  const next = defendRound(p, first.state);
  expect([1, 2, 3].map(() => next.heroHit(foe, hit, 6, 0).damage)).toEqual([3, 5, 6]);
  expect(first.state.ironHits).toBe(2);
  expect(defendRound(p).heroHit(foe, hit, 6, 0).damage).toBe(3);
  expect(defendRound(wearPlain(wearPlain(p, "armor"), "cloak")).heroHit(foe, hit, 6, 0).damage).toBe(6);
});

test("Briarspike retaliates against only the first damaging melee attacker each round", () => {
  const p = wearing("briarspike_plating");
  const first = defendRound(p);
  first.heroHit({ ...foe, intent: "False Order" }, hit, 6, 0);
  first.heroHit(foe, dodge, 6, 0);
  expect(first.counter()).toBeNull();
  first.heroHit(foe, hit, 6, 0);
  const other = { ...foe, battleId: "other" };
  first.heroHit(other, hit, 6, 0);
  expect(first.counter()).toBe("hound");
  const next = defendRound(p, first.state);
  next.heroHit(other, hit, 6, 0);
  expect(next.counter()).toBe("other");
  const packed = defendRound(wearPlain(p, "armor"));
  packed.heroHit(foe, hit, 6, 0);
  expect(packed.counter()).toBeNull();
});

test("The Second Thought and Thorncrest each trigger once per battle, independently", () => {
  const p = wearing("second_thought", "thorncrest");
  const first = defendRound(p);
  first.heroHit(foe, dodge, 6, 0);
  expect(first.shaken(0)).toBe(0);
  expect(first.heroHit(foe, partial, 6, 0)).toEqual({ damage: 0, dodged: true });
  expect(first.shaken(3)).toBe(0);
  const next = defendRound(p, first.state);
  expect(next.heroHit(foe, partial, 6, 0)).toEqual({ damage: 3, dodged: false });
  expect(next.shaken(3)).toBe(3);
  const fresh = defendRound(p);
  expect(fresh.heroHit(foe, partial, 6, 0).dodged).toBe(true);
  expect(fresh.shaken(3)).toBe(0);
  const packed = defendRound(wearPlain(wearPlain(p, "helm"), "cloak"));
  expect(packed.heroHit(foe, partial, 6, 0).dodged).toBe(false);
  expect(packed.shaken(3)).toBe(3);
});

test("Guardian’s Knot grants temporary Guard only on a conscious crossing below half HP", () => {
  const p = wearing("guardians_knot");
  const first = defendRound(p);
  first.companionHit(12, 20, 2);
  first.companionHit(9, 20, 2);
  first.companionHit(10, 20, 10);
  expect(first.guard()).toBe(0);
  first.companionHit(10, 20, 1);
  expect(first.guard()).toBe(4);
  const next = defendRound(p, first.state);
  expect(next.guard()).toBe(4);
  const later = defendRound(p, next.state);
  later.companionHit(11, 20, 4);
  expect(later.guard()).toBe(0);
  const packed = defendRound(wearPlain(p, "cloak"));
  packed.companionHit(11, 20, 4);
  expect(packed.guard()).toBe(0);
});

test("The Last Light handles cumulative lethal damage once until rest, even across battles and gear swaps", () => {
  const p = { ...wearing("last_light"), hp: 10 };
  const first = defendRound(p);
  expect(first.heroHit(foe, hit, 6, 0).damage).toBe(6);
  expect(first.spent()).toBe(false);
  expect(first.heroHit(foe, hit, 6, 0).damage).toBe(3);
  expect(first.spent()).toBe(true);
  expect(first.heroHit(foe, hit, 6, 0).damage).toBeGreaterThanOrEqual(1);
  const spent = { ...p, hp: 6, lastLightSpent: first.spent() };
  const swapped = equipGearCopy(wearPlain(spent, "cloak"), syncGear(spent).worn.cloak);
  expect(defendRound(swapped).heroHit(foe, hit, 6, 0).damage).toBe(6);
  const rested = finishCompanionRest(swapped, buildDefaultCompanion()).player;
  expect(rested.lastLightSpent).toBe(false);
  expect(defendRound(rested).heroHit(foe, hit, 6, 0).damage).toBe(5);
  expect(defendRound(wearPlain(rested, "cloak")).heroHit(foe, hit, 6, 0).damage).toBe(6);
});
