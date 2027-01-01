import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fakeHost } from '../helpers/fake-host.mjs'
import { httpFixture } from '../helpers/http-fixture.mjs'

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

test('http + bearer: token stays out of the file, wrong token = needs sign-in, recovers after server restart', async () => {
  const port = 46000 + Math.floor(Math.random() * 900)
  let server = await httpFixture(port, 's3cret')
  const h = fakeHost()
  const r = await h.call({ op: 'add', spec: { id: 'web', transport: 'http', url: `http://127.0.0.1:${port}/mcp`, auth: 'bearer' }, bearer: 'Bearer s3cret' })
  assert.equal(r.ok, true, r.error)
  await h.until('web', 'connected')
  assert.ok(!readFileSync(h.file, 'utf8').includes('s3cret'))
  const view = await h.call()
  assert.equal(JSON.stringify(view).includes('s3cret'), false)
  assert.equal(view.servers[0].secrets.bearer, true)

  // Server goes away and comes back: the next call reconnects instead of failing.
  server.kill(); await sleep(300)
  server = await httpFixture(port, 's3cret')
  const out = await h.tools.get('mcp__web__echo').execute({ text: 'back' }, {})
  assert.equal(out.content[0].text, 'echo: back')

  await h.call({ op: 'edit', spec: { id: 'web', transport: 'http', url: `http://127.0.0.1:${port}/mcp`, auth: 'bearer' }, bearer: 'wrong' })
  await h.until('web', 'needs-login')
  server.kill()
  h.dispose()
})
