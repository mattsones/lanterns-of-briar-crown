import { learnEquipmentRecipe, performSmithyJob, syncGear } from "../../src/game/equipmentCrafting";
import type { Player } from "../../src/game/types";

export function fitFieldGear(player: Player, recipe: "briarproof_weave" | "silentweave" | "whisperweave_padding") {
  const slot = recipe === "whisperweave_padding" ? "helm" : "cloak";
  const item = slot === "helm" ? "kettle_helm" : "giggleleaf_cloak";
  const stocked = learnEquipmentRecipe({
    ...player, gold: 100,
    equipment: { ...player.equipment, [slot]: item },
    inventory: { ...player.inventory, [item]: 1, boar_bristles: 2, seal_cloth: 2, treated_root_fiber: 1 },
  }, recipe);
  const result = performSmithyJob(stocked, {
    action: "fit", method: "smith", recipe, copyId: syncGear(stocked).worn[slot]!,
  });
  if (result.error) throw new Error(result.error);
  return result.player;
}
