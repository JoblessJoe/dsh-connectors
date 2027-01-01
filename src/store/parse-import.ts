import { normalize } from './normalize.ts'
import type { ServerSpec } from './server-spec.ts'
import { slugify } from './slugify.ts'

export interface ImportRow { spec: ServerSpec; bearer?: string }

function importStdio(name: string, id: string, row: any): ImportRow {
  return { spec: normalize({ id, label: name, transport: 'stdio', command: row.command, args: row.args, cwd: row.cwd, env: row.env }) }
}

function importHttp(name: string, id: string, row: any, url: unknown): ImportRow {
  const headers = { ...(row.headers ?? {}) }
  let bearer: string | undefined
  for (const k of Object.keys(headers)) {
    if (k.toLowerCase() !== 'authorization') continue
    bearer = String(headers[k]).replace(/^Bearer\s+/i, '')
    delete headers[k]
  }
  return { spec: normalize({ id, label: name, transport: 'http', url, headers, auth: bearer ? 'bearer' : 'oauth' }), bearer }
}

/**
 * Parse a Claude Desktop / Cursor / VS Code style `mcpServers` JSON blob into
 * specs. Secret-looking values come back separately so they go to the
 * credential store, not the plain file.
 */
export function parseImport(text: string): ImportRow[] {
  let data: any
  try { data = JSON.parse(text) } catch { throw new Error('That is not valid JSON.') }
  const table = data?.mcpServers ?? data?.servers ?? data
  if (!table || typeof table !== 'object' || Array.isArray(table)) throw new Error('Expected an object like {"mcpServers": {"name": {...}}}.')
  const out: ImportRow[] = []
  for (const [name, row] of Object.entries<any>(table)) {
    if (!row || typeof row !== 'object') continue
    const id = slugify(name)
    if (row.command) { out.push(importStdio(name, id, row)); continue }
    const url = row.url ?? row.serverUrl
    if (url) out.push(importHttp(name, id, row, url))
  }
  if (!out.length) throw new Error('No servers found in that JSON.')
  return out
}
