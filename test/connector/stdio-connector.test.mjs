import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fakeHost } from '../helpers/fake-host.mjs'
import { fixture } from '../helpers/http-fixture.mjs'

test('stdio server: tools publish, run, switch off, and go away on remove', async () => {
  const h = fakeHost()
  const r = await h.call({ op: 'add', spec: { id: 'fx', label: 'Fixture', transport: 'stdio', command: process.execPath, args: [fixture, 'stdio'] } })
  assert.equal(r.ok, true, r.error)
  await h.until('fx', 'connected')
  assert.ok(h.tools.has('mcp__fx__echo'))
  const out = await h.tools.get('mcp__fx__echo').execute({ text: 'hi' }, {})
  assert.equal(h.tools.get('mcp__fx__echo').output.render({}, out)[0].text, 'echo: hi')
  await assert.rejects(h.tools.get('mcp__fx__fail').execute({}, {}), /boom/)
  assert.equal((await h.call({ op: 'tool', id: 'fx', tool: 'fail', enabled: false })).ok, true)
  assert.ok(!h.tools.has('mcp__fx__fail'))
  assert.ok(h.tools.has('mcp__fx__echo'))
  assert.deepEqual(JSON.parse(readFileSync(h.file, 'utf8')).servers[0].disabledTools, ['fail'])
  assert.equal((await h.call({ op: 'remove', id: 'fx' })).ok, true)
  assert.equal(h.tools.size, 0)
  h.dispose()
})
