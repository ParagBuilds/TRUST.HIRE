/**
 * Explainable Offer DNA & Document Intelligence Analyzer.
 *
 * IMPORTANT:
 * - A cryptographic hash is a duplicate identifier, not proof of authenticity.
 * - Automated analysis does not independently declare a company or candidate fraudulent.
 */

const REQUIRED_FIELDS = [
  { key: 'candidateName', label: 'Candidate Name' },
  { key: 'companyName', label: 'Company Name' },
  { key: 'jobRole', label: 'Job Role' },
  { key: 'offerId', label: 'Offer ID' },
  { key: 'ctc', label: 'CTC / Compensation' },
  { key: 'joiningDate', label: 'Joining Date' },
  { key: 'issuerEmail', label: 'Issuer Email' },
]

export function analyzeOfferDocument({
  sha256,
  extractedFields,
  extractedText,
  exactDuplicate,
  similarityMatch,
  companies = [],
  offers = [],
}) {
  const findings = []

  // 1. Missing information check
  const missingFields = REQUIRED_FIELDS.filter(
    ({ key }) => !extractedFields[key] || !String(extractedFields[key]).trim(),
  ).map((f) => f.label)

  if (missingFields.length > 0) {
    findings.push({
      level: 'warning',
      title: 'Missing Offer Fields',
      detail: `The following fields could not be extracted or are empty: ${missingFields.join(', ')}.`,
    })
  } else {
    findings.push({
      level: 'success',
      title: 'All Key Offer Fields Present',
      detail: 'Candidate, company, role, offer ID, CTC, joining date, and issuer email are populated.',
    })
  }

  // 2. Cryptographic duplicate check
  if (exactDuplicate) {
    findings.push({
      level: 'info',
      title: 'Exact SHA-256 Duplicate Detected',
      detail: `Matches existing Offer DNA record ${exactDuplicate.id} (${exactDuplicate.fileName}). A hash confirms identical bytes, not authenticity.`,
    })
  } else {
    findings.push({
      level: 'info',
      title: 'Unique SHA-256 Fingerprint',
      detail: 'No exact byte-for-byte duplicate exists in the Offer DNA history.',
    })
  }

  // 3. Second-level similarity check
  if (similarityMatch && similarityMatch.similarityPercent >= 45) {
    findings.push({
      level: 'warning',
      title: `Possible Similarity (${similarityMatch.similarityPercent}%)`,
      detail: `Resembles existing record ${similarityMatch.record.id} (${similarityMatch.record.fileName}) despite a different SHA-256 hash. Similarity alone does not indicate fraud and may reflect a legitimate revision.`,
    })
  }

  // 4. Company identity & issuer domain check
  const emailDomain = (extractedFields.issuerEmail || '').split('@')[1]?.toLowerCase() || ''
  const companyNorm = (extractedFields.companyName || '').toLowerCase()
  const matchedCompany = companies.find((c) => {
    const cleanName = c.name.replace('(Demo)', '').trim().toLowerCase()
    return companyNorm && (companyNorm.includes(cleanName) || cleanName.includes(companyNorm))
  })

  let companyIdentityMismatch = false
  let mismatchReason = ''

  if (matchedCompany && emailDomain) {
    if (matchedCompany.domain.toLowerCase() !== emailDomain) {
      companyIdentityMismatch = true
      mismatchReason = `Issuer email domain "${emailDomain}" does not match registered domain "${matchedCompany.domain}" for ${matchedCompany.name}.`
      findings.push({
        level: 'danger',
        title: 'Company Identity Mismatch',
        detail: mismatchReason,
      })
    } else {
      findings.push({
        level: 'success',
        title: 'Issuer Domain Matches Registry',
        detail: `Domain "${emailDomain}" matches ${matchedCompany.name} in the TrustHire registry.`,
      })
    }
  } else if (emailDomain) {
    findings.push({
      level: 'warning',
      title: 'Unregistered Issuer Domain',
      detail: `Domain "${emailDomain}" is not yet verified in the demo company registry.`,
    })
  }

  // 5. Cross-check Offer ID against demo offers
  const matchedOffer = offers.find(
    (o) =>
      extractedFields.offerId &&
      o.id.toLowerCase() === extractedFields.offerId.trim().toLowerCase(),
  )

  // Determine explainable verification status:
  // 'Verified by issuer' | 'Pending' | 'Needs Review' | 'Rejected'
  let verificationStatus = 'Pending'
  if (matchedCompany?.registryStatus === 'Flagged') {
    verificationStatus = 'Rejected'
  } else if (companyIdentityMismatch || missingFields.length >= 3) {
    verificationStatus = 'Needs Review'
  } else if (
    matchedOffer?.status === 'Verified' &&
    matchedCompany?.registryStatus === 'Verified' &&
    !companyIdentityMismatch &&
    missingFields.length === 0
  ) {
    verificationStatus = 'Verified by issuer'
  } else if (missingFields.length > 0 || (similarityMatch && similarityMatch.similarityPercent >= 45)) {
    verificationStatus = 'Needs Review'
  }

  return {
    sha256,
    extractedFields,
    extractedTextLength: extractedText?.length || 0,
    exactDuplicate,
    similarityMatch,
    missingFields,
    companyIdentityMismatch,
    mismatchReason,
    matchedOfferId: matchedOffer?.id || null,
    verificationStatus,
    findings,
  }
}
