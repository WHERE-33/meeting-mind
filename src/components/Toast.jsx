import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export function ToastContainer({ toasts, onDismiss }) {
  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((toast) => {
        const isError = toast.type === 'error';
        const isInfo = toast.type === 'info';

        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-3 rounded-2xl border p-4 shadow-lg backdrop-blur-md transition-all duration-300 ${
              isError
                ? 'border-rose-200 bg-rose-50/95 text-rose-900 dark:border-rose-800/70 dark:bg-rose-950/90 dark:text-rose-100'
                : isInfo
                  ? 'border-indigo-200 bg-indigo-50/95 text-indigo-900 dark:border-indigo-800/70 dark:bg-indigo-950/90 dark:text-indigo-100'
                  : 'border-emerald-200 bg-emerald-50/95 text-emerald-900 dark:border-emerald-800/70 dark:bg-emerald-950/90 dark:text-emerald-100'
            }`}
          >
            {isError ? (
              <AlertCircle className="w-5 h-5 shrink-0 text-rose-500 mt-0.5" />
            ) : isInfo ? (
              <Info className="w-5 h-5 shrink-0 text-indigo-500 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-500 mt-0.5" />
            )}
            <div className="flex-1 text-sm font-medium leading-snug">{toast.message}</div>
            <button
              onClick={() => onDismiss(toast.id)}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
