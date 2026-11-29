/**
 * Modular PDF text extraction & Demo Extraction Adapter.
 * Extracts readable text tokens from PDF streams where available.
 * Never pretends simulated extraction is real OCR.
 */

export const EMPTY_EXTRACTED_FIELDS = {
  candidateName: '',
  companyName: '',
  jobRole: '',
  offerId: '',
  ctc: '',
  joiningDate: '',
  issuerEmail: '',
}

export function extractReadablePdfText(arrayBuffer) {
  try {
    const decoder = new TextDecoder('latin1')
    const raw = decoder.decode(new Uint8Array(arrayBuffer))

    // Extract text inside PDF literal strings (...) used by Tj / TJ operators
    const matches = []
    const parenRegex = /\(([^()\\]{2,200})\)/g
    let match
    while ((match = parenRegex.exec(raw)) !== null) {
      const cleaned = match[1].replace(/[^\x20-\x7E]/g, ' ').trim()
      if (cleaned && /[a-zA-Z0-9]/.test(cleaned)) {
        matches.push(cleaned)
      }
    }

    const combined = matches.join(' ').replace(/\s+/g, ' ').trim()
    return combined
  } catch {
    return ''
  }
}

export function parseFieldsFromText(text = '') {
  if (!text) return { ...EMPTY_EXTRACTED_FIELDS }

  const findMatch = (regex) => {
    const m = text.match(regex)
    return m?.[1]?.trim() || ''
  }

  const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/)
  const offerIdMatch = text.match(/\b(TH-\d{4}-\d{3,5}|OFFER-\d{3,6})\b/i)
  const dateMatch = text.match(/\b(\d{4}-\d{2}-\d{2}|\d{2}\/\d{2}\/\d{4})\b/)
  const ctcMatch = text.match(/(\$\s?[\d,]+(?:\s?\/\s?yr)?|INR\s?[\d,]+|[\d.]+\s?LPA)/i)

  return {
    candidateName: findMatch(/Candidate(?:\sName)?:\s*([A-Za-z\s]{2,40}?)(?=\s(?:Company|Role|Offer|CTC|Date|Email)|$)/i),
    companyName: findMatch(/Company(?:\sName)?:\s*([A-Za-z0-9\s.&]{2,50}?)(?=\s(?:Candidate|Role|Offer|CTC|Date|Email)|$)/i),
    jobRole: findMatch(/(?:Job\s)?Role:\s*([A-Za-z0-9\s/-]{2,50}?)(?=\s(?:Candidate|Company|Offer|CTC|Date|Email)|$)/i),
    offerId: offerIdMatch?.[1] || '',
    ctc: ctcMatch?.[1] || '',
    joiningDate: dateMatch?.[1] || '',
    issuerEmail: emailMatch?.[0] || '',
  }
}

/**
 * Clearly labelled Demo Extraction Adapter for compressed/scanned PDFs
 * where client-side text stream parsing cannot read embedded glyphs.
 */
export function runDemoExtractionAdapter(fileName = '') {
  const lower = fileName.toLowerCase()

  if (lower.includes('missing') || lower.includes('incomplete')) {
    return {
      source: 'Demo Extraction Adapter (Simulated — Not Real OCR)',
      fields: {
        candidateName: 'Alex Morgan',
        companyName: 'NovaTech Solutions (Demo)',
        jobRole: 'Senior Frontend Engineer',
        offerId: '',
        ctc: '',
        joiningDate: '2026-12-15',
        issuerEmail: '',
      },
      simulatedText:
        'Offer Letter Candidate Alex Morgan Company NovaTech Solutions Senior Frontend Engineer Joining Date 2026-12-15',
    }
  }

  if (lower.includes('modified') || lower.includes('edited') || lower.includes('mismatch')) {
    return {
      source: 'Demo Extraction Adapter (Simulated — Not Real OCR)',
      fields: {
        candidateName: 'Alex Morgan',
        companyName: 'NovaTech Solutions (Demo)',
        jobRole: 'Senior Frontend Engineer',
        offerId: 'TH-2026-1041',
        ctc: '$188,000 / yr',
        joiningDate: '2026-12-20',
        issuerEmail: 'hr@novatech-careers-apply.xyz',
      },
      simulatedText:
        'Offer Letter Candidate Alex Morgan Company NovaTech Solutions Senior Frontend Engineer Offer ID TH-2026-1041 CTC $188,000 / yr Joining Date 2026-12-20 Email hr@novatech-careers-apply.xyz',
    }
  }

  return {
    source: 'Demo Extraction Adapter (Simulated — Not Real OCR)',
    fields: {
      candidateName: 'Alex Morgan',
      companyName: 'NovaTech Solutions (Demo)',
      jobRole: 'Senior Frontend Engineer',
      offerId: 'TH-2026-1041',
      ctc: '$142,000 / yr',
      joiningDate: '2026-12-15',
      issuerEmail: 'talent@novatech-demo.example',
    },
    simulatedText:
      'Offer Letter Candidate Alex Morgan Company NovaTech Solutions Senior Frontend Engineer Offer ID TH-2026-1041 CTC $142,000 / yr Joining Date 2026-12-15 Email talent@novatech-demo.example',
  }
}
