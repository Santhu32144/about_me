import { useSyncExternalStore } from "react";

export const backgrounds = [
  { id: "fibers", label: "Fibers" },
  { id: "threads", label: "Threads" },
  { id: "plasma", label: "Plasma" },
  { id: "off", label: "Off" },
] as const;

export type BackgroundId = (typeof backgrounds)[number]["id"];

// v2: the background set changed, so earlier saved choices are ignored.
const KEY = "santhu-site-background-v2";
const DEFAULT: BackgroundId = "fibers";
const listeners = new Set<() => void>();

function read(): BackgroundId {
  try {
    const stored = localStorage.getItem(KEY);
    if (stored && backgrounds.some((b) => b.id === stored)) return stored as BackgroundId;
  } catch {
    // storage unavailable (private mode); fall through to default
  }
  return DEFAULT;
}

export function setBackground(id: BackgroundId) {
  try {
    localStorage.setItem(KEY, id);
  } catch {
    // ignore
  }
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => listeners.delete(notify);
}

export function useBackground() {
  return useSyncExternalStore(subscribe, read, () => DEFAULT);
}
