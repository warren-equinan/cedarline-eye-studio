"use client";

import { useState } from "react";
import type { Frame } from "../../../lib/eyewear/types";
import { EyewearView, SEARCH_INPUT_ID } from "./eyewear-view";
import { DEFAULT_QUERY, queryFrames } from "./query";
import type { FrameQuery } from "./query";

export function EyewearExplorer({ frames }: { frames: readonly Frame[] }) {
  const [query, setQuery] = useState<FrameQuery>(DEFAULT_QUERY);
  const [resetKey, setResetKey] = useState(0);

  function handleChange(changes: Partial<FrameQuery>) {
    setQuery((current) => ({ ...current, ...changes }));
  }

  function handleClear() {
    setQuery(DEFAULT_QUERY);
    setResetKey((key) => key + 1);
    // The pressed button is disabled or removed by clearing, so keep keyboard focus in the controls.
    document.getElementById(SEARCH_INPUT_ID)?.focus();
  }

  return (
    <EyewearView
      query={query}
      frames={queryFrames(frames, query)}
      onChange={handleChange}
      onClear={handleClear}
      resetKey={resetKey}
    />
  );
}
