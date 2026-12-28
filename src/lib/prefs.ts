"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  ReactNode,
} from "react";

export type Theme = "light" | "dark";
export type Accent = "signal" | "cobalt" | "moss" | "teal";
export type Corners = "sharp" | "soft" | "round";

export const ACCENTS: { id: Accent; name: string }[] = [
  { id: "signal", name: "Signal" },
  { id: "cobalt", name: "Cobalt" },
  { id: "moss", name: "Moss" },
  { id: "teal", name: "Teal" },
];

export const CORNERS: { id: Corners; name: string }[] = [
  { id: "sharp", name: "Sharp" },
  { id: "soft", name: "Soft" },
  { id: "round", name: "Round" },
];

export type Stored = {
  theme?: Theme;
  accent?: Accent;
  corners?: Corners;
  reduce?: boolean;
};

export const KEY = "fairtest:groundwork:prefs";

export function readStored(): Stored {
  if (typeof window === "undefined") return {};
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Record<string, unknown>;
    const out: Stored = {};
    if (raw.theme === "light" || raw.theme === "dark") out.theme = raw.theme;
    if (ACCENTS.some((a) => a.id === raw.accent)) out.accent = raw.accent as Accent;
    if (CORNERS.some((c) => c.id === raw.corners)) out.corners = raw.corners as Corners;
    if (typeof raw.reduce === "boolean") out.reduce = raw.reduce;
    return out;
  } catch {
    return {};
  }
}

export function useMedia(query: string) {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia(query);
    setMatches(mq.matches);
    const on = () => setMatches(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return matches;
}

export type Prefs = {
  theme: Theme;
  accent: Accent;
  corners: Corners;
  systemReduced: boolean;
  reduced: boolean;
  setTheme: (t: Theme) => void;
  setAccent: (a: Accent) => void;
  setCorners: (c: Corners) => void;
  setReduce: (r: boolean) => void;
  reset: () => void;
};

export const PrefsCtx = createContext<Prefs | null>(null);

export function usePrefs() {
  const v = useContext(PrefsCtx);
  if (!v) {
    // Return safe fallback if used outside provider
    return {
      theme: "light" as Theme,
      accent: "signal" as Accent,
      corners: "soft" as Corners,
      systemReduced: false,
      reduced: false,
      setTheme: () => {},
      setAccent: () => {},
      setCorners: () => {},
      setReduce: () => {},
      reset: () => {},
    };
  }
  return v;
}

/* Color maths for contrast readouts */
function parseColor(input: string): [number, number, number] | null {
  const s = input.trim();
  const hex = s.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hex) {
    const h = hex[1].length === 3 ? hex[1].split("").map((c) => c + c).join("") : hex[1];
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
  }
  const rgb = s.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i);
  if (rgb) return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])];
  return null;
}

function luminance([r, g, b]: [number, number, number]) {
  const lin = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(g);
}

export function contrast(a: string, b: string): number | null {
  const ca = parseColor(a);
  const cb = parseColor(b);
  if (!ca || !cb) return null;
  const la = luminance(ca);
  const lb = luminance(cb);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

function subscribeRoot(onChange: () => void) {
  if (typeof window === "undefined") return () => {};
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme", "data-accent", "data-corners", "style"],
  });
  return () => observer.disconnect();
}

export function useTokens(names: string[]) {
  const key = names.join(",");
  const snapshot = useSyncExternalStore(subscribeRoot, () => {
    if (typeof window === "undefined") return "";
    const cs = getComputedStyle(document.documentElement);
    return key
      .split(",")
      .map((n) => cs.getPropertyValue(n).trim())
      .join("|");
  });
  return useMemo(() => {
    const parts = snapshot.split("|");
    return Object.fromEntries(key.split(",").map((n, i) => [n, parts[i] ?? ""])) as Record<
      string,
      string
    >;
  }, [key, snapshot]);
}
