import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { MessageCircle } from "lucide-react";
import { whatsappLink } from "../lib/contact";
import { useSite } from "../lib/site";

export default function FloatingWhatsApp() {
  const { settings } = useSite();
  const [visible, setVisible] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(true), 1500);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <>
          <motion.a
            href={whatsappLink(undefined, settings.whatsapp)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Enquire with Aishwarya Boutique on WhatsApp"
            className="btn-whatsapp fixed inset-x-0 bottom-0 z-[45] !py-4 md:hidden"
            initial={reduce ? { opacity: 0 } : { y: "100%" }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { y: "100%" }}
            transition={{ type: "spring", stiffness: 240, damping: 26 }}
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            WhatsApp Enquiry
          </motion.a>

          <motion.a
            href={whatsappLink(undefined, settings.whatsapp)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Enquire with Aishwarya Boutique on WhatsApp"
            className="group fixed bottom-6 right-6 z-[45] hidden items-center gap-3 md:flex"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 220, damping: 22 }}
          >
            <span className="pointer-events-none rounded-full bg-navy px-4 py-2 text-[11px] font-medium tracking-wide text-ivory opacity-0 shadow-lg transition-opacity duration-300 group-hover:opacity-100">
              WhatsApp Enquiry
            </span>

            <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-[#25d366] text-white shadow-[0_16px_34px_-12px_rgba(37,211,102,0.85)] transition-transform duration-300 group-hover:scale-105">
              <span
                className="absolute inset-0 animate-ping rounded-full bg-[#25d366]/40 motion-reduce:animate-none"
                aria-hidden="true"
              />
              <MessageCircle className="relative h-6 w-6" aria-hidden="true" />
            </span>
          </motion.a>
        </>
      )}
    </AnimatePresence>
  );
}
