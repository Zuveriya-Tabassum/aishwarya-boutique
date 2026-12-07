import { motion, useReducedMotion } from "framer-motion";
import { MessageCircle } from "lucide-react";
import Reveal from "./Reveal";
import { whatsappLink } from "../lib/contact";
import { useSite } from "../lib/site";
import FounderPhotoControl from "../owner/FounderPhotoControl";

export default function About() {
  const reduce = useReducedMotion();
  const { settings } = useSite();

  return (
    <section
      id="about"
      className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-24 sm:px-8 md:grid-cols-2 md:gap-16"
    >
      <motion.div
        initial={reduce ? { opacity: 0 } : { opacity: 0, y: 34 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="relative mx-auto w-full max-w-md"
      >
        <div
          className="absolute -inset-3 translate-x-4 translate-y-4 border border-gold/80"
          aria-hidden="true"
        />
        <div className="relative overflow-hidden bg-cream">
          <img
            src={settings.founderImage}
            alt="Aishwarya, founder of Aishwarya Boutique, in her Guntur embroidery studio"
            loading="lazy"
            width={700}
            height={711}
            className="aspect-[4/5] w-full object-cover object-top transition-transform duration-[1200ms] ease-out hover:scale-[1.03]"
          />
          <FounderPhotoControl />
        </div>
      </motion.div>

      <div>
        <Reveal>
          <p className="text-[0.72rem] font-medium uppercase tracking-[0.32em] text-gold-dark">
            Meet the Founder
          </p>
        </Reveal>

        <Reveal delay={0.08}>
          <h2 className="mt-4 font-display text-5xl font-medium leading-[1.02] tracking-tight text-navy md:text-6xl">
            Aishwarya
          </h2>
        </Reveal>

        <Reveal delay={0.16}>
          <span
            className="my-6 block h-px w-32 bg-gradient-to-r from-gold via-gold/60 to-transparent"
            aria-hidden="true"
          />
        </Reveal>

        <Reveal delay={0.24}>
          <p className="max-w-xl text-sm leading-relaxed text-ink/65 sm:text-base">
            Behind Aishwarya Boutique is a passion for beautiful design, detailed craftsmanship and
            personalised creations. With a focus on computerized embroidery and customised boutique
            work, every design is created with attention to detail and an understanding of what makes
            each customer unique.
          </p>
        </Reveal>

        <Reveal delay={0.32}>
          <a
            href={whatsappLink(
              "Hello Aishwarya Boutique, I would like to speak with Aishwarya about a personalised embroidery design.",
              settings.whatsapp,
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-gold mt-8"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            Talk to Aishwarya
          </a>
        </Reveal>
      </div>
    </section>
  );
}
