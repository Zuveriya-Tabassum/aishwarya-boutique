import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Menu, X, MapPin, Instagram, Sparkles, Scissors, Gem, Eye, Cpu, ChevronLeft, ChevronRight } from "lucide-react";
import designsData from "@/data/designs.json";
import founder from "@/assets/founder.jpg";
import heroImg from "@/assets/hero-embroidery.jpg";
import logo from "@/assets/logo.jpg";
import s1 from "@/assets/samples/blouse-gold-zari.jpg";
import s2 from "@/assets/samples/blouse-floral.jpg";
import s3 from "@/assets/samples/blouse-peacock.jpg";
import m1 from "@/assets/machines/embroidery-machine-1.jpg";
import m2 from "@/assets/machines/embroidery-machine-2.jpg";
import s4 from "@/assets/samples/blouse-navy.jpg";

const ADDRESS = ["Smriti Vanam Park, 5th Line,", "Opp. Guntur RTC Colony, Gandhi Nagar,", "Guntur, Andhra Pradesh 522001"];
const SAMPLES = [
  { src: s1, t: "Maroon Silk · Gold Zari", n: "Gold Zari Work" },
  { src: s2, t: "Ivory Silk · Floral Vines", n: "Floral Colour Work" },
  { src: s3, t: "Peacock Teal · Peacock Motif", n: "Peacock & Pastel" },
  { src: s4, t: "Royal Navy · Colour Border", n: "Floral Colour Work" },
];

function WhatsAppIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.88-.79-1.48-1.76-1.66-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35zM12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.32l-.34-.2-3.57.94.95-3.48-.22-.36a9.43 9.43 0 1 1 7.99 4.42zm8.03-17.46A11.36 11.36 0 0 0 12.04.72C5.78.72.68 5.82.68 12.09c0 2 .52 3.96 1.52 5.68L.6 23.6l5.97-1.57a11.34 11.34 0 0 0 5.47 1.4h.01c6.26 0 11.36-5.1 11.37-11.37 0-3.04-1.18-5.89-3.33-8.04z" />
    </svg>
  );
}

const PHONE = "917660886973";
const INSTAGRAM = "https://www.instagram.com/aishwarya_boutique1";
const MAPS = "https://maps.app.goo.gl/YWSKbxSDLvy2idWF9";
const wa = (msg: string) => `https://wa.me/${PHONE}?text=${encodeURIComponent(msg)}`;
const WA_GENERAL = wa("Hello Aishwarya Boutique, I found you on your website and would like to enquire about your embroidery work.");
const MAP_QUERY = "Smriti Vanam Park, 5th Line, Opp. Guntur RTC Colony, Gandhi Nagar, Guntur, Andhra Pradesh 522001";
// Matches the live site: address-based embed. (Alternative that pins the exact Google listing:
// `https://maps.google.com/maps?cid=17668822750936637361&z=17&output=embed`)
const MAP_EMBED = `https://www.google.com/maps?q=${encodeURIComponent(MAP_QUERY)}&output=embed`;

function SocialIcons({ className = "" }: { className?: string }) {
  const base = "grid h-7 w-7 place-items-center rounded-full border border-gold/40 text-gold transition hover:bg-gold hover:text-navy sm:h-9 sm:w-9";
  return (
    <div className={`flex items-center gap-1.5 sm:gap-2 ${className}`}>
      <a aria-label="Chat on WhatsApp" href={WA_GENERAL} target="_blank" rel="noreferrer" className={base}><WhatsAppIcon className="h-4 w-4" /></a>
      <a aria-label="Follow us on Instagram" href={INSTAGRAM} target="_blank" rel="noreferrer" className={base}><Instagram className="h-4 w-4" /></a>
      <a aria-label="Our shop location on Google Maps" href={MAPS} target="_blank" rel="noreferrer" className={base}><MapPin className="h-4 w-4" /></a>
    </div>
  );
}

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Aishwarya Boutique — Computerized Embroidery & Custom Designs" },
      { name: "description", content: "Browse 80+ computerized embroidery design sheets — blouse, neck, sleeve and border work — and enquire instantly on WhatsApp." },
      { property: "og:title", content: "Aishwarya Boutique — Elegance in Every Stitch" },
      { property: "og:description", content: "Computerized embroidery and customised boutique designs. Browse the collection and enquire on WhatsApp." },
      { property: "og:type", content: "website" },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/lovp_7kb1b2mgt18xz8wf96tyn5y841/27f619bbbc5fbe08c69cf70fd0ab0fa8_1793802412088.png" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Aishwarya Boutique — Elegance in Every Stitch" },
      { name: "twitter:description", content: "Computerized embroidery and customised boutique designs. Browse the collection and enquire on WhatsApp." },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/lovp_7kb1b2mgt18xz8wf96tyn5y841/27f619bbbc5fbe08c69cf70fd0ab0fa8_1793802412088.png" },
    ],
  }),
  component: Index,
});

type Cat = "zari" | "pastel" | "floral" | "sequin";
const CATS: { id: Cat; label: string; desc: string }[] = [
  { id: "zari", label: "Gold Zari Work", desc: "Rich gold-thread blouse & neck designs" },
  { id: "floral", label: "Floral Colour Work", desc: "Multi-colour floral blouse patterns" },
  { id: "pastel", label: "Peacock & Pastel", desc: "Delicate peacock and pastel motifs" },
  { id: "sequin", label: "Sequin Work", desc: "Sparkling sequin designs (2mm & 3mm)" },
];
const catOf = (c: string): Cat => (c.startsWith("zari") ? "zari" : c.startsWith("floral") ? "floral" : c === "pastel" ? "pastel" : "sequin");
const DESIGNS = (designsData as { c: string; n: number; url: string }[]).map((d, i) => ({
  ...d, cat: catOf(d.c), id: i + 1, title: `Design ${String(i + 1).padStart(2, "0")}`,
}));

const NAV = [["Home", "home"], ["About", "about"], ["Services", "services"], ["Designs", "designs"], ["Machines", "machines"], ["Contact", "contact"]];

function useReveal() {
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add("in")), { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
    return () => io.disconnect();
  });
}

function Logo({ light }: { light?: boolean }) {
  return (
    <a href="#home" className="flex items-center gap-3 leading-none">
      <img src={logo} alt="Aishwarya Boutique logo" className="h-12 w-12 shrink-0 rounded-full border border-gold/40 object-cover" />
      <span className="flex flex-col">
        <span className={`font-display text-2xl tracking-wide ${light ? "text-navy-foreground" : "text-primary"}`}>Aishwarya</span>
        <span className="mt-1 text-[0.6rem] tracking-[0.45em] uppercase text-gold">Boutique</span>
      </span>
    </a>
  );
}

function Index() {
  const [menu, setMenu] = useState(false);
  const [filter, setFilter] = useState<Cat | "all">("all");
  const [open, setOpen] = useState<number | null>(null);
  const [limit, setLimit] = useState(12);
  useReveal();

  const list = useMemo(() => (filter === "all" ? DESIGNS : DESIGNS.filter((d) => d.cat === filter)), [filter]);
  const current = open !== null ? list[open] : null;

  useEffect(() => {
    if (open === null) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((o) => (o! + 1) % list.length);
      if (e.key === "ArrowLeft") setOpen((o) => (o! - 1 + list.length) % list.length);
    };
    window.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [open, list.length]);

  return (
    <div className="overflow-x-clip pb-24 md:pb-0">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Logo />
          <nav className="hidden items-center gap-8 lg:flex">
            {NAV.map(([l, h]) => (
              <a key={h} href={`#${h}`} className="text-xs tracking-[0.2em] uppercase text-foreground/80 transition hover:text-gold">{l}</a>
            ))}
            <a href={WA_GENERAL} target="_blank" rel="noreferrer" className="btn-outline-gold !py-2.5">Enquire Now</a>
          </nav>
          <div className="flex items-center gap-3">
            <SocialIcons />
            <button aria-label="Open menu" className="lg:hidden" onClick={() => setMenu(true)}><Menu className="h-6 w-6" /></button>
          </div>
        </div>
      </header>

      {menu && (
        <div className="fixed inset-0 z-50 flex flex-col bg-navy p-6 text-navy-foreground lg:hidden">
          <div className="flex items-center justify-between">
            <Logo light />
            <button aria-label="Close menu" onClick={() => setMenu(false)}><X className="h-7 w-7" /></button>
          </div>
          <nav className="mt-14 flex flex-col gap-6">
            {NAV.map(([l, h]) => (
              <a key={h} href={`#${h}`} onClick={() => setMenu(false)} className="font-display text-4xl">{l}</a>
            ))}
          </nav>
          <a href={WA_GENERAL} target="_blank" rel="noreferrer" className="btn-whatsapp mt-auto"><WhatsAppIcon className="h-4 w-4" /> WhatsApp Enquiry</a>
          <div className="mt-3 flex justify-center gap-3">
            <a href={INSTAGRAM} target="_blank" rel="noreferrer" className="btn-outline-gold !py-2.5"><Instagram className="h-4 w-4" /> Instagram</a>
            <a href={MAPS} target="_blank" rel="noreferrer" className="btn-outline-gold !py-2.5"><MapPin className="h-4 w-4" /> Directions</a>
          </div>
        </div>
      )}

      {/* Hero */}
      <section id="home" className="relative isolate flex min-h-[92vh] items-center overflow-hidden pb-48 text-navy-foreground md:pb-0">
        <img src={heroImg} alt="Computerized embroidery machine stitching gold zari on navy silk" width={1600} height={1008} className="hero-zoom absolute inset-0 -z-20 h-full w-full object-cover" />
        <div className="hero-overlay absolute inset-0 -z-10" />
        <div className="mx-auto w-full max-w-7xl px-5 py-16 md:py-24">
          <div className="max-w-2xl">
            <img src={logo} alt="Aishwarya Boutique logo" className="anim-fade h-16 w-16 rounded-full border border-gold/60 object-cover shadow-lg md:h-24 md:w-24" style={{ animationDelay: "0.1s" }} />
            <p className="eyebrow anim-fade mt-5 md:mt-8" style={{ animationDelay: "0.3s" }}>Computerized Embroidery Studio · Guntur</p>
            <h1 className="mt-4 text-5xl leading-[0.95] md:mt-5 md:text-8xl" aria-label="Aishwarya Boutique">
              <span className="block overflow-hidden">
                {"Aishwarya".split("").map((c, i) => (
                  <span key={i} className="anim-letter inline-block" style={{ animationDelay: `${0.5 + i * 0.06}s` }}>{c}</span>
                ))}
              </span>
              <span className="block overflow-hidden italic text-gold-soft">
                {"Boutique".split("").map((c, i) => (
                  <span key={i} className="anim-letter inline-block" style={{ animationDelay: `${1.1 + i * 0.06}s` }}>{c}</span>
                ))}
              </span>
            </h1>
            <div className="anim-line gold-rule mt-5 h-px w-48 md:mt-8" style={{ animationDelay: "1.7s" }} />
            <p className="anim-fade mt-4 font-display text-2xl italic md:mt-6 md:text-3xl" style={{ animationDelay: "1.9s" }}>Elegance in Every Stitch.</p>
            <p className="anim-fade mt-4 max-w-md font-light leading-relaxed text-navy-foreground/85" style={{ animationDelay: "2.1s" }}>
              Beautiful computerized embroidery and customised designs crafted with precision, creativity and care.
            </p>
            <div className="anim-fade mt-6 flex flex-col gap-3 sm:flex-row md:mt-10" style={{ animationDelay: "2.3s" }}>
              <a href="#designs" className="btn-gold">Explore Designs</a>
              <a href={WA_GENERAL} target="_blank" rel="noreferrer" className="btn-whatsapp"><WhatsAppIcon className="h-4 w-4" /> Enquire on WhatsApp</a>
            </div>
            <div className="anim-fade mt-5 flex items-center gap-3 border-t border-gold/25 pt-4 md:mt-8" style={{ animationDelay: "2.5s" }}>
              <span className="eyebrow mr-1">Reach Us</span>
              <a aria-label="Chat on WhatsApp" href={WA_GENERAL} target="_blank" rel="noreferrer" className="grid h-11 w-11 place-items-center rounded-full border border-gold/50 text-gold transition hover:bg-gold hover:text-navy"><WhatsAppIcon className="h-5 w-5" /></a>
              <a aria-label="Follow us on Instagram" href={INSTAGRAM} target="_blank" rel="noreferrer" className="grid h-11 w-11 place-items-center rounded-full border border-gold/50 text-gold transition hover:bg-gold hover:text-navy"><Instagram className="h-5 w-5" /></a>
              <a aria-label="Our shop location on Google Maps" href={MAPS} target="_blank" rel="noreferrer" className="grid h-11 w-11 place-items-center rounded-full border border-gold/50 text-gold transition hover:bg-gold hover:text-navy"><MapPin className="h-5 w-5" /></a>
            </div>
          </div>
        </div>
      </section>

      {/* Founder */}
      <section id="about" className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-24 md:grid-cols-2">
        <div className="reveal relative mx-auto w-full max-w-md">
          <div className="absolute -inset-3 translate-x-4 translate-y-4 border border-gold" />
          <img src={founder} alt="Bindu, founder of Aishwarya Boutique" className="relative aspect-[4/5] w-full object-cover object-top" />
        </div>
        <div className="reveal">
          <p className="eyebrow">Meet the Founder</p>
          <h2 className="mt-4 text-5xl md:text-6xl">Bindu</h2>
          <div className="gold-rule my-6 w-32" />
          <p className="leading-relaxed text-muted-foreground">
            Behind Aishwarya Boutique is a passion for beautiful design, detailed craftsmanship and personalised creations.
            With a focus on computerized embroidery and customised boutique work, every design is created with attention to
            detail and an understanding of what makes each customer unique.
          </p>
          <a href={WA_GENERAL} target="_blank" rel="noreferrer" className="btn-gold mt-8">Talk to Bindu</a>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="bg-champagne/50 py-24">
        <div className="mx-auto max-w-6xl px-5">
          <div className="reveal text-center">
            <p className="eyebrow">What We Offer</p>
            <h2 className="mt-4 text-4xl md:text-5xl">Our Services</h2>
          </div>
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              [Cpu, "Computerized Embroidery", "Intricate embroidery designs created using computerized embroidery technology."],
              [Scissors, "Customised Designs", "Designs tailored to your preferred style, colours and requirements."],
              [Sparkles, "Blouse & Neck Designs", "Elegant patterns for blouse necklines, backs, sleeves and borders."],
              [Gem, "Traditional & Contemporary", "Traditional Indian detailing blended with modern aesthetics."],
            ].map(([I, t, d]: any) => (
              <div key={t} className="reveal group border border-border bg-card p-8 transition hover:-translate-y-1 hover:border-gold">
                <I className="h-8 w-8 text-gold" strokeWidth={1.2} />
                <h3 className="mt-6 text-2xl">{t}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Machines */}
      <section id="machines" className="bg-navy py-24 text-navy-foreground">
        <div className="mx-auto max-w-6xl px-5">
          <div className="reveal max-w-2xl">
            <p className="eyebrow">Our Machines</p>
            <h2 className="mt-4 text-4xl md:text-5xl">Where Technology Meets Craftsmanship</h2>
            <p className="mt-5 font-light text-navy-foreground/75">
              Our two computerized embroidery machines stitch every pattern exactly as designed — detailed, consistent and
              intricate, from fine neck borders to full heavy blouse work.
            </p>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {[1, 2].map((n) => (
              <div key={n} className="reveal overflow-hidden border border-gold/30">
                <img src={n === 1 ? m1 : m2} alt="Computerized embroidery machine stitching a blouse design" loading="lazy" width={1024} height={768} className="aspect-[4/3] w-full object-cover" />
                <div className="p-8">
                <div className="flex items-center justify-between">
                  <span className="font-display text-6xl text-gold">0{n}</span>
                  <Cpu className="h-10 w-10 text-gold-soft" strokeWidth={1} />
                </div>
                <h3 className="mt-6 text-2xl">Computerized Embroidery Machine</h3>
                <p className="mt-3 text-sm font-light text-navy-foreground/75">
                  {n === 1 ? "Precise, multi-colour stitching for detailed blouse and neck designs." : "Consistent finishing for zari, sequin and border work — so every piece matches perfectly."}
                </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Designs */}
      <section id="designs" className="mx-auto max-w-7xl px-5 py-24">
        <div className="reveal text-center">
          <p className="eyebrow">The Collection</p>
          <h2 className="mt-4 text-4xl md:text-6xl">Explore Our Designs</h2>
          <p className="mt-4 text-muted-foreground">Tap any design to see it larger and enquire on WhatsApp.</p>
        </div>
        <div className="mt-10 flex gap-2 overflow-x-auto pb-2 md:flex-wrap md:justify-center">
          {[{ id: "all" as const, label: `All (${DESIGNS.length})` }, ...CATS.map((c) => ({ id: c.id, label: c.label }))].map((c) => (
            <button key={c.id} onClick={() => { setFilter(c.id); setLimit(12); }}
              className={`shrink-0 border px-5 py-2.5 text-xs tracking-[0.15em] uppercase transition ${filter === c.id ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-gold"}`}>
              {c.label}
            </button>
          ))}
        </div>
        <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4">
          {list.slice(0, limit).map((d, i) => (
            <button key={d.id} onClick={() => setOpen(i)} className="group relative overflow-hidden border border-border bg-card text-left">
              <img src={d.url} alt={`${d.title} — ${CATS.find((c) => c.id === d.cat)!.label}`} loading="lazy" className="aspect-[3/4] w-full object-cover transition duration-700 group-hover:scale-105" />
              <div className="flex items-center justify-between px-3 py-3">
                <div>
                  <p className="font-display text-lg">{d.title}</p>
                  <p className="text-[0.65rem] tracking-[0.15em] uppercase text-muted-foreground">{CATS.find((c) => c.id === d.cat)!.label}</p>
                </div>
                <Eye className="h-4 w-4 shrink-0 text-gold" />
              </div>
            </button>
          ))}
        </div>
        {limit < list.length && (
          <div className="mt-10 text-center">
            <button onClick={() => setLimit((l) => l + 12)} className="btn-outline-gold">View More Designs ({list.length - limit} more)</button>
          </div>
        )}
      </section>

      {/* Samples */}
      <section className="bg-navy py-24 text-navy-foreground">
        <div className="mx-auto max-w-7xl px-5">
          <div className="reveal text-center">
            <p className="eyebrow">See It Stitched</p>
            <h2 className="mt-4 text-4xl md:text-6xl">Designs on a Blouse</h2>
            <p className="mx-auto mt-4 max-w-xl font-light text-navy-foreground/75">
              Sample previews showing how our embroidery designs look on a finished blouse. Choose any colour of fabric — we stitch the design for you.
            </p>
          </div>
          <div className="mt-12 grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
            {SAMPLES.map((x) => (
              <div key={x.t} className="reveal group overflow-hidden border border-gold/30">
                <img src={x.src} alt={`Sample blouse — ${x.t}`} loading="lazy" className="aspect-[3/4] w-full object-cover transition duration-700 group-hover:scale-105" />
                <div className="p-4">
                  <p className="font-display text-lg md:text-xl">{x.t}</p>
                  <a href={wa(`Hello Aishwarya Boutique, I liked the "${x.t}" blouse sample on your website. Please share details.`)} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-2 text-xs tracking-[0.15em] uppercase text-gold hover:text-gold-soft"><WhatsAppIcon className="h-4 w-4" /> Enquire</a>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-6 text-center text-xs text-navy-foreground/50">Sample images are digital previews for reference. Final work is stitched to your chosen fabric and colours.</p>
        </div>
      </section>

      {/* Why */}
      <section className="bg-champagne/50 py-24">
        <div className="mx-auto max-w-6xl px-5">
          <div className="reveal text-center">
            <p className="eyebrow">Why Choose Us</p>
            <h2 className="mt-4 text-4xl md:text-5xl">Crafted with Care</h2>
          </div>
          <div className="mt-14 grid grid-cols-2 gap-8 lg:grid-cols-4">
            {[["Precision", "Detailed computerized embroidery."], ["Customisation", "Designs based on your preferences."], ["Creativity", "Unique and beautiful embroidery concepts."], ["Attention to Detail", "Carefully finished, quality work."]].map(([t, d]) => (
              <div key={t} className="reveal text-center">
                <div className="mx-auto grid h-16 w-16 rotate-45 place-items-center border border-gold"><Sparkles className="h-5 w-5 -rotate-45 text-gold" strokeWidth={1.2} /></div>
                <h3 className="mt-8 text-2xl">{t}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-5 py-24">
        <div className="reveal text-center">
          <p className="eyebrow">Simple Process</p>
          <h2 className="mt-4 text-4xl md:text-5xl">How It Works</h2>
        </div>
        <div className="mt-14 grid gap-10 md:grid-cols-3">
          {[["01", "Choose Your Design", "Browse our collection and pick a design you love."], ["02", "Enquire", "Send us a message on WhatsApp with the design number."], ["03", "Customise & Create", "Discuss colours and fit — we stitch it for you."]].map(([n, t, d]) => (
            <div key={n} className="reveal border-l border-gold pl-6 md:border-l-0 md:border-t md:pl-0 md:pt-8">
              <span className="font-display text-5xl text-gold">{n}</span>
              <h3 className="mt-3 text-2xl">{t}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="hero-bg py-24 text-navy-foreground">
        <div className="mx-auto max-w-4xl px-5 text-center">
          <p className="eyebrow">Visit or Message Us</p>
          <h2 className="mt-4 text-5xl md:text-6xl">Have a Design in Mind?</h2>
          <p className="mt-4 font-light text-navy-foreground/80">Let's bring your idea to life.</p>
          <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
            <a href={WA_GENERAL} target="_blank" rel="noreferrer" className="btn-whatsapp"><WhatsAppIcon className="h-4 w-4" /> Chat on WhatsApp</a>
            <a href={INSTAGRAM} target="_blank" rel="noreferrer" className="btn-outline-gold"><Instagram className="h-4 w-4" /> Follow on Instagram ↗</a>
          </div>
          <div className="mt-14 border border-gold/40 bg-navy/40 p-8 text-left md:flex md:items-center md:justify-between md:gap-8">
            <div className="flex gap-4">
              <MapPin className="h-8 w-8 shrink-0 text-gold" strokeWidth={1.3} />
              <div>
                <p className="eyebrow">Shop Address</p>
                <p className="mt-2 font-display text-2xl">Aishwarya Boutique</p>
                <address className="mt-2 not-italic leading-relaxed text-navy-foreground/85">
                  {ADDRESS.map((l) => <span key={l} className="block">{l}</span>)}
                </address>
              </div>
            </div>
            <a href={MAPS} target="_blank" rel="noreferrer" className="btn-gold mt-6 shrink-0 md:mt-0"><MapPin className="h-4 w-4" /> Get Directions</a>
          </div>
          <div className="mt-4 overflow-hidden border border-gold/30">
            <iframe title="Map showing Aishwarya Boutique in Gandhi Nagar, Guntur" src={MAP_EMBED} className="h-64 w-full border-0 md:h-80" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
          </div>
          <div className="mt-4 grid gap-4 text-left sm:grid-cols-3">
            <a href={WA_GENERAL} target="_blank" rel="noreferrer" className="border border-gold/30 p-6 transition hover:border-gold">
              <WhatsAppIcon className="h-5 w-5 text-gold" /><p className="eyebrow mt-4">WhatsApp</p><p className="mt-1">Tap to chat</p>
            </a>
            <a href={INSTAGRAM} target="_blank" rel="noreferrer" className="border border-gold/30 p-6 transition hover:border-gold">
              <Instagram className="h-5 w-5 text-gold" /><p className="eyebrow mt-4">Instagram</p><p className="mt-1">Tap to follow</p>
            </a>
            <a href={MAPS} target="_blank" rel="noreferrer" className="border border-gold/30 p-6 transition hover:border-gold">
              <MapPin className="h-5 w-5 text-gold" /><p className="eyebrow mt-4">Our Shop</p><p className="mt-1">Tap for directions</p>
            </a>
          </div>
        </div>
      </section>

      <footer className="bg-navy py-12 text-navy-foreground">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-5 text-center">
          <Logo light />
          <p className="font-display text-lg italic text-gold-soft">Elegance in Every Stitch.</p>
          <nav className="flex flex-wrap justify-center gap-6 text-xs tracking-[0.2em] uppercase text-navy-foreground/70">
            {NAV.filter(([, h]) => h !== "machines").map(([l, h]) => <a key={h} href={`#${h}`} className="hover:text-gold">{l}</a>)}
          </nav>
          <div className="flex gap-4">
            <a aria-label="Instagram" href={INSTAGRAM} target="_blank" rel="noreferrer" className="hover:text-gold"><Instagram /></a>
            <a aria-label="WhatsApp" href={WA_GENERAL} target="_blank" rel="noreferrer" className="hover:text-gold"><WhatsAppIcon className="h-6 w-6" /></a>
            <a aria-label="Location" href={MAPS} target="_blank" rel="noreferrer" className="hover:text-gold"><MapPin /></a>
          </div>
          <address className="not-italic text-sm text-navy-foreground/70">Smriti Vanam Park, 5th Line, Opp. Guntur RTC Colony, Gandhi Nagar, Guntur, AP 522001</address>
          <p className="text-xs text-navy-foreground/50">© 2026 Aishwarya Boutique. All rights reserved.</p>
        </div>
      </footer>

      {/* Mobile CTA */}
      <a href={WA_GENERAL} target="_blank" rel="noreferrer" className="btn-whatsapp fixed inset-x-0 bottom-0 z-30 !py-4 md:hidden"><WhatsAppIcon className="h-4 w-4" /> WhatsApp Enquiry</a>

      <a href={WA_GENERAL} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp" className="btn-whatsapp fixed bottom-6 right-6 z-30 hidden !rounded-full !p-4 shadow-lg md:inline-flex"><WhatsAppIcon className="h-7 w-7" /></a>

      {/* Lightbox */}
      {current && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/95 p-4" onClick={() => setOpen(null)}>
          <button aria-label="Close" className="absolute right-4 top-4 text-navy-foreground"><X className="h-8 w-8" /></button>
          <button aria-label="Previous" onClick={(e) => { e.stopPropagation(); setOpen((open! - 1 + list.length) % list.length); }} className="absolute left-2 hidden text-navy-foreground md:block"><ChevronLeft className="h-10 w-10" /></button>
          <button aria-label="Next" onClick={(e) => { e.stopPropagation(); setOpen((open! + 1) % list.length); }} className="absolute right-2 hidden text-navy-foreground md:block"><ChevronRight className="h-10 w-10" /></button>
          <div className="flex max-h-full w-full max-w-3xl flex-col items-center" onClick={(e) => e.stopPropagation()}>
            <img src={current.url} alt={current.title} className="max-h-[70vh] w-auto object-contain" />
            <div className="mt-5 text-center text-navy-foreground">
              <p className="font-display text-3xl">{current.title}</p>
              <p className="mt-1 text-sm text-navy-foreground/70">Interested in this design?</p>
              <a href={wa(`Hello Aishwarya Boutique, I am interested in ${current.title} (${CATS.find((c) => c.id === current.cat)!.label}). I found it on your website.`)}
                target="_blank" rel="noreferrer" className="btn-whatsapp mt-4"><WhatsAppIcon className="h-4 w-4" /> Enquire About This Design</a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
