import ts from 'typescript'
import { readdirSync } from 'node:fs'
import { report } from './browser.mjs'
import { scan, at, enclosing } from './report-source.mjs'

const limit=Number(process.argv[2]??150)
if(!Number.isSafeInteger(limit)||limit<1)throw Error('Supply a positive word count')
const passages=[]
const files=['src/App.tsx','src/components/modals.tsx','src/components/Chapter5Spike.tsx',
  ...readdirSync('src/story').filter(f=>f.endsWith('.ts')).map(f=>'src/story/'+f)]
for(const file of files) {
  const chapter=file.match(/chapter([1-5])/i)?.[1]??'Shared'
  scan(file,n=>{
    let text
    let kind='literal'
    if(ts.isStringLiteralLike(n)) text=n.text
    else if(ts.isTemplateExpression(n)){
      text=[n.head.text,...n.templateSpans.map(span=>span.literal.text)].join(' … ')
      kind='template'
    } else if(ts.isArrayLiteralExpression(n) && n.parent.left?.getText()==='paragraphs' &&
              n.elements.every(ts.isStringLiteralLike)){
      text=n.elements.map(el=>el.text).join(' ')
      kind='paragraphs'
    } else return
    text=text.trim().replace(/\s+/g,' ')
    const words=text.split(' ').filter(w=>/[\p{L}\d]/u.test(w)).length
    const group=enclosing(n,p=>ts.isCaseClause(p)||ts.isPropertyAssignment(p)||ts.isVariableDeclaration(p)||ts.isFunctionDeclaration(p))
    const context=(group?.name??group?.expression)?.getText()??'—'
    if(words>=Math.min(25,limit)) passages.push({chapter,context,source:at(n),words,kind,text})
    // Combined paragraphs should not be counted twice. Dynamic templates can contain branches.
    if(kind==='paragraphs')return false
  })
}
passages.sort((a,b)=>b.words-a.words)
const lines=['# Reading opportunities · source scan','',
  'Review passages of '+limit+' words or more and the longest example in each section. Look for a moment to act, inspect or ask a question. Protect uninterrupted emotional scenes.','',
  'These are authored strings from story modules and shared UI. Chapter labels come from filenames. Shared includes App.tsx. Literal paragraph lists assigned to paragraphs are joined. Template counts omit substitutions. Split text, dynamic branches, reuse, unshown copy and player actions require checking in the game. These counts do not measure reading time or route length.']
for(const chapter of ['1','2','3','4','5','Shared']){
  const rows=passages.filter(p=>p.chapter===chapter)
  const flagged=rows.filter(p=>p.words>=limit)
  lines.push('','## '+(chapter==='Shared'?'Shared and inline copy':'Chapter '+chapter),'',
    flagged.length+' flagged.','',
    '| Words | Source | Context | Form | Opening |','|---:|---|---|---|---|')
  for(const p of flagged.length?flagged:rows.slice(0,1)){
    lines.push('| '+[p.words,p.source,p.context,p.kind,p.text.slice(0,92)+'…'].map(s=>String(s).replaceAll('|','&#124;')).join(' | ')+' |')
  }
}
await report('pacing.md',lines.join('\n')+'\n')
console.log('Pacing · '+passages.filter(p=>p.words>=limit).length+' passages at or above '+limit+' words')
