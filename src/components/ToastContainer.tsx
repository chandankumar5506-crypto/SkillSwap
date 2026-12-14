import { AlertOctagon, CheckCircle2, X } from 'lucide-react';
import { ToastMessage } from '../types/skillswap';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-50 flex w-full max-w-md flex-col gap-2.5 px-4 sm:px-0 pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const isSuccess = toast.kind === 'success';
        return (
          <div
            key={toast.id}
            role="alert"
            className={`pointer-events-auto flex items-start gap-3 border-2 p-4 shadow-2xl transition-all duration-150 ${
              isSuccess
                ? 'border-emerald-500 bg-[#081C12] text-emerald-50'
                : 'border-red-500 bg-[#22090B] text-red-50'
            }`}
          >
            <div className="mt-0.5 shrink-0">
              {isSuccess ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-400" aria-hidden="true" />
              ) : (
                <AlertOctagon className="h-5 w-5 text-red-400" aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p
                className={`font-mono text-xs font-bold uppercase tracking-wider ${
                  isSuccess ? 'text-emerald-300' : 'text-red-300'
                }`}
              >
                {toast.title}
              </p>
              <p
                className={`mt-1 text-sm leading-snug ${
                  isSuccess ? 'text-emerald-100' : 'text-red-100'
                }`}
              >
                {toast.message}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className={`shrink-0 p-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${
                isSuccess
                  ? 'text-emerald-300 hover:bg-emerald-900/60 focus-visible:outline-emerald-400'
                  : 'text-red-300 hover:bg-red-900/60 focus-visible:outline-red-400'
              }`}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
