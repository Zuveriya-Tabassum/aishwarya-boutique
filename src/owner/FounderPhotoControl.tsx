import { useRef, useState } from "react";
import { Camera, Loader2 } from "lucide-react";
import { useSite } from "../lib/site";
import { cropToRatio, uploadFile } from "../owner/api";

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

export default function FounderPhotoControl() {
  const { editMode, refreshContent, notify, sessionExpired } = useSite();
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  if (!editMode) return null;

  const choose = async (file: File | null) => {
    if (!file) return;
    if (!ALLOWED.includes(file.type)) {
      notify("Please choose a JPEG, PNG or WebP photo.", "error");
      return;
    }
    if (file.size > MAX_BYTES) {
      notify("That photo is larger than 5 MB. Please choose a smaller one.", "error");
      return;
    }

    setBusy(true);
    try {
      // The founder frame is 4:5, so crop to that ratio before sending.
      const cropped = await cropToRatio(file, 4 / 5);
      await uploadFile("/api/profile", cropped, "founder.jpg", () => undefined);
      await refreshContent();
      notify("Photo updated.", "success");
    } catch (caught) {
      if ((caught as { status?: number }).status === 401) {
        sessionExpired();
      } else {
        notify((caught as Error).message || "Could not update the photo.", "error");
      }
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="absolute inset-x-0 bottom-0 z-10 flex justify-center p-3">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={busy}
        className="inline-flex min-h-11 items-center gap-2 border border-gold/60 bg-navy/90 px-4 py-2.5 text-[0.6rem] font-medium uppercase tracking-[0.2em] text-ivory backdrop-blur transition-colors hover:border-gold hover:text-gold-light disabled:opacity-70"
      >
        {busy ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <Camera className="h-4 w-4" aria-hidden="true" />
        )}
        {busy ? "Uploading…" : "Change photo"}
      </button>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={(event) => void choose(event.target.files?.[0] ?? null)}
      />
    </div>
  );
}
