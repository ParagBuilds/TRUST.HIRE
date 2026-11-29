import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  findExactHashMatch,
  generateSha256Hex,
} from '../src/utils/offerDna/cryptoHash.js'
import {
  compareStructuredFields,
  computeTextSimilarity,
  findBestSimilarityMatch,
  normalizeText,
} from '../src/utils/offerDna/similarityEngine.js'
import { analyzeOfferDocument } from '../src/utils/offerDna/documentAnalyzer.js'

describe('Offer DNA Cryptographic Hashing & Duplicate Detection', () => {
  it('generates deterministic 64-char SHA-256 hex digests', async () => {
    const bytes = new TextEncoder().encode('TrustHire Sample Offer PDF')
    const hash1 = await generateSha256Hex(bytes.buffer)
    const hash2 = await generateSha256Hex(bytes.buffer)

    assert.equal(hash1.length, 64)
    assert.match(hash1, /^[a-f0-9]{64}$/)
    assert.equal(hash1, hash2)
  })

  it('detects exact duplicate when SHA-256 matches an existing record', () => {
    const records = [{ id: 'DNA-1', sha256: 'abc123', fileName: 'offer.pdf' }]
    const match = findExactHashMatch('ABC123', records)
    assert.equal(match?.id, 'DNA-1')
    assert.equal(findExactHashMatch('zzz999', records), null)
  })
})

describe('Modified Document Similarity & Analysis Report', () => {
  it('normalizes text and computes Sorensen-Dice similarity', () => {
    assert.equal(normalizeText('  Hello   WORLD! '), 'hello world')
    const sim = computeTextSimilarity(
      'Offer Letter NovaTech Solutions Senior Engineer TH-2026-1041',
      'Offer Letter NovaTech Solutions Senior Engineer TH-2026-1041 Modified',
    )
    assert.ok(sim > 70)
  })

  it('compares structured fields and finds best non-exact similarity match', () => {
    const fieldsA = {
      companyName: 'NovaTech Solutions (Demo)',
      offerId: 'TH-2026-1041',
      jobRole: 'Senior Frontend Engineer',
      joiningDate: '2026-12-15',
      candidateName: 'Alex Morgan',
    }
    const { fieldScore } = compareStructuredFields(fieldsA, fieldsA)
    assert.equal(fieldScore, 100)

    const best = findBestSimilarityMatch('new-hash', 'novatech offer', fieldsA, [
      {
        id: 'DNA-REC-201',
        sha256: 'old-hash',
        fileName: 'orig.pdf',
        normalizedText: 'novatech offer',
        extractedFields: fieldsA,
      },
    ])
    assert.equal(best.classification, 'Possible Similarity (Modified Variant)')
  })

  it('flags missing fields and company domain mismatch in explainable report', () => {
    const report = analyzeOfferDocument({
      sha256: 'a'.repeat(64),
      extractedFields: {
        candidateName: 'Alex Morgan',
        companyName: 'NovaTech Solutions (Demo)',
        jobRole: 'Engineer',
        offerId: '',
        ctc: '',
        joiningDate: '',
        issuerEmail: 'hr@fake-novatech.xyz',
      },
      extractedText: 'sample',
      exactDuplicate: null,
      similarityMatch: null,
      companies: [
        {
          id: 'comp-novatech',
          name: 'NovaTech Solutions (Demo)',
          domain: 'novatech-demo.example',
          registryStatus: 'Verified',
        },
      ],
      offers: [],
    })

    assert.equal(report.companyIdentityMismatch, true)
    assert.equal(report.verificationStatus, 'Needs Review')
    assert.ok(report.missingFields.includes('Offer ID'))
  })
})
