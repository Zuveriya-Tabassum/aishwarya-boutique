interface DividerProps {
  className?: string;
}

/** Thin gold hairline with a small diamond ornament between sections. */
export default function Divider({ className = "" }: DividerProps) {
  return (
    <div className={`flex justify-center ${className}`} aria-hidden="true">
      <div className="flex w-full max-w-3xl items-center justify-center gap-3 px-6 py-8 sm:gap-5 sm:py-10">
        <span className="h-px flex-1 bg-gradient-to-r from-transparent via-gold/40 to-gold/70" />
        <span className="relative flex h-2.5 w-2.5 rotate-45 items-center justify-center border border-gold/80">
          <span className="h-1 w-1 bg-gold" />
        </span>
        <span className="h-px flex-1 bg-gradient-to-l from-transparent via-gold/40 to-gold/70" />
      </div>
    </div>
  );
}
