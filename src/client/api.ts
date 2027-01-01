const ROUTE = '/api/dsh-connectors'

/** GET the connector list, or POST an operation to the host. Throws the host's error message. */
export async function api(body?: unknown): Promise<any> {
  const res = await fetch(ROUTE, body === undefined
    ? { headers: { accept: 'application/json' } }
    : { method: 'POST', headers: { accept: 'application/json', 'content-type': 'application/json' }, body: JSON.stringify(body) })
  const data = await res.json().catch(() => ({ ok: false, error: `HTTP ${res.status}` }))
  if (!data.ok) throw new Error(data.error || 'Request failed')
  return data
}
