import { useSite } from "../lib/site";

const linkClass =
  "inline-flex min-h-10 items-center px-1.5 text-[0.58rem] uppercase tracking-[0.12em] text-ivory/80 transition-colors hover:text-gold-light sm:px-2.5 sm:text-[0.6rem] sm:tracking-[0.16em]";

export default function EditBar() {
  const { authenticated, editMode, exitEditMode, logout } = useSite();
  if (!authenticated || !editMode) return null;

  return (
    <div className="fixed inset-x-3 bottom-20 z-[96] flex flex-wrap items-center justify-center gap-1 border border-gold/60 bg-navy/95 px-3 py-2 text-ivory shadow-[0_24px_60px_-24px_rgba(11,27,58,0.9)] backdrop-blur sm:inset-x-auto sm:bottom-6 sm:left-6 sm:justify-start">
      <span className="mr-0.5 flex items-center gap-2 px-1 text-[0.55rem] font-medium uppercase tracking-[0.2em] text-gold-light sm:mr-1 sm:text-[0.58rem] sm:tracking-[0.26em]">
        <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" />
        Edit mode
      </span>
      <a href="#designs" className={linkClass}>
        Designs
      </a>
      <a href="#contact" className={linkClass}>
        Contact
      </a>
      <span className="mx-1 hidden h-5 w-px bg-ivory/20 sm:block" aria-hidden="true" />
      <button type="button" onClick={exitEditMode} className={linkClass}>
        Done
      </button>
      <button
        type="button"
        onClick={() => void logout()}
        className="inline-flex min-h-10 items-center px-1.5 text-[0.58rem] uppercase tracking-[0.12em] text-gold-light transition-colors hover:text-gold sm:px-2.5 sm:text-[0.6rem] sm:tracking-[0.16em]"
      >
        Log out
      </button>
    </div>
  );
}
