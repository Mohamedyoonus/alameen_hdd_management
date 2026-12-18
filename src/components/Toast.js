import { CircleAlert, CircleCheck, X } from "lucide-react";

// Notification in the bottom-right corner (full width on phones).
// `toast` is { message, type } where type is "success" or "error".
export default function Toast({ toast, onClose }) {
  const isError = toast?.type === "error";

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-4 z-[60] sm:right-6 sm:left-auto sm:w-96"
    >
      {toast && (
        <div
          className={`pointer-events-auto flex items-start gap-3 rounded-xl p-4 text-white shadow-[0_16px_40px_-12px_rgba(5,12,31,0.6)] ring-1 ${
            isError ? "bg-red-600 ring-red-500" : "bg-navy-900 ring-white/10"
          }`}
        >
          {isError ? (
            <CircleAlert className="mt-0.5 h-5 w-5 shrink-0 text-white" />
          ) : (
            <CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
          )}
          <p className="flex-1 text-sm">{toast.message}</p>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-0.5 text-white/70 hover:text-white"
            aria-label="Dismiss notification"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
