"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import type { Dish } from "./types";

const PLAYER_KEY = "simmer.player";
const JOURNAL_KEY = "simmer.journal";
const CHANGE = "simmer:change";

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(CHANGE, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(CHANGE, cb);
  };
}

/** Random UUID created on first visit. Idempotent, so safe to call from a snapshot. */
function getPlayerId() {
  let id = localStorage.getItem(PLAYER_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(PLAYER_KEY, id);
  }
  return id;
}

const getJournalRaw = () => localStorage.getItem(JOURNAL_KEY) ?? "[]";

/**
 * Anonymous player identity and journal, both in localStorage.
 * No account, no personal data. Server snapshots are empty so hydration matches.
 */
export function usePlayer() {
  const playerId = useSyncExternalStore(subscribe, getPlayerId, () => "");
  const raw = useSyncExternalStore(subscribe, getJournalRaw, () => "[]");

  const journal = useMemo<Dish[]>(() => {
    try {
      return JSON.parse(raw) as Dish[];
    } catch {
      return [];
    }
  }, [raw]);

  const remember = useCallback((dish: Dish) => {
    let current: Dish[] = [];
    try {
      current = JSON.parse(getJournalRaw()) as Dish[];
    } catch {}
    if (current.some((d) => d.id === dish.id)) return;
    localStorage.setItem(JOURNAL_KEY, JSON.stringify([dish, ...current]));
    window.dispatchEvent(new Event(CHANGE));
  }, []);

  /** Take a dish out of the recipe book. It stays cached for everyone else. */
  const forget = useCallback((id: string) => {
    let current: Dish[] = [];
    try {
      current = JSON.parse(getJournalRaw()) as Dish[];
    } catch {}
    localStorage.setItem(JOURNAL_KEY, JSON.stringify(current.filter((d) => d.id !== id)));
    window.dispatchEvent(new Event(CHANGE));
  }, []);

  return { playerId, journal, remember, forget };
}
