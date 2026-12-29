"use client";

import { useCompareFrames } from "../../../lib/eyewear/hooks";
import { getFramesByIds } from "../../../lib/eyewear/lookup";
import { CompareFramesView } from "./compare-frames-view";

export function CompareFrames() {
  const compare = useCompareFrames();
  return (
    <CompareFramesView
      ready={compare.ready}
      frames={getFramesByIds(compare.ids)}
      onRemove={compare.remove}
      onClear={compare.clear}
    />
  );
}
