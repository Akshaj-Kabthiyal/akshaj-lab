"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { Units } from "./measures";

const KEY = "simmer.units";
const CHANGE = "simmer:units";

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(CHANGE, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(CHANGE, cb);
  };
}

const get = (): Units => (localStorage.getItem(KEY) === "cups" ? "cups" : "metric");

/** Grams or cups, remembered in localStorage. */
export function useUnits() {
  const units = useSyncExternalStore(subscribe, get, () => "metric" as Units);
  const setUnits = useCallback((u: Units) => {
    localStorage.setItem(KEY, u);
    window.dispatchEvent(new Event(CHANGE));
  }, []);
  return { units, setUnits };
}
