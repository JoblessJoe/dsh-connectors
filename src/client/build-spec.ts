import type { EditorForm } from './editor-form.ts'
import { dictFrom, lines } from './text-utils.ts'

/** The server spec to send for the form, on top of the row's existing spec `s`. */
export function buildSpec(s: any, f: EditorForm) {
  const spec: any = { ...s, id: f.id, label: f.label || f.id, transport: f.transport, enabled: s.enabled !== false }
  if (f.timeout) spec.timeoutMs = Number(f.timeout) * 1000; else delete spec.timeoutMs
  if (f.transport === 'http') {
    Object.assign(spec, { url: f.url, auth: f.authMode, headers: dictFrom(f.headers, /:\s*/), scope: f.scope, clientId: f.clientId })
    delete spec.command; delete spec.args; delete spec.cwd; delete spec.env
  } else {
    Object.assign(spec, { command: f.command, args: lines(f.args), cwd: f.cwd, env: dictFrom(f.env, /=/) })
    delete spec.url; delete spec.auth; delete spec.headers; delete spec.scope; delete spec.clientId
  }
  return spec
}
