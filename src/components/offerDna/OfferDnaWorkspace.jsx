import { useEffect, useMemo, useRef, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Dna,
  Eye,
  FileText,
  Info,
  ShieldAlert,
  Sparkles,
  UploadCloud,
} from 'lucide-react'
import { useDemo } from '../../demo/DemoContext'
import { validatePdfFile } from '../../utils/offerDna/fileValidation'
import {
  findExactHashMatch,
  generateSha256Hex,
} from '../../utils/offerDna/cryptoHash'
import {
  EMPTY_EXTRACTED_FIELDS,
  extractReadablePdfText,
  parseFieldsFromText,
  runDemoExtractionAdapter,
} from '../../utils/offerDna/pdfTextExtractor'
import {
  findBestSimilarityMatch,
  normalizeText,
} from '../../utils/offerDna/similarityEngine'
import { analyzeOfferDocument } from '../../utils/offerDna/documentAnalyzer'
import { isSafeBlobUrl } from '../../utils/security'
import Card from '../ui/Card'
import Badge from '../ui/Badge'
import Button from '../ui/Button'
import { EmptyState, LoadingState } from '../ui/States'

const STATUS_VARIANT = {
  'Verified by issuer': 'verified',
  Pending: 'pending',
  'Needs Review': 'pending',
  Rejected: 'flagged',
}

const FINDING_STYLES = {
  success: { icon: CheckCircle2, color: 'text-[#22C55E]', border: 'border-[#22C55E]/30' },
  warning: { icon: AlertTriangle, color: 'text-[#F59E0B]', border: 'border-[#F59E0B]/30' },
  danger: { icon: ShieldAlert, color: 'text-[#EF4444]', border: 'border-[#EF4444]/30' },
  info: { icon: Info, color: 'text-[#FACC15]', border: 'border-[#FACC15]/30' },
}

const FIELD_INPUTS = [
  { key: 'candidateName', label: 'Candidate Name', placeholder: 'Alex Morgan' },
  { key: 'companyName', label: 'Company Name', placeholder: 'NovaTech Solutions' },
  { key: 'jobRole', label: 'Job Role', placeholder: 'Senior Frontend Engineer' },
  { key: 'offerId', label: 'Offer ID', placeholder: 'TH-2026-1041' },
  { key: 'ctc', label: 'CTC / Compensation', placeholder: '$142,000 / yr' },
  { key: 'joiningDate', label: 'Joining Date', placeholder: '2026-12-15' },
  { key: 'issuerEmail', label: 'Issuer Email', placeholder: 'talent@novatech-demo.example' },
]

export default function OfferDnaWorkspace() {
  const { demoState, addOfferDnaRecord, notify } = useDemo()
  const fileInputRef = useRef(null)

  const [isDragging, setIsDragging] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [progress, setProgress] = useState(0)
  const [isProcessing, setIsProcessing] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const [previewUrl, setPreviewUrl] = useState('')

  const [fileMeta, setFileMeta] = useState(null)
  const [sha256, setSha256] = useState('')
  const [extractedText, setExtractedText] = useState('')
  const [extractionSource, setExtractionSource] = useState('')
  const [fields, setFields] = useState({ ...EMPTY_EXTRACTED_FIELDS })

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  const dnaRecords = useMemo(
    () => (Array.isArray(demoState.offerDnaRecords) ? demoState.offerDnaRecords : []),
    [demoState.offerDnaRecords],
  )

  const analysisReport = useMemo(() => {
    if (!sha256) return null
    const exactDuplicate = findExactHashMatch(sha256, dnaRecords)
    const similarityMatch = findBestSimilarityMatch(
      sha256,
      extractedText,
      fields,
      dnaRecords,
    )
    return analyzeOfferDocument({
      sha256,
      extractedFields: fields,
      extractedText,
      exactDuplicate,
      similarityMatch,
      companies: demoState.companies,
      offers: demoState.offers,
    })
  }, [sha256, dnaRecords, extractedText, fields, demoState.companies, demoState.offers])

  const processFile = async (file) => {
    setUploadError('')
    setIsProcessing(true)
    setProgress(20)

    const validation = await validatePdfFile(file)
    if (!validation.ok) {
      setUploadError(validation.error)
      setIsProcessing(false)
      setProgress(0)
      notify('error', validation.error)
      return
    }

    try {
      setProgress(50)
      const hashHex = await generateSha256Hex(validation.buffer)

      setProgress(80)
      const rawText = extractReadablePdfText(validation.buffer)
      const parsed = parseFieldsFromText(rawText)

      if (previewUrl) URL.revokeObjectURL(previewUrl)
      const nextPreviewUrl = URL.createObjectURL(file)

      setPreviewUrl(nextPreviewUrl)
      setFileMeta(validation.metadata)
      setSha256(hashHex)
      setExtractedText(rawText)
      setFields(parsed)
      setExtractionSource(
        rawText.length > 20
          ? 'PDF Text Stream (Client-Side)'
          : 'No uncompressed text stream found — use Manual Entry or Demo Extraction Adapter',
      )
      setProgress(100)
      notify('success', `Generated SHA-256 Offer DNA for ${file.name}.`)
    } catch (err) {
      const msg = err?.message || 'Failed to compute Offer DNA.'
      setUploadError(msg)
      notify('error', msg)
    } finally {
      setIsProcessing(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    const droppedFile = e.dataTransfer?.files?.[0]
    if (droppedFile) processFile(droppedFile)
  }

  const handleUseDemoAdapter = () => {
    const adapterResult = runDemoExtractionAdapter(fileMeta?.fileName || '')
    setFields(adapterResult.fields)
    setExtractedText((prev) => prev || adapterResult.simulatedText)
    setExtractionSource(adapterResult.source)
    notify(
      'warning',
      'Populated fields using Demo Extraction Adapter (Simulated — Not Real OCR).',
    )
  }

  const handleSaveRecord = () => {
    if (!analysisReport || !fileMeta) return
    addOfferDnaRecord({
      fileName: fileMeta.fileName,
      fileSizeFormatted: fileMeta.fileSizeFormatted,
      uploadedAt: fileMeta.uploadedAt,
      sha256,
      verificationStatus: analysisReport.verificationStatus,
      normalizedText: normalizeText(
        `${extractedText} ${Object.values(fields).join(' ')}`,
      ),
      extractedFields: fields,
    })
  }

  const handleCopyHash = async () => {
    if (!sha256 || !navigator.clipboard) return
    await navigator.clipboard.writeText(sha256)
    notify('success', 'SHA-256 fingerprint copied to clipboard.')
  }

  return (
    <div className="space-y-6">
      {/* PART A: PDF Upload */}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FACC15]/15 text-[#FACC15]">
              <Dna className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                Offer DNA &amp; Document Intelligence
              </h2>
              <p className="text-xs text-[#A3A3A3]">
                Upload a PDF offer letter for real SHA-256 fingerprinting,
                similarity detection, and explainable analysis.
              </p>
            </div>
          </div>
          <Badge variant="demo">Web Crypto SHA-256</Badge>
        </div>

        {/* Drag & Drop Zone */}
        <div
          onDragOver={(e) => {
            e.preventDefault()
            setIsDragging(true)
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`mt-5 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
            isDragging
              ? 'border-[#FACC15] bg-[#FACC15]/10'
              : 'border-[#262626] bg-[#0B0B0B] hover:border-[#FACC15]/40'
          }`}
        >
          <UploadCloud className="h-9 w-9 text-[#FACC15]" />
          <p className="mt-3 text-sm font-semibold text-white">
            Drag &amp; drop an offer letter PDF here
          </p>
          <p className="mt-1 text-xs text-[#A3A3A3]">
            PDF files only &bull; Maximum 10 MB &bull; Processed locally in your
            browser
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf,.pdf"
            className="hidden"
            onChange={(e) => {
              const selected = e.target.files?.[0]
              if (selected) processFile(selected)
              e.target.value = ''
            }}
          />

          <Button
            size="sm"
            variant="outline"
            className="mt-4"
            onClick={() => fileInputRef.current?.click()}
          >
            Browse PDF File
          </Button>
        </div>

        {isProcessing && (
          <div className="mt-4 space-y-2">
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#0B0B0B]">
              <div
                className="h-full bg-[#FACC15] transition-all duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
            <LoadingState label="Validating PDF & computing SHA-256 fingerprint..." />
          </div>
        )}

        {uploadError && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-3.5 text-xs text-[#EF4444]"
          >
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{uploadError}</span>
          </div>
        )}

        {fileMeta && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#262626] bg-[#0B0B0B] p-4 text-xs">
            <div className="flex items-center gap-3">
              <FileText className="h-5 w-5 text-[#FACC15]" />
              <div>
                <p className="font-semibold text-white">{fileMeta.fileName}</p>
                <p className="text-[#A3A3A3]">
                  {fileMeta.fileSizeFormatted} &bull; Uploaded{' '}
                  {new Date(fileMeta.uploadedAt).toLocaleString()}
                </p>
              </div>
            </div>
            {previewUrl && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowPreview((p) => !p)}
              >
                <Eye className="h-3.5 w-3.5" />
                {showPreview ? 'Hide PDF Preview' : 'Preview PDF'}
              </Button>
            )}
          </div>
        )}

        {showPreview && isSafeBlobUrl(previewUrl) && (
          <div className="mt-4 overflow-hidden rounded-xl border border-[#262626] bg-[#0B0B0B]">
            <iframe
              title="Uploaded PDF Preview"
              src={previewUrl}
              className="h-80 w-full"
            />
          </div>
        )}
      </Card>

      {/* PARTS B, C, D, E when a file is loaded */}
      {analysisReport && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* Left Column: Document Intelligence (Part D) */}
          <Card className="xl:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-bold text-white">
                  Document Intelligence &amp; Extraction
                </h3>
                <p className="text-xs text-[#A3A3A3]">
                  Source: <span className="text-[#FACC15]">{extractionSource}</span>
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleUseDemoAdapter}
              >
                <Sparkles className="h-3.5 w-3.5 text-[#FACC15]" />
                Demo Extraction Adapter
              </Button>
            </div>

            <div className="mt-3 rounded-xl border border-[#F59E0B]/25 bg-[#F59E0B]/10 px-3 py-2 text-[11px] text-[#FFE45C]">
              Edit any field below if your PDF uses scanned images or compressed
              fonts. The Demo Extraction Adapter simulates OCR for testing and
              is never real OCR.
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {FIELD_INPUTS.map(({ key, label, placeholder }) => (
                <div key={key} className={key === 'issuerEmail' ? 'sm:col-span-2' : ''}>
                  <label
                    htmlFor={`dna-field-${key}`}
                    className="mb-1 block text-[11px] font-medium text-[#A3A3A3]"
                  >
                    {label}
                  </label>
                  <input
                    id={`dna-field-${key}`}
                    type="text"
                    value={fields[key]}
                    onChange={(e) => {
                      setFields((prev) => ({ ...prev, [key]: e.target.value }))
                      setExtractionSource('Manual Entry / Edited')
                    }}
                    placeholder={placeholder}
                    className="w-full rounded-xl border border-[#262626] bg-[#0B0B0B] px-3 py-2 text-xs text-white placeholder-[#A3A3A3]/40 focus:border-[#FACC15] focus:outline-none"
                  />
                </div>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
              <span className="text-[11px] text-[#A3A3A3]">
                {analysisReport.exactDuplicate
                  ? `Fingerprint already exists in history (${analysisReport.exactDuplicate.id}).`
                  : 'Save fingerprint & fields to test duplicate/similarity checks.'}
              </span>
              <Button
                size="sm"
                disabled={Boolean(analysisReport.exactDuplicate)}
                onClick={handleSaveRecord}
              >
                {analysisReport.exactDuplicate
                  ? 'Already in Offer DNA History'
                  : 'Save to Offer DNA History'}
              </Button>
            </div>
          </Card>

          {/* Right Column: Fingerprint (B), Similarity (C), & Explainable Report (E) */}
          <div className="space-y-6 xl:col-span-6">
            <Card>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-base font-bold text-white">
                  Analysis Report
                </h3>
                <Badge
                  variant={
                    STATUS_VARIANT[analysisReport.verificationStatus] || 'neutral'
                  }
                >
                  {analysisReport.verificationStatus}
                </Badge>
              </div>

              {/* SHA-256 Fingerprint */}
              <div className="mt-4 rounded-xl border border-[#262626] bg-[#0B0B0B] p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-[#A3A3A3] uppercase">
                    SHA-256 Fingerprint
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyHash}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#FACC15] hover:text-[#FFE45C]"
                  >
                    <Copy className="h-3 w-3" />
                    Copy
                  </button>
                </div>
                <p className="mt-1.5 font-mono text-xs break-all text-white">
                  {sha256}
                </p>
                <p className="mt-2 text-[11px] text-[#A3A3A3]">
                  Note: A cryptographic hash identifies identical bytes, not
                  document authenticity.
                </p>
              </div>

              {/* Duplicate & Similarity Summary */}
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-[#262626] bg-[#0B0B0B] p-3.5">
                  <p className="text-[11px] text-[#A3A3A3]">Exact Duplicate</p>
                  <p className="mt-1 text-sm font-bold text-white">
                    {analysisReport.exactDuplicate
                      ? `Match: ${analysisReport.exactDuplicate.id}`
                      : 'No Exact Duplicate'}
                  </p>
                </div>
                <div className="rounded-xl border border-[#262626] bg-[#0B0B0B] p-3.5">
                  <p className="text-[11px] text-[#A3A3A3]">
                    Second-Level Similarity
                  </p>
                  <p className="mt-1 text-sm font-bold text-[#FACC15]">
                    {analysisReport.similarityMatch
                      ? `${analysisReport.similarityMatch.similarityPercent}% (${analysisReport.similarityMatch.classification})`
                      : '0% (No Prior Records)'}
                  </p>
                </div>
              </div>

              {/* Explainable Findings */}
              <div className="mt-4 space-y-2.5">
                {analysisReport.findings.map((finding, idx) => {
                  const style = FINDING_STYLES[finding.level] || FINDING_STYLES.info
                  const Icon = style.icon
                  return (
                    <div
                      key={`${finding.title}-${idx}`}
                      className={`flex items-start gap-2.5 rounded-xl border ${style.border} bg-[#0B0B0B] p-3 text-xs`}
                    >
                      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${style.color}`} />
                      <div>
                        <p className="font-semibold text-white">
                          {finding.title}
                        </p>
                        <p className="mt-0.5 text-[#A3A3A3]">{finding.detail}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* Upload History */}
      <Card>
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-base font-bold text-white">
              Offer DNA Fingerprint History
            </h3>
            <p className="text-xs text-[#A3A3A3]">
              Stored in localStorage — used for exact duplicate &amp; similarity
              comparisons.
            </p>
          </div>
          <Badge variant="demo">{dnaRecords.length} Records</Badge>
        </div>

        {dnaRecords.length === 0 ? (
          <div className="mt-4">
            <EmptyState title="No Offer DNA records yet" />
          </div>
        ) : (
          <div className="mt-4 space-y-2.5">
            {dnaRecords.map((rec) => (
              <div
                key={rec.id}
                className="flex flex-col justify-between gap-2 rounded-xl border border-[#262626] bg-[#0B0B0B] p-3.5 text-xs sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-bold text-[#FACC15]">
                      {rec.id}
                    </span>
                    <span className="font-semibold text-white">
                      {rec.fileName}
                    </span>
                    <Badge
                      variant={
                        STATUS_VARIANT[rec.verificationStatus] || 'neutral'
                      }
                    >
                      {rec.verificationStatus}
                    </Badge>
                  </div>
                  <p className="mt-1 truncate font-mono text-[11px] text-[#A3A3A3]">
                    SHA-256: {rec.sha256}
                  </p>
                </div>
                <span className="shrink-0 text-[11px] text-[#A3A3A3]">
                  {rec.fileSizeFormatted}
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
