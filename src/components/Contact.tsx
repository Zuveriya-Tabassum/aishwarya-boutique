import { ArrowUpRight, Instagram, MapPin, MessageCircle, Navigation } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Reveal from "./Reveal";
import { whatsappLink } from "../lib/contact";
import { useSite } from "../lib/site";
import SettingsEditor from "../owner/SettingsEditor";

export default function Contact() {
  const { settings } = useSite();

  const TILES: { label: string; hint: string; href: string; Icon: LucideIcon }[] = [
    {
      label: "WhatsApp",
      hint: "Tap to chat",
      href: whatsappLink(undefined, settings.whatsapp),
      Icon: MessageCircle,
    },
    {
      label: "Instagram",
      hint: "Tap to follow",
      href: settings.instagram,
      Icon: Instagram,
    },
    {
      label: "Our Shop",
      hint: "Tap for directions",
      href: settings.mapsUrl,
      Icon: MapPin,
    },
  ];

  return (
    <section id="contact" className="hero-bg relative overflow-hidden py-24 text-ivory">
      <div className="mx-auto max-w-4xl px-5 text-center sm:px-8">
        <Reveal>
          <p className="text-[0.72rem] font-medium uppercase tracking-[0.32em] text-gold-light">
            Visit or Message Us
          </p>
        </Reveal>

        <Reveal delay={0.08}>
          <h2 className="mt-4 font-display text-5xl font-medium leading-[1.02] tracking-tight md:text-6xl">
            Have a Design in Mind?
          </h2>
        </Reveal>

        <Reveal delay={0.16}>
          <p className="mt-4 font-light text-ivory/80">Let's bring your idea to life.</p>
        </Reveal>

        <Reveal delay={0.24}>
          <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
            <a
              href={whatsappLink(undefined, settings.whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Chat on WhatsApp
            </a>
            <a
              href={settings.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline-gold"
            >
              Follow on Instagram
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </Reveal>

        <Reveal delay={0.3}>
          <div className="mt-14 border border-gold/40 bg-navy/40 p-7 text-left md:flex md:items-center md:justify-between md:gap-8">
            <div className="flex gap-4">
              <MapPin
                className="h-8 w-8 shrink-0 text-gold-light"
                strokeWidth={1.3}
                aria-hidden="true"
              />
              <div>
                <p className="text-[0.72rem] font-medium uppercase tracking-[0.32em] text-gold-light">
                  Shop Address
                </p>
                <p className="mt-2 font-display text-2xl text-ivory">Aishwarya Boutique</p>
                <address className="mt-2 text-sm not-italic leading-relaxed text-ivory/85">
                  {settings.addressLines.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </address>
              </div>
            </div>

            <a
              href={settings.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gold mt-6 w-full shrink-0 md:mt-0 md:w-auto"
            >
              <Navigation className="h-4 w-4" aria-hidden="true" />
              Get Directions
            </a>
          </div>
        </Reveal>

        <Reveal delay={0.36}>
          <div className="mt-4 overflow-hidden border border-gold/30">
            <iframe
              title="Map showing Aishwarya Boutique in Gandhi Nagar, Guntur"
              src={settings.mapEmbed}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-64 w-full border-0 md:h-80"
              allowFullScreen
            />
          </div>
        </Reveal>

        <div className="mt-6 grid auto-rows-fr gap-3 sm:grid-cols-3">
          {TILES.map(({ label, hint, href, Icon }, index) => (
            <Reveal key={label} delay={0.4 + index * 0.08} className="h-full">
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full items-center gap-3.5 border border-gold/25 bg-navy/40 px-4 py-4 text-left transition-all duration-500 hover:-translate-y-0.5 hover:border-gold/70 hover:bg-navy/60"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-gold/40 bg-gold/5 text-gold-light transition-all duration-300 group-hover:border-gold group-hover:bg-gold group-hover:text-navy">
                  <Icon className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-display text-base leading-snug text-ivory">
                    {label}
                  </span>
                  <span className="mt-1 block truncate text-[9px] uppercase tracking-[0.16em] text-ivory/50">
                    {hint}
                  </span>
                </span>
                <ArrowUpRight
                  className="h-4 w-4 shrink-0 text-gold-light/0 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold-light"
                  aria-hidden="true"
                />
              </a>
            </Reveal>
          ))}
        </div>

        <SettingsEditor />
      </div>
    </section>
  );
}
