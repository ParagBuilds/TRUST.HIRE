import {
  Activity,
  BadgeCheck,
  BarChart3,
  Dna,
  Lock,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react'
import { SEVEN_CORE_FEATURES } from '../data/demoData'
import Card from './ui/Card'
import Badge from './ui/Badge'

const FEATURE_ICONS = {
  'offer-dna': Dna,
  'verification-engine': ShieldCheck,
  'trust-passport': BadgeCheck,
  'consent-center': Lock,
  'salary-mirror': BarChart3,
  'fraud-intelligence': ShieldAlert,
  'audit-registry': Activity,
}

export default function FeaturesSection({ onExploreDemo }) {
  return (
    <section id="features" className="bg-[#0B0B0B] py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 flex items-center gap-2.5">
              <span className="h-0.5 w-6 bg-[#FACC15]" />
              <span className="text-xs font-semibold tracking-wider text-[#A3A3A3] uppercase">
                7 Helpful Tools
              </span>
            </div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Everything You Need to Check a Job Offer
            </h2>
          </div>

          <button
            type="button"
            onClick={onExploreDemo}
            className="text-left text-sm font-semibold text-[#FACC15] underline decoration-[#FACC15]/40 underline-offset-4 transition-colors hover:text-[#FFE45C]"
          >
            Try Interactive Demo &rarr;
          </button>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {SEVEN_CORE_FEATURES.map((feature, index) => {
            const Icon = FEATURE_ICONS[feature.id] || ShieldCheck
            const isLastWide = index === 6

            return (
              <Card
                key={feature.id}
                hover
                className={`flex flex-col justify-between ${
                  isLastWide ? 'md:col-span-2 lg:col-span-3' : ''
                }`}
              >
                <div className={isLastWide ? 'lg:flex lg:items-center lg:justify-between lg:gap-8' : ''}>
                  <div className={isLastWide ? 'lg:max-w-2xl' : ''}>
                    <div className="mb-5 flex items-center justify-between gap-3">
                      <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-[#0B0B0B] text-[#FACC15]">
                        <Icon className="h-6 w-6" />
                      </div>
                      <Badge variant="accent">{feature.tag}</Badge>
                    </div>
                    <h3 className="font-display text-xl font-bold text-white">
                      {feature.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#A3A3A3]">
                      {feature.description}
                    </p>
                  </div>

                  {isLastWide && (
                    <div className="mt-6 shrink-0 lg:mt-0">
                      <button
                        type="button"
                        onClick={onExploreDemo}
                        className="rounded-full border border-[#FACC15]/40 bg-[#FACC15]/10 px-5 py-2.5 text-xs font-semibold text-[#FACC15] transition-colors hover:bg-[#FACC15] hover:text-[#0B0B0B]"
                      >
                        Inspect Registry in Demo
                      </button>
                    </div>
                  )}
                </div>
              </Card>
            )
          })}
        </div>
      </div>
    </section>
  )
}
