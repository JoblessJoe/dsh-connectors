import { useState } from 'react'
import { Button, Modal } from '@deepseek-ai/dsh-client-ui-primitives'
import { api } from '../api.ts'
import { store } from '../connector-store.ts'
import { Field } from './Field.tsx'

export function ImportDialog({ onClose }: { onClose: () => void }) {
  const [text, setText] = useState('')
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState(false)
  const run = async () => {
    try {
      const r = await api({ op: 'import', text })
      setErr(false); setMsg(`Added ${r.added.join(', ') || 'nothing'}.`)
      void store.refresh()
      setTimeout(onClose, 900)
    } catch (e: any) { setErr(true); setMsg(e.message) }
  }
  return (
    <Modal open className="dcx-dialog" onClose={onClose} title="Import connectors" closeLabel="Close"
      description="Paste an mcpServers block from Claude Desktop, Cursor, VS Code or a server's README. Tokens in an Authorization header go to dsh's credential store."
      footer={<div className="dcx-row" style={{ justifyContent: 'flex-end' }}><Button variant="ghost" onClick={onClose}>Cancel</Button><Button variant="primary" disabled={!text.trim()} onClick={run}>Import</Button></div>}>
      <div className="dcx-form">
        <Field label="JSON">
          <textarea style={{ minHeight: 180 }} autoFocus value={text} onChange={(e) => setText(e.target.value)}
            placeholder={'{\n  "mcpServers": {\n    "linear": { "url": "https://mcp.linear.app/mcp" },\n    "files": { "command": "npx", "args": ["-y", "@modelcontextprotocol/server-filesystem", "/tmp"] }\n  }\n}'} />
        </Field>
        {msg && <div className={'dcx-msg' + (err ? ' dcx-err' : '')}>{msg}</div>}
      </div>
    </Modal>
  )
}
