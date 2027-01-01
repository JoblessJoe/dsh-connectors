import { useState } from 'react'
import {
  Button, Modal, SegmentedControl,
  IconChevronDownOutlineRegular as ChevronDownIcon,
  IconChevronRightOutlineRegular as ChevronRightIcon,
} from '@deepseek-ai/dsh-client-ui-primitives'
import { api } from '../api.ts'
import { buildSpec } from '../build-spec.ts'
import { store } from '../connector-store.ts'
import { useEditorForm } from '../editor-form.ts'
import { startSignIn } from '../start-sign-in.ts'
import { slug } from '../text-utils.ts'
import type { Row } from '../types.ts'
import { AdvancedFields } from './AdvancedFields.tsx'
import { ConnectionFields } from './ConnectionFields.tsx'
import { Field } from './Field.tsx'

export function EditorDialog({ row, onClose }: { row?: Row; onClose: () => void }) {
  const s = row?.spec ?? {}
  const f = useEditorForm(row)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const save = async () => {
    setBusy(true); setError('')
    try {
      const res = await api({ op: row ? 'edit' : 'add', spec: buildSpec(s, f), bearer: f.bearer, clientSecret: f.clientSecret })
      if (!row && f.transport === 'http' && f.authMode === 'oauth') void startSignIn(res.id)
      void store.refresh()
      onClose()
    } catch (e: any) { setError(e.message) } finally { setBusy(false) }
  }

  const footer = (
    <div className="dcx-row" style={{ justifyContent: 'flex-end' }}>
      <Button variant="ghost" onClick={onClose}>Cancel</Button>
      <Button variant="primary" disabled={busy || !f.id || (f.transport === 'http' ? !f.url : !f.command)} onClick={save}>{row ? 'Save' : 'Add connector'}</Button>
    </div>
  )

  return (
    <Modal open className="dcx-dialog" onClose={onClose} title={row ? `Edit ${s.label}` : 'Add connector'} closeLabel="Close"
      description={row ? undefined : 'Any MCP server: a hosted one you sign in to, or a program on this machine.'} footer={footer}>
      <div className="dcx-form">
        <SegmentedControl id="dcx-transport" label="Connector type" value={f.transport} onChange={f.setTransport}
          options={[{ value: 'http', label: 'Remote URL' }, { value: 'stdio', label: 'Local command' }]} />
        <div className="dcx-grid">
          <Field label="Name">
            <input value={f.label} placeholder="e.g. Linear" autoFocus onChange={(e) => { f.setLabel(e.target.value); if (!f.idTouched) f.setId(slug(e.target.value)) }} />
          </Field>
          <Field label="Id (tools appear as mcp__id__…)">
            <input value={f.id} disabled={!!row} onChange={(e) => { f.setIdTouched(true); f.setId(e.target.value) }} />
          </Field>
        </div>
        <ConnectionFields form={f} row={row} />
        <button type="button" className="dcx-link" onClick={() => f.setMore(!f.more)}>
          {f.more ? <ChevronDownIcon size={14} /> : <ChevronRightIcon size={14} />} Advanced
        </button>
        {f.more && <AdvancedFields form={f} row={row} />}
        {error && <div className="dcx-msg dcx-err">{error}</div>}
      </div>
    </Modal>
  )
}
