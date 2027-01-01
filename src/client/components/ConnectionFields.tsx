import type { Row } from '../types.ts'
import type { EditorForm } from '../editor-form.ts'
import { Field } from './Field.tsx'

/** The always-visible fields: where the server is and how to authenticate. */
export function ConnectionFields({ form: f, row }: { form: EditorForm; row?: Row }) {
  if (f.transport === 'http') {
    return (
      <>
        <Field label="Server URL"><input value={f.url} placeholder="https://example.com/mcp" onChange={(e) => f.setUrl(e.target.value)} /></Field>
        <Field label="Authentication">
          <select value={f.authMode} onChange={(e) => f.setAuthMode(e.target.value)}>
            <option value="oauth">Sign in (OAuth) — most hosted connectors</option>
            <option value="bearer">Token / API key</option>
            <option value="none">None</option>
          </select>
        </Field>
        {f.authMode === 'bearer' && (
          <Field label="Token">
            <input type="password" autoComplete="off" value={f.bearer} placeholder={row?.secrets.bearer ? 'Saved. Leave empty to keep it.' : 'Paste the token'} onChange={(e) => f.setBearer(e.target.value)} />
          </Field>
        )}
      </>
    )
  }
  return (
    <>
      <Field label="Command"><input value={f.command} placeholder="npx, uvx, docker or a full path" onChange={(e) => f.setCommand(e.target.value)} /></Field>
      <Field label="Arguments, one per line">
        <textarea value={f.args} placeholder={'-y\n@modelcontextprotocol/server-filesystem\n/home/me/notes'} onChange={(e) => f.setArgs(e.target.value)} />
      </Field>
    </>
  )
}
