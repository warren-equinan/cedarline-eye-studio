"use client";

import { useSavedFrames } from "../../../lib/eyewear/hooks";
import styles from "./shared.module.css";

export function SavedIndicator({ frameId }: { frameId: string }) {
  const saved = useSavedFrames();
  return saved.has(frameId) ? <span className={styles.indicator}>In your shortlist</span> : null;
}
