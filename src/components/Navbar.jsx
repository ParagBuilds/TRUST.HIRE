import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import TrustHireLogo from './TrustHireLogo'
import Button from './ui/Button'

const NAV_LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'For Teams', href: '#categories' },
  { label: 'Trust & Privacy', href: '#trust-privacy' },
]

export default function Navbar({ onGetStarted, onExploreDemo }) {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0B0B0B]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <a
          href="#home"
          className="rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]"
        >
          <TrustHireLogo size="md" showWordmark />
        </a>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-sm font-medium text-[#A3A3A3] transition-colors hover:text-white focus:outline-none focus-visible:text-[#FACC15]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Button variant="ghost" size="sm" onClick={onExploreDemo}>
            Explore Interactive Demo
          </Button>
          <Button variant="primary" size="md" onClick={onGetStarted}>
            Get Started
          </Button>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-lg border border-white/10 p-2 text-[#A3A3A3] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15] md:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#171717] px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-2" aria-label="Mobile Primary">
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#A3A3A3] hover:bg-white/5 hover:text-white"
              >
                {link.label}
              </a>
            ))}
            <div className="mt-3 flex flex-col gap-2 border-t border-white/10 pt-3">
              <Button
                variant="outline"
                onClick={() => {
                  setMobileOpen(false)
                  onExploreDemo?.()
                }}
              >
                Explore Demo
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  setMobileOpen(false)
                  onGetStarted?.()
                }}
              >
                Get Started
              </Button>
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}
