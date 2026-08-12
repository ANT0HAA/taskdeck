import { createPortal } from 'react-dom'

export type ToastKind = 'success' | 'error' | 'info'
export interface ToastData {
  message: string
  kind: ToastKind
}

const styles: Record<ToastKind, string> = {
  success: 'bg-emerald-600 text-white',
  error: 'bg-rose-600 text-white',
  info: 'bg-slate-800 text-white dark:bg-slate-700',
}

export function Toast({ toast }: { toast: ToastData | null }) {
  if (!toast) return null
  return createPortal(
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-xl px-4 py-2.5 text-sm font-medium shadow-lg ${styles[toast.kind]}`}
    >
      {toast.message}
    </div>,
    document.body,
  )
}
