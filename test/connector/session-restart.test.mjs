import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fakeHost } from '../helpers/fake-host.mjs'
import { httpFixture } from '../helpers/http-fixture.mjs'

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

test('stateful server restarts: "Session not found" reconnects and the call still succeeds', async () => {
  const port = 45000 + Math.floor(Math.random() * 900)
  let server = await httpFixture(port, '', { STATEFUL: '1' })
  const h = fakeHost()
  await h.call({ op: 'add', spec: { id: 'st', transport: 'http', url: `http://127.0.0.1:${port}/mcp`, auth: 'none' } })
  await h.until('st', 'connected')
  assert.equal((await h.tools.get('mcp__st__echo').execute({ text: 'one' }, {})).content[0].text, 'echo: one')
  server.kill(); await sleep(300)
  server = await httpFixture(port, '', { STATEFUL: '1' })
  // Still "connected" from the plugin's view; the old session id is now unknown to the server.
  const out = await h.tools.get('mcp__st__echo').execute({ text: 'two' }, {})
  assert.equal(out.content[0].text, 'echo: two')
  server.kill()
  h.dispose()
})
