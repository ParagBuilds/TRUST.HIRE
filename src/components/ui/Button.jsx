/**
 * Reusable Button component adhering to TrustHire's yellow-black cybersecurity SaaS palette.
 */
const VARIANTS = {
  primary:
    'bg-[#FACC15] text-[#0B0B0B] hover:bg-[#FFE45C] focus-visible:ring-[#FACC15] shadow-[0_0_20px_rgba(250,204,21,0.18)] hover:shadow-[0_0_26px_rgba(250,204,21,0.35)]',
  secondary:
    'bg-white text-[#0B0B0B] hover:bg-[#FFE45C] focus-visible:ring-white',
  outline:
    'border border-white/20 bg-transparent text-white hover:border-[#FACC15] hover:text-[#FACC15] focus-visible:ring-[#FACC15]',
  ghost:
    'bg-transparent text-[#A3A3A3] hover:bg-white/5 hover:text-white focus-visible:ring-white/30',
  danger:
    'bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30 hover:bg-[#EF4444]/25 focus-visible:ring-[#EF4444]',
}

const SIZES = {
  sm: 'px-3.5 py-1.5 text-xs',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-6 py-3 text-sm sm:text-base',
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  disabled = false,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0B0B] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
