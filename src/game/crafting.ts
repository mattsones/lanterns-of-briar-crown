import { ITEM_DB } from "../data/items";

export function craftPlan(recipe: { id: string; ingredients: Record<string, number> }) {
  if (recipe.id === "healing_fizzpop") {
    return {
      dc: 7,
      onMiss: "The brew settles into a Bubbleburst Tonic instead.",
      spentOnMiss: recipe.ingredients,
      fallback: "bubbleburst_tonic",
    };
  }
  const ingredient = Object.keys(recipe.ingredients)[0];
  return {
    dc: 6,
    onMiss: `Keep one ${ITEM_DB[ingredient].name}.`,
    spentOnMiss: { [ingredient]: 1 },
    fallback: null,
  };
}
