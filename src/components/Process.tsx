import { useRef } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

const STEPS = [
  {
    number: "01",
    title: "Choose Your Design",
    text: "Browse our collection and pick a design you love.",
  },
  {
    number: "02",
    title: "Enquire",
    text: "Send us a message on WhatsApp with the design number.",
  },
  {
    number: "03",
    title: "Customise & Create",
    text: "Discuss colours and fit — we stitch it for you.",
  },
];

export default function Process() {
  const lineRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: lineRef,
    offset: ["start 85%", "end 60%"],
  });
  const lineWidth = useSpring(
    useTransform(scrollYProgress, [0, 1], ["0%", "100%"]),
    { stiffness: 90, damping: 26, restDelta: 0.001 },
  );

  return (
    <section className="relative bg-ivory py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading eyebrow="How It Works" title="Simple Process" />

        <div ref={lineRef} className="relative mt-16">
          <div className="absolute left-0 right-0 top-7 hidden md:block" aria-hidden="true">
            <motion.div
              style={{ width: lineWidth }}
              className="h-0 border-t-2 border-dashed border-gold/55"
            />
          </div>

          <div className="relative grid gap-12 md:grid-cols-3 md:gap-8">
            {STEPS.map((step, index) => (
              <Reveal key={step.number} delay={index * 0.12} className="text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-gold/50 bg-cream font-display text-lg text-gold-dark shadow-sm">
                  {step.number}
                </div>
                <h3 className="mt-5 font-display text-xl text-navy">{step.title}</h3>
                <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-ink/65">
                  {step.text}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
