// Log every process kill-port would kill on Windows, with its image name.
const fs = require('node:fs')
const path = require('node:path')
const { createRequire } = require('node:module')
const req = createRequire(path.resolve('playground/package.json'))
const file = req.resolve('kill-port')
let s = fs.readFileSync(file, 'utf8')
const old = "        return sh(`TaskKill /F /PID ${pids.join(' /PID ')}`)"
if (!s.includes(old)) throw new Error('pattern not found')
s = s.replace(old, `        const exact = new RegExp(\`^ *\${method.toUpperCase()} *[^ ]*:\${port}(?!\\\\d)\`)
        const wrong = linesWithLocalPort.filter((l) => !exact.test(l))
        return sh('tasklist /FO CSV /NH').then((tl) => {
          const names = new Map((tl.stdout || '').split('\\n').map((l) => l.split('","')).filter((c) => c.length > 1).map((c) => [c[1], c[0].replace(/^"/, '')]))
          console.error('[diag-killport] port=' + port + ' self=' + process.pid + ' ppid=' + process.ppid + ' pids=' + JSON.stringify(pids.map((p) => p.trim() + ':' + names.get(p.trim()))) + ' prefixOnly=' + JSON.stringify(wrong.map((l) => l.trim().replace(/ +/g, ' '))))
          return sh(\`TaskKill /F /PID \${pids.join(' /PID ')}\`)
        })`)
fs.writeFileSync(file, s)
console.log('instrumented', file)
