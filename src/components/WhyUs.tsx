import { motion } from "framer-motion";
import { Crosshair, Gem, Lightbulb, Palette } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import SectionHeading from "./SectionHeading";

const REASONS: { title: string; text: string; Icon: LucideIcon }[] = [
  {
    title: "Precision",
    text: "Detailed computerized embroidery.",
    Icon: Crosshair,
  },
  {
    title: "Customisation",
    text: "Designs based on your preferences.",
    Icon: Palette,
  },
  {
    title: "Creativity",
    text: "Unique and beautiful embroidery concepts.",
    Icon: Lightbulb,
  },
  {
    title: "Attention to Detail",
    text: "Carefully finished, quality work.",
    Icon: Gem,
  },
];

export default function WhyUs() {
  return (
    <section className="relative bg-cream/60 py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading eyebrow="Why Choose Us" title="Crafted with Care" />

        <div className="mt-14 grid grid-cols-2 gap-8 lg:grid-cols-4">
          {REASONS.map(({ title, text, Icon }, index) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.7, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="group text-center"
            >
              <div className="mx-auto grid h-16 w-16 rotate-45 place-items-center border border-gold bg-ivory/70 transition-all duration-500 group-hover:rotate-[135deg] group-hover:border-gold-dark group-hover:shadow-gold">
                <Icon
                  className="h-5 w-5 -rotate-45 text-gold-dark transition-transform duration-500 group-hover:-rotate-[135deg]"
                  strokeWidth={1.2}
                  aria-hidden="true"
                />
              </div>
              <h3 className="mt-8 font-display text-2xl text-navy">{title}</h3>
              <p className="mx-auto mt-2 max-w-[15rem] text-sm leading-relaxed text-ink/60">
                {text}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
