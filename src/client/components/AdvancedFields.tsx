import type { Row } from '../types.ts'
import type { EditorForm } from '../editor-form.ts'
import { Field } from './Field.tsx'

/** The collapsible "Advanced" fields. */
export function AdvancedFields({ form: f, row }: { form: EditorForm; row?: Row }) {
  const timeout = (
    <Field label="Timeout per call (seconds)"><input value={f.timeout} inputMode="numeric" placeholder="120" onChange={(e) => f.setTimeoutS(e.target.value)} /></Field>
  )
  if (f.transport === 'http') {
    return (
      <div className="dcx-grid">
        <Field label="Extra headers (Name: value)"><textarea value={f.headers} onChange={(e) => f.setHeaders(e.target.value)} /></Field>
        <div className="dcx-form" style={{ minWidth: 0, gap: 12 }}>
          <Field label="OAuth scope"><input value={f.scope} placeholder="Server default" onChange={(e) => f.setScope(e.target.value)} /></Field>
          {timeout}
        </div>
        <Field label="OAuth client id (optional)"><input value={f.clientId} onChange={(e) => f.setClientId(e.target.value)} /></Field>
        <Field label="OAuth client secret">
          <input type="password" autoComplete="off" value={f.clientSecret} placeholder={row?.secrets.clientSecret ? 'Saved. Leave empty to keep it.' : ''} onChange={(e) => f.setClientSecret(e.target.value)} />
        </Field>
      </div>
    )
  }
  return (
    <div className="dcx-grid">
      <Field label="Environment (KEY=value)"><textarea value={f.env} onChange={(e) => f.setEnv(e.target.value)} /></Field>
      <div className="dcx-form" style={{ minWidth: 0, gap: 12 }}>
        <Field label="Working folder"><input value={f.cwd} onChange={(e) => f.setCwd(e.target.value)} /></Field>
        {timeout}
      </div>
    </div>
  )
}
