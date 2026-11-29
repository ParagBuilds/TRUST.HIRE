import { ArrowRight, CheckCircle2, Play, ShieldCheck } from 'lucide-react'
import TrustHireLogo from './TrustHireLogo'
import Button from './ui/Button'
import Badge from './ui/Badge'

export default function HeroSection({ onGetStarted, onExploreDemo }) {
  return (
    <section
      id="home"
      className="relative overflow-hidden bg-[#0B0B0B] pt-14 pb-20 lg:pt-20 lg:pb-24"
    >
      {/* Subtle architectural corner grids inspired by reference UI */}
      <div className="bg-subtle-grid pointer-events-none absolute top-0 left-0 h-64 w-64 opacity-60 [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_75%)]" />
      <div className="bg-subtle-grid pointer-events-none absolute right-0 bottom-0 h-72 w-72 opacity-60 [mask-image:radial-gradient(ellipse_at_bottom_right,black,transparent_75%)]" />

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-14 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Left Content */}
        <div className="lg:col-span-6">
          {/* Framed badge with corner nodes */}
          <div className="relative mb-6 inline-block border border-[#FACC15]/75 bg-[#171717]/70 px-4 py-1.5">
            <span className="absolute -top-1 -left-1 h-2 w-2 bg-[#FACC15]" />
            <span className="absolute -top-1 -right-1 h-2 w-2 bg-[#FACC15]" />
            <span className="absolute -bottom-1 -left-1 h-2 w-2 bg-[#FACC15]" />
            <span className="absolute -right-1 -bottom-1 h-2 w-2 bg-[#FACC15]" />
            <span className="text-xs font-semibold tracking-wider text-white uppercase">
              Trust Every Offer. Verify Every Opportunity.
            </span>
          </div>

          <h1 className="font-display text-4xl leading-[1.1] font-extrabold tracking-tight text-white sm:text-5xl lg:text-[56px]">
            No More Fake Offers.{' '}
            <span className="text-[#FACC15]">No More Doubt.</span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-[#A3A3A3] sm:text-lg">
            TrustHire helps job seekers, HR teams, and companies check if a job
            offer is real. Upload your offer letter, check the company email,
            and stay safe from fake job scams.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Button variant="secondary" size="lg" onClick={onGetStarted}>
              <span>Get Started</span>
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0B0B0B] text-white">
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Button>

            <Button variant="outline" size="lg" onClick={onExploreDemo}>
              <Play className="h-4 w-4 text-[#FACC15]" />
              <span>Explore Interactive Demo</span>
            </Button>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3 text-xs text-[#A3A3A3]">
            <Badge variant="demo">Free Demo Ready</Badge>
            <span>Try all 4 roles right now — no sign-up needed.</span>
          </div>
        </div>

        {/* Right Visual (Organic Yellow Blob + Verification Card + TrustHire Logo) */}
        <div className="relative flex items-center justify-center lg:col-span-6">
          <div className="relative flex h-[340px] w-[340px] items-center justify-center sm:h-[410px] sm:w-[410px]">
            <div
              className="absolute inset-0 bg-[#FACC15] shadow-[0_0_80px_rgba(250,204,21,0.2)]"
              style={{
                borderRadius: '58% 42% 48% 52% / 44% 55% 45% 56%',
              }}
            />
            <div className="pointer-events-none absolute -top-3 -left-3 h-24 w-24 rounded-full border-t-2 border-l-2 border-white/60" />

            {/* Floating Verification Preview Card */}
            <div className="relative z-10 w-[86%] rounded-2xl border border-white/15 bg-[#171717]/95 p-6 shadow-2xl backdrop-blur-sm">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <TrustHireLogo size="md" showWordmark />
                <Badge variant="verified">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Verified (Demo)
                </Badge>
              </div>

              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between rounded-xl bg-[#0B0B0B] px-4 py-3">
                  <div className="flex items-center gap-3">
                    <ShieldCheck className="h-5 w-5 text-[#FACC15]" />
                    <div>
                      <p className="text-xs text-[#A3A3A3]">Offer DNA Score</p>
                      <p className="text-sm font-semibold text-white">
                        Domain &amp; Signatory Match
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-[#22C55E]">98%</span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-left">
                  <div className="rounded-xl bg-[#0B0B0B] p-3">
                    <p className="text-[11px] text-[#A3A3A3]">Scam Risk</p>
                    <p className="mt-0.5 text-sm font-semibold text-[#22C55E]">
                      Low Risk
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#0B0B0B] p-3">
                    <p className="text-[11px] text-[#A3A3A3]">Consent State</p>
                    <p className="mt-0.5 text-sm font-semibold text-[#FACC15]">
                      Encrypted
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating Pill Tag Top-Right */}
            <div className="absolute -top-2 right-0 z-20 flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#0B0B0B] shadow-lg sm:-right-4">
              <span className="h-2 w-2 rounded-full bg-[#22C55E]" />
              Offer DNA Scan
            </div>

            {/* Floating Pill Tag Bottom-Left */}
            <div className="absolute -bottom-3 left-0 z-20 flex items-center gap-2 rounded-full bg-[#FACC15] px-4 py-1.5 text-xs font-bold text-[#0B0B0B] shadow-lg ring-4 ring-[#0B0B0B] sm:-left-4">
              <ShieldCheck className="h-3.5 w-3.5" />
              Zero-Trust Consent
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
