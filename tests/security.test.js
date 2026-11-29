import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  filterAllowedScopes,
  isConsentCurrentlyActive,
  isSafeBlobUrl,
  sanitizeDomain,
  sanitizeText,
} from '../src/utils/security.js'
import { hasPermission } from '../src/demo/demoPermissions.js'

describe('Security Utilities', () => {
  it('sanitizeText strips angle brackets, control chars, and enforces maxLength', () => {
    const dirty = '  <script>alert(1)</script>\u0000Hello\u0007  '
    const clean = sanitizeText(dirty, 20)
    assert.equal(clean, 'scriptalert(1)/scrip')
    assert.ok(!clean.includes('<'))
    assert.ok(!clean.includes('>'))
  })

  it('sanitizeDomain rejects javascript: and invalid domains, accepts valid ones', () => {
    assert.equal(sanitizeDomain('javascript:alert(1)'), '')
    assert.equal(sanitizeDomain('not a domain'), '')
    assert.equal(sanitizeDomain('https://NovaTech-Demo.example/path'), 'novatech-demo.example')
  })

  it('filterAllowedScopes keeps only allowlisted consent scopes', () => {
    const result = filterAllowedScopes([
      'offerAuthenticity',
      'adminOverride',
      'compensationDetails',
      '__proto__',
    ])
    assert.deepEqual(result, ['offerAuthenticity', 'compensationDetails'])
  })

  it('isConsentCurrentlyActive enforces both Active status and non-expired date', () => {
    assert.equal(
      isConsentCurrentlyActive({ status: 'Active', expiresAt: '2099-12-31' }),
      true,
    )
    assert.equal(
      isConsentCurrentlyActive({ status: 'Revoked', expiresAt: '2099-12-31' }),
      false,
    )
    assert.equal(
      isConsentCurrentlyActive({ status: 'Active', expiresAt: '2020-01-01' }),
      false,
    )
  })

  it('isSafeBlobUrl allows only blob: URLs', () => {
    assert.equal(isSafeBlobUrl('blob:http://localhost:5173/123'), true)
    assert.equal(isSafeBlobUrl('javascript:alert(1)'), false)
    assert.equal(isSafeBlobUrl('https://evil.example/a.pdf'), false)
  })
})

describe('Role Permission Matrix', () => {
  it('enforces distinct permissions per role', () => {
    assert.equal(hasPermission('candidate', 'canManageConsent'), true)
    assert.equal(hasPermission('candidate', 'canConfirmOffer'), false)
    assert.equal(hasPermission('hr', 'canRequestVerification'), true)
    assert.equal(hasPermission('hr', 'canConfirmOffer'), false)
    assert.equal(hasPermission('company', 'canConfirmOffer'), true)
    assert.equal(hasPermission('company', 'canReviewFraudReport'), false)
    assert.equal(hasPermission('admin', 'canReviewFraudReport'), true)
  })
})
