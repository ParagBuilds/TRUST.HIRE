import { AlertTriangle, CheckCircle2, X, XCircle } from 'lucide-react'

const TOAST_STYLES = {
  success: {
    border: 'border-[#22C55E]/40',
    icon: CheckCircle2,
    iconColor: 'text-[#22C55E]',
  },
  warning: {
    border: 'border-[#F59E0B]/40',
    icon: AlertTriangle,
    iconColor: 'text-[#F59E0B]',
  },
  error: {
    border: 'border-[#EF4444]/40',
    icon: XCircle,
    iconColor: 'text-[#EF4444]',
  },
}

export default function ToastContainer({ toasts, onDismiss }) {
  if (!toasts || toasts.length === 0) return null

  return (
    <div
      className="fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2.5"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const style = TOAST_STYLES[toast.type] || TOAST_STYLES.success
        const Icon = style.icon
        return (
          <div
            key={toast.id}
            role="status"
            className={`flex items-start justify-between gap-3 rounded-xl border ${style.border} bg-[#171717] p-3.5 shadow-2xl`}
          >
            <div className="flex items-start gap-2.5">
              <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${style.iconColor}`} />
              <p className="text-xs leading-relaxed font-medium text-white">
                {toast.message}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="rounded p-0.5 text-[#A3A3A3] hover:text-white"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
