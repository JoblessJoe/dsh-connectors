import { useState } from 'react'
import { Button, Input } from '@deepseek-ai/dsh-client-ui-primitives'
import { api } from '../api.ts'
import { store } from '../connector-store.ts'
import { signIns } from '../sign-ins.ts'
import { startSignIn } from '../start-sign-in.ts'

export function SignInCallout({ id }: { id: string }) {
  const info = signIns.get(id) ?? {}
  const [text, setText] = useState('')
  const [err, setErr] = useState('')
  const finish = async () => {
    try { await api({ op: 'finish', text }); signIns.delete(id); void store.refresh() } catch (e: any) { setErr(e.message) }
  }
  const cancel = async () => { signIns.delete(id); store.emit(); await api({ op: 'cancel', id }).catch(() => {}) }
  return (
    <div className="dcx-callout">
      {info.error ? <div className="dcx-err">{info.error}</div> : !info.url ? <div>Starting sign-in…</div> : (
        <>
          {!info.loopback ? (
            <div>Finish signing in on the page that just opened. This updates by itself. No tab? <a href={info.url} target="_blank" rel="noreferrer">Open it here</a>.</div>
          ) : (
            <>
              <div>Sign in on the page that just opened (<a href={info.url} target="_blank" rel="noreferrer">open it here</a>). If dsh runs on this computer, this finishes by itself. Otherwise the page ends on an error at <code>127.0.0.1</code>; that's expected. Copy its full address and paste it here.</div>
              <div className="dcx-row">
                <Input className="dcx-grow" value={text} placeholder="http://127.0.0.1:…/callback?code=…" onChange={(e) => { setText(e.target.value); setErr('') }} />
                <Button variant="primary" size="sm" disabled={!text.includes('code=')} onClick={finish}>Finish</Button>
              </div>
            </>
          )}
          {err && <div className="dcx-err">{err}</div>}
        </>
      )}
      <div className="dcx-row dcx-wrap">
        <Button variant="ghost" size="sm" onClick={cancel}>Cancel sign-in</Button>
        {!info.loopback && info.url && (
          <button type="button" className="dcx-link" title="For providers that refuse to send you back to this address" onClick={() => startSignIn(id, true)}>Provider shows a redirect error? Try the paste method</button>
        )}
      </div>
    </div>
  )
}
