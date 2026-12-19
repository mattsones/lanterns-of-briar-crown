import ts from 'typescript'
import { readFileSync } from 'node:fs'

export function scan(path, inspect) {
  const file=ts.createSourceFile(path, readFileSync(path,'utf8'), ts.ScriptTarget.Latest, true)
  if(file.parseDiagnostics.length) throw Error('Parse failed for '+path)
  function visit(n) {
    if (inspect(n) !== false) ts.forEachChild(n,visit)
  }
  visit(file)
}
export function at(n) {
  const file=n.getSourceFile()
  const line=file.getLineAndCharacterOfPosition(n.getStart()).line+1
  return '['+file.fileName.split('/').pop()+':'+line+'](../'+file.fileName+'#L'+line+')'
}
export function field(obj,key) {
  return obj.properties?.find(p=>p.name?.getText()===key)?.initializer
}
export function enclosing(n,match) {
  for(let p=n.parent;p;p=p.parent) if(match(p)) return p
}
