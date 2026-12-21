// Local companion to the desktop review captures. Keep images outside the game bundle.
import { existsSync, writeFileSync } from "node:fs";
const dir = "review-output/desktop";
const groups = {
  "Getting started": {title:"Title and sound",creation:"Create your hero",onboarding:"First conversation"},
  "Exploration": {"01-hearthhollow":"Hearthhollow",trail:"Westroot Trail","03-crown-den":"Crown Door Den",westroot:"Westroot",underway:"Underway","06-rescue":"Briarhold approach",briarhold:"Ledger room"},
  "Story and puzzles": {satchel:"Courier satchel","02-report":"Watchhouse","04-westroot":"Gate illustration","05-westward-record":"Westward record",fold:"Folded map","07-homecoming":"Homecoming"},
  "Combat and growth": {combat:"Opening battle",loot:"Loot",growth:"Level up",lesson:"Clasp lesson",specialization:"Specialization",defeat:"Defeat"},
  "Adventure menu": {Character:"Character",Quests:"Quest journal",Inventory:"Early inventory","full-pack":"Late inventory",Equipment:"Equipment","Battle-Pouch":"Empty pouch",Companion:"Before recruitment",ally:"Active companion",Recipes:"Recipes"},
  "Shops and saves": {shop:"Shop",smithy:"Equipped gear",picker:"Item selection",pack:"Packed gear",crafting:"Potion shed","save-player":"Save slots"}
};
const sizes = [[1280,720],[1440,900],[1920,1080]];
const entries = Object.entries(groups).map(([group,shots]) => {
  const options = Object.entries(shots).filter(([id])=>sizes.every(([w])=>existsSync(dir+"/"+id+"-"+w+".jpg")));
  return '<optgroup label="'+group+'">'+options.map(([id,label])=>'<option value="'+id+'">'+label+'</option>').join("")+'</optgroup>';
}).join("");
writeFileSync(dir+"/index.html",`<!doctype html><html lang="en"><meta charset="utf-8"><title>Lanterns of Briar Crown · Desktop review</title>
<style>
body{font:16px system-ui;background:#0b171e;color:#efeee2;margin:0 auto;max-width:1960px;text-align:center}
header{display:flex;gap:12px;align-items:center;flex-wrap:wrap;padding:15px 2vw;position:sticky;top:0;background:#10252c}
strong{font:600 21px Georgia;color:#f4d7a1;margin-right:auto}
select,button{font:inherit;color:inherit;background:#1b3539;border:1px solid #93b3a6;border-radius:9px;padding:7px 12px}
button{cursor:pointer}button:hover,select:hover{border-color:#f4d7a1}
img{max-width:96vw;max-height:calc(100vh - 130px);object-fit:contain;margin:12px auto 0;cursor:zoom-in}
img.large{max-height:none;max-width:none;cursor:zoom-out}
p{color:#b6c7c7;margin:5px}
</style><header><strong>Lanterns of Briar Crown · Desktop review</strong>
<button id="prev" aria-label="Previous screen">←</button><select aria-label="Screen" id="scene">${entries}</select>
<button id="next" aria-label="Next screen">→</button>
<select id="size" aria-label="Viewport">${sizes.map(([w,h])=>'<option value="'+w+'">'+w+' × '+h+'</option>').join("")}</select></header>
<img id="shot" alt=""><p id="status"></p>
<script>
const scene=document.querySelector("#scene"),size=document.querySelector("#size"),shot=document.querySelector("#shot");
function render(){
  shot.src=scene.value+"-"+size.value+".jpg";
  shot.alt=scene.selectedOptions[0].text+" at "+size.selectedOptions[0].text;
  document.querySelector("#status").textContent=(scene.selectedIndex+1)+" / "+scene.length+" · Click the image for actual size.";
}
function move(n){scene.selectedIndex=(scene.selectedIndex+n+scene.length)%scene.length;render()}
document.querySelector("#prev").onclick=()=>move(-1);
document.querySelector("#next").onclick=()=>move(1);
document.onkeydown=e=>{if(e.target.tagName!=="SELECT"&&["ArrowLeft","ArrowRight"].includes(e.key))move(e.key==="ArrowLeft"?-1:1)};
shot.onclick=()=>shot.classList.toggle("large");
scene.onchange=size.onchange=render;render()
</script></html>`);
console.log("Desktop gallery includes",entries.split("<option ").length-1,"screens at three sizes.");
