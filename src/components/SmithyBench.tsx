import { rollWithDice } from "./SkillDice";
import { useRef, useState } from "react";
import { ITEM_DB } from "../data/items";
import { EQUIPMENT_MATERIALS, EQUIPMENT_RECIPES, MODIFICATION_SLOTS, type EquipmentRecipeId, type MaterialId, type ModifiableSlot } from "../data/equipmentCrafting";
import { performSmithyJob, previewSmithyJob, syncGear, type CraftingPlayer, type GearCopy, type SmithyJob } from "../game/equipmentCrafting";
import { ItemIcon } from "./ui";
import { FittingIcon } from "./FittingIcon";
import { getBuyPrice } from "../game/inventory";
import "./smithy.css";

const categories = Object.keys(MODIFICATION_SLOTS) as ModifiableSlot[];
const names = { weapon: "Weapon", armor: "Armor", helm: "Helmet", cloak: "Cloak" };
const slots = { grip: "Grip", bladeOrHead: "Blade / head", plating: "Plating", lining: "Lining",
  reinforcement: "Reinforcement", padding: "Padding", fabric: "Fabric", clasp: "Clasp" };

export function SmithyBench({ player, onChange }: { player: CraftingPlayer; onChange: (p: CraftingPlayer) => void }) {
  const gear = syncGear(player);
  const [category, setCategory] = useState<ModifiableSlot>("weapon");
  const [choices, setChoices] = useState<Partial<Record<ModifiableSlot, number>>>({});
  const [index, setIndex] = useState(0);
  const [selectedRecipe, setSelectedRecipe] = useState<EquipmentRecipeId>();
  const [useTusker, setUseTusker] = useState(false);
  function chooseRecipe(id?: EquipmentRecipeId) {
    setSelectedRecipe(id);
    setUseTusker(false);
    setFeedback("");
  }
  const [feedback, setFeedback] = useState("");
  const [method, setMethod] = useState<SmithyJob["method"]>("personal");
  const picker = useRef<HTMLDialogElement>(null);
  const confirm = useRef<HTMLDialogElement>(null);
  const supplies = useRef<HTMLDialogElement>(null);
  const copies = (key: ModifiableSlot) => gear.copies.filter(c => ITEM_DB[c.itemId].slot === key)
    .sort((a,b) => Number(b.id === gear.worn[key]) - Number(a.id === gear.worn[key]));
  const selected = (key: ModifiableSlot) => copies(key).find(c => c.id === choices[key]) ?? copies(key)[0];
  const options = copies(category);
  const current = selected(category);
  const item = current && ITEM_DB[current.itemId];
  const slot = MODIFICATION_SLOTS[category][index];
  const fitted = current?.fittings[slot];
  const learned = gear.learned.filter(id => EQUIPMENT_RECIPES[id].slot === slot);
  const recipe = fitted?.recipe ?? (learned.includes(selectedRecipe) ? selectedRecipe : learned[0]);
  const plan = EQUIPMENT_RECIPES[recipe];
  const location = (c: GearCopy) => {
    if (c.id === gear.worn[category]) return "Equipped";
    const same = options.filter(x => x.itemId === c.itemId && x.id !== gear.worn[category]);
    return same.length > 1 ? "In pack · " + (same.indexOf(c) + 1) : "In pack";
  };
  const job = (method: SmithyJob["method"]): SmithyJob => ({
    copyId: current.id, action: fitted ? "salvage" : "fit", recipe, method, useTusker,
  });
  const self = current && plan && previewSmithyJob(player, job("personal"));
  const paid = current && plan && previewSmithyJob(player, job("smith"));
  const materials = Object.entries(self?.materials ?? {}) as [MaterialId, number][];
  const firstCommon = materials.find(([id]) => !EQUIPMENT_MATERIALS[id].rare)?.[0];
  const missing = fitted ? [] : materials.map(([id,n]) => ({
    id, count: n - (player.inventory[id] || 0),
  })).filter(m => m.count > 0);
  const purchasable = (id: MaterialId) => !EQUIPMENT_MATERIALS[id].rare && getBuyPrice(id) > 0;
  const price = missing.every(m => purchasable(m.id))
    ? missing.reduce((sum,m) => sum + m.count * getBuyPrice(m.id), 0) : 0;
  function buyMissing() {
    if (!price || player.gold < price) return;
    const inventory = {...player.inventory};
    for (const {id,count} of missing) inventory[id] = (inventory[id] || 0) + count;
    supplies.current.close();
    onChange({...player, inventory, gold:player.gold - price});
    setFeedback("Bought the missing ingredients for " + price + " gold.");
  }
  const freeRemoval = fitted && !materials.length;
  const verb = freeRemoval ? "Remove" : fitted ? "Salvage" : "Fit";
  const risk = fitted
    ? "Salvage removes this fitting. Keep rare materials. Recover half of each common material (rounded down), all on an exceptional roll, or none on a miss."
    : (firstCommon ? "A miss costs 1 × " + EQUIPMENT_MATERIALS[firstCommon].name + "." : "A miss costs no materials.") +
      " An exceptional roll returns all ingredients.";
  function perform() {
    const result = performSmithyJob(player, job(method), rollWithDice);
    confirm.current.close();
    if (!("outcome" in result)) return setFeedback(result.error);
    const { check, outcome, materialChanges } = result;
    const roll = check ? "Craft " + check.roll + " + " + check.bonus + " = " + check.total + " · " + outcome + ". " : "";
    const changes = Object.entries(materialChanges).map(([id,n]) => (n > 0 ? "+" : "") + n + " " + ITEM_DB[id].name);
    const action = fitted ? " removed from " : outcome === "miss" ? " could not be fitted to " : " fitted to ";
    setUseTusker(false);
    setFeedback(roll + plan.name + action + item.name + ". " + changes.join(", "));
    onChange(result.player);
  }

  return <div className="bench" role="tabpanel" aria-label="Enhance">
    <div className="bench-types">{categories.map(key => {
      const c = selected(key);
      return <button key={key} aria-pressed={key === category}
        onClick={() => { setCategory(key); setIndex(0); chooseRecipe(); }}>
        {c && <ItemIcon item={ITEM_DB[c.itemId]} size="sm" />}
        <span>{names[key]}<small>{c ? Object.keys(c.fittings).length + " of 2 slots filled" : "None owned"}</small></span>
      </button>;
    })}</div>
    {feedback && <p role="status" className="bench-result">{feedback}</p>}
    {!current ? <p>No {names[category].toLowerCase()} equipped or in your pack.</p> :
    <div className="bench-layout">
      <aside>
        <button className="bench-portrait" aria-haspopup="dialog" aria-label={"Change item, " + item.name}
          onClick={() => picker.current.showModal()}>
          <span className="bench-change">Change item ›</span>
          <ItemIcon item={item} className="bench-art" />
          <span><small>{location(current)} · {names[category]}</small>
            <strong>{item.name}</strong>
            {Object.entries(item.bonuses ?? {}).map(([key,n]) => key + " +" + n).join(" · ")}
          </span>
        </button>
        <div className="bench-slots">{MODIFICATION_SLOTS[category].map((s,i) => {
          const mod = current.fittings[s];
          return <button key={s} aria-pressed={index === i} onClick={() => {setIndex(i); chooseRecipe();}}>
            {mod ? <FittingIcon recipe={mod.recipe} /> : <span className="bench-plus">+</span>}
            <span><small>{slots[s]}</small>{mod ? EQUIPMENT_RECIPES[mod.recipe].name : "Empty slot"}</span>
          </button>;
        })}</div>
      </aside>
      <section>
        <small>{slots[slot]} · {fitted ? "Installed" : "Learned recipes"}</small>
        {!plan ? <p>You haven’t learned a recipe for this slot yet.</p> : <>
          {!fitted && learned.length > 1 ? <div className="bench-recipes" role="group" aria-label="Learned recipes">
            {learned.map(id => <button key={id} aria-pressed={recipe === id}
              onClick={() => chooseRecipe(id)}><FittingIcon recipe={id} size={28} />{EQUIPMENT_RECIPES[id].name}</button>)}
          </div> : <h3><FittingIcon recipe={recipe} size={42} /> {plan.name}</h3>}
          <p>{plan.description}</p>
          {fitted && learned.length > 1 && <p>Salvage this fitting to use a different recipe in this slot.</p>}
          {!fitted && !!plan.ingredients.boar_bristles && player.inventory.tusker_bristles > 0 &&
            <label className="bench-substitute">
              <input type="checkbox" checked={useTusker} onChange={event => setUseTusker(event.target.checked)} />
              Use Rainroot Tusker Bristles instead of one boar bundle (+1 on this Craft roll)
            </label>}
          <small>{fitted ? "Available to recover" : "Ingredients"} </small>
          {materials.length === 0 && <p>No materials were spent on this fitting.</p>}
          {materials.map(([id,n]) => <div className="bench-material" key={id}>
            <ItemIcon item={ITEM_DB[id]} size="sm" />{ITEM_DB[id].name}
            <b className={missing.some(m => m.id === id) ? "bench-short" : ""}>{fitted ? "× " + n : (player.inventory[id] || 0) + " / " + n}</b>
          </div>)}
          {price > 0 && <button disabled={player.gold < price} onClick={() => supplies.current.showModal()}>
            Buy missing ingredients · {price}g {player.gold < price && "(not enough gold)"}
          </button>}
          {missing.some(m => !purchasable(m.id)) && <p className="bench-short">Gather the missing rare materials before fitting this recipe.</p>}
          <dialog ref={supplies} aria-label="Buy missing ingredients">
            <h3>Buy missing ingredients?</h3>
            {missing.map(({id,count}) => <p key={id}>{count} × {ITEM_DB[id].name} · {count * getBuyPrice(id)}g</p>)}
            <div className="bench-methods"><button onClick={() => supplies.current.close()}>Cancel</button>
              <button onClick={buyMissing}>Buy for {price}g</button></div>
          </dialog>
          {!freeRemoval && <p>{risk}</p>}
          <div className="bench-methods">{freeRemoval ?
            <button onClick={() => confirm.current.showModal()}>Remove for free</button> :
            (["personal","smith"] as const).map(m => {
            const personal = m === "personal", preview = personal ? self : paid;
            return <button key={m} disabled={!!preview.error}
              onClick={() => { setMethod(m); confirm.current.showModal(); }}>
              {personal ? (fitted ? "Salvage" : "Craft") + " myself" : "Ask the smith · " + paid.fee + "g"}
              <small>{personal ? self.successChance + "% success · DC " + self.dc :
                paid.error || (fitted ? "Full recovery" : "Guaranteed fit")}</small>
            </button>;
          })}</div>
          <dialog ref={confirm} aria-label={verb + " " + plan.name}>
            <h3><FittingIcon recipe={recipe} size={48} /> {verb} {plan.name}?</h3>
            <p>{location(current)} · {item.name}</p>
            <p>{freeRemoval ? "This frees the slot. All materials were returned when you fitted it." :
              method === "personal" ? "Roll 2d6 + Craft. " + risk :
              "Pay " + paid.fee + " gold for " + (fitted ? "full recovery of spent materials." : "a guaranteed fit using your ingredients.")}</p>
            <div className="bench-methods"><button onClick={() => confirm.current.close()}>Cancel</button>
              <button onClick={perform}>{verb} {plan.name}</button></div>
          </dialog>
        </>}
      </section>
      <dialog ref={picker} aria-label="Choose an item">
        <h3>Choose {category === "armor" ? "armor" : "a " + names[category].toLowerCase()}</h3>
        <p>Working on an item in your pack leaves it there.</p>
        {options.map(c => <button key={c.id} aria-pressed={current.id === c.id} onClick={() => {
          picker.current.close();
          if (current.id === c.id) return;
          setChoices({...choices, [category]: c.id}); setIndex(0); chooseRecipe();
        }}>
          <ItemIcon item={ITEM_DB[c.itemId]} />
          <span><small>{location(c)}</small>{ITEM_DB[c.itemId].name}
            <small>{Object.values(c.fittings).map(f =>
              <span className="block" key={f.recipe}><FittingIcon recipe={f.recipe} size={24} /> {EQUIPMENT_RECIPES[f.recipe].name}</span>)}
              {!Object.keys(c.fittings).length && "2 empty slots"}</small>
          </span>{current.id === c.id && <b>✓</b>}
        </button>)}
        <button onClick={() => picker.current.close()}>Cancel</button>
      </dialog>
    </div>}
  </div>;
}
