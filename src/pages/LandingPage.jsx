import Navbar from '../components/Navbar'
import HeroSection from '../components/HeroSection'
import TickerStrip from '../components/TickerStrip'
import FeaturesSection from '../components/FeaturesSection'
import HowItWorksSection from '../components/HowItWorksSection'
import UserCategoriesSection from '../components/UserCategoriesSection'
import TrustPrivacySection from '../components/TrustPrivacySection'
import Footer from '../components/Footer'

export default function LandingPage({ onNavigateAuth, onEnterDemo }) {
  return (
    <div className="min-h-screen bg-[#0B0B0B] text-white">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[#FACC15] focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-[#0B0B0B]"
      >
        Skip to main content
      </a>
      <Navbar
        onGetStarted={onNavigateAuth}
        onExploreDemo={() => onEnterDemo('candidate')}
      />
      <main id="main-content">
        <HeroSection
          onGetStarted={onNavigateAuth}
          onExploreDemo={() => onEnterDemo('candidate')}
        />
        <TickerStrip />
        <FeaturesSection onExploreDemo={() => onEnterDemo('candidate')} />
        <HowItWorksSection />
        <UserCategoriesSection onSelectRoleDemo={onEnterDemo} />
        <TrustPrivacySection />
      </main>
      <Footer
        onGetStarted={onNavigateAuth}
        onExploreDemo={() => onEnterDemo('candidate')}
      />
    </div>
  )
}
