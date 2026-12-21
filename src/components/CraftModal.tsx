import { useModalAccessibility } from "./useModalAccessibility";
import { useState } from "react";
import { ITEM_DB } from "../data/items";
import { RECIPE_DB, SILVER_FIZZPOP_RECIPES } from "../data/recipes";
import { canCraftRecipe } from "../game/inventory";
import { getDerivedStats } from "../game/stats";
import type { Player } from "../game/types";
import { ItemIcon } from "./ui";
import { RecipeDetails } from "./RecipeDetails";
import "./craftModal.css";

type Props = {
  player: Player;
  close: () => void;
  craftRecipe: (id: string) => string | void;
  context?: string;
  feedback?: string;
  firstSilver?: boolean;
};

export function CraftModal({ player, close, craftRecipe, context = "potionShed", feedback = "", firstSilver = false }: Props) {
  const modalRef = useModalAccessibility(close);
  const withHesta = context === "hestaCamp";
  const camp = context === "roadCamp";
  const recipes = Object.values(withHesta ? SILVER_FIZZPOP_RECIPES : RECIPE_DB);
  const [choice, setChoice] = useState(recipes[0].id);
  const [lastBrew, setLastBrew] = useState({ id: "", message: "" });
  const title = withHesta ? "Craft with Hesta" : camp ? "Camp Crafting" : "Potion Shed";
  const ingredientIds = [...new Set(recipes.flatMap(r => Object.keys(r.ingredients)))];
  const recipe = recipes.find(r => r.id === choice) ?? recipes[0];
  const item = ITEM_DB[recipe.resultId];
  const held = (id: string) => player.inventory[id] ?? 0;
  const attempts = Math.min(...Object.entries(recipe.ingredients).map(([id, n]) => Math.floor(held(id) / Number(n))));
  const result = !lastBrew.id ? feedback : lastBrew.id === recipe.id && (lastBrew.message || feedback);
  const action = recipe.id === "upgrade" ? "Upgrade Healing Fizzpop" : recipe.id === "trail_snack" ? "Make Trail Snack" : "Brew " + item.name;

  return (
    <div ref={modalRef} tabIndex={-1} className="brew-scene" data-place={context} role="dialog" aria-modal="true" aria-label={title}>
      <section className="brew-bench">
        <header>
          {withHesta
            ? <img src={new URL("../../assets/portraits/characters/hesta-brookward-v01.webp", import.meta.url).href} alt="" />
            : <ItemIcon item={ITEM_DB.moonmint} />}
          <div><small>{withHesta ? "High Trail" : camp ? "Lantern Road" : "Hearthhollow"}</small><h2>{title}</h2></div>
          <div className="brew-stat"><small>Your skill</small>Craft {getDerivedStats(player).Craft}</div>
          <button onClick={close}>Close</button>
        </header>
        <div className="brew-board">
          <aside>
            <small>Ingredients in your pack</small>
            <div className="brew-pack">
              {ingredientIds.map(id => (
                <div key={id}>
                  <ItemIcon item={ITEM_DB[id]} />
                  <span>{id === "bubblecap" ? "Bubblecap" : ITEM_DB[id].name}<b>× {held(id)}</b></span>
                </div>
              ))}
            </div>
            <small>Recipes</small>
            {recipes.map(r => {
              const product = ITEM_DB[r.resultId];
              const ready = canCraftRecipe(player, r);
              return (
                <button key={r.id} data-recipe-choice={r.id} aria-pressed={recipe.id === r.id} onClick={() => setChoice(r.id)}>
                  <ItemIcon item={product} />
                  <span>
                    <strong>{r.name}</strong>
                    <span>{product.effectText?.replace(/^Use: Restore /, "Restores ")}</span> · {held(r.resultId)} in pack
                  </span>
                  <b className={ready ? "text-emerald-200" : "text-amber-200"}>{ready ? "Ready" : "Missing"}</b>
                </button>
              );
            })}
          </aside>
          <article data-recipe-id={recipe.id}>
            <div className="brew-product">
              <ItemIcon item={item} />
              <div>
                <small>{item.effectText?.replace(/^Use: Restore /, "Restores ")} · {held(item.id)} in pack</small>
                <h3>{item.name}</h3>
                <p>{recipe.note}</p>
              </div>
            </div>
            <RecipeDetails player={player} recipe={recipe} firstSilver={firstSilver} bench />
            {result && <p role="status">{result}</p>}
            <footer>
              <div>Supplies for<strong>{attempts} attempt{attempts === 1 ? "" : "s"}</strong></div>
              <button disabled={!canCraftRecipe(player, recipe)}
                onClick={() => setLastBrew({ id: recipe.id, message: craftRecipe(recipe.id) || "" })}>
                {attempts ? action : "Missing ingredients"}
              </button>
            </footer>
          </article>
        </div>
      </section>
    </div>
  );
}
