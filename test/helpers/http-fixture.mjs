import { spawn } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

export const fixture = join(dirname(fileURLToPath(import.meta.url)), 'fixture-server.mjs')

export function httpFixture(port, token, env = {}) {
  return new Promise((resolve) => {
    const p = spawn(process.execPath, [fixture, 'http', String(port), ...(token ? [token] : [])], { stdio: ['ignore', 'pipe', 'inherit'], env: { ...process.env, ...env } })
    p.stdout.once('data', () => resolve(p))
  })
}
