import ts from 'typescript'
import { report } from './browser.mjs'
import { scan, at, enclosing, field } from './report-source.mjs'
import { readdirSync } from 'node:fs'

const stats=new Map()
scan('src/data/character.ts',n=>{
  if(ts.isVariableDeclaration(n)&&n.name.getText()==='STAT_ORDER')
    for(const s of n.initializer.elements)stats.set(s.text,{checks:[],skills:[],growth:[],core:new Set()})
})
if(!stats.size)throw Error('Missing STAT_ORDER')
const chapterByFunction={
  openGateEvent:1, openRootMuralDialogue:1, openCellarFungusDialogue:1,
  openCartDialogue:1, openShrineDialogue:1, openExitDoorDialogue:1,
  openCollarKennelDialogue:2, inspectUnderwayAmbushApproach:4
}
const dispatch=[]
function record(stat,chapter,label,dc,node){
  if(!stats.has(stat))throw Error('Unknown attribute at '+at(node))
  stats.get(stat).checks.push({chapter,label,dc,source:at(node)})
}
for(const path of readdirSync('src',{recursive:true}).filter(f=>/\.tsx?$/.test(f))){
  const file='src/'+path.replaceAll('\\','/')
  scan(file,n=>{
    if(ts.isCallExpression(n)&&n.expression.getText()==='resolveSkillCheck'){
      const [,stat,dc]=n.arguments
      if(!stat||!ts.isStringLiteralLike(stat))dispatch.push(at(n))
      else {
        const owner=enclosing(n,p=>ts.isVariableDeclaration(p)&&chapterByFunction[p.name.getText()])
        const label=owner?.name.getText()
        record(stat.text,chapterByFunction[label]??'?',label??'Check assignment',dc?.getText(),n)
      }
    }
    if(file==='src/game/crafting.ts' && ts.isObjectLiteralExpression(n) && field(n,'dc'))
      record('Craft',1,'Ordinary brewing',field(n,'dc').getText(),n)
    if(ts.isObjectLiteralExpression(n)){
      const stat=field(n,'stat')?.text
      const name=field(n,'name')?.text
      if(stat&&stats.has(stat)){
        const watch=field(n,'readFlag')?.text
        const recruit=enclosing(n,p=>ts.isVariableDeclaration(p)&&p.name.getText()==='checkCfg')
        const chapter=file.match(/chapter(\d+)/i)?.[1]??(watch||recruit?1:'?')
        const label=name??n.parent.name?.getText()??(recruit?'Companion interaction':'Check assignment')
        record(stat,chapter,label,field(n,'dc')?.getText()??'shared',n)
      }
      const mods=field(n,'stats')
      if(name&&mods&&ts.isArrayLiteralExpression(mods)){
        for(const m of mods.elements)stats.get(m.text)?.skills.push(name)
      }
      if(name&&enclosing(n,p=>ts.isVariableDeclaration(p)&&p.name.getText()==='HERO_GROWTH_OPTIONS')){
        for(const bonus of field(n,'bonuses')?.properties??[])stats.get(bonus.name.getText())?.growth.push(name)
      }
    }
    if(file==='src/game/heroMoves.ts'&&ts.isObjectLiteralExpression(n)){
      const name=field(n,'name')?.text
      if(name==='Strike') stats.get('Might').core.add('Strike')
    }
    if(ts.isCallExpression(n)&&n.expression.getText()==='contactOdds'&&file==='src/App.tsx'){
      for(const [i,arg] of n.arguments.slice(0,3).entries()){
        const stat=['Agility','Precision','Instinct'][i]
        if(arg.getText().includes('derivedStats.'+stat))
          stats.get(stat).core.add(['Evasion','Accuracy','Critical chance'][i])
      }
    }
    if(ts.isCallExpression(n)&&n.expression.getText()==='shakenPenalty')stats.get('Grit').core.add('Shaken resistance')
    if(ts.isFunctionDeclaration(n)&&n.name?.text==='growthHpGain')stats.get('Vitality').core.add('HP growth')
    if(ts.isPropertyAccessExpression(n)&&stats.has(n.name.text)&&['derivedStats','baseStats'].includes(n.expression.getText())){
      if(enclosing(n,p=>ts.isCallExpression(p)&&['contactOdds','shakenPenalty'].includes(p.expression.getText())))return
      const obj=enclosing(n,p=>ts.isObjectLiteralExpression(p)&&field(p,'name')?.text)
      const roll=enclosing(n,p=>ts.isVariableDeclaration(p)&&p.name.getText()==='heroRoll')
      const label=field(obj??{},'name')?.text??(roll?'Initiative':
        file.endsWith('state.ts')&&n.name.text==='Vitality'?'Starting HP':
        n.name.text==='Guard'&&n.parent.getText().includes('Guard / 3')?'Damage reduction':at(n))
      stats.get(n.name.text).core.add(label)
    }
  })
}
const chapters=[1,2,3,4,5]
const lines=['# Attribute opportunities · current implementation','',
  'Numbers count literal check sites or configuration entries by chapter. A dash means no matching source was found. This is not a count of guaranteed opportunities. Branches, shared checks, automatic benefits and equipment availability vary. No credit is given for a stat bonus alone.','',
  '| Attribute | 1 | 2 | 3 | 4 | 5 | Direct uses | Skill definitions | Growth |',
  '|---|---:|---:|---:|---:|---:|---|---|---|']
for(const [name,{checks,skills,growth,core}] of stats){
  lines.push('| '+[name,...chapters.map(c=>checks.filter(v=>Number(v.chapter)===c).length||'—'),
    [...core].join(', ')||'—',skills.join(', ')||'—',growth.join(', ')||'—'].join(' | ')+' |')
}
lines.push('','## Review first','')
for(const [name,{checks,skills,core}] of stats){
  if(!checks.length&&!core.size)lines.push('- **'+name+'** '+(skills.length?'Only found on equipment skills. Check availability.':'No check, core use or skill definition found.'))
}
lines.push('','## Check evidence','','| Chapter | Attribute | Check | DC | Source |','|---|---|---|---|---|')
const rows=[...stats].flatMap(([name,record])=>record.checks.map(check=>({...check,name})))
for(const r of rows.sort((a,b)=>String(a.chapter).localeCompare(String(b.chapter))))
  lines.push('| '+[r.chapter,r.name,r.label,r.dc,r.source].join(' | ')+' |')
lines.push('','The scanner follows literal resolveSkillCheck calls and stat configurations, direct derivedStats/baseStats properties, named stats arrays and HERO_GROWTH_OPTIONS. Shared UI checks use their earliest chapter. Verify inferred categories after code changes. A question mark means the chapter needs assignment. Dynamic calls (excluded to avoid counting both the definition and its use) appear at '+dispatch.join(', ')+'.')
await report('attributes.md',lines.join('\n')+'\n')
console.log(stats.size+' attributes, '+rows.length+' check sites/configurations')
