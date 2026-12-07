import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { designs as fallbackDesigns } from "../data/designs";
import {
  ADDRESS,
  INSTAGRAM_URL,
  MAP_EMBED,
  MAPS_URL,
  WHATSAPP_NUMBER,
} from "./contact";

export interface SiteDesign {
  id: string;
  number: string;
  category: string;
  image: string;
  title: string;
  price: string;
  notes: string;
}

export interface SiteSettings {
  whatsapp: string;
  instagram: string;
  address: string;
  addressLines: string[];
  mapEmbed: string;
  mapsUrl: string;
  founderImage: string;
}

export interface Toast {
  id: number;
  message: string;
  tone: "success" | "error" | "info";
}

interface SiteState {
  designs: SiteDesign[];
  sections: string[];
  settings: SiteSettings;
  refreshContent: () => Promise<void>;
  authenticated: boolean;
  editMode: boolean;
  enterEditMode: () => void;
  exitEditMode: () => void;
  loginOpen: boolean;
  openLogin: () => void;
  closeLogin: () => void;
  requestOwnerEntry: () => void;
  login: (code: string) => Promise<string | null>;
  logout: () => Promise<void>;
  sessionExpired: () => void;
  toasts: Toast[];
  notify: (message: string, tone?: Toast["tone"]) => void;
  dismissToast: (id: number) => void;
}

const FALLBACK_SETTINGS: SiteSettings = {
  whatsapp: WHATSAPP_NUMBER,
  instagram: INSTAGRAM_URL,
  address: ADDRESS.replace(/^Aishwarya Boutique,\s*/, ""),
  addressLines: [
    "Smriti Vanam Park, 5th Line,",
    "Opp. Guntur RTC Colony, Gandhi Nagar,",
    "Guntur, Andhra Pradesh 522001",
  ],
  mapEmbed: MAP_EMBED,
  mapsUrl: MAPS_URL,
  founderImage: "/founder.jpg",
};

const FALLBACK_DESIGNS: SiteDesign[] = fallbackDesigns.map((design) => ({
  id: design.id,
  number: design.number,
  category: design.category,
  image: design.image,
  title: "",
  price: "",
  notes: "",
}));

const FALLBACK_SECTIONS = ["Gold Zari Work", "Floral Colour Work", "Peacock & Pastel", "Sequin Work"];

const SiteContext = createContext<SiteState | null>(null);

export function SiteProvider({ children }: { children: ReactNode }) {
  const [designs, setDesigns] = useState<SiteDesign[]>(FALLBACK_DESIGNS);
  const [sections, setSections] = useState<string[]>(FALLBACK_SECTIONS);
  const [settings, setSettings] = useState<SiteSettings>(FALLBACK_SETTINGS);
  const [authenticated, setAuthenticated] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [expiresAt, setExpiresAt] = useState<number | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(0);

  const notify = useCallback((message: string, tone: Toast["tone"] = "info") => {
    toastId.current += 1;
    const id = toastId.current;
    setToasts((current) => [...current, { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const refreshContent = useCallback(async () => {
    try {
      const response = await fetch("/api/content", { cache: "no-store" });
      if (!response.ok) return;
      const data = (await response.json()) as {
        designs?: Partial<SiteDesign>[];
        sections?: string[];
        settings?: Partial<SiteSettings>;
      };

      if (Array.isArray(data.designs)) {
        setDesigns(
          data.designs
            .filter((design) => typeof design.id === "string" && typeof design.image === "string")
            .map((design) => ({
              id: String(design.id),
              number: String(design.number ?? ""),
              category: String(design.category ?? design.title ?? ""),
              image: String(design.image),
              title: String(design.title ?? ""),
              price: String(design.price ?? ""),
              notes: String(design.notes ?? ""),
            })),
        );
      }

      if (Array.isArray(data.sections) && data.sections.length > 0) {
        setSections(data.sections.map(String));
      }

      if (data.settings && typeof data.settings === "object") {
        const incoming = data.settings;
        setSettings((current) => ({
          whatsapp: String(incoming.whatsapp ?? current.whatsapp),
          instagram: String(incoming.instagram ?? current.instagram),
          address: String(incoming.address ?? current.address),
          addressLines: Array.isArray(incoming.addressLines)
            ? incoming.addressLines.map(String)
            : current.addressLines,
          mapEmbed: String(incoming.mapEmbed ?? current.mapEmbed),
          mapsUrl: String(incoming.mapsUrl ?? current.mapsUrl),
          founderImage: String(incoming.founderImage ?? current.founderImage),
        }));
      }
    } catch {
      // Offline / static preview: the site keeps rendering the bundled content.
    }
  }, []);

  useEffect(() => {
    void refreshContent();
  }, [refreshContent]);

  useEffect(() => {
    let active = true;
    fetch("/api/session", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { authenticated?: boolean; expiresAt?: number } | null) => {
        if (!active || !data?.authenticated) return;
        setAuthenticated(true);
        setExpiresAt(typeof data.expiresAt === "number" ? data.expiresAt : null);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const sessionExpired = useCallback(() => {
    setAuthenticated(false);
    setEditMode(false);
    setExpiresAt(null);
    notify("Your edit session ended. Enter the owner code again to continue.", "error");
  }, [notify]);

  useEffect(() => {
    if (!authenticated || !expiresAt) return;
    const delay = Math.max(0, expiresAt - Date.now()) + 800;
    const timer = window.setTimeout(sessionExpired, delay);
    return () => window.clearTimeout(timer);
  }, [authenticated, expiresAt, sessionExpired]);

  useEffect(() => {
    if (!authenticated) return;
    const timer = window.setInterval(async () => {
      try {
        const response = await fetch("/api/session", { cache: "no-store" });
        const data = (await response.json()) as { authenticated?: boolean; expiresAt?: number };
        if (data.authenticated && typeof data.expiresAt === "number") setExpiresAt(data.expiresAt);
        else sessionExpired();
      } catch {
        // Keep the local session while the network is briefly unavailable.
      }
    }, 4 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, [authenticated, sessionExpired]);

  const login = useCallback(
    async (code: string): Promise<string | null> => {
      try {
        const response = await fetch("/api/login", {
          method: "POST",
          credentials: "same-origin",
          cache: "no-store",
          headers: { "Content-Type": "application/json", "x-owner-request": "1" },
          body: JSON.stringify({ code }),
        });
        const data = (await response.json().catch(() => null)) as {
          error?: string;
          expiresAt?: number;
        } | null;
        if (!response.ok) return data?.error ?? "Invalid code.";

        setAuthenticated(true);
        setLoginOpen(false);
        setEditMode(true);
        setExpiresAt(typeof data?.expiresAt === "number" ? data.expiresAt : null);
        notify("Edit mode on. Tap Done when you finish.", "success");
        void refreshContent();
        return null;
      } catch {
        return "Could not reach the server. Please try again.";
      }
    },
    [notify, refreshContent],
  );

  const logout = useCallback(async () => {
    try {
      await fetch("/api/logout", {
        method: "POST",
        credentials: "same-origin",
        headers: { "x-owner-request": "1" },
      });
    } catch {
      // The cookie is cleared on the next successful request in any case.
    }
    setAuthenticated(false);
    setEditMode(false);
    setExpiresAt(null);
    notify("Logged out.", "info");
  }, [notify]);

  const requestOwnerEntry = useCallback(() => {
    if (authenticated) {
      setEditMode(true);
      notify("Edit mode on.", "success");
    } else {
      setLoginOpen(true);
    }
  }, [authenticated, notify]);

  const value = useMemo<SiteState>(
    () => ({
      designs,
      sections,
      settings,
      refreshContent,
      authenticated,
      editMode,
      enterEditMode: () => setEditMode(true),
      exitEditMode: () => setEditMode(false),
      loginOpen,
      openLogin: () => setLoginOpen(true),
      closeLogin: () => setLoginOpen(false),
      requestOwnerEntry,
      login,
      logout,
      sessionExpired,
      toasts,
      notify,
      dismissToast,
    }),
    [
      designs,
      sections,
      settings,
      refreshContent,
      authenticated,
      editMode,
      loginOpen,
      requestOwnerEntry,
      login,
      logout,
      sessionExpired,
      toasts,
      notify,
      dismissToast,
    ],
  );

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export function useSite(): SiteState {
  const context = useContext(SiteContext);
  if (!context) throw new Error("useSite must be used inside SiteProvider");
  return context;
}
