// Inventory dialogue choices for the story review. Matching code is a lead, not proof of redundancy.
import ts from 'typescript'
import { report } from './browser.mjs'
import { at, enclosing, field, scan } from './report-source.mjs'

const groups = new Map()
const rows = []
for (const file of ['src/App.tsx','src/components/modals.tsx','src/components/Chapter5Spike.tsx']) {
  scan(file, n => {
    const action = ts.isCallExpression(n) && n.expression.getText() === 'action'
    if (!action && !ts.isObjectLiteralExpression(n)) return
    const label = action ? n.arguments[1] : field(n, 'label')
    const effect = action ? n.arguments[2] : field(n,'effect')
    if (!label || !effect) return
    const owner = enclosing(n, p => ts.isVariableDeclaration(p) || ts.isFunctionDeclaration(p))
    const group = enclosing(n, p => ts.isArrayLiteralExpression(p)) ?? owner
    const row = { source: at(n), owner: owner?.name?.getText() ?? 'shared',
      label: label.getText().replace(/\s+/g, ' '), effect: effect.getText().replace(/\s+/g,' ') }
    rows.push(row)
    const key = [group?.getSourceFile().fileName, group?.pos, row.effect].join('|')
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(row)
  })
}
const duplicates = [...groups.values()].filter(group => group.length > 1)
await report('dialogue-choices.json', rows)
const lines = ['# Choice review', '',
  rows.length + ' labeled actions found. Review generated lists, nested choices and story text separately.',
  'Matching handlers in a shared list or function can be intentional when the views differ.', '']
for (const group of duplicates)
  lines.push('- ' + group.map(row => row.source + ' ' + row.label).join(' / '))
await report('dialogue-review.md', lines.join('\n')+'\n')
console.log(rows.length+' labeled actions, '+duplicates.length+' groups with matching handlers')
