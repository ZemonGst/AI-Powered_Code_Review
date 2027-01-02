"use client";

import { useSyncExternalStore } from "react";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onStoreChange: () => void) {
  const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
  mediaQuery.addEventListener("change", onStoreChange);
  return () => mediaQuery.removeEventListener("change", onStoreChange);
}

function getSnapshot() {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function getServerSnapshot() {
  return false;
}

/**
 * Reads `prefers-reduced-motion` without breaking hydration.
 *
 * The server snapshot matches the motion-enabled markup, then React re-renders
 * after hydration if the user has reduced motion enabled. Motion's own
 * `useReducedMotion()` reads matchMedia during the first client render, which
 * makes the style attribute differ from the server HTML and leaves scroll-linked
 * styles unpatched after a hydration mismatch.
 */
export function usePrefersReducedMotion() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
