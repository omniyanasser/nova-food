"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import type { CartLine } from "@/lib/types";

type CartContextValue = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  isOpen: boolean;
  open: () => void;
  close: () => void;
  add: (line: Omit<CartLine, "key" | "qty">, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  notice: { id: number; text: string } | null;
  notify: (text: string) => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "nova-sushi-cart-v1";

const lineTotal = (l: CartLine) => (l.unitPrice + l.addOns.reduce((a, o) => a + o.price, 0)) * l.qty;
export { lineTotal };

/** Menu lines with the same item + add-ons merge; bowls are always unique. */
function mergeKey(line: Omit<CartLine, "key" | "qty">): string {
  if (line.kind === "bowl") return `bowl-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  return [line.itemId, ...line.addOns.map((a) => a.id).sort()].join("|");
}

/* ---- tiny localStorage-backed store (read via useSyncExternalStore) ---- */
const EMPTY: CartLine[] = [];
let storeLines: CartLine[] | null = null;
const listeners = new Set<() => void>();

function readStore(): CartLine[] {
  if (storeLines === null) {
    try {
      storeLines = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]") as CartLine[];
    } catch {
      storeLines = [];
    }
  }
  return storeLines;
}
function setLines(update: (prev: CartLine[]) => CartLine[]) {
  storeLines = update(readStore());
  localStorage.setItem(STORAGE_KEY, JSON.stringify(storeLines));
  listeners.forEach((l) => l());
}
function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      storeLines = null;
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const lines = useSyncExternalStore(subscribe, readStore, () => EMPTY);
  const [isOpen, setIsOpen] = useState(false);

  const add = useCallback<CartContextValue["add"]>((line, qty = 1) => {
    const key = mergeKey(line);
    setLines((prev) => {
      const existing = prev.find((l) => l.key === key);
      if (existing) return prev.map((l) => (l.key === key ? { ...l, qty: l.qty + qty } : l));
      return [...prev, { ...line, key, qty }];
    });
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setLines((prev) => (qty <= 0 ? prev.filter((l) => l.key !== key) : prev.map((l) => (l.key === key ? { ...l, qty } : l))));
  }, []);

  const remove = useCallback((key: string) => setLines((prev) => prev.filter((l) => l.key !== key)), []);
  const clear = useCallback(() => setLines(() => []), []);
  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  const [notice, setNotice] = useState<CartContextValue["notice"]>(null);
  const notify = useCallback((text: string) => setNotice({ id: Date.now(), text }), []);
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 2600);
    return () => clearTimeout(t);
  }, [notice]);

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      count: lines.reduce((a, l) => a + l.qty, 0),
      subtotal: lines.reduce((a, l) => a + lineTotal(l), 0),
      isOpen,
      open,
      close,
      add,
      setQty,
      remove,
      clear,
      notice,
      notify,
    }),
    [lines, isOpen, open, close, add, setQty, remove, clear, notice, notify],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
