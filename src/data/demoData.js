/**
 * Fictional sample data for TrustHire Module 1 (Demo Mode).
 * Clearly labelled as demo data — no Firebase or live backend is connected yet.
 */

export const SEVEN_CORE_FEATURES = [
  {
    id: 'offer-dna',
    title: 'Offer File Check',
    description:
      'Upload your offer letter PDF to get a unique file ID and check if the same file was already uploaded or edited.',
    tag: 'File Check',
  },
  {
    id: 'verification-engine',
    title: 'Company & Email Check',
    description:
      'Check if the recruiter email and company website match real registered companies in seconds.',
    tag: 'Quick Check',
  },
  {
    id: 'trust-passport',
    title: 'Trust Passport',
    description:
      'A clean profile showing your verified job offers and skills that you can share safely with new employers.',
    tag: 'Your Profile',
  },
  {
    id: 'consent-center',
    title: 'Privacy & Sharing Control',
    description:
      'Choose which HR teams can see your offer details, set an expiry date, and remove access anytime.',
    tag: 'Your Control',
  },
  {
    id: 'salary-mirror',
    title: 'Salary Guide',
    description:
      'Compare your offered pay with normal pay ranges for that job role so you can spot fake high-pay traps.',
    tag: 'Pay Check',
  },
  {
    id: 'fraud-intelligence',
    title: 'Scam Alerts',
    description:
      'See warnings about fake job emails, payment requests, and copycat websites reported by other users.',
    tag: 'Stay Safe',
  },
  {
    id: 'audit-registry',
    title: 'Activity Log & Review',
    description:
      'Every check and report is saved in a clear history log so admins can review evidence fairly.',
    tag: 'History Log',
  },
]

export const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Upload Your Offer',
    description:
      'Upload your offer letter PDF or enter the company and job details.',
  },
  {
    step: '02',
    title: 'Check File & Company',
    description:
      'TrustHire checks the file, email domain, and pay range for common scam signs.',
  },
  {
    step: '03',
    title: 'Confirm With Company',
    description:
      'Ask the real company to confirm they sent the offer before you quit your job or pay any fee.',
  },
  {
    step: '04',
    title: 'Share Safely',
    description:
      'Share your verified profile with HR teams you trust, and turn off access anytime.',
  },
]

export const USER_CATEGORIES = [
  {
    role: 'candidate',
    title: 'Job Seekers',
    subtitle: 'Students & Professionals',
    description:
      'Check if a job offer is real before you sign, compare your pay, and control who sees your details.',
    highlights: ['Offer File Check', 'Salary Guide', 'Privacy Control'],
  },
  {
    role: 'hr',
    title: 'HR Teams',
    subtitle: 'Hiring & Background Check',
    description:
      'View candidate-approved verification reports and spot fake recruiters using your company name.',
    highlights: ['Shared Reports', 'Quick Offer Checks', 'Scam Alerts'],
  },
  {
    role: 'company',
    title: 'Companies',
    subtitle: 'Verified Employers',
    description:
      'Confirm real job offers you sent and protect your company name from fake job scams.',
    highlights: ['Issued Offers', 'Confirm Requests', 'Activity History'],
  },
]

export const ROLE_NAV_ITEMS = {
  candidate: [
    'Overview',
    'My Offers',
    'Offer DNA',
    'Verification',
    'Trust Passport',
    'Consent Center',
    'Salary Mirror',
    'Report Fraud',
  ],
  hr: [
    'Overview',
    'Candidate Verification',
    'Shared Reports',
    'Offer Checks',
    'Fraud Alerts',
  ],
  company: [
    'Overview',
    'Issued Offers',
    'Verification Requests',
    'Company Profile',
    'Audit History',
  ],
  admin: [
    'Overview',
    'Fraud Reports',
    'Evidence Review',
    'Risk Registry',
    'Appeals',
    'Audit Logs',
  ],
}

export const ROLE_META = {
  candidate: {
    label: 'Candidate',
    demoName: 'Aarav Mehta (Demo)',
    demoEmail: 'aarav.demo@trusthire.local',
  },
  hr: {
    label: 'HR Professional',
    demoName: 'Priya Nair (Demo HR)',
    demoEmail: 'priya.hr.demo@trusthire.local',
  },
  company: {
    label: 'Company',
    demoName: 'NovaGrid Labs (Demo)',
    demoEmail: 'talent.demo@novagrid.example',
  },
  admin: {
    label: 'Admin',
    demoName: 'Security Ops (Demo)',
    demoEmail: 'secops.demo@trusthire.local',
  },
}

export const ROLE_STATS = {
  candidate: [
    { label: 'Offers Checked', value: '6', delta: '+2 this month', tone: 'accent' },
    { label: 'Verified Offers', value: '4', delta: '67% verified', tone: 'verified' },
    { label: 'Trust Score', value: '94/100', delta: 'Passport active', tone: 'verified' },
    { label: 'Active Consents', value: '2', delta: 'Revocable anytime', tone: 'neutral' },
  ],
  hr: [
    { label: 'Candidate Checks', value: '48', delta: '+12 this week', tone: 'accent' },
    { label: 'Shared Reports', value: '31', delta: 'Consent-backed', tone: 'verified' },
    { label: 'Pending Reviews', value: '5', delta: 'Avg 4h SLA', tone: 'pending' },
    { label: 'Fraud Alerts', value: '3', delta: 'Requires attention', tone: 'flagged' },
  ],
  company: [
    { label: 'Issued Offers', value: '124', delta: 'Q4 Demo Batch', tone: 'accent' },
    { label: 'Verified Sign-offs', value: '118', delta: '95.1% rate', tone: 'verified' },
    { label: 'Open Requests', value: '6', delta: '2 urgent', tone: 'pending' },
    { label: 'Brand Spoof Blocks', value: '9', delta: 'Last 30 days', tone: 'flagged' },
  ],
  admin: [
    { label: 'Open Fraud Reports', value: '19', delta: '4 high severity', tone: 'flagged' },
    { label: 'Evidence Queue', value: '11', delta: 'Pending analyst', tone: 'pending' },
    { label: 'Registry Entries', value: '342', delta: 'Verified domains', tone: 'verified' },
    { label: 'Active Appeals', value: '3', delta: 'Under review', tone: 'accent' },
  ],
}

export const DEMO_CHART_SERIES = [
  { label: 'Mon', verified: 18, flagged: 2 },
  { label: 'Tue', verified: 24, flagged: 3 },
  { label: 'Wed', verified: 21, flagged: 1 },
  { label: 'Thu', verified: 32, flagged: 4 },
  { label: 'Fri', verified: 29, flagged: 2 },
  { label: 'Sat', verified: 14, flagged: 1 },
  { label: 'Sun', verified: 16, flagged: 1 },
]

export const DEMO_OFFERS = [
  {
    id: 'TH-2026-1041',
    company: 'NovaGrid Labs (Demo)',
    role: 'Senior Frontend Engineer',
    candidate: 'Aarav Mehta',
    domain: 'novagrid.example',
    compensation: '$142,000 / yr',
    date: '2026-11-26',
    status: 'Verified',
    trustScore: 98,
    notes: 'SPF/DKIM aligned, signatory matched to corporate registry.',
  },
  {
    id: 'TH-2026-1038',
    company: 'Apex Cloud Systems (Demo)',
    role: 'Product Security Analyst',
    candidate: 'Riya Sharma',
    domain: 'apexcloud-careers.example',
    compensation: '$128,000 / yr',
    date: '2026-11-24',
    status: 'Pending',
    trustScore: 68,
    notes: 'Awaiting HR signatory confirmation from primary corporate domain.',
  },
  {
    id: 'TH-2026-1032',
    company: 'GlobalTech Recruitment (Demo)',
    role: 'Remote Data Specialist',
    candidate: 'Aarav Mehta',
    domain: 'globaltech-hiring-portal.xyz',
    compensation: '$195,000 / yr',
    date: '2026-11-22',
    status: 'Flagged',
    trustScore: 21,
    notes: 'Domain registered 4 days ago; advance equipment fee clause detected.',
  },
  {
    id: 'TH-2026-1029',
    company: 'Veloce FinTech (Demo)',
    role: 'Backend Platform Engineer',
    candidate: 'Kabir Verma',
    domain: 'velocefin.example',
    compensation: '$150,000 / yr',
    date: '2026-11-20',
    status: 'Verified',
    trustScore: 95,
    notes: 'Signed offer hash matches issued employer record.',
  },
  {
    id: 'TH-2026-1024',
    company: 'QuantumOps Inc (Demo)',
    role: 'DevSecOps Associate',
    candidate: 'Neha Kapoor',
    domain: 'quantumops.example',
    compensation: '$118,000 / yr',
    date: '2026-11-18',
    status: 'Verified',
    trustScore: 92,
    notes: 'Verified domain and salary band within market range.',
  },
]

export const DEMO_RECENT_ACTIVITY = [
  {
    id: 'act-1',
    title: 'Offer DNA check completed for TH-2026-1041',
    time: '12 mins ago (Demo)',
    status: 'Verified',
  },
  {
    id: 'act-2',
    title: 'Suspicious domain flagged: globaltech-hiring-portal.xyz',
    time: '2 hours ago (Demo)',
    status: 'Flagged',
  },
  {
    id: 'act-3',
    title: 'Consent granted to Priya Nair (HR) for 7 days',
    time: 'Yesterday (Demo)',
    status: 'Verified',
  },
  {
    id: 'act-4',
    title: 'HR signatory confirmation requested for TH-2026-1038',
    time: '2 days ago (Demo)',
    status: 'Pending',
  },
]
