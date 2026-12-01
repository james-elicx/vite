// diag only: run a spec repeatedly, print trace around failures
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
const [, , project, spec, iterations, marker] = process.argv
let fails = 0
fs.mkdirSync('diag-out', { recursive: true })
for (let i = 0; i < Number(iterations); i++) {
  const r = spawnSync(
    'pnpm',
    ['exec', 'vitest', 'run', '-c', 'vitest.config.e2e.ts', '--project', project, spec],
    { encoding: 'utf8', shell: true, env: { ...process.env, [process.env.DIAG_ENV || 'VITE_DIAG']: '1' }, maxBuffer: 1 << 28 },
  )
  const out = (r.stdout + r.stderr).replace(/\x1b\[[0-9;]*m/g, '')
  fs.writeFileSync(`diag-out/${i}.log`, out)
  const failed = r.status !== 0
  console.log(`iteration ${i}: ${failed ? 'FAILED' : 'ok'}`)
  if (!failed) continue
  fails++
  const lines = out.split('\n')
  console.log(lines.filter((l) => /^ FAIL|^Error:|Timeout waiting/.test(l)).join('\n'))
  const idx = lines.findIndex((l) => l.includes(marker))
  if (idx >= 0) console.log(lines.slice(idx, idx + 160).map((l) => l.slice(0, 400)).join('\n'))
}
console.log(`fails=${fails}/${iterations}`)
