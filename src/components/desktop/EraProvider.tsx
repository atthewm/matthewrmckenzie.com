"use client";

import { createContext, useContext, useLayoutEffect, useState, type ReactNode } from "react";
import { useSettings } from "@/hooks/useSettingsStore";

export type Era = "panther" | "leopard";
const EraContext = createContext<{ era: Era; travel: (era: Era) => void }>({
  era: "panther",
  travel: () => {},
});

export const useEra = () => useContext(EraContext);

// Keep the same desktop and window instances throughout a trip.
export default function EraProvider({ children }: { children: ReactNode }) {
  const { settings } = useSettings();
  const [era, setEra] = useState<Era>("panther");
  const [flying, setFlying] = useState(false);
  useLayoutEffect(() => {
    try {
      if (localStorage.getItem("mmck-era") === "leopard") setEra("leopard");
    } catch { /* Storage is optional. */ }
  }, []);
  useLayoutEffect(() => {
    document.documentElement.dataset.era = era;
    return () => { delete document.documentElement.dataset.era; };
  }, [era]);
  useLayoutEffect(() => {
    document.documentElement.toggleAttribute("data-reduce-motion", settings.reduceMotion);
    return () => { document.documentElement.removeAttribute("data-reduce-motion"); };
  }, [settings.reduceMotion]);

  function travel(next: Era) {
    if (!settings.reduceMotion && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFlying(true);
    }
    setEra(next);
    try { localStorage.setItem("mmck-era", next); } catch { /* Session only. */ }
  }

  return (
    <EraContext.Provider value={{ era, travel }}>
      {children}
      {flying && (
        <div key={era} className="era-flight" aria-hidden="true" onAnimationEnd={event => {
          if (event.target === event.currentTarget) setFlying(false);
        }}>
          <div className="era-tunnel" />
          <div className="era-trails">
            {Array.from({ length: 68 }, (_, i) => (
              <i key={i} style={{ transform: `rotate(${i * 137.5}deg) translateX(${6 + (i * 31) % 36}vmax) scaleX(${0.2 + i % 7 / 5})` }} />
            ))}
          </div>
        </div>
      )}
    </EraContext.Provider>
  );
}
