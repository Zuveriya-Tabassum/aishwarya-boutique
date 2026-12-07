import { useEffect, useState } from "react";
import { Loader2, Save } from "lucide-react";
import { useSite } from "../lib/site";
import { api } from "../owner/api";

const fieldClass =
  "mt-1.5 w-full border border-gold/35 bg-navy/45 px-3.5 py-3 text-base text-ivory outline-none transition-colors placeholder:text-ivory/35 focus:border-gold focus:ring-2 focus:ring-gold/25 disabled:opacity-60";
const labelClass =
  "block text-[0.62rem] font-medium uppercase tracking-[0.18em] text-gold-light/90";

export default function SettingsEditor() {
  const { editMode, settings, refreshContent, notify, sessionExpired } = useSite();
  const [address, setAddress] = useState(settings.address);
  const [whatsapp, setWhatsapp] = useState(settings.whatsapp);
  const [instagram, setInstagram] = useState(settings.instagram);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setAddress(settings.address);
    setWhatsapp(settings.whatsapp);
    setInstagram(settings.instagram);
  }, [settings.address, settings.whatsapp, settings.instagram]);

  if (!editMode) return null;

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await api("/api/settings", {
        method: "POST",
        body: JSON.stringify({ address, whatsapp, instagram }),
      });
      await refreshContent();
      notify("Contact details updated.", "success");
    } catch (caught) {
      if ((caught as { status?: number }).status === 401) {
        sessionExpired();
        return;
      }
      setError((caught as Error).message || "Could not save. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      onSubmit={save}
      className="mt-14 border border-gold/40 bg-navy/50 p-5 text-left sm:p-7"
      aria-labelledby="contact-settings-title"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3
          id="contact-settings-title"
          className="font-display text-2xl text-ivory sm:text-3xl"
        >
          Contact &amp; location
        </h3>
        <span className="text-[0.58rem] uppercase tracking-[0.26em] text-gold-light/80">
          Owner only
        </span>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className={labelClass} htmlFor="setting-address">
            Shop address (used for the map and directions)
          </label>
          <textarea
            id="setting-address"
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            rows={2}
            maxLength={200}
            disabled={busy}
            className={fieldClass}
          />
        </div>

        <div>
          <label className={labelClass} htmlFor="setting-whatsapp">
            WhatsApp number
          </label>
          <input
            id="setting-whatsapp"
            inputMode="numeric"
            value={whatsapp}
            onChange={(event) => setWhatsapp(event.target.value.replace(/[^\d]/g, ""))}
            maxLength={15}
            disabled={busy}
            className={fieldClass}
            placeholder="917660886973"
          />
          <p className="mt-1.5 text-[0.65rem] leading-relaxed text-ivory/45">
            Country code + number, digits only. Example: 917660886973
          </p>
        </div>

        <div>
          <label className={labelClass} htmlFor="setting-instagram">
            Instagram profile link
          </label>
          <input
            id="setting-instagram"
            type="url"
            value={instagram}
            onChange={(event) => setInstagram(event.target.value)}
            maxLength={200}
            disabled={busy}
            className={fieldClass}
            placeholder="https://www.instagram.com/yourname"
          />
          <p className="mt-1.5 text-[0.65rem] leading-relaxed text-ivory/45">
            Must start with https://www.instagram.com/
          </p>
        </div>
      </div>

      {error ? (
        <p role="alert" className="mt-4 text-sm text-[#ffb4b4]">
          {error}
        </p>
      ) : null}

      <div className="mt-5 flex justify-end">
        <button
          type="submit"
          disabled={busy}
          className="inline-flex min-h-12 items-center justify-center gap-2 border border-gold bg-gold px-6 py-3 text-[0.68rem] font-medium uppercase tracking-[0.2em] text-navy transition-colors hover:bg-gold-light disabled:opacity-60"
        >
          {busy ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Save className="h-4 w-4" aria-hidden="true" />
          )}
          {busy ? "Saving…" : "Save details"}
        </button>
      </div>
    </form>
  );
}
