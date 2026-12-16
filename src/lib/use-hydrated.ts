"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** true uniquement côté navigateur, après l'hydratation (évite les écarts serveur / client). */
export function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
