import { readFile, access } from 'node:fs/promises'
import { report } from './browser.mjs'

// Every Chapter 5 scene must have an explicit comparison group.
const source = await readFile('src/data/chapter5Art.ts','utf8')
const scenes = new Map([...source.matchAll(/"([\w-]+)":\s*\{\s*src: new URL\("\.\.\/\.\.\/assets\/(scenes\/[^"]+)"[^\n]+?alt: "([^"]+)"/g)]
  .map(([,id,file,alt])=>[id,{id,file,alt}]))
const expected = source.match(/assets\/scenes\//g)?.length
if (!expected || scenes.size!==expected) throw Error('Scene registry changed. Verify all art bindings.')
const groups=JSON.parse(await readFile('scripts/review/sequences.json','utf8').then(t=>t.replace(/^\uFEFF/,'')))
// Earlier chapters use direct URLs. Resolve selected scenes by stem so revisions stay visible.
const earlier = await Promise.all(['src/App.tsx','src/data/dialogueArt.ts','src/components/modals.tsx']
  .map(path=>readFile(path,'utf8')))
for(const id of new Set(groups.flatMap(g=>g.ids).filter(id=>id.startsWith('early/')))){
  const stem=id.slice(6)
  const files=[...new Set([...earlier.join('\n').matchAll(/assets\/(scenes\/([\w-]+)-v\d+\.webp)/g)]
    .filter(m=>m[2]===stem).map(m=>m[1]))]
  if(files.length!==1) throw Error('Expected one production binding for '+id)
  scenes.set(id,{id,file:files[0],alt:stem.replaceAll('-',' ')})
}
const covered=new Set()
for(const group of groups){
  group.frames=group.ids.map(id=>{
    if(!scenes.has(id)) throw Error('Missing scene '+id)
    covered.add(id)
    return scenes.get(id)
  })
  for(const file of [...group.frames.map(f=>f.file),...group.refs]) await access('assets/'+file)
}
for(const id of scenes.keys()) if(!covered.has(id)) throw Error('No review context for '+id)
const template=await readFile('scripts/review/gallery.html','utf8')
await report('gallery.html',template.replace('/*DATA*/',()=>JSON.stringify(groups).replaceAll('<','\\u003c')))
console.log(covered.size+' registered scenes in '+groups.length+' visual comparisons')
