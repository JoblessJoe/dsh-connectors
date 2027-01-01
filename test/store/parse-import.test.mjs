import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseImport } from '../../lib/index.js'

test('import Claude Desktop JSON: stdio + http, Authorization header becomes a secret', () => {
  const rows = parseImport(JSON.stringify({ mcpServers: {
    'My Files': { command: 'npx', args: ['-y', 'server-filesystem', '/tmp'] },
    linear: { url: 'https://mcp.linear.app/mcp' },
    internal: { type: 'http', url: 'https://x.test/mcp', headers: { Authorization: 'Bearer abc', 'X-Team': 't1' } },
  } }))
  assert.deepEqual(rows.map((r) => r.spec.id), ['my-files', 'linear', 'internal'])
  assert.equal(rows[0].spec.transport, 'stdio')
  assert.equal(rows[1].spec.auth, 'oauth')
  assert.equal(rows[2].bearer, 'abc')
  assert.deepEqual(rows[2].spec.headers, { 'X-Team': 't1' })
})
