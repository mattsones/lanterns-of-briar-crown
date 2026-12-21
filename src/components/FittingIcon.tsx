import { useState } from "react";
import { EQUIPMENT_RECIPES, type EquipmentRecipeId } from "../data/equipmentCrafting";
import { ITEM_DB } from "../data/items";
import type { Player } from "../game/types";

const briar = new URL("../../assets/icons/items/briar-fittings-v02.webp", import.meta.url).href;
const weapons = new URL("../../assets/icons/items/weapon-fittings-v01.webp", import.meta.url).href;
const armor = new URL("../../assets/icons/items/armor-fittings-v01.webp", import.meta.url).href;
const helm = new URL("../../assets/icons/items/helm-fittings-v01.webp", import.meta.url).href;
const fabric = new URL("../../assets/icons/items/fabric-fittings-v01.webp", import.meta.url).href;
const clasps = new URL("../../assets/icons/items/clasp-fittings-v01.webp", import.meta.url).href;

// Each atlas is read left to right. The square sheets have two rows.
const artwork: Record<EquipmentRecipeId, [string, number]> = {
  rootbound_grip: [weapons, 0], counterbalanced_grip: [weapons, 1],
  thornbound_edge: [briar, 0], gatebreaker_fitting: [weapons, 3],
  ironroot_reinforcement: [armor, 0], briarspike_plating: [briar, 1],
  bristle_padding: [armor, 2], silverleaf_lining: [armor, 3],
  sentry_browplate: [helm, 0], thorncrest: [briar, 2],
  moonmint_cushioning: [helm, 2], whisperweave_padding: [helm, 3],
  silentweave: [fabric, 0], briarproof_weave: [briar, 3],
  guardians_knot: [clasps, 0], second_thought: [clasps, 1], last_light: [clasps, 2],
};

export function FittingIcon({ recipe, size = 34 }: { recipe: EquipmentRecipeId; size?: number }) {
  const [failed, setFailed] = useState<string>();
  const [src, index] = artwork[recipe];
  const columns = src === clasps ? 3 : 2;
  const rows = src === clasps || src === fabric ? 1 : 2;
  const plan = EQUIPMENT_RECIPES[recipe];
  return <span aria-hidden="true" title={plan.name} data-fitting={recipe}
    className="relative inline-flex shrink-0 items-center justify-center overflow-hidden align-middle"
    style={{ width: size, height: size }}>
    {failed === src ? ITEM_DB[Object.keys(plan.ingredients)[0]].icon : <img src={src} alt=""
      style={{ position: "absolute", maxWidth: "none", width: columns * size, height: rows * size,
        left: -(index % columns) * size, top: -Math.floor(index / columns) * size }}
      onError={() => setFailed(src)} />}
  </span>;
}

export function CopyIcons({ player, copyId }: { player: Player; copyId?: number }) {
  const copy = player.equipmentCrafting?.copies?.find(c => c?.id === copyId);
  if (!copy) return null;
  return <>{Object.values(copy.fittings ?? {}).map(f => f && artwork[f.recipe] &&
    <FittingIcon key={f.recipe} recipe={f.recipe} size={24} />)}</>;
}
