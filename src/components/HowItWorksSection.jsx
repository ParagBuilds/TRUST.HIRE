import { HOW_IT_WORKS_STEPS } from '../data/demoData'

export default function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="border-t border-black/10 bg-white py-20 text-[#0B0B0B] lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <div className="mb-3 flex items-center gap-2.5">
            <span className="h-0.5 w-6 bg-[#0B0B0B]" />
            <span className="text-xs font-bold tracking-wider text-[#525252] uppercase">
              How It Works
            </span>
          </div>
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#0B0B0B] sm:text-4xl">
            Check Any Job Offer in 4 Easy Steps
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {HOW_IT_WORKS_STEPS.map((item) => (
            <div
              key={item.step}
              className="flex flex-col rounded-2xl border border-black/10 bg-[#F8FAFC] p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#FACC15] hover:shadow-md"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FACC15] font-display text-base font-extrabold text-[#0B0B0B]">
                {item.step}
              </span>
              <h3 className="mt-4 font-display text-lg font-bold text-[#0B0B0B]">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#525252]">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
