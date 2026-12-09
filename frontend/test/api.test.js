import assert from 'node:assert/strict'
import test from 'node:test'
import { createApiClient } from '../src/api.js'

test('GET requests use the configured API URL and return JSON', async () => {
  const client = createApiClient({
    baseUrl: 'http://localhost:5001/api/',
    fetchImpl: async (url, options) => {
      assert.equal(url, 'http://localhost:5001/api/tickets?created_by=1')
      assert.deepEqual(options, { headers: {} })
      return {
        ok: true,
        json: async () => [{ ticket_id: 1 }]
      }
    }
  })

  assert.deepEqual(await client.get('/tickets?created_by=1'), [{ ticket_id: 1 }])
})

test('POST requests send JSON and surface API error messages', async () => {
  let requestOptions
  const client = createApiClient({
    baseUrl: 'http://localhost:5001/api',
    fetchImpl: async (_url, options) => {
      requestOptions = options
      return {
        ok: false,
        status: 400,
        json: async () => ({ error: 'Invalid ticket data' })
      }
    }
  })

  await assert.rejects(
    client.post('/tickets', { title: 'Broken Wi-Fi' }),
    { message: 'Invalid ticket data' }
  )
  assert.equal(requestOptions.method, 'POST')
  assert.equal(requestOptions.headers['Content-Type'], 'application/json')
  assert.deepEqual(JSON.parse(requestOptions.body), { title: 'Broken Wi-Fi' })
})
