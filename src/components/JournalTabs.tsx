import { useState } from "react";
import {
  Footprints,
  Check,
  MapPin,
  Landmark,
  ChevronRight,
} from "lucide-react";
import { HeroArtwork } from "./HeroArtwork";
import { FittingIcon } from "./FittingIcon";
import { getItemArtwork } from "../data/itemArtwork";
import { ITEM_DB, BATTLE_CONSUMABLES } from "../data/items";
import { HERO_GROWTH_OPTIONS } from "../data/character";
import { HERO_GROWTH_ARTWORK } from "../data/growthArtwork";
import { attributeHelp } from "../game/attributes";
import { RECIPE_DB } from "../data/recipes";
import { EQUIPMENT_RECIPES } from "../data/equipmentCrafting";
import { craftPlan } from "../game/crafting";
import { successPercent } from "../game/dice";

import { getDerivedStats } from "../game/stats";
import { SILVER_FIZZPOP_RECIPES } from "../data/recipes";
import { CHAPTER_5_CHECKS } from "../story/chapter5";
import "./journal.css";

const scenes = {
  hearthhollow: new URL(
    "../../assets/scenes/hearthhollow-evening-v01.webp",
    import.meta.url,
  ).href,
  bramblecross: new URL(
    "../../assets/scenes/bramblecross-welcome-v03.webp",
    import.meta.url,
  ).href,
  rootCellar: new URL(
    "../../assets/scenes/root-cellar-evidence-wall-scene-v01.webp",
    import.meta.url,
  ).href,
  westrootHub: new URL(
    "../../assets/scenes/westroot-arrival-scene-v01.webp",
    import.meta.url,
  ).href,
  underway: new URL(
    "../../assets/scenes/underway-posted-detour-scene-v01.webp",
    import.meta.url,
  ).href,
  listening: new URL(
    "../../assets/scenes/listening-mile-first-hood-scene-v01.webp",
    import.meta.url,
  ).href,
  relay: new URL(
    "../../assets/scenes/briar-relay-post-approach-scene-v01.webp",
    import.meta.url,
  ).href,
  briarhold: new URL(
    "../../assets/scenes/same-night-approach-v02.webp",
    import.meta.url,
  ).href,
  trail: new URL("../../assets/scenes/high-fir-trail-v02.webp", import.meta.url)
    .href,
};
function scene(region: string) {
  const key = region.startsWith("listening")
    ? "listening"
    : region.startsWith("underway") || region === "rootwaterBridge"
      ? "underway"
      : ["relayApproach", "briarRelayPost"].includes(region)
        ? "relay"
        : region;
  return scenes[key] || scenes.trail;
}
const portraits = {
  ada: new URL(
    "../../assets/portraits/characters/ada-willowmarket-portrait-no-lens-v02.webp",
    import.meta.url,
  ).href,
  "rootbread-promise": new URL(
    "../../assets/portraits/characters/auntie-lume-portrait-v03.webp",
    import.meta.url,
  ).href,
  "ada-seal": new URL(
    "../../assets/portraits/characters/ada-willowmarket-portrait-v02.webp",
    import.meta.url,
  ).href,
};
function itemPic(id: string) {
  const art = getItemArtwork(id);
  return art ? <img src={art.src} alt="" /> : <span>{ITEM_DB[id]?.icon}</span>;
}
export function CharacterWorkspace({
  player,
  questJournal: book,
  openQuests,
  ancestryLabel,
  raceTrait,
  heroXpTarget: target,
  derivedStats: stats,
}) {
  const [chosen, pick] = useState("Might");
  const sources = Object.values(player.equipment)
    .map((id) => ITEM_DB[String(id)])
    .filter((i) => i?.bonuses?.[chosen]);

  return (
    <div className="journal-view profile">
      <section className="hero">
        <HeroArtwork variant="full" player={player} decorative />
        <div>
          <small>
            Level {player.level} · {ancestryLabel}
          </small>
          <h2>{player.name}</h2>
          <p>{raceTrait}</p>
          <div className="meter">
            <b>Health</b>
            <span>
              {player.hp} / {player.maxHp}
            </span>
          </div>
          <progress value={player.hp} max={player.maxHp} />
          <div className="meter">
            <b>{target ? "Experience" : "Max-level XP"}</b>
            <span>
              {player.xp}
              {target ? " / " + target : ""}
            </span>
          </div>
          <progress value={player.xp} max={target || player.xp || 1} />{" "}
          <span className="checkpoint">
            Checkpoint · {player.checkpointLabel}
          </span>
        </div>
      </section>
      <div className="column">
        <div className="row">
          <h2>Attributes</h2>
          <span className="muted">Select an attribute to see its bonuses</span>
        </div>
        <div className="stats">
          {HERO_GROWTH_OPTIONS.map((pair) => (
            <section key={pair.id}>
              <div className="crest">
                <img src={HERO_GROWTH_ARTWORK[pair.artwork].src} alt="" />
                <small>{pair.name}</small>
              </div>
              {Object.keys(pair.bonuses).map((key) => (
                <button
                  key={key}
                  aria-pressed={chosen === key}
                  aria-label={key + " " + stats[key]}
                  onClick={() => pick(key)}
                >
                  {key}
                  <span>
                    {stats[key] > player.baseStats[key] && (
                      <em>+{stats[key] - player.baseStats[key]}</em>
                    )}
                    <b>{stats[key]}</b>
                  </span>
                </button>
              ))}
            </section>
          ))}
        </div>
        <section className="source" role="status">
          <div>
            <h3>{chosen}</h3>
            <p>{attributeHelp[chosen]}</p>
          </div>
          <div className="sum">
            <span>{player.baseStats[chosen]} base</span>
            {sources.map((i) => (
              <span key={i.id}>
                {itemPic(i.id)} +{i.bonuses[chosen]} {i.name}
              </span>
            ))}
            <b>= {stats[chosen]}</b>
          </div>
        </section>
        <button className="next" onClick={openQuests}>
          <Footprints />
          <div>
            <small>Current objective</small>
            <h3>{book.currentMain.title}</h3>
          </div>
          <ChevronRight />
        </button>
      </div>
    </div>
  );
}
export function QuestTab({ journal: book, area, region }) {
  const [filter, setFilter] = useState(() => {
    try {
      const stored = localStorage.getItem("briar.quests.filter");
      return stored === "Open" || stored === "Complete" || stored === "All"
        ? stored
        : localStorage.getItem("briar.quests.hideCompleted") === "true"
          ? "Open"
          : "All";
    } catch {
      return "All";
    }
  });
  function choose(f: string) {
    setFilter(f);
    try {
      localStorage.setItem("briar.quests.filter", f);
    } catch {
      /* Session only. */
    }
  }
  const labels = ["All", "Open", "Complete"];
  const items = book.sideQuests
    .slice()
    .sort(
      (a, b) =>
        Number(a.done) - Number(b.done) || Number(b.active) - Number(a.active),
    );
  const match = (q, f) => f === "All" || (f === "Complete") === !!q.done;
  return (
    <div className="journal-view quests">
      <section className="quest-objective">
        <div className="painting">
          <img src={scene(region)} alt="" />
          <span>
            <MapPin />
            {area}
          </span>
        </div>
        <div className="story">
          <small>Current objective</small>
          <h2>{book.currentMain.title}</h2>
          <p>{book.currentMain.detail}</p>
        </div>
      </section>
      <div className="column">
        <div className="row">
          <h2>Side quests</h2>
          <div className="filters">
            {labels.map((f) => (
              <button
                key={f}
                onClick={() => choose(f)}
                aria-pressed={filter === f}
              >
                {f} · {items.filter((q) => match(q, f)).length}
              </button>
            ))}
          </div>
        </div>
        <div className="list">
          {items
            .filter((q) => match(q, filter))
            .map((q) => (
              <section key={q.id} className="thread">
                <div className="token">
                  {portraits[q.id] ? (
                    <img alt="" src={portraits[q.id]} />
                  ) : q.id === "companion" ? (
                    <Landmark />
                  ) : q.id === "shrine" ? (
                    <img
                      alt=""
                      src={
                        new URL(
                          "../../assets/icons/ui/lantern-v01.png",
                          import.meta.url,
                        ).href
                      }
                    />
                  ) : (
                    <Footprints />
                  )}
                </div>
                <div>
                  <div className="row">
                    <h3>{q.title}</h3>
                    <span className={q.done ? "done" : "status"}>
                      {q.done && <Check />}
                      {q.status}
                    </span>
                  </div>
                  <p>{q.detail}</p>
                </div>
              </section>
            ))}
          {!items.some((q) => match(q, filter)) && (
            <section className="empty">
              {!items.length
                ? "Explore to discover side quests."
                : filter === "Complete"
                  ? "No completed quests yet."
                  : "All discovered side quests are complete."}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
export function RecipesTab({ player, chapter5 }) {
  const [forge, setForge] = useState(false);
  const learned = player.equipmentCrafting?.learned || [];
  const craft = getDerivedStats(player).Craft;
  const cards = forge
    ? learned.map((id) => ({ ...EQUIPMENT_RECIPES[id], id }))
    : [
        ...Object.values(RECIPE_DB),
        ...(chapter5.silverFizzpopAttempts > 0
          ? Object.values(SILVER_FIZZPOP_RECIPES)
          : []),
      ];
  return (
    <div className="journal-view recipes column">
      <div className="row">
        <div className="filters">
          <button aria-pressed={!forge} onClick={() => setForge(false)}>
            Remedies
          </button>
          {learned.length > 0 && (
            <button aria-pressed={forge} onClick={() => setForge(true)}>
              Equipment · {learned.length}
            </button>
          )}
        </div>
        <span className="muted">
          {forge
            ? "Fit or salvage at a smithy"
            : "Brew at the Potion Shed or a road camp"}{" "}
          · Craft {craft}
        </span>
      </div>
      <div className="cards">
        {cards.map((r) => {
          const ingredients = Object.entries<number>(r.ingredients);
          const missing = ingredients.filter(
            ([id, n]) => (player.inventory[id] || 0) < Number(n),
          );
          const silver = r.resultId === "silver_fizzpop";
          const check = forge
            ? r
            : silver
              ? {
                  ...CHAPTER_5_CHECKS.silverFizzpop,
                  onMiss: "Only one Silverleaf is lost.",
                }
              : craftPlan(r);
          const help = silver ? check.hestaBonus : 0;
          const odds = successPercent(craft + help, check.dc);
          return (
            <section key={r.id}>
              <div className="bottle">
                {forge ? (
                  <FittingIcon recipe={r.id} size={94} />
                ) : (
                  itemPic(r.resultId)
                )}
              </div>
              <div className="page">
                <div className="row">
                  <small>
                    {forge
                      ? r.slot.replace(/([A-Z])/g, " $1")
                      : "Restores " +
                        BATTLE_CONSUMABLES[r.resultId].heal +
                        " HP"}
                  </small>
                  {!forge && (
                    <span className="muted">
                      {player.inventory[r.resultId] || 0} in pack
                    </span>
                  )}
                </div>
                <h2>{r.name}</h2>
                <p>
                  {forge
                    ? r.description
                    : (silver ? "With Hesta at the high trail camp. " : "") +
                      r.note}
                </p>
                <div className="ingredients">
                  <small>Ingredients · Held / Needed</small>
                  {ingredients.map(([id, n]) => (
                    <div className="row" key={id}>
                      <span>
                        {itemPic(id)}
                        {ITEM_DB[id].name}
                      </span>
                      <b
                        className={
                          (player.inventory[id] || 0) >= n ? "done" : "status"
                        }
                      >
                        {player.inventory[id] || 0} / {n}
                      </b>
                    </div>
                  ))}
                </div>
                <div className="odds">
                  <div className="row">
                    <b>{odds}% success</b>
                    <span>
                      2d6 + {craft}
                      {silver ? " + " + help + " from Hesta" : ""} vs {check.dc}
                    </span>
                  </div>
                  <p>
                    {forge
                      ? "Smith’s fee · " + r.fitFee + " gold"
                      : odds < 100
                        ? "On a miss · " + check.onMiss
                        : ""}
                  </p>
                </div>
                <strong className={missing.length ? "status" : "done"}>
                  {missing.length
                    ? missing
                        .map(
                          ([id, n]) =>
                            "Need " +
                            (Number(n) - (player.inventory[id] || 0)) +
                            " more " +
                            ITEM_DB[id].name,
                        )
                        .join(" · ")
                    : "All ingredients in pack"}
                </strong>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
