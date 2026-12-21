import { useRef, useState } from "react";
import { ChevronRight } from "lucide-react";
import { CompanionDie } from "./CompanionDie";
import { FIELD_ASSISTS } from "../game/fieldAssistance";
import type { Companion } from "../game/types";
import { chooseCompanionSpecialization } from "../game/companionGrowth";
import { getCompanionGrowthPreview } from "../game/progression";
import { CLASP_LESSONS } from "../game/companionTraining";
import { claspLessonArt } from "../data/claspLessonArt";
import { EQUIPMENT_RECIPES, EQUIPMENT_MATERIALS } from "../data/equipmentCrafting";

const techniques = {
  rowan: ["The first Shielding Step each battle grants 5 Guard.", "Linebreaker strips 1 extra Guard on contact."],
  tilda: ["The first Spoil the Timing each battle reduces damage by 3.", "The first Quick Feint against a different target each battle deals 2 extra damage."],
  moss: ["The first Quiet Ward each battle grants 4 Guard.", "The first Field Mending each battle clears Shaken and prevents it on the following enemy turn."],
};

const pathArt = new URL("../../assets/scenes/high-fir-trail-v02.webp", import.meta.url).href;
const windowSize = 3;

export function CompanionTrainingPanel({ companion, canSpecialize, onSpecialize }: {
  companion: Companion; canSpecialize: boolean; onSpecialize: (c: Companion) => void;
}) {
  const [pick, setPick] = useState("");
  const [detail, setDetail] = useState<"history" | "clasp" | "path" | "aid">("history");
  const dialog = useRef<HTMLDialogElement>(null);
  const { id, level, futurePath, specializationPending } = companion;
  if (!id || !techniques[id]) return null;
  const paths = getCompanionGrowthPreview(id);
  const selected = paths.find(path => path.id === (futurePath || pick));
  const lesson = CLASP_LESSONS[id];
  const art = claspLessonArt[id];
  const recipe = EQUIPMENT_RECIPES[lesson.id];
  const learned = level >= 3 && !companion.claspLessonPending;
  const choosing = specializationPending && canSpecialize;
  const assist = FIELD_ASSISTS[id];
  function open(page: typeof detail) {
    setPick("");
    setDetail(page);
    dialog.current?.showModal();
  }
  const steps = [
    { name: "Battle orders", text: "Choose Attack, Defend or Support to guide your companion in battle." },
    { name: "Stronger defense", text: "+2 maximum HP. " + techniques[id][0] },
    { name: "Clasp lesson", text: "Rest together at level 3 to learn a unique cloak clasp." },
    { name: "New technique", text: techniques[id][1] },
    { name: "Specialization", text: "Choose a path once the danger has passed." },
    { name: "Road endurance", text: "+2 maximum HP for " + assist.companion + "." },
    { name: assist.name, text: assist.companion + " helps with " + assist.stats.join(" and ") + " checks." },
  ];
  const offset = level - 1;
  function step({ name, text }: typeof steps[number], index: number) {
    const n = index + 1;
    if (n === 3 && learned) return <button key={n} className="ally-painting" onClick={() => open("clasp")}>
      <img src={art.src} alt="" />
      <span><small>Level 3 · Clasp lesson</small>Learned {lesson.name}</span>
      <ChevronRight />
    </button>;
    if (n === 5) return <button key={n} className="ally-painting" data-ready={!!choosing} onClick={() => open("path")}>
      <img src={pathArt} alt="" />
      <span><small>Level 5 · Specialization</small>{futurePath ? selected?.name : choosing ? "Choose a path" : specializationPending ? text : "Preview paths"}</span>
      <ChevronRight />
    </button>;
    if (n === 7) return <button key={n} className="ally-step ally-aid" onClick={() => open("aid")}>
      <span>{n}</span>
      <div><strong>{name} <ChevronRight /></strong><p>{text}</p></div>
    </button>;
    return <div key={n} className="ally-step" data-earned={level >= n}>
      <span>{n}</span>
      <div>{n === 6 && <small>In a later chapter</small>}<strong>{name}</strong><p>{n === 3 && level >= 3 ? "Rest together to learn " + lesson.name + "." : text}</p></div>
    </div>;
  }
  return <section className="ally-panel ally-training">
    <div className="flex items-center justify-between">
      <h3>Training</h3>
      {level > 1 && <button className="ally-history" onClick={() => open("history")}>Earlier levels</button>}
    </div>
    {steps.slice(offset, offset + windowSize).map((entry, i) => step(entry, offset + i))}
    <div className="ally-step ally-hint" aria-hidden="true"><span>{level + windowSize}</span></div>
    <dialog aria-label="Training details" className="ally-dialog" ref={dialog} onKeyDown={event => event.stopPropagation()}>
      {detail === "history" ? <>
        <small>{companion.name}</small><h3>Earlier levels</h3>
        <div className="grid gap-4">{steps.slice(0, offset).map(step)}</div>
      </> : detail === "aid" ? <>
        <small>Level 7 · In a later chapter</small><h3>{assist.name}</h3>
        <div className="flex justify-center"><CompanionDie companion={assist.companion} value={4} /></div>
        <p>{steps[6].text} When conscious and traveling with you, {assist.companion} rolls a four-sided die alongside your two six-sided dice.</p>
        <strong>Keep the two highest dice and add your attribute once.</strong>
        <p>If you roll 2 and 5 and {assist.companion} rolls 4, keep 4 and 5 for a total of 9 before your attribute.</p>
      </> : detail === "clasp" ? <>
        <small>Level 3 · Cloak clasp</small><h3>{lesson.name}</h3>
        <img src={art.src} alt={art.alt} />
        <p>{lesson.line}</p>
        <strong>{recipe.description.split(" · ").at(-1)}</strong>
        <p>{Object.entries(recipe.ingredients).map(([key, qty]) => EQUIPMENT_MATERIALS[key].name + " × " + qty).join(" · ")}</p>
      </> : <>
        <small>{companion.name} · Level 5</small><h3>Specialization</h3>
        <p>{futurePath ? "Chosen path" : choosing ? "Select a path, then confirm. This choice is permanent." : specializationPending ? steps[4].text : "Choose one of these paths at level 5."}</p>
        {paths.filter(path => !futurePath || futurePath === path.id).map(path =>
          <button key={path.id} className="ally-path" disabled={!choosing} aria-pressed={selected?.id === path.id} onClick={() => setPick(path.id)}>
            <strong>{path.name}</strong>{path.preview}
          </button>)}
      </>}
      <footer>
        <button onClick={() => dialog.current?.close()}>{detail === "path" && choosing ? "Decide later" : "Back to training"}</button>
        {detail === "path" && choosing && selected && <button className="ally-confirm" onClick={() => {
          dialog.current?.close();
          onSpecialize(chooseCompanionSpecialization(companion, pick));
        }}>Confirm {selected.name}</button>}
      </footer>
    </dialog>
  </section>;
}
