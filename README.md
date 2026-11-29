# TrustHire — Secure Offer Verification Network

> **Tagline:** *"Trust Every Offer. Verify Every Opportunity."*

TrustHire is a full-stack recruitment trust and offer-verification platform built with **React, Vite, Tailwind CSS, Lucide React, and Node.js (Express)**. It helps job seekers, HR teams, and verified companies detect fake job offers, verify official offer issuance, and share credentials with granular privacy controls.

## Core Modules

1. **Offer DNA & Document Intelligence (`src/utils/offerDna/`)**
   - Client-side PDF validation (`%PDF-` signature & 10 MB size check).
   - Real **SHA-256** cryptographic fingerprinting via the browser Web Crypto API.
   - Exact duplicate detection and second-level text/field similarity matching.
   - Explainable analysis report (`Verified by issuer`, `Pending`, `Needs Review`, `Rejected`) with company domain mismatch detection.
2. **Company Verification Protocol (`src/components/verification/`)**
   - Cross-role verification workflow connecting **Candidate**, **Company**, and **HR**.
   - Ownership guard prevents unrelated companies from confirming offers they did not issue.
3. **Trust Passport & Consent Control Center (`src/components/passport/`, `src/components/consent/`)**
   - Portable candidate verification profile that omits exact compensation from public summaries.
   - Field-level, time-bounded consent grants (`Offer authenticity`, `Company confirmation`, `Job role`, `Compensation details`, `Joining date`) with instant revocation enforced in HR views.
4. **Salary Mirror (`src/components/salary/`)**
   - Privacy-preserving aggregated compensation benchmarks protected by a minimum group-size threshold (`MIN_GROUP_SIZE = 10`).
5. **Fraud Radar, Evidence Locker & Fair Risk Registry (`src/components/fraud/`)**
   - 6-category fraud reporting, access-controlled Evidence Locker, explainable risk indicators, and a 6-stage Admin review & appeal workflow (`Submitted -> Under Investigation -> Evidence Reviewed -> Response Opportunity -> Finding -> Appeal`).
6. **Interactive 4-Role Demo Engine (`src/demo/`) + Node.js Express API (`api/`)**
   - Instant Demo Mode across **Alex Morgan (Candidate)**, **Sarah Wilson (HR)**, **NovaTech Solutions (Company)**, and **TrustHire Admin**, backed by `api/index.js` (Vercel Serverless + local Express) with `localStorage` fallback.

## Commands

```bash
# Install dependencies
npm install

# Run automated test suite (19 tests across 6 suites)
npm test

# Run local development (Frontend + Node API)
npm run api
npm run dev

# Build for production
npm run build
```
