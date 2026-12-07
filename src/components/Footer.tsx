import { Instagram, MapPin, MessageCircle } from "lucide-react";
import { whatsappLink } from "../lib/contact";
import { useSite } from "../lib/site";

const LINKS = [
  { label: "Home", id: "home" },
  { label: "About", id: "about" },
  { label: "Services", id: "services" },
  { label: "Designs", id: "designs" },
  { label: "Contact", id: "contact" },
];

export default function Footer() {
  const { settings } = useSite();

  const socials = [
    {
      label: "Message Aishwarya Boutique on WhatsApp",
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
    <footer className="bg-navy pb-24 pt-16 text-ivory md:pb-16">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-5 text-center sm:px-8">
        <a href="#home" className="flex items-center gap-3 leading-none" aria-label="Aishwarya Boutique — back to top">
          <img
            src="/logo.jpg"
            alt="Aishwarya Boutique logo"
            loading="lazy"
            width={48}
            height={48}
            className="h-12 w-12 shrink-0 rounded-full border border-gold/40 object-cover"
          />
          <span className="flex flex-col text-left">
            <span className="font-display text-2xl tracking-wide text-ivory">Aishwarya</span>
            <span className="mt-1 text-[0.6rem] uppercase tracking-[0.45em] text-gold-light">
              Boutique
            </span>
          </span>
        </a>

        <p className="font-display text-lg italic text-gold-light/90">
          Elegance in Every Stitch.
        </p>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap justify-center gap-6 text-xs uppercase tracking-[0.2em] text-ivory/70"
        >
          {LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              className="transition-colors duration-300 hover:text-gold-light"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          {socials.map(({ label, href, Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              className="grid h-10 w-10 place-items-center rounded-full border border-gold/40 text-gold-light transition-all duration-300 hover:-translate-y-0.5 hover:bg-gold hover:text-navy"
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
            </a>
          ))}
        </div>

        <address className="mt-2 max-w-md text-[11px] not-italic leading-relaxed tracking-wide text-ivory/45">
          {settings.addressLines.join(" ")}
        </address>

        <p className="text-[11px] tracking-wide text-ivory/40">
          © 2026 Aishwarya Boutique. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
