import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fakeHost } from '../helpers/fake-host.mjs'

test('oauth without tokens asks for sign-in; bad input is refused with a readable message', async () => {
  const h = fakeHost()
  await h.call({ op: 'add', spec: { id: 'remote', transport: 'http', url: 'https://example.invalid/mcp' } })
  await h.until('remote', 'needs-login')
  const bad = await h.call({ op: 'add', spec: { id: '1bad', transport: 'http', url: 'x' } })
  assert.equal(bad.ok, false)
  assert.match(bad.error, /Id must start/)
  const dup = await h.call({ op: 'add', spec: { id: 'remote', transport: 'http', url: 'https://a.b/mcp' } })
  assert.match(dup.error, /already exists/)
  const fin = await h.call({ op: 'finish', text: 'http://127.0.0.1:1/callback?code=x&state=nope' })
  assert.match(fin.error, /No sign-in is waiting/)
  // The OAuth return route on dsh's own address refuses a made-up state.
  const page = await h.hit('/plugins/dsh-connectors/callback?code=x&state=forged')
  assert.equal(page.status, 400)
  assert.match(page.body, /No sign-in is waiting/)
  h.dispose()
})
