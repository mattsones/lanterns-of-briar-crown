import { createRoot } from "react-dom/client";
import { useState } from "react";
import { SkillDice } from "../../src/components/SkillDice";
import { resolveSkillCheck } from "../../src/game/dice";
import type { Companion, SkillCheckResult } from "../../src/game/types";

import { FIELD_ASSISTS } from "../../src/game/fieldAssistance";
const params = new URLSearchParams(location.search);
const who = [1,2].includes(Number(params.get("who"))) ? Number(params.get("who")) : 0;
const id = (["tilda","rowan","moss"] as const)[who];
const skill = FIELD_ASSISTS[id];
const name = skill.companion;
const stat = skill.stats[0];
const task = ["Slip past the workshop press", "Lift the culvert grate", "Study the cellar markings"][who];
const dc = Math.min(15, Math.max(8, Number(params.get("dc")) || 11));
const bonus = Math.min(8, Math.max(3, Number(params.get("score")) || 3));
const example = {faces:[2,5] as [number,number],check:{
  stat,dc,roll:9,total:9+bonus,bonus,success:9+bonus>=dc,label:"",
  assistance:{name,d4:4,replaced:0 as const}
}};
function Study(){
  const [roll,show]=useState<{faces:[number,number];check:SkillCheckResult}|null>(example);
  function tryRoll(){
    resolveSkillCheck({[stat]:bonus},stat,dc,undefined,(check,faces)=>show({faces,check}),
      {id,level:7,hp:16,recruited:true} as Companion);
  }
  return <main>
    <small>LEVEL 7 · {name.toUpperCase()}</small>
    <h1>{skill.name}</h1>
    <p>{task}. Keep the two highest dice and add {bonus} {stat} to reach {dc}.</p>
    <button onClick={tryRoll}>Roll again</button>
    <button onClick={()=>show(example)}>Replay example</button>
    <p><a href={"training-preview.html"+location.search+"#odds"}>Compare odds</a></p>
    {roll && <SkillDice roll={roll} preview close={()=>show(null)}/>}
  </main>
}
createRoot(document.getElementById("root")!).render(<Study/>);
