import {
  EQUIPMENT_MATERIALS, EQUIPMENT_RECIPES, MODIFICATION_SLOTS,
  type EquipmentRecipeId, type MaterialId, type Materials, type ModifiableSlot, type ModificationSlot,
} from "../data/equipmentCrafting";
import { ITEM_DB } from "../data/items";
import { resolveSkillCheck, successPercent } from "./dice";
import { getEquippedCount, getSellPrice } from "./inventory";
import { getDerivedStats, syncEquipmentHp } from "./stats";
import type { Flags, Player, SkillCheckResult } from "./types";

type Fitting = { recipe: EquipmentRecipeId; spent: Materials };
export type GearCopy = {
  id: number;
  itemId: string;
  fittings: Partial<Record<ModificationSlot, Fitting>>;
};
export type EquipmentCrafting = {
  nextId: number;
  copies: GearCopy[];
  worn: Partial<Record<ModifiableSlot, number>>;
  learned: EquipmentRecipeId[];
};
export type CraftingPlayer = Player;

function gearSlot(itemId: string): ModifiableSlot | undefined {
  const slot = ITEM_DB[itemId]?.slot;
  return Object.prototype.hasOwnProperty.call(MODIFICATION_SLOTS, slot) ? slot : undefined;
}

function knownRecipe(value: unknown): value is EquipmentRecipeId {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(EQUIPMENT_RECIPES, value);
}

export function hasEquippedRecipe(player: Partial<Player> | null | undefined, recipe: EquipmentRecipeId) {
  const metadata = player?.equipmentCrafting;
  const slot = EQUIPMENT_RECIPES[recipe].slot;
  if (!Array.isArray(metadata?.copies)) return false;
  return metadata.copies.some(copy => {
    const key = gearSlot(copy?.itemId);
    return key && player.equipment?.[key] === copy.itemId && metadata.worn?.[key] === copy.id &&
      copy.fittings?.[slot]?.recipe === recipe;
  });
}

export function learnSmithyRecipes(player: Player, flags: Flags, shopMode: string): Player {
  const gear = syncGear(player);
  const learned = new Set(gear.learned);
  const advanced = shopMode === "gatewright" || flags.gatewrightMet || flags.chapterThreeClear;
  for (const id of Object.keys(EQUIPMENT_RECIPES) as EquipmentRecipeId[]) {
    const lesson = EQUIPMENT_RECIPES[id].lesson;
    if (lesson === "basic" ||
      lesson === "cellar" && (advanced || flags.beatCellarBoss || flags.chapterOneClear) ||
      lesson === "gatewright" && advanced ||
      lesson === "silverleaf" && (player.inventory.silverleaf > 0 || flags.chapterFiveClear)) learned.add(id);
  }
  return { ...player, equipmentCrafting: { ...gear, learned: [...learned] } };
}

// One bundle from the hollow can replace one ordinary bundle. The bonus
// applies only to the initial fit and never changes the modification itself.
function fittingMaterials(id: EquipmentRecipeId, useTusker: boolean): Materials {
  const materials = { ...EQUIPMENT_RECIPES[id].ingredients };
  if (useTusker && materials.boar_bristles) {
    if (--materials.boar_bristles === 0) delete materials.boar_bristles;
    materials.tusker_bristles = 1;
  }
  return materials;
}

// Disk saves can predate a recipe or contain incomplete copy metadata. Only
// restore fittings in matching slots, with credit for valid paid ingredients.
function restoredFittings(copy: GearCopy): GearCopy["fittings"] {
  const slots: readonly ModificationSlot[] = MODIFICATION_SLOTS[gearSlot(copy.itemId)] ?? [];
  const result: GearCopy["fittings"] = {};
  for (const slot of slots) {
    const fitting = copy.fittings?.[slot];
    if (!knownRecipe(fitting?.recipe)) continue;
    const recipe = EQUIPMENT_RECIPES[fitting.recipe];
    if (recipe.slot !== slot) continue;
    const spent: Materials = {};
    const ingredients = fittingMaterials(fitting.recipe, fitting.spent?.tusker_bristles === 1);
    for (const id of Object.keys(ingredients) as MaterialId[]) {
      const amount = fitting.spent?.[id];
      if (Number.isSafeInteger(amount) && amount > 0) spent[id] = Math.min(amount, ingredients[id]);
    }
    result[slot] = { recipe: fitting.recipe, spent };
  }
  return result;
}

// Old saves use item counts and equipped item IDs. Keep those authoritative.
// Call after loading or buying. Use sellGearCopy for sales to preserve copy identity.
export function syncGear(player: CraftingPlayer): EquipmentCrafting {
  const previous = player.equipmentCrafting;
  const copies: GearCopy[] = [];
  const seen = new Set<number>();
  let nextId = Number.isSafeInteger(previous?.nextId) && previous.nextId > 0 ? previous.nextId : 1;
  for (const copy of Array.isArray(previous?.copies) ? previous.copies : []) {
    if (!Number.isSafeInteger(copy?.id) || copy.id < 1 || seen.has(copy.id) || !gearSlot(copy.itemId)) continue;
    seen.add(copy.id);
    nextId = Math.max(nextId, copy.id + 1);
    copies.push({ id: copy.id, itemId: copy.itemId, fittings: restoredFittings(copy) });
  }
  const result: EquipmentCrafting = {
    nextId, copies: [], worn: {},
    learned: Array.isArray(previous?.learned) ? [...new Set(previous.learned.filter(knownRecipe))] : [],
  };
  for (const [itemId, count] of Object.entries(player.inventory)) {
    const slot = gearSlot(itemId);
    if (!slot || !Number.isSafeInteger(count) || count <= 0) continue;
    const owned = copies.filter(c => c.itemId === itemId);
    const wearing = player.equipment[slot] === itemId;
    const selected = wearing && owned.find(c => c.id === previous?.worn?.[slot]);
    // Prefer equipped and modified copies if an older save reduced the count.
    if (owned.length > count) {
      const priority = (c: GearCopy) => c === selected ? 2 : Number(Object.keys(c.fittings).length > 0);
      owned.sort((a, b) => priority(b) - priority(a));
    }
    while (owned.length < count) owned.push({ id: result.nextId++, itemId, fittings: {} });
    if (wearing) result.worn[slot] = selected ? selected.id : owned[0].id;
    result.copies.push(...owned.slice(0, count));
  }
  return result;
}

export function learnEquipmentRecipe(player: CraftingPlayer, recipe: EquipmentRecipeId): CraftingPlayer {
  const gear = syncGear(player);
  if (gear.learned.includes(recipe)) return player;
  return { ...player, equipmentCrafting: { ...gear, learned: [...gear.learned, recipe] } };
}

export function equipGearCopy(player: CraftingPlayer, id: number): CraftingPlayer {
  const gear = syncGear(player);
  const copy = gear.copies.find(c => c.id === id);
  if (!copy) return player;
  const slot = gearSlot(copy.itemId);
  gear.worn[slot] = id;
  return syncEquipmentHp({ ...player, equipmentCrafting: gear, equipment: { ...player.equipment, [slot]: copy.itemId } });
}

export function sellGearCopy(player: CraftingPlayer, id: number): CraftingPlayer {
  const gear = syncGear(player);
  const copy = gear.copies.find(c => c.id === id);
  if (!copy || Object.values(gear.worn).includes(id) || Object.keys(copy.fittings).length) return player;
  const { itemId } = copy;
  gear.copies = gear.copies.filter(c => c.id !== id);
  return {
    ...player, equipmentCrafting: gear, gold: player.gold + getSellPrice(itemId),
    inventory: { ...player.inventory, [itemId]: player.inventory[itemId] - 1 },
  };
}

// Keep ordinary stacks compact. As soon as one copy differs, present individual
// copies everywhere a player can equip or sell one.
export function inventoryGearRows(player: Player, entries: [string, number][]) {
  const gear = player.equipmentCrafting && syncGear(player);
  return entries.flatMap(([id, count]) => {
    const copies = gear?.copies.filter(c => c.itemId === id) ?? [];
    if (!copies.some(c => Object.keys(c.fittings).length)) {
      const copy = copies.find(c => !Object.values(gear.worn).includes(c.id)) ?? copies[0];
      return [{ id, count, copyId: copy?.id, equipped: getEquippedCount(player, id), label: "", modified: false }];
    }
    return copies.map((copy, i) => {
      const traits = Object.values(copy.fittings).map(f => EQUIPMENT_RECIPES[f.recipe].name);
      const prefix = copies.length > 1 ? `Copy ${i + 1} · ` : "";
      return {
        id, count: 1, copyId: copy.id, equipped: Number(Object.values(gear.worn).includes(copy.id)),
        label: prefix + (traits.join(" · ") || "Unmodified"), modified: traits.length > 0,
      };
    });
  });
}

export function unequipGearSlot(player: Player, slot: string): Player {
  const next = { ...player, equipment: { ...player.equipment, [slot]: null } };
  if (next.equipmentCrafting) next.equipmentCrafting = syncGear(next);
  return syncEquipmentHp(next);
}

export function rootboundGripReduction(player: CraftingPlayer): number {
  const gear = syncGear(player);
  const grip = gear.copies.find(c => c.id === gear.worn.weapon)?.fittings.grip;
  return grip?.recipe === "rootbound_grip" ? EQUIPMENT_RECIPES.rootbound_grip.shakenReduction : 0;
}

export type SmithyJob = {
  copyId: number;
  recipe: EquipmentRecipeId;
  action: "fit" | "salvage";
  method: "personal" | "smith";
  useTusker?: boolean;
};

export function previewSmithyJob(player: CraftingPlayer, job: SmithyJob) {
  const gear = syncGear(player);
  const copy = gear.copies.find(c => c.id === job.copyId);
  const recipe = EQUIPMENT_RECIPES[job.recipe];
  const fitting = copy?.fittings[recipe.slot];
  const fittingNew = job.action === "fit";
  const slots: readonly ModificationSlot[] = copy ? MODIFICATION_SLOTS[gearSlot(copy.itemId)] : [];
  const materials = fittingNew ? fittingMaterials(job.recipe, !!job.useTusker) : fitting?.spent ?? {};
  const ingredients = Object.keys(materials) as MaterialId[];
  const freeRemoval = !fittingNew && !ingredients.length;
  const fee = job.method === "smith" && !freeRemoval ? (fittingNew ? recipe.fitFee : recipe.salvageFee) : 0;
  const error = !copy || !slots.includes(recipe.slot) ? "Select compatible gear."
    : fittingNew && !gear.learned.includes(job.recipe) ? "Recipe not learned."
    : fittingNew && fitting ? "Salvage the existing modification first."
    : !fittingNew && fitting?.recipe !== job.recipe ? "Modification not fitted."
    : fittingNew && ingredients.some(id => (player.inventory[id] ?? 0) < materials[id]) ? "Missing ingredients."
    : player.gold < fee ? "Not enough gold." : null;
  const aid = fittingNew && materials.tusker_bristles && job.method === "personal"
    ? {name: "Rainroot Tusker Bristles", bonus: 1} : undefined;
  const craft = getDerivedStats(player).Craft + (aid?.bonus ?? 0);
  const rollRequired = job.method === "personal" && !freeRemoval;
  return {
    error, fee, dc: recipe.dc, rollRequired, successChance: rollRequired ? successPercent(craft, recipe.dc) : 100,
    exceptionalChance: rollRequired ? successPercent(craft, recipe.dc + 5) : 0,
    materials, aid,
  };
}

type Outcome = "success" | "exceptional" | "miss";
export type SmithyResult = { player: CraftingPlayer; error: string } |
  { player: CraftingPlayer; error: null; outcome: Outcome; check: SkillCheckResult | null; materialChanges: Materials };

// Resolve once on confirmation, outside a React updater. A salvage miss still
// removes the fitting. Only the amounts actually consumed can ever be returned.
export function performSmithyJob(player: CraftingPlayer, job: SmithyJob, roll = resolveSkillCheck): SmithyResult {
  const preview = previewSmithyJob(player, job);
  if (preview.error) return { player, error: preview.error };
  const recipe = EQUIPMENT_RECIPES[job.recipe];
  const check = preview.rollRequired ? roll(getDerivedStats(player), "Craft", recipe.dc, preview.aid) : null;
  const outcome: Outcome = !check ? "success" : check.total >= recipe.dc + 5 ? "exceptional" : check.success ? "success" : "miss";
  const gear = syncGear(player);
  const copy = gear.copies.find(c => c.id === job.copyId);
  const fittings = { ...copy.fittings };
  const inventory = { ...player.inventory };
  const materialChanges: Materials = {};
  const spent: Materials = {};
  for (const id of Object.keys(preview.materials) as MaterialId[]) {
    const rare = EQUIPMENT_MATERIALS[id].rare;
    const required = preview.materials[id];
    if (job.action === "fit") {
      if (outcome === "exceptional" || (outcome === "miss" && rare)) continue;
      const cost = outcome === "miss" ? 1 : required;
      inventory[id] -= cost;
      materialChanges[id] = -cost;
      spent[id] = cost;
      if (outcome === "miss") break;
    } else {
      const paid = Math.min(required, fittings[recipe.slot].spent[id] ?? 0);
      const recovered = rare || !check || outcome === "exceptional" ? paid : outcome === "miss" ? 0 : Math.floor(paid / 2);
      if (recovered > 0) {
        inventory[id] = (inventory[id] ?? 0) + recovered;
        materialChanges[id] = recovered;
      }
    }
  }
  if (job.action === "salvage") delete fittings[recipe.slot];
  else if (outcome !== "miss") fittings[recipe.slot] = { recipe: job.recipe, spent };
  gear.copies = gear.copies.map(c => c.id === copy.id ? { ...copy, fittings } : c);
  return {
    player: { ...player, inventory, gold: player.gold - preview.fee, equipmentCrafting: gear },
    check, outcome, materialChanges, error: null,
  };
}
