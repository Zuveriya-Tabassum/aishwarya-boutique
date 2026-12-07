import { motion, useReducedMotion } from "framer-motion";
import { ChevronDown, Instagram, MapPin, MessageCircle } from "lucide-react";
import { whatsappLink } from "../lib/contact";
import { useSite } from "../lib/site";

const LINE_ONE = "Aishwarya".split("");
const LINE_TWO = "Boutique".split("");

const SPARKLES = Array.from({ length: 14 }, (_, index) => ({
  id: index,
  left: `${(index * 37 + 5) % 92}%`,
  top: `${(index * 53 + 8) % 78}%`,
  delay: `${(index % 8) * 0.8}s`,
  size: index % 4 === 0 ? 5 : index % 3 === 0 ? 4 : 3,
}));

export default function Hero() {
  const reduce = useReducedMotion();
  const { settings } = useSite();

  const socials = [
    {
      label: "Message us on WhatsApp",
      href: whatsappLink(undefined, settings.whatsapp),
      Icon: MessageCircle,
    },
    {
      label: "Follow Aishwarya Boutique on Instagram",
      href: settings.instagram,
      Icon: Instagram,
    },
    {
      label: "Find Aishwarya Boutique on Google Maps",
      href: settings.mapsUrl,
      Icon: MapPin,
    },
  ];

  return (
    <section
      id="home"
      className="relative isolate flex min-h-[92vh] items-center overflow-hidden pb-44 text-ivory md:pb-0"
    >
      <div className="absolute inset-0 -z-20 overflow-hidden">
        <motion.img
          src="/hero-embroidery.jpg"
          alt="Computerized embroidery machine stitching gold zari on navy silk"
          className="h-full w-full object-cover"
          width={1600}
          height={1008}
          initial={{ scale: 1.02 }}
          animate={reduce ? { scale: 1.02 } : { scale: 1.12 }}
          transition={{ duration: 26, ease: "easeInOut", repeat: Infinity, repeatType: "reverse" }}
        />
      </div>

      <div
        className="absolute inset-0 -z-10 bg-gradient-to-r from-navy via-navy/85 to-navy/45"
        aria-hidden="true"
      />

      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
        {SPARKLES.map((sparkle) => (
          <span
            key={sparkle.id}
            className="absolute rounded-full bg-gold-light animate-[sparkle_7s_ease-in-out_infinite] motion-reduce:animate-none"
            style={{
              left: sparkle.left,
              top: sparkle.top,
              width: sparkle.size,
              height: sparkle.size,
              animationDelay: sparkle.delay,
              boxShadow: "0 0 12px 2px hsl(var(--gold) / 0.6)",
            }}
          />
        ))}
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 md:py-24">
        <div className="max-w-2xl">
          <motion.img
            src="/logo.jpg"
            alt="Aishwarya Boutique logo"
            className="h-16 w-16 rounded-full border border-gold/60 object-cover shadow-lg md:h-24 md:w-24"
            width={96}
            height={96}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
          />

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.3 }}
            className="mt-5 text-[0.72rem] font-medium uppercase tracking-[0.32em] text-gold-light md:mt-8"
          >
            Computerized Embroidery Studio · Guntur
          </motion.p>

          <h1
            className="mt-4 font-display text-5xl font-medium leading-[0.95] tracking-tight md:mt-5 md:text-8xl"
            aria-label="Aishwarya Boutique"
          >
            <span className="block overflow-hidden pb-1">
              {LINE_ONE.map((letter, index) => (
                <span
                  key={`${letter}-${index}`}
                  className="anim-letter inline-block"
                  style={{ animationDelay: `${0.5 + index * 0.06}s` }}
                >
                  {letter}
                </span>
              ))}
            </span>
            <span className="block overflow-hidden pb-1 italic text-gold-light">
              {LINE_TWO.map((letter, index) => (
                <span
                  key={`${letter}-${index}`}
                  className="anim-letter inline-block"
                  style={{ animationDelay: `${1.1 + index * 0.06}s` }}
                >
                  {letter}
                </span>
              ))}
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 1.7 }}
            className="mt-6 font-display text-2xl italic text-gold-light md:text-3xl"
          >
            Elegance in Every Stitch.
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 1.85 }}
            className="mt-4 max-w-xl text-sm font-light leading-relaxed text-ivory/75 md:text-base"
          >
            Beautiful computerized embroidery and customised designs crafted with precision,
            creativity and care.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 2 }}
            className="mt-9 flex flex-col gap-3 sm:flex-row"
          >
            <a href="#designs" className="btn-gold w-full sm:w-auto">
              Explore Designs
            </a>
            <a
              href={whatsappLink(undefined, settings.whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp w-full sm:w-auto"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Enquire on WhatsApp
            </a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 2.2 }}
            className="mt-10 flex items-center gap-3"
          >
            <span className="text-[0.6rem] uppercase tracking-[0.4em] text-ivory/45">Reach Us</span>
            {socials.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="grid h-11 w-11 place-items-center rounded-full border border-gold/50 text-gold-light transition-all duration-300 hover:-translate-y-0.5 hover:bg-gold hover:text-navy"
              >
                <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
              </a>
            ))}
          </motion.div>
        </div>
      </div>

      <motion.a
        href="#about"
        aria-label="Scroll down to meet the founder"
        className="absolute bottom-24 left-1/2 z-10 -translate-x-1/2 rounded-full border border-gold/40 p-2 text-gold-light/80 transition-colors hover:border-gold hover:text-gold-light md:bottom-8"
        animate={reduce ? undefined : { y: [0, 10, 0] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
      >
        <ChevronDown className="h-5 w-5" aria-hidden="true" />
      </motion.a>
    </section>
  );
}
