import { ITEM_DB } from "../data/items";
import { craftPlan } from "../game/crafting";
import { successPercent } from "../game/dice";
import { getDerivedStats } from "../game/stats";
import { CHAPTER_5_CHECKS } from "../story/chapter5";
import type { Player } from "../game/types";
import { ItemIcon } from "./ui";

export function RecipeDetails({ player, recipe, firstSilver = false, bench = false }: {
  player: Player;
  recipe: { id: string; resultId: string; ingredients: Record<string, number> };
  firstSilver?: boolean;
  bench?: boolean;
}) {
  const silver = recipe.resultId === "silver_fizzpop";
  const craft = getDerivedStats(player).Craft ?? 0;
  const { dc, onMiss } = silver
    ? { dc: CHAPTER_5_CHECKS.silverFizzpop.dc, onMiss: "Only one Silverleaf is lost." }
    : craftPlan(recipe);
  const help = silver ? CHAPTER_5_CHECKS.silverFizzpop.hestaBonus : 0;
  const odds = firstSilver ? 100 : successPercent(craft + help, dc);
  return (
    <div className={bench ? "brew-details" : "mt-2 space-y-1 text-sm"}>
      <div className={bench ? "sr-only" : "text-white/90"}>{ITEM_DB[recipe.resultId].name} in pack · {player.inventory[recipe.resultId] ?? 0}</div>
      {bench && <small>Ingredients for one {recipe.resultId === "trail_snack" ? "snack" : "bottle"}</small>}
      {Object.entries(recipe.ingredients).map(([id, needed]) => {
        const held = player.inventory[id] ?? 0;
        return <div key={id} className={held < needed ? "text-amber-200" : "text-white/75"}>
          {bench && <ItemIcon item={ITEM_DB[id]} size="sm" />}
          <span>{ITEM_DB[id].name}</span><span className={bench ? "sr-only" : ""}> · </span><span className={bench && held >= needed ? "text-emerald-200" : ""}>{held} held</span> / <span>{needed} needed</span>
        </div>;
      })}
      {bench && <small>Craft check</small>}
      <div className="text-emerald-200">
        <span>2d6 + Craft {craft}{silver ? ` + Hesta ${help}` : ""} · DC {dc}</span>{!bench && " · "}<strong>{odds}% chance</strong>
      </div>
      {firstSilver ? <div>Hesta makes sure your first brew works.</div>
        : odds < 100 && <div className="text-white/75">On a miss · {onMiss}</div>}
    </div>
  );
}
