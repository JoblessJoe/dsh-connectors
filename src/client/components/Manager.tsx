import { useCallback, useState } from 'react'
import {
  Button,
  IconLinkOutlineRegular as LinkIcon,
  IconPlusOutlineRegular as PlusIcon,
} from '@deepseek-ai/dsh-client-ui-primitives'
import { useStore } from '../connector-store.ts'
import { ConnectorItem } from './ConnectorItem.tsx'
import { EditorDialog } from './EditorDialog.tsx'
import { ImportDialog } from './ImportDialog.tsx'

/** The manager view, shown in the sidebar panel and in Settings. */
export function Manager() {
  const s = useStore()
  const [dialog, setDialog] = useState<null | 'add' | 'import' | { edit: string }>(null)
  const rows = s.rows
  const editing = dialog && typeof dialog === 'object' ? rows?.find((r) => r.spec.id === dialog.edit) : undefined
  const close = useCallback(() => setDialog(null), [])
  const connected = rows?.filter((r) => r.status.state === 'connected').length ?? 0

  return (
    <div className="dcx">
      <div className="dcx-head">
        <div>
          <h2 className="dcx-title">Connectors</h2>
          <p className="dcx-sub">
            Give your agents tools from any MCP server. Changes apply right away.
            {rows && rows.length > 0 && ` ${connected} of ${rows.length} connected.`}
          </p>
        </div>
        <div className="dcx-actions">
          <Button variant="outline" onClick={() => setDialog('import')}>Import</Button>
          <Button variant="primary" icon={<PlusIcon size={16} />} onClick={() => setDialog('add')}>Add connector</Button>
        </div>
      </div>
      {s.error && <div className="dcx-msg dcx-err">{s.error}</div>}
      {rows === null ? <div className="dcx-empty">Loading…</div>
        : rows.length === 0 ? (
          <div className="dcx-list"><div className="dcx-empty">
            <div className="dcx-ico"><LinkIcon size={18} /></div>
            <div>No connectors yet.<br />Add a server, or import your Claude Desktop config.</div>
          </div></div>
        ) : (
          <div className="dcx-list">
            {rows.map((r) => <ConnectorItem key={r.spec.id} row={r} onEdit={() => setDialog({ edit: r.spec.id })} />)}
          </div>
        )}
      {dialog === 'add' && <EditorDialog onClose={close} />}
      {dialog === 'import' && <ImportDialog onClose={close} />}
      {editing && <EditorDialog row={editing} onClose={close} />}
    </div>
  )
}
