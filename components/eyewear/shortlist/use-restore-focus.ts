"use client";

import { useEffect, useRef } from "react";
import { shouldRestoreFocus } from "./focus.ts";

// Attach the returned ref to an always-present element with tabIndex={-1}.
export function useRestoreFocus<T extends HTMLElement>(count: number) {
  const target = useRef<T>(null);
  const previous = useRef(count);
  useEffect(() => {
    const active = document.activeElement;
    if (shouldRestoreFocus(previous.current, count, active === null || active === document.body)) {
      target.current?.focus();
    }
    previous.current = count;
  }, [count]);
  return target;
}
