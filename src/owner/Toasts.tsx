import { CheckCircle2, Info, X, XCircle } from "lucide-react";
import { useSite } from "../lib/site";

const TONE = {
  success: { Icon: CheckCircle2, ring: "border-gold/60", text: "text-gold-light" },
  error: { Icon: XCircle, ring: "border-[#b4433f]/70", text: "text-[#ffb4b4]" },
  info: { Icon: Info, ring: "border-ivory/25", text: "text-ivory/85" },
} as const;

export default function Toasts() {
  const { toasts, dismissToast } = useSite();
  if (toasts.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed inset-x-3 top-4 z-[140] flex flex-col items-center gap-2 sm:inset-x-auto sm:right-4 sm:items-end"
      aria-live="polite"
      aria-atomic="false"
    >
      {toasts.map((toast) => {
        const { Icon, ring, text } = TONE[toast.tone];
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex w-full max-w-sm items-start gap-3 border ${ring} bg-navy/95 px-4 py-3 text-ivory shadow-[0_20px_50px_-24px_rgba(11,27,58,0.9)] backdrop-blur`}
          >
            <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${text}`} aria-hidden="true" />
            <p className="min-w-0 flex-1 text-sm leading-snug">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss message"
              className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-ivory/60 transition-colors hover:text-ivory"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
