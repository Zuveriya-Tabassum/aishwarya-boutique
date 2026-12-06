import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import type { MotionValue } from "framer-motion";
import SectionHeading from "./SectionHeading";

interface Machine {
  number: string;
  title: string;
  description: string;
  image: string;
  alt: string;
}

const MACHINES: Machine[] = [
  {
    number: "01",
    title: "Computerized Embroidery Machine",
    description: "Precise, multi-colour stitching for detailed blouse and neck designs.",
    image: "/machine-1.jpg",
    alt: "Computerized embroidery machine stitching a floral blouse neck design on ivory silk",
  },
  {
    number: "02",
    title: "Computerized Embroidery Machine",
    description:
      "Consistent finishing for zari, sequin and border work — so every piece matches perfectly.",
    image: "/machine-2.jpg",
    alt: "Embroidery machine head with gold and teal thread spools stitching sequins on navy fabric",
  },
];

interface MachineCardProps {
  machine: Machine;
  delay: number;
  parallax?: MotionValue<string>;
  reduce: boolean;
}

function MachineCard({ machine, delay, parallax, reduce }: MachineCardProps) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-70px" }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
      className="group relative overflow-hidden rounded-2xl border border-gold/25 bg-navy-soft"
    >
      <div className="relative aspect-[4/5] overflow-hidden sm:aspect-[5/4] lg:aspect-[4/3]">
        <motion.div
          style={reduce ? undefined : { y: parallax }}
          className="absolute inset-x-0 bottom-[-8%] top-[-8%]"
        >
          <img
            src={machine.image}
            alt={machine.alt}
            loading="lazy"
            width={960}
            height={720}
            className="h-full w-full object-cover transition-transform duration-[1400ms] group-hover:scale-105"
          />
        </motion.div>

        <div
          className="absolute inset-0 bg-gradient-to-t from-navy via-navy/65 to-navy/10"
          aria-hidden="true"
        />

        <div className="absolute inset-x-0 bottom-0 p-6 sm:p-7">
          <span className="gold-text font-display text-4xl leading-none sm:text-5xl">
            {machine.number}
          </span>
          <h3 className="mt-2 font-display text-xl leading-snug text-ivory sm:text-2xl">
            {machine.title}
          </h3>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-ivory/70">
            {machine.description}
          </p>
        </div>
      </div>
    </motion.article>
  );
}

export default function Machines() {
  const sectionRef = useRef<HTMLElement>(null);
  const threadRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const { scrollYProgress: threadProgress } = useScroll({
    target: threadRef,
    offset: ["start 92%", "end 65%"],
  });

  const yFront = useTransform(scrollYProgress, [0, 1], ["-7%", "7%"]);
  const yBack = useTransform(scrollYProgress, [0, 1], ["7%", "-7%"]);
  const threadLength = useTransform(threadProgress, [0, 1], [0, 1]);

  return (
    <section
      id="machines"
      ref={sectionRef}
      className="relative overflow-hidden bg-navy py-24 text-ivory sm:py-28"
    >
      <div
        className="pointer-events-none absolute -right-32 top-0 h-80 w-80 rounded-full bg-gold/15 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -left-24 bottom-0 h-72 w-72 rounded-full bg-navy-soft/70 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading
          dark
          eyebrow="Our Machines"
          title="Where Technology Meets Craftsmanship"
          subtitle="Our two computerized embroidery machines stitch every pattern exactly as designed — detailed, consistent and intricate, from fine neck borders to full heavy blouse work."
        />

        <div ref={threadRef} className="mx-auto mt-12 w-full max-w-3xl">
          <svg
            viewBox="0 0 1200 60"
            preserveAspectRatio="none"
            fill="none"
            aria-hidden="true"
            className="h-10 w-full text-gold/70"
          >
            <motion.path
              d="M0 32 C 150 6, 260 54, 430 30 S 720 4, 900 32 S 1120 48, 1200 26"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
              style={{ pathLength: threadLength }}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 1.2, ease: "easeInOut" }}
            />
          </svg>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {MACHINES.map((machine, index) => (
            <MachineCard
              key={machine.number}
              machine={machine}
              delay={index * 0.12}
              parallax={index === 0 ? yFront : yBack}
              reduce={Boolean(reduce)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
