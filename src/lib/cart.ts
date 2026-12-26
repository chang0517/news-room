"use client";

import { useSyncExternalStore } from "react";

// 담은 skill 목록. 이 브라우저에만 저장됨.
const KEY = "skill-cart";
const EMPTY: string[] = [];
let raw: string | null = null;
let value: string[] = EMPTY;
let memory: string | null = null;

function read() {
  let next = memory;
  try {
    next = localStorage.getItem(KEY);
  } catch {}
  if (next !== raw) {
    raw = next;
    try {
      const v = JSON.parse(next ?? "[]");
      value = Array.isArray(v) ? v.filter((x) => typeof x === "string") : EMPTY;
    } catch {
      value = EMPTY;
    }
  }
  return value;
}

const listeners = new Set<() => void>();
function subscribe(f: () => void) {
  listeners.add(f);
  window.addEventListener("storage", f);
  return () => {
    listeners.delete(f);
    window.removeEventListener("storage", f);
  };
}

export function setCart(next: string[]) {
  memory = JSON.stringify([...new Set(next)]);
  try {
    localStorage.setItem(KEY, memory);
  } catch {}
  listeners.forEach((f) => f());
}

export const useCart = () => useSyncExternalStore(subscribe, read, () => EMPTY);

export function toggleCart(slug: string) {
  const c = read();
  setCart(c.includes(slug) ? c.filter((x) => x !== slug) : [...c, slug]);
}
