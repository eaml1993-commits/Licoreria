"use client";
import { useSyncExternalStore } from "react";
import { EMPTY_CART, parseCart, type Cart } from "./cart";
import type { Order } from "./orders";

/**
 * Valor guardado en el navegador y compartido entre componentes y pestañas.
 * Si el almacenamiento está bloqueado, funciona igual hasta que se recarga la página.
 */
function browserStore<T>(key: string, initial: T, parse: (raw: unknown) => T, area: () => Storage) {
  const listeners = new Set<() => void>();
  let value: T | undefined;
  const read = (): T => {
    try { return parse(JSON.parse(area().getItem(key) ?? "null")); } catch { return initial; }
  };
  const get = () => (value ??= read());
  const subscribe = (fn: () => void) => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === key || e.key === null) { value = undefined; fn(); }
    };
    listeners.add(fn);
    addEventListener("storage", onStorage);
    return () => { listeners.delete(fn); removeEventListener("storage", onStorage); };
  };
  return {
    get,
    set(next: T) {
      value = next;
      try { area().setItem(key, JSON.stringify(next)); } catch { /* sin almacenamiento: solo en memoria */ }
      listeners.forEach((fn) => fn());
    },
    /** `undefined` mientras se carga la página: el servidor no conoce lo que hay en el navegador. */
    use: () => useSyncExternalStore<T | undefined>(subscribe, get, () => undefined),
  };
}

export const cartStore = browserStore<Cart>("lr_carrito", EMPTY_CART, parseCart, () => localStorage);

export type AgePass = { status: "none" | "adult" | "denied"; until: number };
const NO_PASS: AgePass = { status: "none", until: 0 };
export const ageStore = browserStore<AgePass>("lr_edad", NO_PASS, (raw) => {
  const p = raw as AgePass | null;
  return p && (p.status === "adult" || p.status === "denied") && typeof p.until === "number" && p.until > Date.now() ? p : NO_PASS;
}, () => localStorage);

/** El último pedido de muestra lleva datos personales: se borra al cerrar la pestaña. */
export const orderStore = browserStore<{ last: Order | null }>("lr_pedido", { last: null }, (raw) => (raw as { last: Order } | null) ?? { last: null }, () => sessionStorage);
