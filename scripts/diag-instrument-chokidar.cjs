// Log every `change` event chokidar's 50ms throttle drops while polling.
const fs = require('node:fs')
const path = require('node:path')
const { createRequire } = require('node:module')
const req = createRequire(path.resolve('packages/vite/package.json'))
const file = path.join(path.dirname(req.resolve('chokidar/package.json')), 'index.js')
let s = fs.readFileSync(file, 'utf8')
const old = `    const isThrottled = !this._throttle(EV_CHANGE, path, 50);
    if (isThrottled) return this;`
if (!s.includes(old)) throw new Error('pattern not found')
s = s.replace(old, `    const __now = Date.now();
    const __last = (this.__diagLast || (this.__diagLast = new Map())).get(path);
    this.__diagLast.set(path, __now);
    const isThrottled = !this._throttle(EV_CHANGE, path, 50);
    if (isThrottled) {
      if (opts.usePolling) console.error('[diag-throttle] dropped change ' + path + ' gap=' + (__last === undefined ? '?' : __now - __last) + 'ms');
      return this;
    }`)
fs.writeFileSync(file, s)
console.log('instrumented', file)
