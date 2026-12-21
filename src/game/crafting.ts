import { ITEM_DB } from "../data/items";

export function craftPlan(recipe: { id: string; ingredients: Record<string, number> }) {
  if (recipe.id === "healing_fizzpop") {
    return {
      dc: 8,
      onMiss: "The brew settles into a Bubbleburst Tonic instead.",
      spentOnMiss: recipe.ingredients,
      fallback: "bubbleburst_tonic",
    };
  }
  const ingredient = Object.keys(recipe.ingredients)[0];
  return {
    dc: recipe.id === "trail_snack" ? 7 : 6,
    onMiss: `Keep one ${ITEM_DB[ingredient].name}.`,
    spentOnMiss: { [ingredient]: 1 },
    fallback: null,
  };
}
