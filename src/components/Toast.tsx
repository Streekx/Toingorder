import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import type { ToastMessage } from '../types';

interface ToastStackProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastStack({ toasts, onDismiss }: ToastStackProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed top-16 left-4 right-4 z-50 flex flex-col items-center gap-2 pointer-events-none"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.type === 'success'
            ? CheckCircle2
            : toast.type === 'error'
              ? AlertCircle
              : Info;
        const tone =
          toast.type === 'success'
            ? 'bg-[#111827] text-white border-[#0EA55B]/40'
            : toast.type === 'error'
              ? 'bg-[#991B1B] text-white border-[#F87171]/40'
              : 'bg-[#111827] text-white border-[#374151]';

        return (
          <button
            key={toast.id}
            type="button"
            onClick={() => onDismiss(toast.id)}
            className={`pointer-events-auto max-w-sm w-full px-4 py-2.5 rounded-xl border text-xs font-medium flex items-center gap-2.5 shadow-lg animate-fade-fast cursor-pointer ${tone}`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span className="text-left leading-snug">{toast.message}</span>
          </button>
        );
      })}
    </div>
  );
}
