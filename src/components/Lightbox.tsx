import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, MessageCircle, X } from "lucide-react";
import type { Design } from "../data/designs";
import { designWhatsAppLink } from "../lib/contact";
import { useSite } from "../lib/site";

interface LightboxProps {
  designs: Design[];
  index: number | null;
  onClose: () => void;
  onNavigate: (direction: number) => void;
}

export default function Lightbox({ designs, index, onClose, onNavigate }: LightboxProps) {
  const { settings } = useSite();
  const closeRef = useRef<HTMLButtonElement>(null);
  const isOpen = index !== null;
  const design = index !== null ? designs[index] : undefined;

  useEffect(() => {
    if (!isOpen) return;
    closeRef.current?.focus();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    document.body.style.overflow = "hidden";

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      else if (event.key === "ArrowRight") onNavigate(1);
      else if (event.key === "ArrowLeft") onNavigate(-1);
    };

    window.addEventListener("keydown", handleKey);
    return () => {
      window.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose, onNavigate]);

  return (
    <AnimatePresence>
      {isOpen && design && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-navy/[0.92] p-4 backdrop-blur-md sm:p-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          role="dialog"
          aria-modal="true"
          aria-label={`Design ${design.number} preview`}
          onClick={onClose}
        >
          <div
            className="relative flex w-full max-w-3xl flex-col items-center"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close design preview"
              className="absolute -top-3 right-0 z-10 inline-flex h-11 w-11 -translate-y-full items-center justify-center rounded-full border border-ivory/25 text-ivory transition-colors hover:border-gold hover:text-gold-light sm:-top-1"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate(-1)}
              aria-label="Previous design"
              className="absolute left-0 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-ivory/20 bg-navy/50 text-ivory backdrop-blur transition-colors hover:border-gold hover:text-gold-light sm:-left-4 lg:-left-16"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate(1)}
              aria-label="Next design"
              className="absolute right-0 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-ivory/20 bg-navy/50 text-ivory backdrop-blur transition-colors hover:border-gold hover:text-gold-light sm:-right-4 lg:-right-16"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>

            <motion.img
              key={design.id}
              src={design.image}
              alt={`Embroidery design ${design.number} — ${design.category} work`}
              width={1000}
              height={1250}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.18}
              onDragEnd={(_, info) => {
                if (info.offset.x < -60) onNavigate(1);
                else if (info.offset.x > 60) onNavigate(-1);
              }}
              className="max-h-[72vh] w-auto max-w-[92%] cursor-grab touch-pan-y rounded-2xl border border-gold/30 object-contain shadow-2xl active:cursor-grabbing"
            />

            <div className="mt-6 w-full max-w-md text-center">
              <p className="font-display text-2xl text-ivory">Design {design.number}</p>
              <p className="mt-1 text-[11px] uppercase tracking-[0.28em] text-gold-light/80">
                {design.category}
              </p>

              {design.title ? (
                <p className="mt-2 font-display text-lg text-gold-light">{design.title}</p>
              ) : null}
              {design.price ? (
                <p className="mt-1 text-sm text-ivory/75">{design.price}</p>
              ) : null}
              {design.notes ? (
                <p className="mt-2 text-xs leading-relaxed text-ivory/60">{design.notes}</p>
              ) : null}

              <a
                href={designWhatsAppLink(design.number, design.category, settings.whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold mt-5 text-xs sm:text-sm"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Enquire on WhatsApp
              </a>

              <p className="mt-4 text-[11px] tracking-[0.2em] text-ivory/45">
                {String((index ?? 0) + 1).padStart(2, "0")} / {String(designs.length).padStart(2, "0")}
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
