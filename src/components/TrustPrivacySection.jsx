import { EyeOff, FileLock2, ShieldCheck } from 'lucide-react'
import TrustHireLogo from './TrustHireLogo'

const PRIVACY_PILLARS = [
  {
    icon: FileLock2,
    title: 'You Control Sharing',
    description:
      'Your offer details stay private. HR teams can only see what you choose to share.',
  },
  {
    icon: EyeOff,
    title: 'Pay Stays Private',
    description:
      'Your exact salary is never shown publicly. Salary guides only use safe group averages.',
  },
  {
    icon: ShieldCheck,
    title: 'Clear History Log',
    description:
      'See who checked your report and turn off sharing anytime with one click.',
  },
]

export default function TrustPrivacySection() {
  return (
    <section
      id="trust-privacy"
      className="relative overflow-hidden border-t border-white/10 bg-[#171717] py-20 lg:py-24"
    >
      <div className="bg-subtle-grid pointer-events-none absolute right-0 bottom-0 h-72 w-72 opacity-40 [mask-image:radial-gradient(ellipse_at_bottom_right,black,transparent_75%)]" />

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Left Circular Logo Showcase */}
        <div className="flex justify-center lg:col-span-5">
          <div className="relative flex h-64 w-64 items-center justify-center rounded-full bg-[#FACC15] p-6 shadow-[0_0_60px_rgba(250,204,21,0.18)] sm:h-72 sm:w-72">
            <TrustHireLogo size="xl" />
          </div>
        </div>

        {/* Right Trust & Privacy Pillars */}
        <div className="lg:col-span-7">
          <div className="mb-3 flex items-center gap-2.5">
            <span className="h-0.5 w-6 bg-[#FACC15]" />
            <span className="text-xs font-semibold tracking-wider text-[#A3A3A3] uppercase">
              Trust &amp; Privacy
            </span>
          </div>

          <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Your Data Stays Safe With{' '}
            <span className="text-[#FACC15]">TrustHire</span>
          </h2>

          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#A3A3A3] sm:text-base">
            Checking a job offer should never put your private details at risk.
            You decide what to share, who can see it, and when to stop sharing.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {PRIVACY_PILLARS.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="rounded-xl border border-[#262626] bg-[#0B0B0B] p-5"
              >
                <Icon className="h-5 w-5 text-[#FACC15]" />
                <h3 className="mt-3 font-display text-sm font-bold text-white">
                  {title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#A3A3A3]">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
