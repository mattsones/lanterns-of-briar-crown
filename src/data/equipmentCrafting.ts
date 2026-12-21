export const MODIFICATION_SLOTS = {
  weapon: ["grip", "bladeOrHead"],
  armor: ["plating", "lining"],
  helm: ["reinforcement", "padding"],
  cloak: ["fabric", "clasp"],
} as const;

export type ModifiableSlot = keyof typeof MODIFICATION_SLOTS;
export type ModificationSlot = typeof MODIFICATION_SLOTS[ModifiableSlot][number];

export const EQUIPMENT_MATERIALS = {
  treated_root_fiber: { name: "Treated Root Fiber", rare: false },
  boar_bristles: { name: "Boar Bristles", rare: false },
  thorn_scraps: { name: "Thorn Scraps", rare: false },
  seal_cloth: { name: "Seal-Cloth", rare: false },
  sentry_plate: { name: "Sentry Plate", rare: false },
  moonmint: { name: "Moonmint", rare: false },
  bubblecap: { name: "Bubblecap", rare: false },
  silverleaf: { name: "Silverleaf", rare: true },
  tusker_bristles: { name: "Rainroot Tusker Bristles", rare: true },
};
export type MaterialId = keyof typeof EQUIPMENT_MATERIALS;
export type Materials = Partial<Record<MaterialId, number>>;

type Lesson = "basic" | "cellar" | "gatewright" | "silverleaf" | "rowan" | "tilda" | "moss";

function recipe(name: string, slot: ModificationSlot, lesson: Lesson, dc: 8 | 11,
  ingredients: Materials, description: string) {
  return { name, slot, lesson, dc, ingredients, description, fitFee: dc === 8 ? 5 : 12, salvageFee: dc === 8 ? 3 : 6 };
}

export const EQUIPMENT_RECIPES = {
  rootbound_grip: {
    ...recipe("Rootbound Grip", "grip", "basic", 8, { treated_root_fiber: 2, boar_bristles: 1 },
      "When Shaken, this weapon restores up to 2 damage lost on your next attack after Grit takes effect."),
    shakenReduction: 2,
  },
  counterbalanced_grip: recipe("Counterbalanced Grip", "grip", "gatewright", 11,
    { treated_root_fiber: 1, sentry_plate: 1 }, "Deal 2 extra damage with a weapon attack immediately after your racial move."),
  thornbound_edge: recipe("Thornbound Edge", "bladeOrHead", "cellar", 11,
    { thorn_scraps: 2, treated_root_fiber: 1 }, "Deal 2 extra weapon damage to an enemy without temporary Guard."),
  gatebreaker_fitting: recipe("Gatebreaker Fitting", "bladeOrHead", "gatewright", 11,
    { sentry_plate: 2, thorn_scraps: 1 }, "Strip up to 3 temporary Guard before your weapon hit deals damage."),
  ironroot_reinforcement: recipe("Ironroot Reinforcement", "plating", "gatewright", 11,
    { sentry_plate: 2, treated_root_fiber: 1 }, "Reduce the first three damaging hits each battle by 2 damage each."),
  briarspike_plating: recipe("Briarspike Plating", "plating", "gatewright", 11,
    { thorn_scraps: 2, sentry_plate: 1 }, "Return 2 damage to the first enemy that hits you in melee each round."),
  bristle_padding: recipe("Bristle Padding", "lining", "basic", 8,
    { boar_bristles: 2, treated_root_fiber: 1 }, "Halve the extra damage from critical hits."),
  silverleaf_lining: recipe("Silverleaf Lining", "lining", "silverleaf", 11,
    { silverleaf: 2, seal_cloth: 1 }, "Healing items restore 2 more HP."),
  sentry_browplate: recipe("Sentry Browplate", "reinforcement", "gatewright", 11,
    { sentry_plate: 2 }, "Start each battle with 4 temporary Guard."),
  thorncrest: recipe("Thorncrest", "reinforcement", "cellar", 11,
    { thorn_scraps: 2, boar_bristles: 1 }, "Ignore the first Shaken effect each battle."),
  moonmint_cushioning: recipe("Moonmint Cushioning", "padding", "cellar", 8,
    { moonmint: 2, seal_cloth: 1 }, "Recover 2 HP per defeated enemy, up to 4 HP per battle."),
  whisperweave_padding: recipe("Whisperweave Padding", "padding", "cellar", 11,
    { seal_cloth: 2, treated_root_fiber: 1 }, "Gain +1 on Instinct checks to detect ambushes."),
  silentweave: recipe("Silentweave", "fabric", "cellar", 11,
    { seal_cloth: 2, boar_bristles: 1 }, "Gain +1 on concealment checks. Tilda’s help and this bonus do not stack."),
  briarproof_weave: recipe("Briarproof Weave", "fabric", "basic", 8,
    { boar_bristles: 2, treated_root_fiber: 1 }, "Take 1 less damage from thorn and splinter hazards and the first two thorn hits each battle."),
  guardians_knot: recipe("Guardian’s Knot", "clasp", "rowan", 11,
    { treated_root_fiber: 2, boar_bristles: 1, sentry_plate: 1 }, "Rowan’s lesson · Grant 4 temporary Guard when your conscious companion first falls below half HP each battle."),
  second_thought: recipe("The Second Thought", "clasp", "tilda", 11,
    { seal_cloth: 1, thorn_scraps: 1, treated_root_fiber: 1 }, "Tilda’s lesson · Turn your first partial dodge each battle into a full dodge."),
  last_light: recipe("The Last Light", "clasp", "moss", 11,
    { moonmint: 2, bubblecap: 1, seal_cloth: 1 }, "Moss’s lesson · Survive a lethal blow with 1 HP once per rest."),
} as const;
export type EquipmentRecipeId = keyof typeof EQUIPMENT_RECIPES;
