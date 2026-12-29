"use client";

import { useSavedFrames } from "../../../lib/eyewear/hooks";
import { getFramesByIds } from "../../../lib/eyewear/lookup";
import { SavedFramesView } from "./saved-frames-view";

export function SavedFrames() {
  const saved = useSavedFrames();
  return <SavedFramesView ready={saved.ready} frames={getFramesByIds(saved.ids)} onClear={saved.clear} />;
}
