import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fakeHost } from '../helpers/fake-host.mjs'
import { fakeAuthServer } from '../helpers/fake-auth-server.mjs'

test('sign-in picks the client identity: published identity (CIMD) with loopback, or a clear error', async () => {
  const cimd = await fakeAuthServer(() => ({ client_id_metadata_document_supported: true }))
  const h = fakeHost()
  await h.call({ op: 'add', spec: { id: 'cimd', transport: 'http', url: `http://127.0.0.1:${cimd.address().port}/mcp` } })
  const r = await h.call({ op: 'login', id: 'cimd', origin: 'https://dsh.example.com' })
  assert.equal(r.ok, true, r.error)
  assert.equal(r.loopback, true)
  const u = new URL(r.url)
  assert.equal(u.searchParams.get('client_id'), 'https://joblessjoe.github.io/dsh-connectors/client-metadata.json')
  assert.match(u.searchParams.get('redirect_uri'), /^http:\/\/127\.0\.0\.1:\d+\/callback$/)
  assert.equal(u.searchParams.get('code_challenge_method'), 'S256')
  await h.call({ op: 'cancel', id: 'cimd' })

  const none = await fakeAuthServer(() => ({}))
  await h.call({ op: 'add', spec: { id: 'manual', transport: 'http', url: `http://127.0.0.1:${none.address().port}/mcp` } })
  const m = await h.call({ op: 'login', id: 'manual', origin: 'https://dsh.example.com' })
  assert.match(m.error, /register yourself.*https:\/\/dsh\.example\.com\/plugins\/dsh-connectors\/callback/)
  cimd.close(); none.close()
  h.dispose()
})

