import { useState } from 'react'
import { dictText } from './text-utils.ts'
import type { Row } from './types.ts'

/** Form state for the add/edit dialog, seeded from the row being edited. */
export function useEditorForm(row?: Row) {
  const s = row?.spec ?? {}
  const [label, setLabel] = useState<string>(s.label ?? '')
  const [id, setId] = useState<string>(s.id ?? '')
  const [idTouched, setIdTouched] = useState(!!row)
  const [transport, setTransport] = useState<'http' | 'stdio'>(s.transport ?? 'http')
  const [url, setUrl] = useState<string>(s.url ?? '')
  const [authMode, setAuthMode] = useState<string>(s.auth ?? 'oauth')
  const [bearer, setBearer] = useState('')
  const [headers, setHeaders] = useState(dictText(s.headers, ': '))
  const [scope, setScope] = useState<string>(s.scope ?? '')
  const [clientId, setClientId] = useState<string>(s.clientId ?? '')
  const [clientSecret, setClientSecret] = useState('')
  const [command, setCommand] = useState<string>(s.command ?? '')
  const [args, setArgs] = useState<string>((s.args ?? []).join('\n'))
  const [cwd, setCwd] = useState<string>(s.cwd ?? '')
  const [env, setEnv] = useState(dictText(s.env, '='))
  const [timeout, setTimeoutS] = useState<string>(s.timeoutMs ? String(s.timeoutMs / 1000) : '')
  const [more, setMore] = useState(!!(s.headers || s.scope || s.clientId || s.timeoutMs || s.cwd || s.env))
  return {
    label, setLabel, id, setId, idTouched, setIdTouched, transport, setTransport, url, setUrl,
    authMode, setAuthMode, bearer, setBearer, headers, setHeaders, scope, setScope, clientId, setClientId,
    clientSecret, setClientSecret, command, setCommand, args, setArgs, cwd, setCwd, env, setEnv,
    timeout, setTimeoutS, more, setMore,
  }
}

export type EditorForm = ReturnType<typeof useEditorForm>
