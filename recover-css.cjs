const fs = require('fs')
const { execSync } = require('child_process')

const jsonlPath = 'C:\\Users\\ivnln\\.claude\\projects\\C--Users-ivnln-aquatrack\\478c2772-f114-41f0-a302-34d241fb4dbc.jsonl'
const lines = fs.readFileSync(jsonlPath, 'utf-8').split('\n')

let css = execSync('git show HEAD:src/index.css', { cwd: 'C:\\Users\\ivnln\\aquatrack' }).toString()
css = css.replace(/\r\n/g, '\n')
console.log('base length', css.length)

const ops = []
for (const line of lines) {
  if (!line.trim()) continue
  let data
  try { data = JSON.parse(line) } catch { continue }
  const content = data?.message?.content
  if (!Array.isArray(content)) continue
  for (const part of content) {
    if (part.type !== 'tool_use') continue
    const fp = part.input?.file_path || ''
    if (!fp.endsWith('index.css')) continue
    if (part.name === 'Edit') {
      ops.push({ kind: 'edit', old: part.input.old_string, neu: part.input.new_string, all: part.input.replace_all })
    } else if (part.name === 'Write') {
      ops.push({ kind: 'write', content: part.input.content })
    }
  }
}

// Filter out Write ops (they replace whole file with partial content)
const edits = ops.filter(o => o.kind === 'edit')
console.log('edits found:', edits.length)

let applied = 0
for (const op of edits) {
  const o = op.old.replace(/\r\n/g, '\n')
  const n = op.neu.replace(/\r\n/g, '\n')
  if (!css.includes(o)) {
    console.log('SKIP:', JSON.stringify(o.slice(0, 80)))
    continue
  }
  css = op.all ? css.split(o).join(n) : css.replace(o, n)
  applied++
}

console.log('applied edits:', applied, 'final length:', css.length)
fs.writeFileSync('C:\\Users\\ivnln\\aquatrack\\src\\index.css', css)
console.log('written')
