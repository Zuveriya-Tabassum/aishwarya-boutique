import { useEffect, useRef, useState } from "react";
import { Check, ImageUp, Loader2, X } from "lucide-react";
import { useSite } from "../lib/site";
import { api, uploadFile } from "../owner/api";
import { ghostButton, inputClass, labelClass, panelClass, primaryButton } from "../owner/ui";

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

export default function DesignEditor({
  mode,
  designId,
  section,
  onClose,
}: {
  mode: "add" | "edit";
  designId?: string;
  section?: string;
  onClose: () => void;
}) {
  const { sections, designs, refreshContent, notify, sessionExpired } = useSite();
  const existing = designs.find((design) => design.id === designId);

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(existing?.image ?? null);
  const [title, setTitle] = useState(existing?.title ?? "");
  const [price, setPrice] = useState(existing?.price ?? "");
  const [notes, setNotes] = useState(existing?.notes ?? "");
  const [chosenSection, setChosenSection] = useState(
    existing?.category ?? section ?? sections[0] ?? "Gold Zari Work",
  );
  const [progress, setProgress] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, busy]);

  const pickFile = (next: File | null) => {
    setError(null);
    if (!next) {
      setFile(null);
      setPreview(existing?.image ?? null);
      return;
    }
    if (!ALLOWED.includes(next.type)) {
      setError("Please choose a JPEG, PNG or WebP photo.");
      return;
    }
    if (next.size > MAX_BYTES) {
      setError("That photo is larger than 5 MB. Please choose a smaller one.");
      return;
    }
    setFile(next);
    setPreview(URL.createObjectURL(next));
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setError(null);

    if (mode === "add" && !file) {
      setError("Please choose a design photo first.");
      return;
    }

    setBusy(true);
    setProgress(0);

    try {
      let image = existing?.image ?? "";

      if (file) {
        const uploaded = await uploadFile<{ image: string }>(
          "/api/upload",
          file,
          "design.jpg",
          setProgress,
        );
        image = uploaded.image;
      }

      if (mode === "add") {
        await api<{ design: unknown }>("/api/designs", {
          method: "POST",
          body: JSON.stringify({ section: chosenSection, image, title, price, notes }),
        });
        notify("Design added.", "success");
      } else {
        await api(`/api/designs/${designId}`, {
          method: "PATCH",
          body: JSON.stringify({ section: chosenSection, title, price, notes }),
        });
        notify("Design updated.", "success");
      }

      await refreshContent();
      onClose();
    } catch (caught) {
      const status = (caught as { status?: number }).status;
      if (status === 401) {
        sessionExpired();
        onClose();
      } else {
        setError((caught as Error).message || "Could not save. Please try again.");
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-end justify-center sm:items-center">
      <div
        className="absolute inset-0 bg-navy/80 backdrop-blur-sm"
        onClick={() => (!busy ? onClose() : undefined)}
        aria-hidden="true"
      />

      <form
        onSubmit={save}
        role="dialog"
        aria-modal="true"
        aria-labelledby="design-editor-title"
        className={`relative max-h-[92vh] w-full max-w-lg overflow-y-auto p-5 sm:p-7 ${panelClass}`}
      >
        <div className="flex items-start justify-between gap-4">
          <h2
            id="design-editor-title"
            className="font-display text-2xl leading-tight tracking-tight text-navy sm:text-3xl"
          >
            {mode === "add" ? "Add a design" : "Edit design"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Close"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-navy/15 text-navy transition-colors hover:border-gold hover:text-gold-dark"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 flex gap-4">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={busy}
            className="relative aspect-[4/5] w-28 shrink-0 overflow-hidden border border-dashed border-navy/25 bg-cream sm:w-36"
            aria-label="Choose a design photo"
          >
            {preview ? (
              <img src={preview} alt="" className="h-full w-full object-contain" />
            ) : (
              <span className="flex h-full w-full flex-col items-center justify-center gap-2 text-ink/45">
                <ImageUp className="h-6 w-6" aria-hidden="true" />
                <span className="text-[0.6rem] uppercase tracking-[0.18em]">Add photo</span>
              </span>
            )}
          </button>

          <div className="min-w-0 flex-1 space-y-3">
            <div>
              <label className={labelClass} htmlFor="design-section">
                Section
              </label>
              <select
                id="design-section"
                value={chosenSection}
                onChange={(event) => setChosenSection(event.target.value)}
                disabled={busy}
                className={inputClass}
              >
                {sections.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass} htmlFor="design-title">
                Title <span className="normal-case tracking-normal text-ink/40">(optional)</span>
              </label>
              <input
                id="design-title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={80}
                disabled={busy}
                className={inputClass}
                placeholder="e.g. Bridal Peacock Neck"
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="design-price">
                Price / note <span className="normal-case tracking-normal text-ink/40">(optional)</span>
              </label>
              <input
                id="design-price"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                maxLength={40}
                disabled={busy}
                className={inputClass}
                placeholder="e.g. ₹1,200"
              />
            </div>
          </div>
        </div>

        <div className="mt-3">
          <label className={labelClass} htmlFor="design-notes">
            Extra notes <span className="normal-case tracking-normal text-ink/40">(optional)</span>
          </label>
          <textarea
            id="design-notes"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            maxLength={300}
            rows={2}
            disabled={busy}
            className={inputClass}
            placeholder="Anything the customer should know"
          />
        </div>

        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          onChange={(event) => pickFile(event.target.files?.[0] ?? null)}
        />

        {file ? (
          <p className="mt-2 truncate text-xs text-ink/50">Selected: {file.name}</p>
        ) : null}

        {busy && progress > 0 && progress < 100 ? (
          <div className="mt-4" aria-live="polite">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-navy/10">
              <div
                className="h-full bg-gold transition-all duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="mt-1.5 text-[0.65rem] uppercase tracking-[0.18em] text-ink/50">
              Uploading {progress}%
            </p>
          </div>
        ) : null}

        {error ? (
          <p role="alert" className="mt-3 text-sm text-[#9b1c1c]">
            {error}
          </p>
        ) : null}

        <div className="mt-6 flex flex-col gap-2 sm:flex-row-reverse">
          <button type="submit" className={`${primaryButton} sm:flex-1`} disabled={busy}>
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Check className="h-4 w-4" aria-hidden="true" />
            )}
            {busy ? "Saving…" : mode === "add" ? "Add design" : "Save changes"}
          </button>
          <button
            type="button"
            className={`${ghostButton} sm:flex-1`}
            onClick={onClose}
            disabled={busy}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
