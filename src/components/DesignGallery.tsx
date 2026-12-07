import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronDown, ChevronUp, Pencil, Plus, Trash2 } from "lucide-react";
import SectionHeading from "./SectionHeading";
import Lightbox from "./Lightbox";
import type { Design } from "../data/designs";
import { useSite, type SiteDesign } from "../lib/site";
import { api } from "../owner/api";
import DesignEditor from "../owner/DesignEditor";
import ConfirmDialog from "../owner/ConfirmDialog";

const INITIAL_VISIBLE = 12;
const BATCH_SIZE = 12;

const toDesign = (design: SiteDesign): Design => ({
  id: design.id,
  number: design.number,
  category: design.category,
  image: design.image,
  title: design.title,
  price: design.price,
  notes: design.notes,
});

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
          width={800}
          height={1000}
          className={`absolute inset-0 h-full w-full scale-125 object-cover object-center blur-2xl transition-opacity duration-700 ${
            loaded ? "opacity-40" : "opacity-0"
          }`}
        />

        <img
          src={design.image}
          alt={`Embroidery design sheet ${design.number} — ${design.category}`}
          loading="lazy"
          decoding="async"
          width={800}
          height={1000}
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
          <p className="font-display text-lg leading-tight text-navy">
            {design.title ? design.title : `Design ${design.number}`}
          </p>
          <p className="mt-0.5 text-[0.65rem] uppercase leading-snug tracking-[0.15em] text-ink/55">
            {design.category}
            {design.price ? (
              <span className="mt-0.5 block normal-case tracking-normal text-gold-dark/90">
                {design.price}
              </span>
            ) : null}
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

interface OwnerCardProps {
  design: SiteDesign;
  index: number;
  total: number;
  onEdit: () => void;
  onDelete: () => void;
}

function OwnerCard({ design, index, total, onEdit, onDelete }: OwnerCardProps) {
  const { refreshContent, notify, sessionExpired } = useSite();
  const [busy, setBusy] = useState(false);

  const move = async (direction: "up" | "down") => {
    if (busy) return;
    setBusy(true);
    try {
      await api(`/api/designs/${design.id}/move`, {
        method: "POST",
        body: JSON.stringify({ direction }),
      });
      await refreshContent();
    } catch (caught) {
      if ((caught as { status?: number }).status === 401) {
        sessionExpired();
        return;
      }
      notify((caught as Error).message || "Could not reorder. Please try again.", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col border border-gold/50 bg-ivory">
      <DesignCard design={toDesign(design)} onOpen={onEdit} />

      <div className="grid grid-cols-4 divide-x divide-navy/10 border-t border-navy/10">
        <button
          type="button"
          onClick={() => void move("up")}
          disabled={busy || index === 0}
          aria-label={`Move ${design.title || `Design ${design.number}`} earlier`}
          className="flex min-h-11 items-center justify-center text-navy/70 transition-colors hover:bg-gold/10 hover:text-gold-dark disabled:opacity-30"
        >
          <ChevronUp className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => void move("down")}
          disabled={busy || index === total - 1}
          aria-label={`Move ${design.title || `Design ${design.number}`} later`}
          className="flex min-h-11 items-center justify-center text-navy/70 transition-colors hover:bg-gold/10 hover:text-gold-dark disabled:opacity-30"
        >
          <ChevronDown className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onEdit}
          aria-label={`Edit ${design.title || `Design ${design.number}`}`}
          className="flex min-h-11 items-center justify-center gap-1.5 text-[0.5rem] uppercase tracking-[0.1em] text-navy/75 transition-colors hover:bg-gold/10 hover:text-gold-dark sm:text-[0.58rem] sm:tracking-[0.14em]"
        >
          <Pencil className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">Edit</span>
        </button>
        <button
          type="button"
          onClick={onDelete}
          aria-label={`Delete ${design.title || `Design ${design.number}`}`}
          className="flex min-h-11 items-center justify-center gap-1.5 text-[0.5rem] uppercase tracking-[0.1em] text-[#9b1c1c] transition-colors hover:bg-[#9b1c1c]/10 sm:text-[0.58rem] sm:tracking-[0.14em]"
        >
          <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">Delete</span>
        </button>
      </div>
    </div>
  );
}

export default function DesignGallery() {
  const { designs, sections, editMode } = useSite();
  const [filter, setFilter] = useState<string>("All");
  const [visible, setVisible] = useState(INITIAL_VISIBLE);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<SiteDesign | null>(null);
  const [deleting, setDeleting] = useState<SiteDesign | null>(null);

  const filters = useMemo(() => {
    const counts = new Map<string, number>();
    designs.forEach((design) => counts.set(design.category, (counts.get(design.category) ?? 0) + 1));
    return [
      { label: `All (${designs.length})`, value: "All" },
      ...sections.map((section) => ({
        label: counts.has(section) ? `${section} (${counts.get(section)})` : section,
        value: section,
      })),
    ];
  }, [designs, sections]);

  const filtered = useMemo(
    () => (filter === "All" ? designs : designs.filter((design) => design.category === filter)),
    [designs, filter],
  );

  useEffect(() => {
    setVisible(INITIAL_VISIBLE);
    setLightboxIndex(null);
  }, [filter]);

  useEffect(() => {
    if (!editMode) {
      setAdding(false);
      setEditing(null);
      setDeleting(null);
    }
  }, [editMode]);

  const shown = filtered.slice(0, visible);
  const remaining = filtered.length - shown.length;
  const publicDesigns = useMemo(() => filtered.map(toDesign), [filtered]);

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
          {filters.map(({ label, value }) => {
            const isActive = filter === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => setFilter(value)}
                aria-pressed={isActive}
                className={`shrink-0 border px-5 py-2.5 text-[0.68rem] uppercase tracking-[0.15em] transition-all duration-500 sm:text-xs ${
                  isActive
                    ? "border-gold bg-navy text-ivory shadow-[0_14px_30px_-20px_rgba(11,27,58,0.9)]"
                    : "border-navy/15 text-ink/70 hover:border-gold hover:text-navy"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {editMode ? (
          <div className="mt-6 flex flex-col items-center justify-between gap-3 border border-gold/45 bg-cream/70 px-4 py-3 sm:flex-row">
            <p className="text-xs leading-relaxed text-ink/65">
              You are editing the live collection. Use the arrows to reorder designs.
            </p>
            <button
              type="button"
              onClick={() => setAdding(true)}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 border border-gold bg-navy px-5 py-2.5 text-[0.62rem] font-medium uppercase tracking-[0.18em] text-ivory transition-colors hover:bg-gold hover:text-navy sm:w-auto"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add design
            </button>
          </div>
        ) : null}

        <motion.div layout className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4">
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
                {editMode ? (
                  <OwnerCard
                    design={design}
                    index={index}
                    total={filtered.length}
                    onEdit={() => setEditing(design)}
                    onDelete={() => setDeleting(design)}
                  />
                ) : (
                  <DesignCard design={toDesign(design)} onOpen={() => setLightboxIndex(index)} />
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {shown.length === 0 ? (
          <p className="mt-12 text-center text-sm text-ink/60">
            No designs in this section yet.
            {editMode ? " Use “Add design” above to add the first one." : ""}
          </p>
        ) : null}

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
        designs={publicDesigns}
        index={lightboxIndex}
        onClose={closeLightbox}
        onNavigate={navigateLightbox}
      />

      {adding ? (
        <DesignEditor mode="add" section={filter === "All" ? undefined : filter} onClose={() => setAdding(false)} />
      ) : null}

      {editing ? (
        <DesignEditor mode="edit" designId={editing.id} onClose={() => setEditing(null)} />
      ) : null}

      {deleting ? (
        <ConfirmDialog
          designId={deleting.id}
          label={deleting.title || `Design ${deleting.number}`}
          onClose={() => setDeleting(null)}
        />
      ) : null}
    </section>
  );
}
