import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { Readable } from 'node:stream'
import app from '../api/index.js'

/**
 * Invokes the Express app in-memory without opening a TCP socket,
 * ensuring tests pass reliably in restricted CI/sandbox environments.
 */
function invokeExpress(method, url, { headers = {}, body } = {}) {
  return new Promise((resolve, reject) => {
    const rawBody = body ? JSON.stringify(body) : ''
    const req = Readable.from(rawBody ? [Buffer.from(rawBody)] : [])
    req.method = method
    req.url = url
    req.headers = {
      'content-type': 'application/json',
      'content-length': String(Buffer.byteLength(rawBody)),
      ...headers,
    }
    req.connection = {}
    req.socket = {}

    const resHeaders = {}
    const chunks = []
    const res = {
      statusCode: 200,
      setHeader(k, v) {
        resHeaders[k.toLowerCase()] = v
      },
      getHeader(k) {
        return resHeaders[k.toLowerCase()]
      },
      removeHeader(k) {
        delete resHeaders[k.toLowerCase()]
      },
      writeHead(code, hdrs = {}) {
        this.statusCode = code
        for (const [k, v] of Object.entries(hdrs)) {
          this.setHeader(k, v)
        }
      },
      write(chunk) {
        if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
      },
      end(chunk) {
        if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
        const text = Buffer.concat(chunks).toString('utf-8')
        let json = null
        try {
          json = JSON.parse(text)
        } catch {
          json = text
        }
        resolve({ status: this.statusCode, headers: resHeaders, body: json })
      },
    }

    app(req, res, (err) => {
      if (err) reject(err)
    })
  })
}

describe('Node.js Express REST API Integration', () => {
  it('GET /api/health returns service status and security headers', async () => {
    const res = await invokeExpress('GET', '/api/health')
    assert.equal(res.status, 200)
    assert.equal(res.body.ok, true)
    assert.equal(res.body.service, 'trusthire-node-api')
    assert.equal(res.headers['x-content-type-options'], 'nosniff')
    assert.equal(res.headers['x-frame-options'], 'DENY')
  })

  it('rejects unauthenticated mutating calls with 401 and unauthorized roles with 403', async () => {
    const unauth = await invokeExpress('POST', '/api/offers', {
      body: { company: 'Test', roleTitle: 'Eng' },
    })
    assert.equal(unauth.status, 401)

    const forbidden = await invokeExpress(
      'POST',
      '/api/offers/TH-2026-1038/confirm',
      { headers: { 'x-demo-role': 'candidate' } },
    )
    assert.equal(forbidden.status, 403)
  })

  it('allows Company to confirm an offer and Admin to reset cleanly', async () => {
    const confirmRes = await invokeExpress(
      'POST',
      '/api/offers/TH-2026-1038/confirm',
      { headers: { 'x-demo-role': 'company' } },
    )
    assert.equal(confirmRes.status, 200)
    const offer = confirmRes.body.state.offers.find(
      (o) => o.id === 'TH-2026-1038',
    )
    assert.equal(offer.status, 'Verified')

    const resetRes = await invokeExpress('POST', '/api/reset', {
      headers: { 'x-demo-role': 'admin' },
    })
    assert.equal(resetRes.status, 200)
    const resetOffer = resetRes.body.state.offers.find(
      (o) => o.id === 'TH-2026-1038',
    )
    assert.equal(resetOffer.status, 'Pending')
  })
})
