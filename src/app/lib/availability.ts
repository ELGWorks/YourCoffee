"use client";

import { useCallback, useEffect, useState } from "react";

// DEMO "database": the ids of products marked NOT available, saved in this
// browser's localStorage. Everything is available unless listed here.
// With a real backend this becomes an `available` column on the products table.
const KEY = "yourcoffee-unavailable";

function read(): number[] {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function useAvailability() {
  const [unavailableIds, setUnavailableIds] = useState<number[]>([]);

  useEffect(() => {
    setUnavailableIds(read());

    // Another tab (for example the admin tab) changed it: refresh.
    const onStorage = (event: StorageEvent) => {
      if (event.key === KEY) setUnavailableIds(read());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const isAvailable = useCallback(
    (id: number) => !unavailableIds.includes(id),
    [unavailableIds],
  );

  const setAvailable = useCallback((id: number, available: boolean) => {
    // Read the latest saved value first, so two tabs can't overwrite each other.
    const current = read();
    const next = available
      ? current.filter((savedId) => savedId !== id)
      : current.includes(id)
        ? current
        : [...current, id];

    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
    setUnavailableIds(next);
  }, []);

  return { isAvailable, setAvailable, unavailableIds };
}