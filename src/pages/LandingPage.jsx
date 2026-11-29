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
      <Navbar
        onGetStarted={onNavigateAuth}
        onExploreDemo={() => onEnterDemo('candidate')}
      />
      <main>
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
