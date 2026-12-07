import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Loader2, Lock } from "lucide-react";
import { useSite } from "../lib/site";
import { inputClass, labelClass, ghostButton, primaryButton, panelClass } from "./ui";

export default function LoginModal() {
  const { loginOpen, closeLogin, login } = useSite();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!loginOpen) return;
    setCode("");
    setError(null);
    setBusy(false);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
    return () => window.clearTimeout(timer);
  }, [loginOpen]);

  useEffect(() => {
    if (!loginOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeLogin();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [loginOpen, closeLogin]);

  if (!loginOpen) return null;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    if (!code.trim()) {
      setError("Please enter the owner code.");
      return;
    }
    setBusy(true);
    setError(null);
    const message = await login(code);
    setBusy(false);
    if (message) setError(message);
  };

  return createPortal(
    <div className="fixed inset-0 z-[130] flex items-center justify-center p-5">
      <div
        className="absolute inset-0 bg-navy/80 backdrop-blur-sm"
        onClick={closeLogin}
        aria-hidden="true"
      />

      <form
        onSubmit={submit}
        role="dialog"
        aria-modal="true"
        aria-labelledby="owner-gate-title"
        className={`relative w-full max-w-sm p-6 sm:p-8 ${panelClass}`}
        autoComplete="off"
      >
        <span className="grid h-12 w-12 place-items-center rounded-full border border-gold/50 bg-cream text-gold-dark">
          <Lock className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
        </span>

        <h2
          id="owner-gate-title"
          className="mt-5 font-display text-3xl leading-tight tracking-tight text-navy"
        >
          Enter owner code
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-ink/60">
          This area is for the boutique owner. The code is checked securely on the server.
        </p>

        <label className={`mt-6 ${labelClass}`} htmlFor="owner-code">
          Owner code
        </label>
        <input
          ref={inputRef}
          id="owner-code"
          name="owner-code"
          type="password"
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          data-lpignore="true"
          maxLength={200}
          value={code}
          onChange={(event) => setCode(event.target.value)}
          className={inputClass}
          placeholder="Enter your code"
        />

        {error ? (
          <p role="alert" className="mt-3 text-sm text-[#9b1c1c]">
            {error}
          </p>
        ) : null}

        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <button type="submit" className={`${primaryButton} flex-1`} disabled={busy}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
            {busy ? "Checking…" : "Unlock"}
          </button>
          <button
            type="button"
            className={`${ghostButton} flex-1`}
            onClick={closeLogin}
            disabled={busy}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>,
    document.body,
  );
}
