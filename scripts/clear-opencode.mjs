import { execFileSync } from 'node:child_process'
import { createInterface } from 'node:readline/promises'
import { stdin as input, stdout as output } from 'node:process'

const opencode = process.env.OPENCODE_BIN || 'opencode'

function errorText(error) {
  return error.stderr?.toString().trim() || error.message
}

let raw
try {
  raw = execFileSync(opencode, ['session', 'list', '--format', 'json', '--max-count', '1000000'], {
    encoding: 'utf8',
  })
} catch (error) {
  console.error(`Failed to list OpenCode sessions: ${errorText(error)}`)
  process.exit(1)
}

let sessions
try {
  sessions = JSON.parse(raw)
} catch {
  console.error('Failed to parse the OpenCode session list.')
  process.exit(1)
}
if (!Array.isArray(sessions)) {
  console.error('Unexpected OpenCode session list output.')
  process.exit(1)
}

if (sessions.length === 0) {
  console.log('No OpenCode sessions found in this project.')
  process.exit(0)
}

console.log(
  `OpenCode sessions in this project (${sessions.length} top-level sessions; child sessions are removed with their parent):`,
)
for (const [index, session] of sessions.entries()) {
  const when = session.updated ? new Date(session.updated).toLocaleString() : ''
  console.log(
    `  ${String(index + 1).padStart(3)}. ${session.id}  ${when}  ${session.title || '(untitled)'}`,
  )
}

const rl = createInterface({ input, output })
let answer
try {
  answer = (
    await rl.question(
      `\nDelete all ${sessions.length} sessions? This cannot be undone. Type "y" or "yes" to continue: `,
    )
  )
    .trim()
    .toLowerCase()
} finally {
  rl.close()
}

if (answer !== 'y' && answer !== 'yes') {
  console.log('Cancelled.')
  process.exit(0)
}

let deleted = 0
for (const session of sessions) {
  try {
    execFileSync(opencode, ['session', 'delete', session.id], { stdio: 'ignore' })
    deleted++
    console.log(`Deleted ${session.id}`)
  } catch (error) {
    console.error(`Failed to delete ${session.id}: ${errorText(error)}`)
  }
}

console.log(`Deleted ${deleted} of ${sessions.length} sessions.`)
if (deleted !== sessions.length) process.exit(1)
