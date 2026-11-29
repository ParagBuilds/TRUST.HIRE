import logoImg from '../assets/trusthire-logo.jpg'

/**
 * Reusable TrustHire brand mark using the uploaded logo asset.
 * Supports 'sm', 'md', 'lg', and 'xl' sizes and optional wordmark.
 */
export default function TrustHireLogo({
  size = 'md',
  showWordmark = false,
  showTagline = false,
  className = '',
}) {
  const sizeClasses = {
    sm: 'h-8 w-8 rounded-lg',
    md: 'h-10 w-10 rounded-xl',
    lg: 'h-16 w-16 rounded-2xl',
    xl: 'h-36 w-36 rounded-3xl',
  }

  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <div
        className={`relative shrink-0 overflow-hidden border border-white/15 bg-[#171717] shadow-lg ${sizeClasses[size] || sizeClasses.md}`}
      >
        <img
          src={logoImg}
          alt="TrustHire — Secure Offer Verification Network"
          className="h-full w-full object-cover"
        />
      </div>

      {showWordmark && (
        <div className="flex flex-col leading-tight">
          <span className="font-display text-lg font-bold tracking-tight text-white">
            Trust<span className="text-[#FACC15]">Hire</span>
          </span>
          {showTagline && (
            <span className="text-[11px] font-medium text-[#A3A3A3]">
              Trust Every Offer. Verify Every Opportunity.
            </span>
          )}
        </div>
      )}
    </div>
  )
}
