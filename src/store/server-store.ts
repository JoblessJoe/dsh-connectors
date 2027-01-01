/**
 * The connector list: plain, non-secret server settings in one JSON file.
 * Secrets (bearer tokens, client secrets, OAuth grants) never land here —
 * they live in dsh's credential store, see auth/secrets.ts.
 */
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { normalize } from './normalize.ts'
import type { ServerSpec } from './server-spec.ts'

/** Reads and atomically rewrites the JSON file; serializes its own writes. */
export class ServerStore {
  private chain: Promise<unknown> = Promise.resolve()
  constructor(readonly file: string) {}

  async list(): Promise<ServerSpec[]> {
    let raw: string
    try { raw = await readFile(this.file, 'utf8') } catch (e: any) {
      if (e?.code === 'ENOENT') return []
      throw e
    }
    const data = JSON.parse(raw)
    const rows: unknown[] = Array.isArray(data?.servers) ? data.servers : []
    const out: ServerSpec[] = []
    for (const row of rows) {
      try { out.push(normalize(row)) } catch { /* a hand-edited bad row is skipped, not fatal */ }
    }
    return out
  }

  /** Apply `edit` to the current list and save; returns the new list. */
  update(edit: (servers: ServerSpec[]) => ServerSpec[]): Promise<ServerSpec[]> {
    const run = this.chain.then(async () => {
      const next = edit(await this.list())
      await mkdir(dirname(this.file), { recursive: true })
      const tmp = `${this.file}.${process.pid}.tmp`
      await writeFile(tmp, JSON.stringify({ version: 1, servers: next }, null, 2) + '\n', { mode: 0o600 })
      await rename(tmp, this.file)
      return next
    })
    this.chain = run.catch(() => undefined)
    return run
  }
}
