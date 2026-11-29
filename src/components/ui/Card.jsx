/**
 * Reusable Card container with #171717 surface and subtle hover/border states.
 */
export default function Card({
  children,
  className = '',
  hover = false,
  padding = 'p-6',
  ...props
}) {
  return (
    <div
      className={`rounded-2xl border border-[#262626] bg-[#171717] ${padding} ${
        hover
          ? 'transition-all duration-200 hover:-translate-y-0.5 hover:border-[#FACC15]/45'
          : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}
