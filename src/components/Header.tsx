import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Instagram, MapPin, Menu, MessageCircle, X } from "lucide-react";
import { whatsappLink } from "../lib/contact";
import { useSite } from "../lib/site";
import LogoTrigger from "../owner/LogoTrigger";

const LINKS = [
  { label: "Home", id: "home" },
  { label: "About", id: "about" },
  { label: "Services", id: "services" },
  { label: "Designs", id: "designs" },
  { label: "Machines", id: "machines" },
  { label: "Contact", id: "contact" },
];

export default function Header() {
  const { settings } = useSite();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("home");

  const socials = [
    { label: "Chat on WhatsApp", href: whatsappLink(undefined, settings.whatsapp), Icon: MessageCircle },
    { label: "Follow on Instagram", href: settings.instagram, Icon: Instagram },
    { label: "Find us on Google Maps", href: settings.mapsUrl, Icon: MapPin },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sections = LINKS.map((link) => document.getElementById(link.id)).filter(
      (section): section is HTMLElement => Boolean(section),
    );

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const handleNavigate = (id: string) => {
    setActive(id);
    setOpen(false);
  };

  const drawer = (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[90] lg:hidden">
          <motion.div
            className="absolute inset-0 bg-navy/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            className="absolute right-0 top-0 flex h-full w-[86%] max-w-sm flex-col overflow-y-auto bg-navy px-6 py-6 shadow-2xl"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 260, damping: 30 }}
          >
            <div className="flex items-center justify-between gap-3">
              <a href="#home" onClick={() => handleNavigate("home")} className="flex items-center gap-3">
                <img
                  src="/logo.jpg"
                  alt="Aishwarya Boutique logo"
                  className="h-10 w-10 rounded-full border border-gold/60 object-cover"
                  width={40}
                  height={40}
                />
                <span className="flex flex-col text-left">
                  <span className="font-display text-xl leading-none text-white">Aishwarya</span>
                  <span className="mt-1 text-[0.55rem] uppercase tracking-[0.45em] text-gold-light">
                    Boutique
                  </span>
                </span>
              </a>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:border-gold hover:text-gold-light"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Mobile navigation" className="mt-10 flex flex-col">
              {LINKS.map((link, index) => (
                <motion.a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={() => handleNavigate(link.id)}
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.12 + index * 0.07, duration: 0.45, ease: "easeOut" }}
                  aria-current={active === link.id ? "true" : undefined}
                  className={`flex items-center justify-between border-b border-white/10 py-4 font-display text-xl transition-colors hover:text-gold-light ${
                    active === link.id ? "text-gold-light" : "text-ivory/85"
                  }`}
                >
                  {link.label}
                  <span className="text-[10px] uppercase tracking-[0.3em] text-gold/50">
                    0{index + 1}
                  </span>
                </motion.a>
              ))}
            </nav>

            <motion.a
              href={whatsappLink(undefined, settings.whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.5 }}
              className="btn-whatsapp mt-8 w-full"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Enquire on WhatsApp
            </motion.a>

            <div className="mt-6 flex items-center gap-2">
              {socials.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  onClick={() => setOpen(false)}
                  className="grid h-10 w-10 place-items-center rounded-full border border-gold/40 text-gold-light transition-all duration-300 hover:bg-gold hover:text-navy"
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </a>
              ))}
            </div>

            <p className="mt-auto pt-8 text-[11px] leading-relaxed text-ivory/45">
              Computerized embroidery studio · Guntur, Andhra Pradesh
            </p>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-all duration-500 ${
        scrolled
          ? "border-gold/20 bg-ivory/95 shadow-[0_12px_40px_-30px_rgba(11,27,58,0.7)] backdrop-blur-xl"
          : "border-navy/8 bg-ivory/88 backdrop-blur"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3.5 sm:px-8">
        <LogoTrigger className="flex items-center gap-3 leading-none">
          <img
            src="/logo.jpg"
            alt="Aishwarya Boutique logo"
            className="h-11 w-11 shrink-0 rounded-full border border-gold/40 object-cover sm:h-12 sm:w-12"
            width={48}
            height={48}
          />
          <span className="flex flex-col">
            <span className="font-display text-2xl leading-none tracking-wide text-navy">
              Aishwarya
            </span>
            <span className="mt-1 text-[0.6rem] uppercase tracking-[0.45em] text-gold-dark">
              Boutique
            </span>
          </span>
        </LogoTrigger>

        <nav aria-label="Main navigation" className="hidden items-center gap-8 lg:flex">
          {LINKS.map((link) => {
            const isActive = active === link.id;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                aria-current={isActive ? "true" : undefined}
                className={`group relative py-1 text-xs uppercase tracking-[0.2em] transition-colors duration-300 ${
                  isActive ? "text-gold-dark" : "text-ink/75 hover:text-gold-dark"
                }`}
              >
                {link.label}
                <span
                  className={`absolute -bottom-0.5 left-0 h-px w-full origin-left bg-gold transition-transform duration-300 group-hover:scale-x-100 ${
                    isActive ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </a>
            );
          })}

          <a
            href={whatsappLink(undefined, settings.whatsapp)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-outline-gold !py-2.5"
          >
            Enquire Now
          </a>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            {socials.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="grid h-8 w-8 place-items-center rounded-full border border-gold/40 text-gold-dark transition-all duration-300 hover:border-gold hover:bg-gold hover:text-navy sm:h-9 sm:w-9"
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </a>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={open}
            aria-controls="mobile-navigation"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-navy/15 text-navy transition-colors duration-300 hover:border-gold hover:text-gold-dark lg:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {createPortal(drawer, document.body)}
    </header>
  );
}
