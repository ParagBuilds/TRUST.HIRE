import { Inbox, Loader2 } from 'lucide-react'
import Button from './Button'

export function LoadingState({ label = 'Loading preview data...' }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-[#262626] bg-[#171717] px-6 py-14 text-center">
      <Loader2 className="h-8 w-8 animate-spin text-[#FACC15]" />
      <p className="mt-3 text-sm font-medium text-[#A3A3A3]">{label}</p>
    </div>
  )
}

export function EmptyState({
  icon: Icon = Inbox,
  title = 'No records found',
  description = 'Try adjusting your search or filter criteria.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#262626] bg-[#171717]/60 px-6 py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-[#0B0B0B] text-[#FACC15]">
        <Icon className="h-6 w-6" />
      </div>
      <h4 className="mt-4 font-display text-base font-bold text-white">{title}</h4>
      <p className="mt-1.5 max-w-sm text-sm text-[#A3A3A3]">{description}</p>
      {actionLabel && onAction && (
        <Button variant="outline" size="sm" onClick={onAction} className="mt-5">
          {actionLabel}
        </Button>
      )}
    </div>
  )
}
