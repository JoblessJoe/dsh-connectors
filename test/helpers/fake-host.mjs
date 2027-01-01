import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { apply } from '../../lib/index.js'

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/** Just enough of a dsh host context. */
export function fakeHost() {
  const tools = new Map()
  const records = new Map()
  const disposers = []
  let route
  const web = new Map()
  const ctx = {
    webServer: { register(r) { web.set(r.path, r.handler); return () => web.delete(r.path) } },
    tools: { register(def) { tools.set(def.name, def); return () => tools.delete(def.name) } },
    connection: { fetch: { register(r) { route = r; return async () => {} } } },
    credentials: {
      async readRecord(k) { return records.get(k) },
      async modifyRecord(k, fn) { const next = await fn(records.get(k)); if (next) records.set(k, next); return next },
      async deleteRecord(k) { records.delete(k) },
    },
    inject() {}, // update-kit's restart route binds to the connection service; not under test here
    effect(fn) { const d = fn(); if (typeof d === 'function') disposers.push(d) },
  }
  const dir = mkdtempSync(join(tmpdir(), 'dshc-'))
  const file = join(dir, 'connectors.json')
  apply(ctx, { file, callbackPort: 47000 + Math.floor(Math.random() * 900) })
  const call = async (body) => {
    const res = await route.fetch(new Request('http://x/api/dsh-connectors', body ? { method: 'POST', body: JSON.stringify(body) } : {}))
    return res.json()
  }
  const until = async (id, state, ms = 10000) => {
    const end = Date.now() + ms
    for (;;) {
      const s = (await call()).servers.find((x) => x.spec.id === id)?.status
      if (s?.state === state) return s
      if (Date.now() > end) throw new Error(`${id}: wanted ${state}, got ${s?.state} ${s?.message}`)
      await sleep(100)
    }
  }
  const hit = (path) => new Promise((resolve) => {
    const res = { status: 0, body: '', writeHead(code) { this.status = code; return this }, end(b = '') { this.body = String(b); resolve(this) } }
    web.get(path.split('?')[0])({ method: 'GET', url: path }, res)
  })
  return { tools, records, call, until, file, hit, dispose: () => disposers.forEach((d) => d()) }
}
