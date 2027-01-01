import { useState } from 'react'
import {
  Button, Switch, Tag,
  IconEditOutlineRegular as EditIcon,
  IconTrashOutlineRegular as TrashIcon,
  IconRefreshOutlineRegular as RefreshIcon,
  IconGlobeOutlineRegular as GlobeIcon,
  IconCodeOutlineRegular as CodeIcon,
  IconChevronDownOutlineRegular as ChevronDownIcon,
  IconChevronRightOutlineRegular as ChevronRightIcon,
} from '@deepseek-ai/dsh-client-ui-primitives'
import { api } from '../api.ts'
import { store } from '../connector-store.ts'
import { signIns } from '../sign-ins.ts'
import { startSignIn } from '../start-sign-in.ts'
import { STATE } from '../state-labels.ts'
import type { Row } from '../types.ts'
import { SignInCallout } from './SignInCallout.tsx'
import { ToolList } from './ToolList.tsx'

/** One line under the name: tool counts, retry countdown or the status message. */
function statusDetail(status: Row['status'], stateText: string): string {
  if (status.state === 'connected') return `${status.tools.filter((t) => t.enabled).length} of ${status.tools.length} tools on`
  if (status.state === 'retrying') {
    const retryIn = status.retryAt ? Math.max(0, Math.round((status.retryAt - Date.now()) / 1000)) : 0
    return `Next try in ${retryIn}s · ${status.message}`
  }
  return status.message && status.message !== stateText ? status.message : ''
}

export function ConnectorItem({ row, onEdit }: { row: Row; onEdit: () => void }) {
  const { spec, status } = row
  const [showTools, setShowTools] = useState(false)
  const [msg, setMsg] = useState('')
  const act = async (body: any) => { setMsg(''); try { await api(body) } catch (e: any) { setMsg(e.message) } void store.refresh() }
  const oauth = spec.transport === 'http' && spec.auth === 'oauth'
  const where = spec.transport === 'stdio' ? [spec.command, ...(spec.args ?? [])].join(' ') : spec.url
  const signingIn = signIns.has(spec.id)
  const st = STATE[status.state]
  const detail = statusDetail(status, st.text)

  return (
    <div className="dcx-item">
      <div className="dcx-row">
        <div className="dcx-ico">{spec.transport === 'stdio' ? <CodeIcon size={16} /> : <GlobeIcon size={16} />}</div>
        <div className="dcx-grow">
          <div className="dcx-name"><span>{spec.label}</span><Tag tone={st.tone}>{st.text}</Tag></div>
          <div className="dcx-meta" title={where}>{where}</div>
        </div>
        <Switch checked={spec.enabled} label={`Turn ${spec.label} ${spec.enabled ? 'off' : 'on'}`} onChange={(next) => act({ op: 'enable', id: spec.id, enabled: next })} />
      </div>
      {detail && <div className={'dcx-msg' + (status.state === 'error' || status.state === 'retrying' ? ' dcx-err' : '')} style={{ paddingLeft: 42 }}>{detail}</div>}
      {signingIn && <SignInCallout id={spec.id} />}
      <div className="dcx-row dcx-wrap" style={{ paddingLeft: 42 }}>
        {oauth && spec.enabled && !signingIn && (status.state === 'needs-login' || !row.secrets.signedIn) && (
          <Button variant="primary" size="sm" onClick={() => startSignIn(spec.id)}>Sign in</Button>
        )}
        {status.tools.length > 0 && (
          <Button variant="outline" size="sm" icon={showTools ? <ChevronDownIcon size={14} /> : <ChevronRightIcon size={14} />} onClick={() => setShowTools(!showTools)}>Tools</Button>
        )}
        {spec.enabled && status.state !== 'needs-login' && <Button variant="ghost" size="sm" icon={<RefreshIcon size={14} />} onClick={() => act({ op: 'reconnect', id: spec.id })}>Reconnect</Button>}
        <Button variant="ghost" size="sm" icon={<EditIcon size={14} />} onClick={onEdit}>Edit</Button>
        {oauth && row.secrets.signedIn && <Button variant="ghost" size="sm" onClick={() => act({ op: 'logout', id: spec.id })}>Sign out</Button>}
        <Button variant="ghost" size="sm" icon={<TrashIcon size={14} />} onClick={() => { if (confirm(`Remove ${spec.label}? Its saved sign-in is deleted too.`)) void act({ op: 'remove', id: spec.id }) }}>Remove</Button>
      </div>
      {msg && <div className="dcx-msg dcx-err" style={{ paddingLeft: 42 }}>{msg}</div>}
      {showTools && <ToolList tools={status.tools} onToggle={(t, next) => act({ op: 'tool', id: spec.id, tool: t.name, enabled: next })} />}
    </div>
  )
}
