"use client";

import { useEffect, useState } from "react";

export function stored<T>(key: string, valid: (raw: unknown) => raw is T): T | null {
  const raw = localStorage.getItem(key);
  if (!raw) return null;
  const data: unknown = JSON.parse(raw);
  if (!valid(data)) throw new Error("Unreadable notebook");
  return data;
}

export function useNotebook<T>(key: string, initial: T, valid: (raw: unknown) => raw is T) {
  const [entry, setEntry] = useState(initial);
  const [problem, setProblem] = useState("");
  useEffect(() => {
    try {
      const data = stored(key, valid);
      if (data) setEntry(data);
    } catch {
      setProblem("Could not open the saved list. Changes will stay on this page.");
    }
  }, [key, valid]);

  function save(value: T) {
    setEntry(value);
    if (problem) return;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      setProblem("Could not save in this browser. Changes will stay on this page.");
    }
  }
  return [entry, save, problem] as const;
}
