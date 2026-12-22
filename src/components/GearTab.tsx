import { Backpack, FlaskConical, Gem, HardHat, Shield, Shirt, Sword, Wind } from "lucide-react";
import { ITEM_DB, BATTLE_CONSUMABLES } from "../data/items";
import { inventoryGearRows } from "../game/equipmentCrafting";
import { itemHeal } from "../game/equipmentEffects";
import { getItemHighlights, itemFitsSlot } from "../game/inventory";
import { CopyIcons } from "./FittingIcon";
import { HeroArtwork } from "./HeroArtwork";
import { ItemIcon } from "./ui";
import "./gear.css";

const slots = [
  ["weapon", "Weapon", Sword], ["helm", "Helm", HardHat],
  ["armor", "Armor", Shield], ["cloak", "Cloak", Wind],
  ["trinket1", "Trinket 1", Gem], ["trinket2", "Trinket 2", Gem],
  ["slot1", "Slot 1", FlaskConical], ["slot2", "Slot 2", FlaskConical],
] as const;

export default function GearTab({
  player, tab, setTab, equipmentFocusSlot, setEquipmentFocusSlot, pouchFocusSlot, setPouchFocusSlot,
  equipItemToSlot, unequipSlot, assign, clear,
}) {
  const pouch = tab === "pouch";
  const focus = pouch ? pouchFocusSlot : equipmentFocusSlot;
  const current = (pouch ? player.battlePouch : player.equipment)?.[focus];
  const entries = Object.entries(player.inventory) as [string, number][];
  const gear = inventoryGearRows(player, entries);
  const options = gear
    .filter(({id,count}) => count > 0 && itemFitsSlot(ITEM_DB[id],focus))
    .sort((a,b) => Number(b.id===current && b.equipped>0) - Number(a.id===current && a.equipped>0));
  const supplies = entries.filter(([id,n]) => n > 0 && BATTLE_CONSUMABLES[id]);
  const choiceCount = pouch ? supplies.length : options.length;
  const selected = slots.find(([slot])=>slot === focus);
  const EmptyIcon = selected?.[2] ?? Shirt;

  function slotButton([slot,label,Icon]:typeof slots[number]) {
    const quick = slot.startsWith("slot");
    const id = (quick ? player.battlePouch : player.equipment)?.[slot];
    const item = ITEM_DB[id];
    return <button type="button" key={slot} data-slot={slot} aria-pressed={slot===focus}
      onClick={()=>{
        if (quick) setPouchFocusSlot(slot);
        else setEquipmentFocusSlot(slot);
        setTab(quick ? "pouch" : "equipment");
      }}>
      <span aria-hidden="true">{item ? <ItemIcon item={item}/> : <Icon/>}</span>
      <span><small>{label}</small>
        {item ? <b>{item.name}{quick && " ×"+(player.inventory[id] || 0)}</b> : <em>Empty</em>}
        {item && !quick && <CopyIcons player={player} copyId={player.equipmentCrafting?.worn?.[slot]}/>}
      </span>
    </button>;
  }

  return <div className={"gear-board "+(pouch?"show-pouch":"show-gear")}>
    <aside className="gear-art">
      {pouch ? <img className="gear-bag" src={new URL("../../assets/icons/ui/battle-pouch-v01.webp",import.meta.url).href} alt=""/>
        : <HeroArtwork player={player} variant="full" decorative/>}
      <div>
        <h3>{pouch ? "Battle Pouch" : player.name}</h3>
        {pouch ? <p>Choose two kinds of supplies to use in combat. Each slot draws from your pack.</p> :
          <p>Level {player.level} · {player.hp}/{player.maxHp} HP</p>}
      </div>
    </aside>
    <div className="gear-slots">
      <section className="gear-worn">
        <h3>Currently Equipped</h3>
        <div>{slots.slice(0,6).map(slotButton)}</div>
      </section>
      <section className="gear-quick">
        <h3>Battle Pouch</h3>
        <div>{slots.slice(6).map(slotButton)}</div>
      </section>
    </div>
    <section className="gear-options" aria-label="Item choices" key={focus}>
      <header><div><small>{pouch?"Healing supplies":"Equipment"} · {choiceCount} {choiceCount===1?"option":"options"}</small><h3>Options for {selected?.[1]}</h3></div>
        <button disabled={!current} onClick={()=>pouch?clear(focus):unequipSlot(focus)}>{pouch?"Clear Slot":"Remove"}</button>
      </header>
      <div className="gear-list" key={current}>
        {pouch ? supplies.map(([id,count])=>{
          const supply = BATTLE_CONSUMABLES[id];
          const other = player.battlePouch?.[focus==="slot1"?"slot2":"slot1"]===id;
          return <article key={id} className="gear-dose" data-current={current===id}>
            <ItemIcon item={ITEM_DB[id]} size="lg"/>
            <div><h4>{supply.name} ×{count}</h4>
              <strong>Restores {itemHeal(player,supply.heal)} HP</strong>
              <p>{supply.description}</p>
            </div>
            <button disabled={current===id} onClick={()=>assign(focus,id)}>
              {current===id?"Equipped":other?"Move here":"Assign"}
            </button>
          </article>;
        }) : options.map(({id, count, copyId, label, equipped})=>{
          const item = ITEM_DB[id];
          const already = current === id && equipped > 0;
          const free = count - equipped;
          return <article key={copyId ?? id} data-gear-copy={copyId} data-current={already}>
            <div className="gear-item">
              <ItemIcon item={item} size="lg"/>
              <div><small>{item.rarity}</small><h4>{item.name}</h4></div>
              <button disabled={already || free<=0} onClick={()=>equipItemToSlot(id,focus,copyId)}>
                {already?"Equipped":free<=0?"In use":current?"Replace":"Equip"}
              </button>
            </div>
            {label && <div className="gear-fittings"><CopyIcons player={player} copyId={copyId}/> {label}</div>}
            <p>{item.description}</p>
            {getItemHighlights(item,player,focus).filter(line=>!line.startsWith("Rarity:")).map(line=>
              <div className="gear-effect" key={line}>{line}</div>)}
            {count>1 && <p>Owned: {count} · Free copies: {free}</p>}
          </article>;
        })}
        {!choiceCount && <div className="gear-empty">
          {pouch ? <Backpack/> : <EmptyIcon/>}
          <h4>{pouch?"No healing supplies in your pack":"Nothing fits this slot yet"}</h4>
          <p>{pouch?"Brew a tonic at the Potion Shed or look for provisions at a shop.":"Check the shops along the road or look through the spoils after a fight."}</p>
          {pouch && <button onClick={()=>setTab("crafting")}>View recipes</button>}
        </div>}
      </div>
    </section>
  </div>;
}
