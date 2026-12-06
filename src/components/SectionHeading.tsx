import { motion } from "framer-motion";
import Reveal from "./Reveal";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  dark?: boolean;
  className?: string;
}

export default function SectionHeading({
  eyebrow,
  title,
  subtitle,
  dark = false,
  className = "",
}: SectionHeadingProps) {
  return (
    <div className={`mx-auto max-w-2xl text-center ${className}`}>
      <motion.p
        initial={{ opacity: 0, letterSpacing: "0.5em" }}
        whileInView={{ opacity: 1, letterSpacing: "0.32em" }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.9, ease: "easeOut" }}
        className={`text-[0.72rem] font-medium uppercase ${
          dark ? "text-gold-light" : "text-gold-dark"
        }`}
      >
        {eyebrow}
      </motion.p>

      <Reveal delay={0.08}>
        <h2
          className={`mt-4 font-display text-4xl font-medium leading-[1.05] tracking-tight md:text-6xl ${
            dark ? "text-ivory" : "text-navy"
          }`}
        >
          {title}
        </h2>
      </Reveal>

      {subtitle && (
        <Reveal delay={0.16}>
          <p
            className={`mx-auto mt-4 max-w-xl text-sm leading-relaxed sm:text-base ${
              dark ? "text-ivory/70" : "text-ink/60"
            }`}
          >
            {subtitle}
          </p>
        </Reveal>
      )}
    </div>
  );
}
