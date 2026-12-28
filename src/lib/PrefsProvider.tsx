"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  KEY,
  PrefsCtx,
  readStored,
  useMedia,
  type Accent,
  type Corners,
  type Theme,
} from "./prefs";

export default function PrefsProvider({ children }: { children: ReactNode }) {
  const [stored, setStored] = useState<ReturnType<typeof readStored>>({});
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setStored(readStored());
    setMounted(true);
  }, []);

  const systemDark = useMedia("(prefers-color-scheme: dark)");
  const systemReduced = useMedia("(prefers-reduced-motion: reduce)");

  const theme: Theme = stored.theme ?? (systemDark ? "dark" : "light");
  const accent: Accent = stored.accent ?? "signal";
  const corners: Corners = stored.corners ?? "soft";
  const userReduced = stored.reduce ?? false;
  const reduced = systemReduced || userReduced;

  useEffect(() => {
    if (!mounted) return;
    const root = document.documentElement;
    root.setAttribute("data-theme", theme);
    root.setAttribute("data-accent", accent);
    root.setAttribute("data-corners", corners);
    if (reduced) root.setAttribute("data-motion", "reduced");
    else root.removeAttribute("data-motion");
  }, [theme, accent, corners, reduced, mounted]);

  const save = (patch: Partial<ReturnType<typeof readStored>>) => {
    setStored((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota
      }
      return next;
    });
  };

  const reset = () => {
    try {
      localStorage.removeItem(KEY);
    } catch {
      // ignore
    }
    setStored({});
  };

  return (
    <PrefsCtx.Provider
      value={{
        theme,
        accent,
        corners,
        systemReduced,
        reduced,
        setTheme: (t) => save({ theme: t }),
        setAccent: (a) => save({ accent: a }),
        setCorners: (c) => save({ corners: c }),
        setReduce: (r) => save({ reduce: r }),
        reset,
      }}
    >
      {children}
    </PrefsCtx.Provider>
  );
}
