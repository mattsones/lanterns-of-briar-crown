import { CompanionDie } from "./CompanionDie";
import { useEffect, useRef, useState } from "react";
import { resolveSkillCheck } from "../game/dice";
import type { SkillCheckResult } from "../game/types";
import "./skillDice.css";

const preference = "briar.animateChecks";
type ShownRoll = {check: SkillCheckResult; faces: [number,number]; aid?: {name:string;bonus:number}};
const listeners = new Set<(roll:ShownRoll)=>void>();

// Only UI actions use this adapter. Loading a result or calculating combat never presents dice.
export const rollWithDice: typeof resolveSkillCheck = (stats,stat,dc,aid,onRoll,companion) =>
  resolveSkillCheck(stats,stat,dc,aid,(check,faces)=>{
    onRoll?.(check,faces);
    listeners.forEach(show=>show({check,faces,aid}));
  },companion);

export function useSkillDice() {
  const [enabled,setEnabled] = useState(()=>{
    try { return localStorage.getItem(preference)==="on"; } catch { return false; }
  });
  const [roll,setRoll] = useState<ShownRoll | null>(null);
  useEffect(()=>{
    if(!enabled) return;
    listeners.add(setRoll);
    return ()=>{listeners.delete(setRoll);};
  },[enabled]);
  function toggle(){
    setEnabled(!enabled);
    try { localStorage.setItem(preference,enabled?"off":"on"); } catch { /* Session only. */ }
  }
  return {enabled,toggle,overlay:roll && <SkillDice roll={roll} close={()=>setRoll(null)}/>};
}

const pips = [[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]];
const rotations = [[0,0],[0,90],[90,0],[-90,0],[0,-90],[0,180]];
const rotate = (x:number,y:number)=>"rotateX("+x+"deg) rotateY("+y+"deg)";

function Die({value,side}:{value:number;side:number}){
  const [x,y]=rotations[value-1];
  return <div className="check-die" data-face={value} style={{
    "--side":side,"--end":"rotateZ("+side*8+"deg) "+rotate(-x,-y),
    "--start":"rotateZ("+side*80+"deg) "+rotate(540-x,side*360-y),
    "--duration":side===1?"900ms":"800ms"
  } as React.CSSProperties}>
    <div className="die-cube">
      {rotations.map(([rx,ry],i)=><div key={i} className="die-face"
        style={{transform:rotate(rx,ry)+" translateZ(calc(var(--size) / 2 - .35px))"}}>
        {pips[i].map(n=><i key={n} style={{gridArea:(1+Math.floor(n/3))+" / "+(1+n%3)}}/>)}
      </div>)}
    </div>
  </div>;
}

export function SkillDice({roll,close,preview=false}:{roll:ShownRoll;close:()=>void;preview?:boolean}) {
  const dialog=useRef<HTMLDialogElement>(null);
  const {check,faces,aid}=roll;
  const help=check.assistance;
  const kept=faces.map((n,i)=>help?.replaced===i ? help.d4 : n);
  const [landed,setLanded]=useState(()=>matchMedia("(prefers-reduced-motion: reduce)").matches);
  const dismiss=useRef(close);
  dismiss.current=close;
  useEffect(()=>{
    const el=dialog.current;
    el.showModal();
    const keys=(event:KeyboardEvent)=>{
      event.stopImmediatePropagation();
      if(["Escape","Enter"," "].includes(event.key)){
        event.preventDefault();
        if(!event.repeat) el.querySelector("button")?.click();
      }
    };
    window.addEventListener("keydown",keys,true);
    return ()=>{window.removeEventListener("keydown",keys,true);el.close();};
  },[]);
  useEffect(()=>{
    if(landed && preview) return;
    const timer=window.setTimeout(()=>landed?dismiss.current():setLanded(true),landed?(help?3100:1650):940);
    return ()=>window.clearTimeout(timer);
  },[landed,preview,help]);
  return <dialog ref={dialog} className={"skill-dice"+(help?" assisted":"")} aria-label={check.stat+" check"}
    onCancel={e=>{e.preventDefault();landed?close():setLanded(true)}}>
    <small>{check.stat} check · Target {check.dc}</small>
    <div className={"dice-tray"+(landed?" landed":"")} aria-hidden="true" data-unused={help ? help.replaced ?? 2 : undefined}>
      <Die value={faces[0]} side={-1}/><Die value={faces[1]} side={1}/>
      {help && <CompanionDie companion={help.name} value={help.d4}/>}
    </div>
    <div role="status">{landed && <>
      {help && <div className="aid-result">{help.name} rolled {help.d4} · {help.replaced===null?"Your dice stand":"Replaces your "+faces[help.replaced]}</div>}
      <div>{kept.join(" + ")} + {check.bonus-(aid?.bonus||0)} {check.stat}{aid && " + "+aid.bonus+" "+aid.name} = {check.total}</div>
      <strong>{check.success?"Success":"Complication"}</strong>
    </>}</div>
    <button onClick={()=>landed?close():setLanded(true)}>{landed?"Done":"Skip"}</button>
  </dialog>;
}
