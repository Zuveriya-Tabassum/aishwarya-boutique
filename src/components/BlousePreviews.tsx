import { motion } from "framer-motion";
import { MessageCircle } from "lucide-react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { blouseWhatsAppLink } from "../lib/contact";
import { useSite } from "../lib/site";

const SAMPLES = [
  {
    caption: "Maroon Silk · Gold Zari",
    image: "/blouse-gold-zari.jpg",
    alt: "Sample blouse — Maroon Silk · Gold Zari back neck embroidery",
  },
  {
    caption: "Ivory Silk · Floral Vines",
    image: "/blouse-floral.jpg",
    alt: "Sample blouse — Ivory Silk · Floral Vines embroidery",
  },
  {
    caption: "Peacock Teal · Peacock Motif",
    image: "/blouse-peacock.jpg",
    alt: "Sample blouse — Peacock Teal · Peacock Motif embroidery",
  },
  {
    caption: "Royal Navy · Colour Border",
    image: "/blouse-navy.jpg",
    alt: "Sample blouse — Royal Navy · Colour Border embroidery",
  },
];

export default function BlousePreviews() {
  const { settings } = useSite();

  return (
    <section className="relative overflow-hidden bg-navy py-24 text-ivory">
      <div
        className="pointer-events-none absolute -left-24 top-10 h-64 w-64 rounded-full bg-gold/10 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-gold/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          dark
          eyebrow="See It Stitched"
          title="Designs on a Blouse"
          subtitle="Sample previews showing how our embroidery designs look on a finished blouse. Choose any colour of fabric — we stitch the design for you."
        />

        <div className="mt-12 grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
          {SAMPLES.map((sample, index) => (
            <motion.article
              key={sample.caption}
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.7, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="group flex h-full flex-col overflow-hidden border border-gold/30 transition-colors duration-500 hover:border-gold/70"
            >
              <div className="relative overflow-hidden">
                <img
                  src={sample.image}
                  alt={sample.alt}
                  loading="lazy"
                  decoding="async"
                  width={640}
                  height={854}
                  className="aspect-[3/4] w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.05]"
                />
              </div>

              <div className="flex flex-1 flex-col p-4">
                <h3 className="font-display text-lg leading-snug text-ivory md:text-xl">
                  {sample.caption}
                </h3>
                <a
                  href={blouseWhatsAppLink(sample.caption, settings.whatsapp)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex w-fit items-center gap-2 text-[0.68rem] uppercase tracking-[0.15em] text-gold-light transition-colors duration-300 hover:text-gold"
                  aria-label={`Enquire about the ${sample.caption} blouse sample on WhatsApp`}
                >
                  <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  Enquire
                </a>
              </div>
            </motion.article>
          ))}
        </div>

        <Reveal delay={0.1}>
          <p className="mx-auto mt-10 max-w-xl text-center text-xs font-light leading-relaxed text-ivory/55 sm:text-sm">
            Sample images are digital previews for reference. Final work is stitched to your chosen
            fabric and colours.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
