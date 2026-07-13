import { useStore } from '@nanostores/react';
import { $toasts, removeToast, undoDelete } from '../store/tasksStore';

export default function Toaster() {
  const toasts = useStore($toasts);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 pointer-events-none max-w-sm w-full px-4 sm:px-0">
      {toasts.map((toast) => {
        const isUndoable = toast.message.includes('[UNDO_ACTION]');
        const displayMessage = isUndoable 
          ? toast.message.replace(' [UNDO_ACTION]', '') 
          : toast.message;

        return (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-center justify-between gap-3 bg-canvas border border-hairline rounded-sm px-4 py-3 shadow-airbnb animate-scale-up"
            role="alert"
            aria-live="assertive"
          >
            <div className="flex items-center gap-3">
              {/* Status Icons */}
              {toast.type === 'success' && (
                <svg className="w-5 h-5 text-emerald-500 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24" aria-hidden="true">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              )}
              {toast.type === 'error' && (
                <svg className="w-5 h-5 text-primary shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
              )}
              {toast.type === 'info' && (
                <svg className="w-5 h-5 text-blue-500 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="16" x2="12" y2="12" />
                  <line x1="12" y1="8" x2="12.01" y2="8" />
                </svg>
              )}
              
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-semibold text-ink leading-snug">{displayMessage}</span>
                {isUndoable && (
                  <button
                    onClick={() => {
                      undoDelete();
                      removeToast(toast.id);
                    }}
                    className="text-xs font-bold text-primary hover:underline self-start cursor-pointer focus-visible:outline-none mt-1"
                  >
                    Undo
                  </button>
                )}
              </div>
            </div>

            <button
              onClick={() => removeToast(toast.id)}
              className="text-muted hover:text-ink cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink rounded-full p-0.5 shrink-0"
              aria-label="Dismiss alert"
            >
              <svg width="14" height="14" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
                <path d="M6 6l20 20M26 6L6 26" />
              </svg>
            </button>
          </div>
        );
      })}
    </div>
  );
}
