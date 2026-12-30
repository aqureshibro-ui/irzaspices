"use client";

import { create } from "zustand";

type PdpState = {
  selectedKey: string | null;
  select: (key: string | null) => void;
};

/** Ephemeral per-page state linking variant picker ↔ image gallery. */
export const usePdp = create<PdpState>((set) => ({
  selectedKey: null,
  select: (key) => set({ selectedKey: key }),
}));
