import {createRoot} from "react-dom/client";
import {useState} from "react";
import {BookOpen, Footprints, UserRound, Check, MapPin, Landmark, ScrollText, ChevronRight, Coins} from "lucide-react";
import {HeroArtwork} from "../../src/components/HeroArtwork";
import {FittingIcon} from "../../src/components/FittingIcon";
import {getItemArtwork} from "../../src/data/itemArtwork";
import {ITEM_DB, BATTLE_CONSUMABLES} from "../../src/data/items";
import {HERO_GROWTH_OPTIONS, HERO_XP_CURVE} from "../../src/data/character";
import {HERO_GROWTH_ARTWORK} from "../../src/data/growthArtwork";
import {getDerivedStats,syncEquipmentHp} from "../../src/game/stats";
import {attributeHelp} from "../../src/game/attributes";
import {buildQuestJournal} from "../../src/data/quests";
import {RECIPE_DB} from "../../src/data/recipes";
import {EQUIPMENT_RECIPES} from "../../src/data/equipmentCrafting";
import {craftPlan} from "../../src/game/crafting";
import {learnSmithyRecipes} from "../../src/game/equipmentCrafting";
import {successPercent} from "../../src/game/dice";
import {buildPlayer} from "../../src/game/state";
import "./journal-study.css";

const root = createRoot(document.getElementById("root")!);
const pages = ["Character","Quests","Recipes"];
const icons = [UserRound,ScrollText,BookOpen];
const early = buildPlayer({name:"Liam",gender:"Male",raceId:"human",humanHeritageId:"rainroot",appearanceId:"default"});
early.equipment.weapon = "old_hatchet";
early.inventory = {old_hatchet:1,moonmint:2,bubblecap:1};
const earlyBook=buildQuestJournal({readBoard:true,reachedBramblecross:true},null,"bramblecross");
earlyBook.currentMain=earlyBook.mainSteps.find(q=>q.id==="hollis")!;
const portraits = {
  ada:"ada-willowmarket-portrait-no-lens-v02", "rootbread-promise":"auntie-lume-portrait-v03",
  "ada-seal":"ada-willowmarket-portrait-v02",
};
function itemPic(id:string){
  const art=getItemArtwork(id);
  return art?<img src={art.src} alt=""/>:<span>{ITEM_DB[id]?.icon}</span>;
}
function Profile({player,book,go}) {
  const stats=getDerivedStats(player);
  const [chosen,pick]=useState("Might");
  const sources=Object.values(player.equipment).map(id=>ITEM_DB[id]).filter(i=>i?.bonuses?.[chosen]);
  const target=HERO_XP_CURVE[player.level];
  return <div className="profile">
    <section className="hero">
      <HeroArtwork variant="full" player={player} decorative/>
      <div><small>Level {player.level} · Rainroot Human</small><h2>{player.name}</h2>
        <p>Versatile</p>
        <div className="meter"><b>Health</b><span>{player.hp} / {player.maxHp}</span></div>
        <progress value={player.hp} max={player.maxHp}/>
        <div className="meter"><b>Experience</b><span>{player.xp} / {target}</span></div>
        <progress value={player.xp} max={target}/>
      </div>
    </section>
    <div className="column">
      <div className="row"><h2>Attributes</h2><span className="muted">Select an attribute to see its bonuses</span></div>
      <div className="stats">{HERO_GROWTH_OPTIONS.map(pair=><section key={pair.id}>
        <div className="crest"><img src={HERO_GROWTH_ARTWORK[pair.artwork].src} alt=""/><small>{pair.name}</small></div>
        {Object.keys(pair.bonuses).map(key=><button key={key} aria-pressed={chosen===key} onClick={()=>pick(key)}>
          {key}<span>{stats[key]>player.baseStats[key]&&<em>+{stats[key]-player.baseStats[key]}</em>}<b>{stats[key]}</b></span>
        </button>)}
      </section>)}</div>
      <section className="source"><div><h3>{chosen}</h3><p>{attributeHelp[chosen]}</p></div>
        <div className="sum"><span>{player.baseStats[chosen]} base</span>{sources.map(i=><span key={i.id}>{itemPic(i.id)} +{i.bonuses[chosen]} {i.name}</span>)}<b>= {stats[chosen]}</b></div>
      </section>
      <button className="next" onClick={()=>go(1)}><Footprints/><div><small>Current objective</small><h3>{book.currentMain.title}</h3></div><ChevronRight/></button>
    </div>
  </div>
}
function Journal({book,late}) {
  const [filter,choose]=useState("All");
  const labels=["All","Open","Complete"];
  const items=book.sideQuests.slice().sort((a,b)=>Number(a.done)-Number(b.done)||Number(b.active)-Number(a.active));
  const match=(q,f)=>f==="All"||(f==="Complete")===!!q.done;
  return <div className="quests">
    <section className="objective">
      <div className="painting"><img src={late?"/assets/scenes/westroot-arrival-scene-v01.webp":"/assets/scenes/bramblecross-welcome-v03.webp"} alt=""/>
        <span><MapPin/>{late?"Westroot":"Bramblecross"}</span></div>
      <div className="story"><small>Current objective</small><h2>{book.currentMain.title}</h2>
        <p>{book.currentMain.detail}</p>
      </div>
    </section>
    <div className="column">
      <div className="row"><h2>Side quests</h2><div className="filters">{labels.map(f=><button key={f} onClick={()=>choose(f)} aria-pressed={filter===f}>{f} · {items.filter(q=>match(q,f)).length}</button>)}</div></div>
      <div className="list">{items.filter(q=>match(q,filter)).map(q=><section key={q.id} className="thread">
        <div className="token">{portraits[q.id]?<img alt="" src={"/assets/portraits/characters/"+portraits[q.id]+".webp"}/>:q.id==="companion"?<Landmark/>:q.id==="shrine"?<img alt="" src="/assets/icons/ui/lantern-v01.png"/>:<Footprints/>}</div>
        <div><div className="row"><h3>{q.title}</h3><span className={q.done?"done":"status"}>{q.done&&<Check/>}{q.status}</span></div><p>{q.detail}</p></div>
      </section>)}
      {!items.some(q=>match(q,filter))&&<section className="empty">{filter==="Complete"?"No completed quests yet.":"All discovered side quests are complete."}</section>}</div>
    </div>
  </div>
}
function Recipes({player}){
  const [forge,setForge]=useState(false);
  const learned=player.equipmentCrafting?.learned||[];
  const craft=getDerivedStats(player).Craft;
  const cards=forge?learned.map(id=>({...EQUIPMENT_RECIPES[id],id})):Object.values(RECIPE_DB);
  return <div className="recipes column">
    <div className="row"><div className="filters"><button aria-pressed={!forge} onClick={()=>setForge(false)}>Remedies</button>
      {learned.length>0&&<button aria-pressed={forge} onClick={()=>setForge(true)}>Equipment · {learned.length}</button>}</div>
      <span className="muted">{forge?"Fit or salvage at a smithy":"Brew at the Potion Shed or a road camp"} · Craft {craft}</span></div>
    <div className="cards">{cards.map(r=>{
      const ingredients=Object.entries(r.ingredients);
      const missing=ingredients.filter(([id,n])=>(player.inventory[id]||0)<Number(n));
      const check=forge?r:craftPlan(r);
      const odds=successPercent(craft,check.dc);
      return <section key={r.id}><div className="bottle">{forge?<FittingIcon recipe={r.id} size={94}/>:itemPic(r.resultId)}</div>
        <div className="page"><div className="row"><small>{forge?r.slot.replace(/([A-Z])/g," $1"):"Restores "+BATTLE_CONSUMABLES[r.resultId].heal+" HP"}</small>
          {!forge&&<span className="muted">{player.inventory[r.resultId]||0} in pack</span>}</div>
          <h2>{r.name}</h2><p>{forge?r.description:r.note}</p>
          <div className="ingredients">{ingredients.map(([id,n])=><div className="row" key={id}><span>{itemPic(id)}{ITEM_DB[id].name}</span><b className={(player.inventory[id]||0)>=n?"done":"status"}>{player.inventory[id]||0} / {n}</b></div>)}</div>
          <div className="odds"><div className="row"><b>{odds}% success</b><span>2d6 + {craft} vs {check.dc}</span></div>
            <p>{forge?"Smith’s fee · "+r.fitFee+" gold":odds<100?"On a miss · "+check.onMiss:""}</p></div>
          <strong className={missing.length?"status":"done"}>{missing.length?missing.map(([id,n])=>"Need "+(Number(n)-(player.inventory[id]||0))+" more "+ITEM_DB[id].name).join(" · "):"All ingredients in pack"}</strong>
        </div>
      </section>})}
    </div>
  </div>
}
function Study({later}){
  const [page,go]=useState(Math.max(0,pages.indexOf(location.hash.slice(1))));
  const [late,change]=useState(false);
  const {player,book}=late?later:{player:early,book:earlyBook};
  return <main>
    <header><div><small>Lanterns of Briar Crown</small><h1>{pages[page]}</h1></div>
      <label>Example <select value={Number(late)} onChange={e=>change(!!Number(e.target.value))}><option value="0">Bramblecross</option><option value="1">Westroot</option></select></label>
    </header>
    <nav>{pages.map((n,i)=>{const Icon=icons[i];return <button key={n} aria-pressed={page===i} onClick={()=>go(i)}><Icon/>{n}</button>})}<span><Coins/>{player.gold} gold</span></nav>
    <div className="content" key={Number(late)}>{page===0?<Profile {...{player,book,go}}/>:page===1?<Journal {...{book,late}}/>:<Recipes player={player}/>}</div>
  </main>
}
fetch("/saves/chapter-3-complete.json").then(r=>r.json()).then(({payload:s})=>{
  const player=learnSmithyRecipes(syncEquipmentHp(s.player),s.flags,"gatewright");
  root.render(<Study later={{player,book:buildQuestJournal(s.flags,s.companion,s.region)}}/>)
});
