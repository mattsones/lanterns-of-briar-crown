import { useRef, useState, type ReactNode, type KeyboardEvent } from "react";
import { Shuffle } from "lucide-react";
import { heroNames } from "../data/heroNames";
import { DEFAULT_HUMAN_HERITAGE_ID, GENDERS, HUMAN_HERITAGES, RACES, STAT_ORDER, getHumanHeritage } from "../data/character";
import { attributeHelp } from "../game/attributes";
import { buildHeroMoves } from "../game/heroMoves";
import { buildPlayer } from "../game/state";
import { HeroArtwork } from "./HeroArtwork";
import "./characterCreation.css";

export const initialHeroForm = {
  name: "Liam",
  gender: GENDERS[0],
  raceId: RACES[0].id,
  humanHeritageId: DEFAULT_HUMAN_HERITAGE_ID,
  appearanceId: "",
};

const roadTips: Record<string, string> = {
  stonekin: "Grit helps you push through rough ground and steadies your next attack when you’re Shaken.",
  sylvan: "Quiet feet come in handy around patrols. Agility helps you get into cover before a fight begins.",
  emberling: "An extra point in Craft gives you a better chance of brewing a remedy with the ingredients you find.",
  tideborn: "A little Charm goes a long way with people and animals. Even a frightened boar might follow your lead.",
  cloudling: "Agility helps you slip past danger. Precision pays off when you’re gathering delicate ingredients.",
  mossback: "Heart helps you earn trust. Look for chances to calm frightened creatures and lend a hand.",
  moonmark: "Wit helps you spot connections in old markings. A little time spent studying them may pay off later.",
};

function navigateChoices(event: KeyboardEvent<HTMLDivElement>) {
  const buttons = Array.from(event.currentTarget.querySelectorAll("button"));
  const index = buttons.indexOf(event.target as HTMLButtonElement);
  const columns = buttons.filter(button => button.offsetTop === buttons[0].offsetTop).length;
  const steps = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns };
  const step = steps[event.key as keyof typeof steps];
  if (!step || index < 0) return;
  event.preventDefault();
  const next = buttons[(index + step + buttons.length) % buttons.length];
  next.focus();
  next.click();
}

type Props = {
  form: typeof initialHeroForm;
  onChange: (form: typeof initialHeroForm) => void;
  controls: ReactNode;
  onBack: () => void;
  onStart: () => void;
};

export function CharacterCreation({ form, onChange, controls, onBack, onStart }: Props) {
  const [attribute, setAttribute] = useState("");
  const race = RACES.find(r => r.id === form.raceId) || RACES[0];
  const heritage = getHumanHeritage(form.humanHeritageId);
  const human = race.id === "human";
  const origin = human ? heritage : race;
  const remaining = useRef(new Map<string, string[]>());
  function suggestName() {
    const key = origin.id + "-" + form.gender;
    const current = form.name.trim().toLowerCase();
    const available = (name: string) => name.toLowerCase() !== current;
    let names = (remaining.current.get(key) || []).filter(available);
    if (!names.length) names = heroNames[origin.id][form.gender].filter(available);
    const [name] = names.splice(Math.floor(Math.random() * names.length), 1);
    remaining.current.set(key, names);
    onChange({ ...form, name });
  }
  const hero = buildPlayer(form);
  const [, move] = buildHeroMoves(race.id, hero.level, hero.baseStats);
  const [damage, scaling, ...effects] = move.description.split(" • ");

  return (
    <div className="hero-creation">
      <main>
        <header>
          <div className="title">
            <img src={new URL("../../assets/icons/ui/lantern-v01.png", import.meta.url).href} alt="" />
            <div><small>Lanterns of Briar Crown</small><h1>Create your hero</h1></div>
          </div>
          <div className="tools">
            {controls}
            <button onClick={() => { onChange(initialHeroForm); setAttribute(""); }}>Reset hero</button>
            <button onClick={onBack}>Back</button>
          </div>
        </header>
        <div className="board">
          <div className="panel">
            <div className="pair">
              <div className="hero-name">
                <label htmlFor="hero-name"><span>Name</span></label>
                <input id="hero-name" autoComplete="off" value={form.name} onChange={e => onChange({ ...form, name: e.target.value })} />
                <button type="button" onClick={suggestName} title={"Suggest a " + origin.name + " name"}>
                  <Shuffle size={14} aria-hidden="true" />Randomize
                </button>
              </div>
              <label><span>Gender</span>
                <select value={form.gender} onChange={e => onChange({ ...form, gender: e.target.value })}>
                  {GENDERS.map(g => <option key={g}>{g}</option>)}
                </select>
              </label>
            </div>
            <h3>Choose your race</h3>
            <div id="races" role="group" aria-label="Race" onKeyDown={navigateChoices}>
              {RACES.map(r => (
                <button key={r.id} className="race" aria-pressed={race.id === r.id}
                  onClick={() => onChange({ ...form, raceId: r.id })}>
                  <span className="avatar" aria-hidden="true">
                    <HeroArtwork {...form} raceId={r.id} decorative variant="token" />
                  </span>
                  <span><b>{r.name}</b><em>{r.trait}</em></span>
                </button>
              ))}
            </div>
            {human ? (
              <div id="origin">
                <div className="row"><small>Human heritage</small><span>Appearance &amp; names</span></div>
                <div className="heritages" role="group" aria-label="Human heritage" onKeyDown={navigateChoices}>
                  {HUMAN_HERITAGES.map(h => (
                    <button key={h.id} aria-pressed={heritage.id === h.id}
                      onClick={() => onChange({ ...form, humanHeritageId: h.id })}>{h.name}</button>
                  ))}
                </div>
                <p>{heritage.description}</p>
              </div>
            ) : <div id="tip"><small>On the road</small><p>{roadTips[race.id]}</p></div>}
          </div>
          <figure>
            <HeroArtwork player={hero} variant="full" />
            <figcaption>
              <h2 aria-live="polite">{hero.name}</h2>
              <p>{human ? heritage.name + " Human" : race.name} · Level {hero.level}</p>
            </figcaption>
          </figure>
          <div className="panel" id="sheet">
            <div aria-live="polite">
              <div className="row"><h2>{race.name}</h2><span id="trait">{race.trait}</span></div>
              <p id="flavor">{race.description}</p>
            </div>
            <section>
              <div className="row"><h3>Starting attributes</h3><span id="health">{hero.maxHp} HP</span></div>
              <div id="stats">
                {STAT_ORDER.map(stat => {
                  const bonus = race.bonuses[stat] || 0;
                  const explain = () => setAttribute(stat);
                  return (
                    <button key={stat} className={bonus ? "boost" : ""}
                      onMouseEnter={explain} onFocus={explain} onClick={explain}>
                      {stat}<b>{hero.baseStats[stat]}</b>{bonus > 0 && <span>(+{bonus})</span>}
                    </button>
                  );
                })}
              </div>
              <p id="help" aria-live="polite">{attributeHelp[attribute] || "Each attribute starts at 3. Choose one to see how it helps."}</p>
            </section>
            <section className="moves">
              <small>Signature move · {scaling}</small>
              <div className="row"><h3 id="move">{move.name}</h3><span id="damage">{damage}</span></div>
              <p id="moveEffect">{effects.join(" · ")}</p>
            </section>
            <div className="foot">
              <button className="primary" onClick={onStart}>Begin Chapter 1 <span aria-hidden="true">›</span></button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
