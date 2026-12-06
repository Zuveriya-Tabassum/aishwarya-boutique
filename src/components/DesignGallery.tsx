import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import SectionHeading from "./SectionHeading";
import Lightbox from "./Lightbox";
import { designCategories, designCount, designs } from "../data/designs";
import type { Design, DesignFilter } from "../data/designs";

const INITIAL_VISIBLE = 12;
const BATCH_SIZE = 12;

interface DesignCardProps {
  design: Design;
  onOpen: () => void;
}

function DesignCard({ design, onOpen }: DesignCardProps) {
  const [loaded, setLoaded] = useState(false);

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Open Design ${design.number}, ${design.category}`}
      className="group block w-full overflow-hidden border border-navy/10 bg-ivory text-left transition-all duration-500 hover:-translate-y-1 hover:border-gold/70 hover:shadow-gold focus-visible:outline-offset-4"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-cream">
        {!loaded && (
          <div
            className="absolute inset-0 animate-pulse bg-gradient-to-br from-cream via-ivory to-cream"
            aria-hidden="true"
          />
        )}

        <img
          src={design.image}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className={`absolute inset-0 h-full w-full scale-125 object-cover object-center blur-2xl transition-opacity duration-700 ${
            loaded ? "opacity-40" : "opacity-0"
          }`}
        />

        <img
          src={design.image}
          alt={`Embroidery design sheet ${design.number} — ${design.category}`}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          className={`absolute inset-0 h-full w-full object-contain object-center p-1.5 transition-all duration-[900ms] ease-out group-hover:scale-[1.03] ${
            loaded ? "opacity-100 blur-0" : "opacity-0 blur-md"
          }`}
        />

        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy/30 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          aria-hidden="true"
        />
      </div>

      <div className="flex items-center justify-between gap-2 px-3 py-3">
        <div className="min-w-0">
          <p className="font-display text-lg leading-tight text-navy">Design {design.number}</p>
          <p className="mt-0.5 truncate text-[0.65rem] uppercase tracking-[0.15em] text-ink/55">
            {design.category}
          </p>
        </div>
        <ArrowUpRight
          className="h-4 w-4 shrink-0 text-gold-dark/70 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold-dark"
          aria-hidden="true"
        />
      </div>
    </button>
  );
}

export default function DesignGallery() {
  const [filter, setFilter] = useState<DesignFilter>("All");
  const [visible, setVisible] = useState(INITIAL_VISIBLE);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filtered = useMemo(
    () => (filter === "All" ? designs : designs.filter((design) => design.category === filter)),
    [filter],
  );

  useEffect(() => {
    setVisible(INITIAL_VISIBLE);
    setLightboxIndex(null);
  }, [filter]);

  const shown = filtered.slice(0, visible);
  const remaining = filtered.length - shown.length;

  const closeLightbox = useCallback(() => setLightboxIndex(null), []);
  const navigateLightbox = useCallback(
    (direction: number) =>
      setLightboxIndex((current) =>
        current === null ? current : (current + direction + filtered.length) % filtered.length,
      ),
    [filtered.length],
  );

  return (
    <section id="designs" className="relative bg-ivory py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="The Collection"
          title="Explore Our Designs"
          subtitle="Tap any design to see it larger and enquire on WhatsApp."
        />

        <div className="-mx-5 mt-10 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0 sm:pb-0">
          {designCategories.map((category) => {
            const isActive = filter === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setFilter(category)}
                aria-pressed={isActive}
                className={`shrink-0 border px-5 py-2.5 text-[0.68rem] uppercase tracking-[0.15em] transition-all duration-500 sm:text-xs ${
                  isActive
                    ? "border-gold bg-navy text-ivory shadow-[0_14px_30px_-20px_rgba(11,27,58,0.9)]"
                    : "border-navy/15 text-ink/70 hover:border-gold hover:text-navy"
                }`}
              >
                {category === "All" ? `All (${designCount("All")})` : category}
              </button>
            );
          })}
        </div>

        <motion.div layout className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4">
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map((design, index) => (
              <motion.div
                key={design.id}
                layout
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{
                  duration: 0.55,
                  delay: Math.min(index, 8) * 0.04,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <DesignCard design={design} onOpen={() => setLightboxIndex(index)} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        <p className="sr-only" aria-live="polite">
          Showing {shown.length} of {filtered.length} {filter === "All" ? "" : filter} designs.
        </p>

        {remaining > 0 && (
          <div className="mt-12 flex justify-center">
            <button
              type="button"
              onClick={() => setVisible((count) => count + BATCH_SIZE)}
              className="border border-navy/20 px-8 py-3.5 text-[0.68rem] uppercase tracking-[0.22em] text-navy transition-all duration-500 hover:-translate-y-0.5 hover:border-gold hover:bg-gold/10 hover:text-gold-dark sm:text-xs"
            >
              View More Designs ({remaining} more)
            </button>
          </div>
        )}
      </div>

      <Lightbox
        designs={filtered}
        index={lightboxIndex}
        onClose={closeLightbox}
        onNavigate={navigateLightbox}
      />
    </section>
  );
}
