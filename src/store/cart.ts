"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItem = {
  /** Unique per product+variant: `${slug}:${variantKey}` */
  key: string;
  slug: string;
  name: string;
  image: string;
  variantKey: string | null;
  variantLabel: string | null;
  price: number;
  quantity: number;
};

type CartState = {
  items: CartItem[];
  isOpen: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
  add: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  remove: (key: string) => void;
  setQuantity: (key: string, quantity: number) => void;
  clear: () => void;
};

const MAX_QTY = 99;

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),
      toggle: () => set({ isOpen: !get().isOpen }),
      add: (item, quantity = 1) =>
        set((state) => {
          const existing = state.items.find((i) => i.key === item.key);
          const items = existing
            ? state.items.map((i) =>
                i.key === item.key
                  ? { ...i, quantity: Math.min(MAX_QTY, i.quantity + quantity) }
                  : i
              )
            : [...state.items, { ...item, quantity: Math.min(MAX_QTY, quantity) }];
          return { items, isOpen: true };
        }),
      remove: (key) =>
        set((state) => ({ items: state.items.filter((i) => i.key !== key) })),
      setQuantity: (key, quantity) =>
        set((state) => ({
          items:
            quantity <= 0
              ? state.items.filter((i) => i.key !== key)
              : state.items.map((i) =>
                  i.key === key ? { ...i, quantity: Math.min(MAX_QTY, quantity) } : i
                ),
        })),
      clear: () => set({ items: [] }),
    }),
    {
      name: "irza-cart",
      partialize: (state) => ({ items: state.items }),
      version: 1,
    }
  )
);

export const selectCount = (items: CartItem[]) =>
  items.reduce((n, i) => n + i.quantity, 0);

export const selectSubtotal = (items: CartItem[]) =>
  items.reduce((n, i) => n + i.price * i.quantity, 0);
