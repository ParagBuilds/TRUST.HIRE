import { Suspense, lazy, useState } from 'react'
import { DemoProvider, useDemo } from './demo/DemoContext'
import LandingPage from './pages/LandingPage'
import { LoadingState } from './components/ui/States'

const AuthPage = lazy(() => import('./pages/AuthPage'))
const DashboardPage = lazy(() => import('./pages/DashboardPage'))

function AppRouter() {
  const { currentUser, loginAsDemoRole, logoutDemo } = useDemo()
  const [view, setView] = useState(() => (currentUser ? 'dashboard' : 'landing'))

  const handleEnterDemo = (role = 'candidate') => {
    loginAsDemoRole(role)
    setView('dashboard')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (view === 'auth') {
    return (
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-[#0B0B0B] p-6">
            <LoadingState label="Loading TrustHire Auth..." />
          </div>
        }
      >
        <AuthPage
          onBack={() => setView('landing')}
          onEnterDemo={handleEnterDemo}
        />
      </Suspense>
    )
  }

  if (view === 'dashboard' && currentUser) {
    return (
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-[#0B0B0B] p-6">
            <LoadingState label="Loading TrustHire Workspace..." />
          </div>
        }
      >
        <DashboardPage
          onBackHome={() => setView('landing')}
          onSignOut={() => {
            logoutDemo()
            setView('landing')
          }}
        />
      </Suspense>
    )
  }

  return (
    <LandingPage
      onNavigateAuth={() => {
        setView('auth')
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }}
      onEnterDemo={handleEnterDemo}
    />
  )
}

export default function App() {
  return (
    <DemoProvider>
      <AppRouter />
    </DemoProvider>
  )
}
