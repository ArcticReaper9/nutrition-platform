"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  defaultLayout,
  type LayoutState,
  type PanelId,
  type ViewDensity,
  type UserMode,
} from "@nutrition/shared";

interface LayoutStore extends LayoutState {
  setMode: (mode: UserMode) => void;
  setDensity: (density: ViewDensity) => void;
  togglePanel: (id: PanelId) => void;
  reorderPanel: (id: PanelId, newOrder: number) => void;
  setDvReference: (ref: LayoutState["dvReference"]) => void;
  compareIds: string[];
  addCompare: (id: string) => void;
  removeCompare: (id: string) => void;
  clearCompare: () => void;
  filterPresets: { name: string; params: Record<string, string> }[];
  saveFilterPreset: (name: string, params: Record<string, string>) => void;
}

export const useLayoutStore = create<LayoutStore>()(
  persist(
    (set, get) => ({
      ...defaultLayout(),
      compareIds: [],
      filterPresets: [],
      setMode: (mode) => set({ mode }),
      setDensity: (density) => set({ density }),
      togglePanel: (id) =>
        set({
          panels: get().panels.map((p) =>
            p.id === id ? { ...p, visible: !p.visible } : p
          ),
        }),
      reorderPanel: (id, newOrder) =>
        set({
          panels: get()
            .panels.map((p) => (p.id === id ? { ...p, order: newOrder } : p))
            .sort((a, b) => a.order - b.order),
        }),
      setDvReference: (dvReference) => set({ dvReference }),
      addCompare: (id) => {
        const current = get().compareIds;
        if (current.includes(id) || current.length >= 8) return;
        set({ compareIds: [...current, id] });
      },
      removeCompare: (id) =>
        set({ compareIds: get().compareIds.filter((c) => c !== id) }),
      clearCompare: () => set({ compareIds: [] }),
      saveFilterPreset: (name, params) =>
        set({ filterPresets: [...get().filterPresets, { name, params }] }),
    }),
    { name: "nutrispectrum-layout" }
  )
);
