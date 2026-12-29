"use client";

import Link from "next/link";
import { useCompareFrames, useSavedFrames } from "../../../lib/eyewear/hooks";
import { COMPARE_PATH, MAX_COMPARE, SAVED_FRAMES_PATH } from "../../../lib/eyewear/types";
import styles from "./shared.module.css";

export function ShortlistLinks() {
  const saved = useSavedFrames();
  const compare = useCompareFrames();
  return (
    <nav className={styles.links} aria-label="Your frames">
      <Link href={SAVED_FRAMES_PATH} className={styles.link}>{`Saved frames (${saved.ids.length})`}</Link>
      <Link href={COMPARE_PATH} className={styles.link}>{`Compare frames (${compare.ids.length} of ${MAX_COMPARE})`}</Link>
    </nav>
  );
}
