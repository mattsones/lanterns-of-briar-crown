import { useLayoutEffect, useRef, useState } from "react";
import { BATTLE_CONSUMABLES, ITEM_DB } from "../data/items";
import { EQUIPMENT_RECIPES } from "../data/equipmentCrafting";
import { SKILL_DB } from "../data/skills";
import { inventoryGearRows } from "../game/equipmentCrafting";
import { skillEffect } from "../game/inventory";
import { itemHeal } from "../game/equipmentEffects";
import { getSkillNotation, weaponFormula } from "../game/skills";
import { getDerivedStats, formatBonuses, syncEquipmentHp } from "../game/stats";
import { FittingIcon } from "./FittingIcon";
import { ItemIcon } from "./ui";
import "./inventory.css";

const categories = ["All","Equipment","Healing","Materials","Story"];
const pouchSlots = ["slot1","slot2"];

export function InventoryTab({sections,player,companion,equipItem,setTab,setEquipmentFocusSlot,useFieldItem,assignBattlePouchItem}) {
  const [category,setCategory] = useState("All");
  const [query,setQuery] = useState("");
  const [selected,setSelected] = useState("");
  const [message,setMessage] = useState("");
  const list = useRef<HTMLDivElement>(null);
  const detail = useRef<HTMLElement>(null);
  const restoreFocus = useRef(false);
  const pouch = player.battlePouch || {};
  const rows = inventoryGearRows(player,[...sections.equipment,...sections.consumables,...sections.other])
    .filter(row=>ITEM_DB[row.id]).map(row=>{
      const item = ITEM_DB[row.id];
      const kind = item.slot ? "Equipment" : BATTLE_CONSUMABLES[row.id] ? "Healing" : item.type==="story" ? "Story" : "Materials";
      const slot = pouchSlots.findIndex(s=>pouch[s]===row.id);
      const status = item.slot ? (row.equipped ? "Equipped" : "In pack") :
        kind==="Healing" ? (slot>=0 ? "Pouch "+(slot+1)+" · " : "")+"+"+itemHeal(player,BATTLE_CONSUMABLES[row.id].heal)+" HP" :
        kind==="Story" ? "Story item" : "Crafting material";
      return {...row,item,kind,status,key:row.id+"-"+(row.label?row.copyId:"")};
    });
  const visible = rows.filter(row=>(category==="All"||row.kind===category) &&
    [row.item.name,row.status,row.label,...(row.item.skills||[]).map(id=>SKILL_DB[id]?.name)]
      .join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  const current = visible.find(row=>row.key===selected) || visible[0];
  const item = current?.item;
  const heal = current && BATTLE_CONSUMABLES[current.id];
  const canEquip = current && current.count>current.equipped;
  const slot = item?.slot?.startsWith("trinket") ?
    (!player.equipment.trinket1 ? "trinket1" : !player.equipment.trinket2 ? "trinket2" : "trinket1") : item?.slot;
  const worn = slot && ITEM_DB[player.equipment[slot]];
  const projected = slot && canEquip ? syncEquipmentHp({...player,equipment:{...player.equipment,[slot]:current.id}}) : player;
  const stats = getDerivedStats(projected);
  const fittings = player.equipmentCrafting?.copies?.find(copy=>copy.id===current?.copyId)?.fittings;
  useLayoutEffect(()=>{
    if(detail.current) detail.current.scrollTop=0;
  },[current?.key]);
  useLayoutEffect(()=>{
    if(!restoreFocus.current) return;
    restoreFocus.current=false;
    if(document.activeElement===document.body || document.activeElement?.matches(":disabled"))
      (list.current?.querySelector<HTMLElement>('[aria-pressed=true]') || list.current)?.focus({preventScroll:true});
  });
  function filter(kind,text) {
    setCategory(kind); setQuery(text); setSelected(""); setMessage("");
    if(list.current) list.current.scrollTop=0;
  }
  function use(target:"hero"|"companion") {
    const who = target==="hero" ? player : companion;
    const gain = Math.min(who.maxHp-who.hp,itemHeal(player,heal.heal));
    restoreFocus.current=true;
    useFieldItem(current.id,target);
    setMessage(who.name+" recovered "+gain+" HP.");
    if(current.count===1) {
      const index=visible.indexOf(current);
      setSelected((visible[index+1]||visible[index-1])?.key || "");
    }
  }
  return <div className="pack">
    <div className="pack-tools">
      <div className="pack-filters" role="group" aria-label="Inventory categories">
        {categories.map(c=><button key={c} aria-label={"Filter by "+c} aria-pressed={category===c} onClick={()=>filter(c,"")}>
          {c} <span aria-hidden="true">{rows.filter(r=>c==="All"||r.kind===c).length}</span>
        </button>)}
      </div>
      <input type="search" aria-label="Search inventory" placeholder="Search inventory" value={query}
        onChange={e=>filter(category,e.target.value)}/>
    </div>
    <div className="pack-layout">
      <div className="pack-list" tabIndex={-1} data-testid="inventory-grid" ref={list}>
        {visible.map(r=><button key={r.key} data-testid="inventory-item-card" data-gear-copy={r.copyId}
          aria-pressed={r===current} onClick={()=>{setSelected(r.key);setMessage("")}}>
          <ItemIcon item={r.item}/>
          <span>{r.item.name}<span className={r.equipped?"pack-worn":""}>{r.status}{r.label && " · "+r.label}</span></span>
          {(!r.item.slot||r.count>1)&&<b>×{r.count}</b>}
        </button>)}
        {!visible.length && <p>{query?"No matching items.":"Nothing here yet."}</p>}
      </div>
      <aside className="pack-detail" aria-label="Selected item" ref={detail}>
        {current && <>
          <div className="pack-title"><ItemIcon size="lg" item={item}/>
            <div><small>{item.rarity} · {item.slot?.replace(/\d$/,"")||current.kind}</small>
              <h3>{item.name}</h3><div className="pack-gold">{current.status}{!item.slot && " · "+current.count+" owned"}</div>
            </div>
          </div>
          <p>{item.description}</p>
          {item.bonuses && <div className="pack-worn">{formatBonuses(item.bonuses)}</div>}
          {projected.maxHp !== player.maxHp && <div>HP if equipped · {projected.hp}/{projected.maxHp}</div>}
          {item.skills?.map(id=>{
            const skill=SKILL_DB[id];
            const scaling = item.slot==="weapon" && skill && weaponFormula(skill, stats);
            return skill && <section key={id}><small>{scaling ? "Weapon skill" : "Skill · "+skill.stats.join(" + ")}</small>
              <div><strong>{skill.name}</strong> · {getSkillNotation(skill,stats)}</div>
              {scaling && <div className="pack-formula">{scaling.formula}
                <span>{scaling.threshold}</span></div>}
              <p>{skillEffect(skill)}</p></section>;
          })}
          {Object.keys(fittings||{}).map(key=>{
            const recipe=fittings[key].recipe;
            return <div key={key} className="pack-line"><FittingIcon recipe={recipe}/><p>
              <strong>{EQUIPMENT_RECIPES[recipe].name}</strong> · {EQUIPMENT_RECIPES[recipe].description}</p></div>;
          })}
          {worn && !current.equipped && <section><small>Currently equipped</small>
            <div className="pack-line"><ItemIcon item={worn} size="sm"/><div>{worn.name}<p>{formatBonuses(worn.bonuses)}</p>
              {worn.skills?.map(id=>SKILL_DB[id] && <p key={id}>{SKILL_DB[id].name} · {getSkillNotation(SKILL_DB[id],getDerivedStats(player))}
                {worn.slot==="weapon" && <span className="block pack-worn">{weaponFormula(SKILL_DB[id],getDerivedStats(player)).formula}</span>}</p>)}
              {rows.find(row=>row.id===worn.id && row.equipped)?.label}</div></div>
          </section>}
          {heal && <section><small>Party health</small><p>{player.name} {player.hp}/{player.maxHp}
            {companion.recruited && " · "+companion.name+" "+companion.hp+"/"+companion.maxHp}</p></section>}
          {item.slot && <div className="pack-actions">
            <button disabled={!canEquip} onClick={()=>{restoreFocus.current=true;equipItem(current.id,current.copyId);setMessage(item.name+" equipped.");}}>Equip</button>
            <button onClick={()=>{setEquipmentFocusSlot(item.slot.startsWith("trinket")?"trinket1":item.slot);setTab("equipment")}}>Manage</button>
          </div>}
          {heal && <>
            <div className="pack-actions">
              <button disabled={player.hp>=player.maxHp} aria-label={"Use "+item.name+" on "+player.name} onClick={()=>use("hero")}>Use on {player.name}</button>
              {heal.allyTarget && companion.recruited && <button disabled={companion.hp>=companion.maxHp}
                aria-label={"Give "+item.name+" to "+companion.name} onClick={()=>use("companion")}>Give to {companion.name}</button>}
            </div>
            <section><small>Battle pouch · Select a slot to replace</small>
              <div className="pack-actions">{pouchSlots.map((s,i)=><button key={s} disabled={pouch[s]===current.id}
                onClick={()=>{restoreFocus.current=true;assignBattlePouchItem(s,current.id);setMessage(item.name+" assigned to slot "+(i+1)+".");}}>
                {i+1} · {ITEM_DB[pouch[s]]?.name || "Empty"}</button>)}</div>
            </section>
          </>}
        </>}
        <div role="status" className="pack-worn">{message}</div>
      </aside>
    </div>
  </div>;
}
