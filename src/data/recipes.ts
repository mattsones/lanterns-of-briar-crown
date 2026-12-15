export const RECIPE_DB = {
  healing_fizzpop: { id: "healing_fizzpop", name: "Healing Fizzpop", resultId: "healing_fizzpop", resultQty: 1, ingredients: { moonmint: 1, bubblecap: 1 }, note: "Big heal, mint-green hair, excellent drama." },
  trail_snack: { id: "trail_snack", name: "Minty Trail Mix", resultId: "trail_snack", resultQty: 1, ingredients: { moonmint: 2 }, note: "A quick snack for the road." },
  bubbleburst_tonic: { id: "bubbleburst_tonic", name: "Bubbleburst Tonic", resultId: "bubbleburst_tonic", resultQty: 1, ingredients: { bubblecap: 2 }, note: "Small heal, huge fizz." },
};

export const SILVER_FIZZPOP_RECIPES = {
  direct: {
    id: "direct",
    name: "Brew Silver Fizzpop from scratch",
    note: "Steep Silverleaf in a fresh Moonmint and Bubblecap brew.",
    resultId: "silver_fizzpop",
    resultQty: 1,
    ingredients: { ...RECIPE_DB.healing_fizzpop.ingredients, silverleaf: 1 },
  },
  upgrade: {
    id: "upgrade",
    name: "Upgrade a Healing Fizzpop to Silver Fizzpop",
    note: "Steep Silverleaf in a bottle you already have.",
    resultId: "silver_fizzpop",
    resultQty: 1,
    ingredients: { healing_fizzpop: 1, silverleaf: 1 },
  },
};
export type SilverFizzpopRecipe = keyof typeof SILVER_FIZZPOP_RECIPES;
