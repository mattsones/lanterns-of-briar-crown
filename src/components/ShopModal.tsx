import { useModalAccessibility } from "./useModalAccessibility";
import { useState } from "react";
import { ITEM_DB } from "../data/items";
import { SKILL_DB } from "../data/skills";
import { getDialoguePortrait } from "../data/portraits";
import { inventoryGearRows, learnSmithyRecipes } from "../game/equipmentCrafting";
import { getBuyPrice, getSellPrice, skillEffect } from "../game/inventory";
import { getSkillNotation } from "../game/skills";
import { formatBonuses, getDerivedStats, syncEquipmentHp } from "../game/stats";
import { CopyIcons } from "./FittingIcon";
import { SmithyBench } from "./SmithyBench";
import { Button, ItemIcon } from "./ui";
import "./shop.css";

function ShopkeeperPortrait({ shopMode, flags }) {
  const portraitName =
    shopMode === "smith"
      ? "Smith Orin"
      : shopMode === "gatewright"
        ? "Tasmine Rootbrace"
      : shopMode === "market"
        ? flags?.adaSealLessonComplete
          ? "Ada Willowmarket No Lens"
          : "Ada Willowmarket"
        : null;
  const portrait = portraitName ? getDialoguePortrait(portraitName) : null;
  const fallback =
    shopMode === "smith"
      ? "O"
      : shopMode === "gatewright"
        ? "T"
        : shopMode === "market"
          ? "A"
          : shopMode === "brambleSmith"
            ? "⚒️"
            : "🧺";
  return (
    <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-black/20 text-3xl">
      <span aria-hidden="true">{fallback}</span>
      {portrait ? <img
          src={portrait.src}
          alt={portrait.alt}
          className="absolute inset-0 h-full w-full object-cover object-top"
          onError={(event) => {
            event.currentTarget.style.display = "none";
          }}
        /> : null}
    </div>
  );
}

const lowerGateForge = new URL("../../assets/scenes/lower-gate-smithy-scene-v01.webp", import.meta.url).href;
const shopLocations = { smith: "Hearthhollow", brambleSmith: "Bramblecross", gatewright: "Westroot · Lower Gate", rootmarket: "Westroot", market: "Bramblecross" };


type Tab = "buy" | "sell" | "enhance";

function Skills({item, stats}) {
  return item.skills?.map(id => {
    const skill = SKILL_DB[id];
    return skill && <div className="trade-skill" key={id}>
      <div><strong>{skill.name}</strong><b>{getSkillNotation(skill, stats)}</b></div>
      <p>{skillEffect(skill)}</p>
    </div>;
  });
}

function Comparison({player, item, equipped}) {
  const slot = item.slot;
  const worn = !equipped && slot && ITEM_DB[player.equipment[slot]];
  const projected = slot ? syncEquipmentHp({...player,equipment:{...player.equipment,[slot]:item.id}}) : player;
  const before = getDerivedStats(player);
  const after = getDerivedStats(projected);
  const stats = [...new Set([...Object.keys(item.bonuses || {}), ...Object.keys(worn?.bonuses || {})])];
  const changes = stats.map(stat => ({stat, from: before[stat], to: after[stat]}));
  if (player.maxHp !== projected.maxHp) changes.push({stat:"Max HP", from:player.maxHp, to:projected.maxHp});

  return <>
    <div className="trade-lead">
      <ItemIcon item={item} size="lg"/>
      <div>
        <small>{item.rarity} · {item.slot?.replace(/\d$/, "") || item.type} · {player.inventory[item.id] || 0} owned</small>
        <h2>{item.name}</h2>
        <p>{item.description}</p>
      </div>
    </div>
    {equipped && item.bonuses ? <section><small>Equipped bonuses</small>{formatBonuses(item.bonuses)}</section>
      : changes.length > 0 && <section>
        <small>{worn ? "Compared with "+worn.name : "If equipped"}</small>
        <div className="trade-changes">{changes.map(({stat,from,to})=>
          <div key={stat}>{stat}<b className={to > from ? "text-emerald-200" : to < from ? "text-amber-200" : ""}>{from} → {to}</b></div>
        )}</div>
      </section>}
    {item.effectText && <section>{item.effectText}</section>}
    {item.skills?.length > 0 && <section>
      <small>{slot === "weapon" ? "Weapon skill" : "Skill"}</small>
      <Skills item={item} stats={after}/>
    </section>}
    {worn && worn.skills?.length > 0 && <div className="trade-worn">
      <ItemIcon item={worn}/>
      <div><small>Currently equipped · {worn.name}</small><Skills item={worn} stats={before}/></div>
    </div>}
  </>;
}

export function ShopModal({backdrop, shop, updateShopPlayer, player, close, buyItem, sellItem, unequipItemForSale, shopMode, flags}) {
  const modalRef = useModalAccessibility(close);
  const [tab,setTab] = useState<Tab>("buy");
  const [selection,select] = useState<string|number>("");
  const [feedback,announce] = useState("");
  const hasBench = shopMode === "brambleSmith" || shopMode === "gatewright";
  const bench = tab === "enhance";
  const selling = tab === "sell";
  const starter = shopMode === "smith" && flags.elderGavePurse && !flags.smithStarterDiscountUsed;
  const market = shopMode === "market" && flags.marketDiscount;
  const price = (id:string) => selling ? getSellPrice(id)
    : Math.max(1, getBuyPrice(id) - (starter && ITEM_DB[id].slot ? 4 : market ? 2 : 0));
  const entries = (Object.entries(player.inventory) as [string,number][]).filter(
    ([id,count]) => count > 0 && ITEM_DB[id] && ITEM_DB[id].type !== "story"
  );
  const rows: ReturnType<typeof inventoryGearRows> = selling ? inventoryGearRows(player,entries)
    : shop.inventory.map(id => ({id, count:player.inventory[id]||0, equipped:0, modified:false, label:""}));
  const current = rows.find(row => (row.copyId ?? row.id) === selection) ?? rows[0];
  const item = current && ITEM_DB[current.id];
  const cost = current ? price(current.id) : 0;
  const remove = selling && current && current.equipped === current.count;
  const remaining = player.gold + (selling ? cost : -cost);

  function trade() {
    if (!current || remaining < 0 || current.modified) return;
    const { id, copyId } = current;
    const count = player.inventory[id] || 0;
    if (remove) {
      unequipItemForSale(id);
      announce(item.name+" is unequipped and ready to sell.");
    } else if (selling) {
      sellItem(id,copyId);
      announce(`Sold ${item.name} for ${cost} gold. Remaining: ${count-1}.`);
    } else {
      buyItem(id);
      announce(`Purchased ${item.name} for ${cost} gold. Owned: ${count+1}.`);
    }
  }

  const tabs = <div role="tablist" aria-label="Shop actions" className={bench ? "mb-4 grid grid-cols-3 gap-2" : "trade-tabs"}>
    {(["buy","sell","enhance"] as Tab[]).filter(t => t!=="enhance" || hasBench).map(t =>
      <Button key={t} role="tab" aria-selected={tab===t} className={tab===t ? "border-amber-200/45 bg-amber-500/15 text-amber-50" : ""}
        onClick={()=>{
          if(t==="enhance") updateShopPlayer(current => learnSmithyRecipes(current, flags, shopMode));
          setTab(t); select(""); announce("");
        }}>{t[0].toUpperCase()+t.slice(1)}</Button>
    )}
  </div>;

  return <div ref={modalRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label={shop.title} data-testid="shop-modal" data-shop-mode={shopMode}
    style={{"--shop-art":"url("+(shopMode==="gatewright" ? lowerGateForge : backdrop)+")"} as React.CSSProperties}
    className="shop-scene fixed inset-0 z-30 overflow-y-auto p-4">
    <div className={bench ? "bench-shop mx-auto my-2 max-w-5xl p-3 sm:p-5 rounded-[2rem] border border-white/10 bg-slate-900" : "trade-shop"}>
      <div className="shop-banner flex items-center justify-between gap-4 mb-4">
        <div className="flex min-w-0 items-center gap-4">
          <ShopkeeperPortrait shopMode={shopMode} flags={flags}/>
          <div><small>{shopLocations[shopMode]}</small><div className="shop-name">{shop.title}</div></div>
        </div>
        <div className="ml-auto text-right shrink-0"><small>In your purse</small><div className="trade-gold">Gold: {player.gold}</div></div>
        <Button onClick={close}>Close</Button>
      </div>
      {bench ? <>{tabs}<SmithyBench player={player} onChange={next=>updateShopPlayer(()=>next)}/></> :
        <div className="trade-grid">
          <div className="trade-sidebar">
            {tabs}
            <div key={tab} role="tabpanel" aria-label={selling?"Sell":"Buy"} className="trade-stock">
              {rows.map(row=>{
                const {id, count, copyId, label, equipped, modified} = row;
                const product=ITEM_DB[id];
                return <button key={copyId??id} aria-pressed={current===row}
                  data-shop-buy-item={selling?undefined:id} data-shop-sell-item={selling?id:undefined} data-gear-copy={copyId}
                  onClick={()=>{select(copyId??id);announce("")}}>
                  <ItemIcon item={product}/>
                  <span>{product.name}
                    <span>{product.slot?.replace(/\d$/,"")||product.type}{count>0 && " · Owned ×"+count}
                      {!!equipped && (count>equipped ? " · "+(count-equipped)+" available" : " · Equipped")}
                    </span>
                    {label && <span><CopyIcons player={player} copyId={copyId}/> {label}</span>}
                  </span>
                  <b>{modified ? "Fitted" : price(id)+" g"}</b>
                </button>;
              })}
              {!rows.length && <p>Your pack has nothing to sell.</p>}
            </div>
            {!selling && (starter||market) && <p className="trade-discount">{starter ?
              "Orin takes 4 gold off your first piece of gear. The prices shown include his discount." :
              "Prices include your 2 gold market discount."}</p>}
          </div>
          <div className="trade-detail" aria-label="Selected item">
            {current && <div key={current.copyId??current.id} className="trade-body">
              <Comparison player={player} item={item} equipped={remove}/>
            </div>}
            {feedback && <div data-testid="shop-feedback" role="status" className="text-emerald-200">{feedback}</div>}
            {current && <div className="trade-action">
              {current.modified ? <p>Salvage modifications at a smithy before selling.</p> : <>
                <div>{remove ? "Equipped — you can remove it here before selling" :
                  remaining<0 ? "Short by "+(-remaining)+" gold" : <>{selling?"After sale":"After purchase"}<b>{remaining} gold</b></>}</div>
                <button data-testid="shop-transaction" disabled={remaining<0} onClick={trade}>
                  {remove?"Unequip here":(selling?"Sell":"Buy")+" • "+cost+"g"}
                </button>
              </>}
            </div>}
          </div>
        </div>}
    </div>
  </div>;
}
