import { useRef, type ReactNode } from "react";
import { useSite } from "../lib/site";

const TAPS = 3;
const WINDOW_MS = 800;

/**
 * Wraps the logo link. A single tap/click still follows the link; three taps
 * inside 800ms open the hidden owner gate instead.
 */
export default function LogoTrigger({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const { requestOwnerEntry } = useSite();
  const taps = useRef<number[]>([]);

  const register = () => {
    const now = Date.now();
    taps.current = [...taps.current.filter((time) => now - time < WINDOW_MS), now];
    if (taps.current.length >= TAPS) {
      taps.current = [];
      return true;
    }
    return false;
  };

  return (
    <a
      href="#home"
      className={className}
      aria-label="Aishwarya Boutique — back to top"
      style={{ touchAction: "manipulation" }}
      onClick={(event) => {
        if (register()) {
          event.preventDefault();
          requestOwnerEntry();
        }
      }}
    >
      {children}
    </a>
  );
}
