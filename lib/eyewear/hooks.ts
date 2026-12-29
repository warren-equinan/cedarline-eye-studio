"use client";

import { useSyncExternalStore } from "react";
import type { AddResult } from "./shortlist.ts";
import { getCompareStore, getSavedStore } from "./store.ts";
import type { FrameListStore } from "./store.ts";
import { MAX_COMPARE } from "./types.ts";

export interface FrameList {
  ready: boolean;
  ids: readonly string[];
  has(id: string): boolean;
  add(id: string): AddResult;
  remove(id: string): void;
  toggle(id: string): AddResult | "removed";
  clear(): void;
}

function useFrameList(store: FrameListStore): FrameList {
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
  return {
    ready: snapshot.ready,
    ids: snapshot.ids,
    has: (id) => snapshot.ids.includes(id),
    add: store.add,
    remove: store.remove,
    toggle: store.toggle,
    clear: store.clear,
  };
}

export function useSavedFrames(): FrameList {
  return useFrameList(getSavedStore());
}

export function useCompareFrames(): FrameList & { isFull: boolean } {
  const list = useFrameList(getCompareStore());
  return { ...list, isFull: list.ids.length >= MAX_COMPARE };
}
