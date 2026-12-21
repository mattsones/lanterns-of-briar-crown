import { ITEM_DB } from "../data/items";
import { ItemIcon } from "./ui";
import "./victory.css";

type Receipt = {
  hero: string;
  xp: number;
  ally: string;
  allyXp: number;
  gold: number;
  items: { id: string; qty: number }[];
};

export function VictoryRewards({ receipt, compact = false }: { receipt: Receipt; compact?: boolean }) {
  const { hero, xp, ally, allyXp, gold, items } = receipt;
  if (!xp && !gold && !allyXp && !items.length) return null;
  return <section data-testid="victory-rewards" aria-label="Victory rewards" className={compact ? "rewards compact" : "rewards"}>
    <div className="rewards-gains">
      {gold > 0 && <strong className="text-amber-200">+{gold} gold</strong>}
      {xp > 0 && <strong>{hero} +{xp} XP</strong>}
      {allyXp > 0 && <strong data-testid="ally-xp">{ally} +{allyXp} XP</strong>}
    </div>
    {items.length > 0 && !compact && <small>Added to your pack</small>}
    <div className="rewards-items">
      {items.map(({id, qty}) => {
        const item = ITEM_DB[id];
        const detail = item.effectText?.replace(/^Use: Restore /, "Restores ") ||
          (item.type === "ingredient" ? "Crafting material" : item.type === "story" ? "Story item" : item.rarity);
        return <div key={id} className="rewards-row" data-reward-item={id}>
          <ItemIcon item={item} size="sm" />
          <div><b>{item.name}</b>{!compact && <p>{detail}</p>}</div>
          <strong>× {qty}</strong>
        </div>;
      })}
    </div>
  </section>;
}
