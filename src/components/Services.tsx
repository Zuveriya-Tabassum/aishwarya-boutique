import { motion } from "framer-motion";
import { Cpu, Flower2, Palette, Shirt } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import SectionHeading from "./SectionHeading";

const SERVICES: { title: string; text: string; Icon: LucideIcon }[] = [
  {
    title: "Computerized Embroidery",
    text: "Intricate embroidery designs created using computerized embroidery technology.",
    Icon: Cpu,
  },
  {
    title: "Customised Designs",
    text: "Designs tailored to your preferred style, colours and requirements.",
    Icon: Palette,
  },
  {
    title: "Blouse & Neck Designs",
    text: "Elegant patterns for blouse necklines, backs, sleeves and borders.",
    Icon: Shirt,
  },
  {
    title: "Traditional & Contemporary",
    text: "Traditional Indian detailing blended with modern aesthetics.",
    Icon: Flower2,
  },
];

export default function Services() {
  return (
    <section id="services" className="relative bg-cream/60 py-24 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading eyebrow="What We Offer" title="Our Services" />

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {SERVICES.map(({ title, text, Icon }, index) => (
            <motion.article
              key={title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.7, delay: index * 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="group h-full rounded-2xl border border-gold/0 bg-ivory p-6 shadow-[0_18px_40px_-34px_rgba(11,27,58,0.5)] transition-all duration-500 hover:-translate-y-1.5 hover:border-gold hover:shadow-gold sm:p-7"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-full border border-gold/40 bg-gradient-to-br from-gold-light/25 to-gold/10 text-gold-dark transition-all duration-500 group-hover:rotate-[8deg] group-hover:shadow-[0_0_28px_-6px_rgba(201,162,75,0.75)]">
                <Icon className="h-6 w-6" aria-hidden="true" strokeWidth={1.5} />
              </span>

              <h3 className="mt-6 font-display text-lg leading-snug text-navy sm:text-xl">
                {title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-ink/65">{text}</p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
