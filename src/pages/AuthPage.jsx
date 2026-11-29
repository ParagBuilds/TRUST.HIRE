import { useState } from 'react'
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Lock,
  Mail,
  Play,
  Shield,
  User,
  UserCheck,
  Users,
} from 'lucide-react'
import TrustHireLogo from '../components/TrustHireLogo'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import { DEMO_PROFILES } from '../demo/demoSeed'

const REGISTER_ROLES = [
  { id: 'candidate', label: 'Candidate', icon: UserCheck },
  { id: 'hr', label: 'HR Professional', icon: Users },
  { id: 'company', label: 'Company', icon: Building2 },
]

export default function AuthPage({ onBack, onEnterDemo }) {
  const [mode, setMode] = useState('login')
  const [role, setRole] = useState('candidate')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})

  const validate = () => {
    const nextErrors = {}
    if (mode === 'register' && fullName.trim().length < 2) {
      nextErrors.fullName =
        role === 'company'
          ? 'Please enter your company name (at least 2 characters).'
          : 'Please enter your full name (at least 2 characters).'
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.'
    }
    if (password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters.'
    }
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return
    // Demo Mode: enters the selected role's demo profile without storing passwords
    onEnterDemo(role)
  }

  return (
    <div className="relative flex min-h-screen flex-col justify-center bg-[#0B0B0B] px-4 py-12 sm:px-6 lg:px-8">
      <div className="bg-subtle-grid pointer-events-none absolute inset-0 opacity-30" />

      <div className="relative mx-auto w-full max-w-md">
        <button
          type="button"
          onClick={onBack}
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-[#A3A3A3] transition-colors hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to TrustHire Home</span>
        </button>

        <Card className="p-7 shadow-2xl">
          <div className="flex items-center justify-between">
            <TrustHireLogo size="md" showWordmark />
            <Badge variant="demo">DEMO MODE</Badge>
          </div>

          <div className="mt-5 rounded-xl border border-[#FACC15]/30 bg-[#FACC15]/10 px-3.5 py-2.5 text-xs text-[#FFE45C]">
            <strong>Easy Demo Access:</strong> Pick any user below to try the
            app right away — no password needed.
          </div>

          {/* Instant Demo Profiles (Primary for Judges) */}
          <div className="mt-5">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-white">
                <Shield className="h-3.5 w-3.5 text-[#FACC15]" />
                Select a Demo Profile
              </span>
              <span className="text-[11px] text-[#A3A3A3]">1-click entry</span>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {Object.values(DEMO_PROFILES).map((profile) => (
                <button
                  key={profile.role}
                  type="button"
                  onClick={() => onEnterDemo(profile.role)}
                  className="flex items-center justify-between rounded-xl border border-[#262626] bg-[#0B0B0B] px-3 py-2.5 text-left transition-colors hover:border-[#FACC15]/60 hover:bg-[#FACC15]/5"
                >
                  <div>
                    <p className="text-xs font-bold text-white">{profile.name}</p>
                    <p className="text-[11px] text-[#FACC15]">{profile.roleLabel}</p>
                  </div>
                  <Play className="h-3.5 w-3.5 shrink-0 fill-current text-[#FACC15]" />
                </button>
              ))}
            </div>
          </div>

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-white/10" />
            <span className="text-[11px] font-medium text-[#A3A3A3] uppercase">
              Or test auth form
            </span>
            <div className="h-px flex-1 bg-white/10" />
          </div>

          {/* Login / Register Switcher */}
          <div className="grid grid-cols-2 rounded-xl border border-[#262626] bg-[#0B0B0B] p-1">
            <button
              type="button"
              onClick={() => {
                setMode('login')
                setErrors({})
              }}
              className={`rounded-lg py-2 text-xs font-semibold transition-colors ${
                mode === 'login'
                  ? 'bg-[#FACC15] text-[#0B0B0B]'
                  : 'text-[#A3A3A3] hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register')
                setErrors({})
              }}
              className={`rounded-lg py-2 text-xs font-semibold transition-colors ${
                mode === 'register'
                  ? 'bg-[#FACC15] text-[#0B0B0B]'
                  : 'text-[#A3A3A3] hover:text-white'
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            <div>
              <label className="mb-2 block text-xs font-semibold text-[#A3A3A3] uppercase">
                Role
              </label>
              <div className="grid grid-cols-3 gap-2">
                {REGISTER_ROLES.map(({ id, label, icon: Icon }) => {
                  const active = role === id
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setRole(id)}
                      className={`flex flex-col items-center gap-1.5 rounded-xl border px-2 py-2.5 text-center text-xs font-semibold transition-all ${
                        active
                          ? 'border-[#FACC15] bg-[#FACC15]/15 text-[#FACC15]'
                          : 'border-[#262626] bg-[#0B0B0B] text-[#A3A3A3] hover:border-white/25 hover:text-white'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{label}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {mode === 'register' && (
              <div>
                <label
                  htmlFor="auth-fullname"
                  className="mb-1.5 block text-xs font-medium text-[#A3A3A3]"
                >
                  {role === 'company' ? 'Company Name' : 'Full Name'}
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-[#A3A3A3]" />
                  <input
                    id="auth-fullname"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={
                      role === 'company' ? 'NovaTech Solutions' : 'Alex Morgan'
                    }
                    className="w-full rounded-xl border border-[#262626] bg-[#0B0B0B] py-2.5 pr-4 pl-10 text-sm text-white placeholder-[#A3A3A3]/50 focus:border-[#FACC15] focus:outline-none"
                  />
                </div>
                {errors.fullName && (
                  <p className="mt-1.5 flex items-center gap-1 text-xs text-[#EF4444]">
                    <AlertCircle className="h-3.5 w-3.5" />
                    {errors.fullName}
                  </p>
                )}
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="mb-1.5 block text-xs font-medium text-[#A3A3A3]"
              >
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-[#A3A3A3]" />
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="demo@trusthire.local"
                  className="w-full rounded-xl border border-[#262626] bg-[#0B0B0B] py-2.5 pr-4 pl-10 text-sm text-white placeholder-[#A3A3A3]/50 focus:border-[#FACC15] focus:outline-none"
                />
              </div>
              {errors.email && (
                <p className="mt-1.5 flex items-center gap-1 text-xs text-[#EF4444]">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="mb-1.5 block text-xs font-medium text-[#A3A3A3]"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-[#A3A3A3]" />
                <input
                  id="auth-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full rounded-xl border border-[#262626] bg-[#0B0B0B] py-2.5 pr-4 pl-10 text-sm text-white placeholder-[#A3A3A3]/50 focus:border-[#FACC15] focus:outline-none"
                />
              </div>
              {errors.password && (
                <p className="mt-1.5 flex items-center gap-1 text-xs text-[#EF4444]">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.password}
                </p>
              )}
            </div>

            <Button type="submit" variant="primary" className="w-full">
              {mode === 'login' ? 'Sign In (Demo Mode)' : 'Create Demo Session'}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  )
}
