/**
 * dsh-connectors — host half.
 *
 * Claude-style connectors for DeepSeek Harness: add any MCP server (remote
 * with OAuth sign-in, bearer token or no auth; or a local stdio command) from
 * Settings → Connectors, without editing YAML or restarting dsh.
 */
export { apply, type Config } from './host/plugin.ts'
export { parseImport } from './store/parse-import.ts'

export const name = 'dsh-connectors'
export const inject = ['tools', 'connection', 'credentials', 'webServer']
