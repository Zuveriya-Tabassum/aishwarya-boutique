import { useState } from "react";
import { Loader2, X } from "lucide-react";
import { useSite } from "../lib/site";
import { api } from "../owner/api";
import { ghostButton, panelClass } from "../owner/ui";

export default function ConfirmDialog({
  designId,
  label,
  onClose,
}: {
  designId: string;
  label: string;
  onClose: () => void;
}) {
  const { refreshContent, notify, sessionExpired } = useSite();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const remove = async () => {
    setBusy(true);
    setError(null);
    try {
      await api(`/api/designs/${designId}`, { method: "DELETE" });
      await refreshContent();
      notify("Design deleted.", "success");
      onClose();
    } catch (caught) {
      const status = (caught as { status?: number }).status;
      if (status === 401) {
        sessionExpired();
        onClose();
        return;
      }
      setError((caught as Error).message || "Could not delete. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[125] flex items-center justify-center p-5">
      <div
        className="absolute inset-0 bg-navy/80 backdrop-blur-sm"
        onClick={() => (!busy ? onClose() : undefined)}
        aria-hidden="true"
      />

      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-delete-title"
        className={`relative w-full max-w-sm p-6 ${panelClass}`}
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id="confirm-delete-title" className="font-display text-2xl text-navy">
            Delete this design?
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Close"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-navy/15 text-navy transition-colors hover:border-gold"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-ink/65">
          “{label}” will be removed from the website. This cannot be undone.
        </p>

        {error ? (
          <p role="alert" className="mt-3 text-sm text-[#9b1c1c]">
            {error}
          </p>
        ) : null}

        <div className="mt-6 flex flex-col gap-2 sm:flex-row-reverse">
          <button
            type="button"
            onClick={() => void remove()}
            disabled={busy}
            className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 border border-[#9b1c1c] bg-[#9b1c1c] px-5 py-3 text-[0.68rem] font-medium uppercase tracking-[0.2em] text-white transition-colors hover:bg-[#7f1616] disabled:opacity-60"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
            {busy ? "Deleting…" : "Delete"}
          </button>
          <button type="button" className={`${ghostButton} flex-1`} onClick={onClose} disabled={busy}>
            Keep it
          </button>
        </div>
      </div>
    </div>
  );
}
