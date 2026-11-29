/**
 * Reusable status & category Badge component.
 */
const BADGE_VARIANTS = {
  verified: 'bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/30',
  pending: 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30',
  flagged: 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30',
  accent: 'bg-[#FACC15]/15 text-[#FACC15] border-[#FACC15]/35',
  demo: 'bg-[#FFE45C]/15 text-[#FFE45C] border-[#FFE45C]/40',
  neutral: 'bg-white/5 text-[#A3A3A3] border-white/15',
}

export default function Badge({
  children,
  variant = 'neutral',
  className = '',
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
        BADGE_VARIANTS[variant] || BADGE_VARIANTS.neutral
      } ${className}`}
    >
      {children}
    </span>
  )
}
