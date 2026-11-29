import { ArrowRight, Building2, Check, UserCheck, Users } from 'lucide-react'
import { USER_CATEGORIES } from '../data/demoData'
import Button from './ui/Button'

const ROLE_ICONS = {
  candidate: UserCheck,
  hr: Users,
  company: Building2,
}

export default function UserCategoriesSection({ onSelectRoleDemo }) {
  return (
    <section id="categories" className="bg-[#0B0B0B] py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <div className="mb-3 flex items-center gap-2.5">
            <span className="h-0.5 w-6 bg-[#FACC15]" />
            <span className="text-xs font-semibold tracking-wider text-[#A3A3A3] uppercase">
              Who Uses TrustHire
            </span>
          </div>
          <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Made Simple for Everyone in Hiring
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {USER_CATEGORIES.map((category) => {
            const Icon = ROLE_ICONS[category.role] || UserCheck
            return (
              <div
                key={category.role}
                className="flex flex-col justify-between rounded-2xl border border-white/15 bg-white p-7 text-[#0B0B0B] shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:border-[#FACC15]"
              >
                <div>
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FACC15] text-[#0B0B0B]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-display text-xl font-bold text-[#0B0B0B]">
                        {category.title}
                      </h3>
                      <p className="text-xs font-medium text-[#525252]">
                        {category.subtitle}
                      </p>
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-[#525252]">
                    {category.description}
                  </p>

                  <ul className="mt-5 space-y-2.5">
                    {category.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2.5 text-xs font-semibold text-[#0B0B0B]"
                      >
                        <Check className="h-4 w-4 text-[#16A34A]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-7 pt-2">
                  <Button
                    variant="primary"
                    size="sm"
                    className="w-full justify-between"
                    onClick={() => onSelectRoleDemo?.(category.role)}
                  >
                    <span>Try {category.title} Demo</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
