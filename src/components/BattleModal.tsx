import { useEffect, useRef, useState } from "react";
import { VictoryRewards } from "./VictoryRewards";
import { BATTLE_CONSUMABLES, ITEM_DB } from "../data/items";
import { contactOdds } from "../game/contact";
import { attackGuard, describeEnemyIntentEffect } from "../game/battle";
import { weaponFitting, itemHeal } from "../game/equipmentEffects";
import { getBriarholdCompanionAbility, getBriarholdCompanionGuard } from "../game/chapter5Combat";
import { getCompanionCommandOptions, getCompanionCommandHint, isCompanionConscious } from "../game/companions";
import { getDerivedStats } from "../game/stats";
import { HeroArtwork } from "./HeroArtwork";
import { CompanionPortrait } from "./CompanionPortrait";
import { ItemIcon } from "./ui";
import { useModalAccessibility } from "./useModalAccessibility";
import "./combat.css";

const crest = new URL("../../assets/icons/ui/briar-crown-primary-mark-v01.png",import.meta.url).href;
const feather = new URL("../../assets/icons/ui/level-up-finesse-v04.png",import.meta.url).href;
const paths = {
target:'M12 2v5m0 10v5M2 12h5m10 0h5 M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0 M12 11v2',
guard:'M12 2 3 6v6q1 6 9 10 8-4 9-10V6Z',
sword:'m4 20 5-5m-5-3 8 8M8 13 18 3l4-1-1 5-10 10',
book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
heart:'M12 21 3 12C-3 4 8 0 12 7c4-7 15-3 9 5Z',
reset:'M3 10a9 9 0 1 1 2 8M3 4v6h6',
spark:'M12 2q1 9 10 10-9 1-10 10Q11 13 2 12 11 11 12 2Z'
};
function SymbolMark({name}:{name:keyof typeof paths}) {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>;
}
function Health({hp,maxHp,label="HP"}) {
  return <div className="health"><div className="track"><span style={{width:Math.max(0,100*hp/maxHp)+"%"}} /></div>
    <span>{hp}/{maxHp}</span><span>{label}</span></div>;
}
function Portrait({enemy}) {
  const [failed,setFailed]=useState(false);
  return enemy.artwork?.src && !failed ? <img src={enemy.artwork.src} alt={enemy.artwork.alt || "Portrait of "+enemy.name} onError={()=>setFailed(true)}/> : <span className="fallback">{enemy.icon}</span>;
}
function skillHint(skill) {
  if (skill.cooldown) return "Cooldown · " + skill.cooldown + " turns";
  if (skill.guardBreak) return "Breaks Guard on hit.";
  if (skill.weaken) return "Weakens next attack.";
  if (skill.grantGuard) return "+"+skill.grantGuard+" Guard on hit.";
  if (skill.healAlly) return "Heal "+skill.healAlly+" HP on hit.";
  if (skill.expose || skill.burn) return "Next hit +"+(skill.expose || skill.burn);
  if (skill.bonusVs) return "+2 vs. briar, thorn, root.";
  if (skill.property === "Unerring") return "Cannot be dodged.";
  if (skill.pierce) return "Ignores basic defense.";
  if (skill.property === "Accurate") return "Harder to dodge.";
  if (skill.property === "Sweeping") return "No full dodge.";
  if (skill.property === "Devastating") return "Double critical damage.";
  return skill.property || "A dependable blow.";
}

const battleScenes: Record<string,string> = {
  "ch5-gate": new URL("../../assets/maps/briarhold-approach-v05.webp", import.meta.url).href,
  "ch5-door": new URL("../../assets/maps/briarhold-hub-closed-v03.webp", import.meta.url).href,
  "ch5-investigator": new URL("../../assets/maps/briarhold-hub-open-v03.webp", import.meta.url).href,
  "ch5-officer": new URL("../../assets/maps/briarhold-records-v06.webp", import.meta.url).href,
  "ch5-workshop": new URL("../../assets/maps/briarhold-workshop-v02.webp", import.meta.url).href,
  "ch5-signalOfficer": new URL("../../assets/maps/briarhold-signal-tower-deck-v06.webp", import.meta.url).href,
  "ch5-boss": new URL("../../assets/scenes/crown-table-v04.webp", import.meta.url).href,
  "ch5-tuskers": new URL("../../assets/maps/rainroot-high-trail-v02.webp", import.meta.url).href,
};

export function BattleModal({battle,receipt,player,companion,setCompanion,backdrop,heroSkills,heroAttack,finishBattle,battleItemsOpen,setBattleItemsOpen,useBattleConsumable,selectTarget}) {
  const modalRef = useModalAccessibility();
  const [guide,setGuide]=useState(false);
  const logRef=useRef<HTMLDivElement>(null);
  const itemsRef=useRef<HTMLButtonElement>(null);
  const guideRef=useRef<HTMLButtonElement>(null);
  const living=battle.enemies.filter(e=>e.hp>0);
  const target=living.find(e=>e.battleId===battle.selectedTargetId) || living[0] || battle.enemies[0];
  const single=battle.enemies.length===1;
  const victory=battle.turn==="victory";
  const active=!battle.finished && battle.turn==="hero";
  const stats=getDerivedStats(player);
  const boss=!!battle.chapter5Profile;
  const allyGuard=getBriarholdCompanionGuard(companion,battle.heroGuard||0,boss)+(battle.bulwarkGuard||0)+(battle.armor?.knotGuard||0);
  const ability=boss && getBriarholdCompanionAbility(companion,stats.Heart);
  const command=ability ? ability.name+" · "+ability.description : getCompanionCommandHint(companion);
  const standing=isCompanionConscious(companion);
  const turn=battle.finished ? (victory?"Victory":"Defeat") : active?"Your turn":battle.turn==="companion"?companion.name+"’s turn":"Enemy turn";
  const singleOfficer=battle.rewardKey==="ch5-signalOfficer";
  const alarm=singleOfficer && !battle.finished && (battle.signalOfficerAlarmStep===2?"The inner post has been alerted.":battle.signalOfficerAlarmStep===1?"Stop him now. He’ll call for help on his next turn.":"Stop him before his second turn to keep the post unaware.");
  const pouch=["slot1","slot2"].map(slot=>player.battlePouch?.[slot]);
  const stock=pouch.reduce((n,id)=>n+(player.inventory[id]||0),0);
  const fitting=(skill)=>weaponFitting(player,skill.id,target.guard||0,battle.afterSignature);
  const rules=(skill)=>attackGuard(target,skill,fitting(skill).strip);
  const itemSource=(skill)=>Object.values<string>(player.equipment).map(id=>ITEM_DB[id]).find(item=>item?.skills?.includes(skill.id));
  const hint=heroSkills.some(s=>rules(s).predictedBreaker)?"Anticipated · Switch attacks to surprise this foe."
    : target.guard && heroSkills.some(s=>rules(s).opening)?"Opening · Your racial move breaks Guard."
    : target.guard?"Guard absorbs "+target.guard+" damage.":target.traits.Agility>=5?"Nimble • Try an accurate attack":null;

  useEffect(()=>{ if(logRef.current) logRef.current.scrollTop=0; },[battle.log]);
  useEffect(()=>{
    function keys(e:KeyboardEvent) {
      if(e.altKey||e.metaKey||e.ctrlKey||e.repeat||battle.finished) return;
      if(e.key==="Escape" && (battleItemsOpen||guide)){
        e.preventDefault();
        (guide ? guideRef : itemsRef).current?.focus();
        setBattleItemsOpen(false); setGuide(false);
        return;
      }
      if(!active||guide||battleItemsOpen||e.target instanceof HTMLSelectElement)return;
      if(e.key==="ArrowLeft"||e.key==="ArrowRight"){
        e.preventDefault();
        const next=living[(living.indexOf(target)+(e.key==="ArrowLeft"?-1:1)+living.length)%living.length];
        selectTarget(next.battleId);
        modalRef.current?.querySelectorAll<HTMLButtonElement>(".enemy")[battle.enemies.indexOf(next)]?.focus({preventScroll:true});
      }
      if(/^[1-9]$/.test(e.key)){
        e.preventDefault();
        modalRef.current?.querySelectorAll<HTMLButtonElement>(".skills button")[Number(e.key)-1]?.click();
      }
    }
    document.addEventListener("keydown",keys);
    return ()=>document.removeEventListener("keydown",keys);
  });

  return <div className="combat-view" style={{"--scene":"url("+(battleScenes[battle.rewardKey] || backdrop)+")"} as React.CSSProperties} ref={modalRef} role="dialog" aria-modal="true" aria-labelledby="battle-title" tabIndex={-1}>
    <div className="combat-frame">
      <header>
        <div className="title"><img src={crest} alt=""/><div>
          <small>{living.length} of {battle.totalEnemies} enemies standing</small>
          <h2 id="battle-title">Battle • {target.name}</h2>
        </div></div>
        <div className="side">
          {alarm && <p role="status">{alarm}</p>}
          <div className="phase"><span className="round">Round {battle.round}</span>{turn}</div>
        </div>
      </header>
      <div className="board">
        <div className="arena">
          <div className="panelhead"><h3><SymbolMark name="sword"/>{single?"Opponent":"Enemies"}</h3>
            <span>{active ? "Choose "+player.name+"'s action and target." : turn}</span></div>
          <div className={"enemies"+(single?" solo":"")}>
            {battle.enemies.map((enemy,i)=>{
              const selected=target===enemy && enemy.hp>0;
              const dead=enemy.hp<=0;
              const like=battle.enemies.filter(e=>e.name===enemy.name);
              const intent=describeEnemyIntentEffect(enemy);
              return <button key={enemy.battleId} className="enemy" disabled={dead||battle.finished} onClick={()=>selectTarget(enemy.battleId)} aria-pressed={selected}>
                <div className="paint" style={{"--art": enemy.artwork?.src ? "url("+enemy.artwork.src+")" : "none"} as React.CSSProperties}><Portrait enemy={enemy}/>
                  {selected && <span className="target"><SymbolMark name="target"/>Target</span>}
                  {!!enemy.guard && !dead && <span className="guard"><SymbolMark name="guard"/>Guard: {enemy.guard}</span>}
                </div>
                <div className="detail"><h3>{enemy.name}{like.length>1?" "+(like.indexOf(enemy)+1):""}</h3>
                  <Health hp={enemy.hp} maxHp={enemy.maxHp}/>
                  <div className="intent"><SymbolMark name={enemy.currentEffect?.guardSelf?"guard":"sword"}/>{dead?"Defeated":enemy.intent}</div>
                  {!dead && intent && <p>{intent}</p>}
                  {!dead && !!enemy.followUp && <p>Next hit +{enemy.followUp}</p>}
                  {!dead && single && enemy.traits.Agility>=5 && <p>Nimble • Try an accurate attack</p>}
                </div>
              </button>;
            })}
          </div>
          <div className="party">
            <article><HeroArtwork player={player} variant="portrait" className="combat-face"/>
              <div><div className="vitals"><h3>{player.name}</h3>{battle.heroGuard>0 && <span>Guard {battle.heroGuard}</span>}</div>
              <Health hp={player.hp} maxHp={player.maxHp} label="Hero HP"/>
              <p>{battle.heroAttackPenalty>0?"Shaken −"+battle.heroAttackPenalty+" next attack":"Level "+player.level}</p></div>
            </article>
            {companion.recruited && <article title={command}>
              <CompanionPortrait companion={companion} className="combat-face"/>
              <div><div className="vitals"><h3>{companion.name}</h3>{standing && <span>{allyGuard?"Guard "+allyGuard:companion.role}</span>}</div>
              <Health hp={companion.hp} maxHp={companion.maxHp} label="Companion HP"/>
              {standing ? <select aria-label={"Orders for "+companion.name} value={companion.command}
                title={"Free to change on your turn. "+command} disabled={!active}
                onChange={event=>{
                  const command=event.currentTarget.value;
                  if(active) setCompanion(current=>({...current,command}));
                }}>
                {getCompanionCommandOptions(companion).map(o=><option key={o.value} value={o.value}>{o.label}</option>)}
              </select> : <p>Downed</p>}</div>
            </article>}
          </div>
        </div>
        <aside className="events"><div className="log-head"><h3><SymbolMark name="book"/>Recent Events</h3><span>{battle.log.length}</span></div>
          <div className="journal" ref={logRef} role="log" aria-label="Battle log" tabIndex={0}>
            {[...battle.log].reverse().map((entry,i)=><p key={i}><SymbolMark name={/heal|restor/i.test(entry)?"heart":/guard/i.test(entry)?"guard":/damage/.test(entry)?"sword":"spark"}/><span>{entry}</span></p>)}
          </div>
        </aside>
      </div>
      <section className="actionbox" data-testid="battle-action-dock" aria-label="Battle actions">
        {victory && receipt && <VictoryRewards receipt={receipt} compact />}
        {battle.finished ? <button className="finish" onClick={finishBattle}>{victory?"Claim Victory":"You Died • Return"}</button> : <>
        <div className="choose"><h3>Choose an action</h3><span className="left"><SymbolMark name="target"/>{target.name}</span>
          <span className="hint">{hint}</span>
          <button className="guide-toggle" ref={guideRef} aria-expanded={guide} onClick={()=>{setGuide(!guide);setBattleItemsOpen(false);}}>Attack guide</button>
        </div>
        <div className="skills">
          {heroSkills.map((skill,i)=>{
            const cooldown=battle.cooldowns?.[skill.id]||0;
            const {opening,anticipated,predictedBreaker,strip}=rules(skill);
            const support=skill.kind==="guardHeal";
            const bonus=fitting(skill).bonus;
            const detail=opening?"Opening · break Guard now":predictedBreaker?"Anticipated · half power, strip "+(strip||1)+" Guard":anticipated?"Anticipated · half power":skillHint(skill);
            return <button key={skill.id} title={skill.description} disabled={!active||cooldown>0}
              className={anticipated?"warn":opening?"opening":support?"support":""}
              onClick={()=>{setGuide(false);setBattleItemsOpen(false);heroAttack(skill)}}>
              <div className="choice"><span aria-hidden="true">{skill.signature?<img src={feather} alt=""/>:<ItemIcon item={itemSource(skill)||ITEM_DB.turnipwood_blade}/>}</span>
                <span className="serif">{skill.name}</span></div>
              <div className="row"><b>{cooldown?"Ready in "+cooldown:support?"+"+(skill.baseHeal+skill.computedBonus)+" HP · +"+(skill.baseGuard+skill.computedBonus)+" Guard":skill.description.split(" • ")[0]+(bonus?" + "+bonus:"")}</b><kbd aria-hidden="true">{i+1}</kbd></div>
              <p>{detail}</p>
            </button>;
          })}
          <button ref={itemsRef} className="items" aria-label={battleItemsOpen?"Hide Items":"Items"} aria-expanded={battleItemsOpen} disabled={!active}
            onClick={()=>{setGuide(false);setBattleItemsOpen(!battleItemsOpen)}}>
            <div className="choice"><ItemIcon item={ITEM_DB.healing_fizzpop}/><span className="serif">{battleItemsOpen?"Hide Items":"Items"}</span></div>
            <div className="row"><b>{stock} in pouch</b><kbd>{heroSkills.length+1}</kbd></div><p>Use a healing item.</p>
          </button>
        </div>
        {(guide||battleItemsOpen)&&<div className="battle-popover">
          <div className="panelhead"><h3>{guide?"Attack guide · "+target.name:"Battle Pouch"}</h3>
            <button onClick={()=>{(guide?guideRef:itemsRef).current?.focus();setGuide(false);setBattleItemsOpen(false)}}>Close</button></div>
          {guide ? <>
            <p>Precision counters Agility. A partial dodge leaves half power before Guard, or ¾ for Sweeping. Instinct gives a chance for extra damage on a clean hit.</p>
            {target.readsAttacks && <p>After two identical attacks against this foe, a third has half power. An anticipated Guard breaker strips only 1 Guard unless a fitting strips more. Switch attacks to reset the pattern. Follow a different attack with your racial move to break Guard.</p>}
            {boss && <p>Enemy Guard expires on the next enemy turn. A defensive action can renew it.</p>}
            {companion.recruited && <p>Change orders for free on your turn. Orders stay in effect until changed. Companion command: {companion.command} · {command}</p>}
            {heroSkills.map(skill=>{
              const odds=contactOdds(target.traits.Agility,stats.Precision,stats.Instinct,skill.property,target.lastDodge);
              const surprise=battle.surprise&&singleOfficer;
              return <div key={skill.id}><strong>{skill.name}</strong> · {skill.description}
                {skill.kind==="attack" && <p>{surprise?0:odds.partial}% partial dodge · {surprise?0:odds.full}% full dodge · {odds.critical}% critical on clean hit</p>}</div>
            })}
          </> : pouch.map((id,i)=>{
            const cfg=BATTLE_CONSUMABLES[id], count=player.inventory[id]||0;
            return cfg?<div key={i} className="dose"><span>{cfg.name} ×{count} · +{itemHeal(player,cfg.heal)} HP</span>
              <button disabled={!count||player.hp>=player.maxHp} onClick={()=>useBattleConsumable(id,"hero")}>Use on {player.name}</button>
              {companion.recruited&&<button disabled={!count||companion.hp>=companion.maxHp} onClick={()=>useBattleConsumable(id,"companion")}>Give to {companion.name}</button>}
            </div>:<p key={i}>Slot {i+1} is empty.</p>
          })}
        </div>}
        </>}
      </section>
    </div>
  </div>;
}
