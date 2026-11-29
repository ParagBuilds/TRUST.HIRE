import TrustHireLogo from './TrustHireLogo'

export default function Footer({ onGetStarted, onExploreDemo }) {
  return (
    <footer className="border-t border-[#FACC15]/30 bg-[#0B0B0B] py-12">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <TrustHireLogo size="md" showWordmark showTagline />

        <div className="flex flex-wrap items-center gap-6 text-xs text-[#A3A3A3]">
          <a href="#features" className="hover:text-white">
            Features
          </a>
          <a href="#how-it-works" className="hover:text-white">
            How It Works
          </a>
          <a href="#categories" className="hover:text-white">
            For Teams
          </a>
          <a href="#trust-privacy" className="hover:text-white">
            Trust &amp; Privacy
          </a>
          <button
            type="button"
            onClick={onExploreDemo}
            className="font-semibold text-[#FACC15] hover:text-[#FFE45C]"
          >
            Demo Mode
          </button>
          <button
            type="button"
            onClick={onGetStarted}
            className="hover:text-white"
          >
            Sign In
          </button>
        </div>
      </div>

      <div className="mx-auto mt-8 flex max-w-7xl flex-col items-start justify-between gap-2 border-t border-white/10 px-4 pt-6 text-[11px] text-[#A3A3A3] sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <span>&copy; {new Date().getFullYear()} TrustHire. Secure Offer Verification Network.</span>
        <span>Frontend Foundation (Module 1) — Demo Mode active, Firebase not yet connected.</span>
      </div>
    </footer>
  )
}
