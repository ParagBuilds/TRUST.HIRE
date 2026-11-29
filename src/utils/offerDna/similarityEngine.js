/**
 * Second-level similarity engine for detecting modified PDFs.
 * Clearly distinguishes exact duplicates from possible similarity.
 * Never automatically classifies similar documents as fraudulent.
 */

export function normalizeText(text = '') {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9@.\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function tokenize(normalizedText) {
  if (!normalizedText) return new Set()
  return new Set(normalizedText.split(' ').filter((t) => t.length > 1))
}

export function computeTextSimilarity(textA, textB) {
  const tokensA = tokenize(normalizeText(textA))
  const tokensB = tokenize(normalizeText(textB))

  if (tokensA.size === 0 || tokensB.size === 0) return 0

  let intersection = 0
  for (const token of tokensA) {
    if (tokensB.has(token)) intersection += 1
  }

  // Sorensen-Dice coefficient
  return Math.round((2 * intersection * 100) / (tokensA.size + tokensB.size))
}

const COMPARED_FIELDS = [
  { key: 'companyName', label: 'Company Name' },
  { key: 'offerId', label: 'Offer ID' },
  { key: 'jobRole', label: 'Job Role' },
  { key: 'joiningDate', label: 'Joining Date' },
  { key: 'candidateName', label: 'Candidate Name' },
]

export function compareStructuredFields(fieldsA = {}, fieldsB = {}) {
  let matchedCount = 0
  const fieldDiffs = COMPARED_FIELDS.map(({ key, label }) => {
    const valA = normalizeText(fieldsA[key] || '')
    const valB = normalizeText(fieldsB[key] || '')
    const isMatch = Boolean(valA && valB && valA === valB)
    if (isMatch) matchedCount += 1
    return {
      key,
      label,
      currentValue: fieldsA[key] || '—',
      existingValue: fieldsB[key] || '—',
      isMatch,
    }
  })

  const fieldScore = Math.round((matchedCount / COMPARED_FIELDS.length) * 100)
  return { fieldScore, fieldDiffs }
}

export function findBestSimilarityMatch(
  currentHash,
  currentText,
  currentFields,
  existingRecords = [],
) {
  let bestMatch = null

  for (const record of existingRecords) {
    // Skip exact SHA-256 duplicates here; handled separately as exact duplicate
    if (record.sha256 && currentHash && record.sha256 === currentHash) {
      continue
    }

    const textScore = computeTextSimilarity(
      currentText,
      record.normalizedText || '',
    )
    const { fieldScore, fieldDiffs } = compareStructuredFields(
      currentFields,
      record.extractedFields || {},
    )

    const combinedScore =
      textScore > 0 ? Math.round(textScore * 0.55 + fieldScore * 0.45) : fieldScore

    if (!bestMatch || combinedScore > bestMatch.similarityPercent) {
      bestMatch = {
        record,
        similarityPercent: combinedScore,
        textSimilarityPercent: textScore,
        fieldSimilarityPercent: fieldScore,
        fieldDiffs,
        classification:
          combinedScore >= 45
            ? 'Possible Similarity (Modified Variant)'
            : 'Distinct Document',
      }
    }
  }

  return bestMatch
}
