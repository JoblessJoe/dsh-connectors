/** The settings page's POST operations (`{ op: 'add' | 'edit' | ... }`). */
import { parseImport } from '../store/parse-import.ts'
import type { ConnectorHub } from './hub.ts'
import { startLogin } from './login-op.ts'

type Op = (hub: ConnectorHub, body: any) => Promise<object>

async function removeConnector(hub: ConnectorHub, body: any) {
  const { desk, store, secrets } = hub.deps
  const c = hub.get(body.id)
  desk.cancel(c.spec.id)
  await c.stop()
  hub.connectors.delete(c.spec.id)
  await store.update((list) => list.filter((s) => s.id !== c.spec.id))
  await secrets.clear(c.spec.id)
  return {}
}

async function setEnabled(hub: ConnectorHub, body: any) {
  const c = hub.get(body.id)
  const spec = { ...c.spec, enabled: body.enabled === true }
  await hub.deps.store.update((list) => list.map((s) => (s.id === spec.id ? spec : s)))
  c.spec = spec
  if (spec.enabled) await c.restart()
  else { hub.deps.desk.cancel(spec.id); await c.stop('off', 'Turned off') }
  return {}
}

async function setToolEnabled(hub: ConnectorHub, body: any) {
  const c = hub.get(body.id)
  const off = new Set(c.spec.disabledTools ?? [])
  if (body.enabled === true) off.delete(String(body.tool)); else off.add(String(body.tool))
  const spec = { ...c.spec, disabledTools: [...off] }
  await hub.deps.store.update((list) => list.map((s) => (s.id === spec.id ? spec : s)))
  await c.update(spec)
  return {}
}

async function logout(hub: ConnectorHub, body: any) {
  const c = hub.get(body.id)
  await hub.deps.secrets.patch(c.spec.id, (s) => { delete s.tokens; return s })
  await c.stop('needs-login', 'Signed out')
  return {}
}

async function importServers(hub: ConnectorHub, body: any) {
  const rows = parseImport(String(body.text ?? ''))
  const added: string[] = []
  const skipped: string[] = []
  for (const row of rows) {
    let id = row.spec.id
    for (let n = 2; hub.connectors.has(id); n++) id = `${row.spec.id.slice(0, 29)}-${n}`
    if (id !== row.spec.id && body.skipExisting) { skipped.push(row.spec.id); continue }
    await hub.save({ spec: { ...row.spec, id }, bearer: row.bearer }, true)
    added.push(id)
  }
  return { added, skipped }
}

const OPS: Record<string, Op> = {
  add: async (hub, body) => ({ id: await hub.save(body, true) }),
  edit: async (hub, body) => ({ id: await hub.save(body, false) }),
  remove: removeConnector,
  enable: setEnabled,
  tool: setToolEnabled,
  reconnect: async (hub, body) => { await hub.get(body.id).restart(); return {} },
  login: startLogin,
  finish: async (hub, body) => ({ id: await hub.deps.desk.finishFromText(String(body.text ?? '')) }),
  cancel: async (hub, body) => { hub.deps.desk.cancel(String(body.id)); return {} },
  logout,
  import: importServers,
}

export async function runOperation(hub: ConnectorHub, body: any): Promise<object> {
  await hub.boot
  const op = Object.hasOwn(OPS, body?.op) ? OPS[body.op] : undefined
  if (!op) throw new Error(`Unknown operation: ${body?.op}`)
  return op(hub, body)
}
