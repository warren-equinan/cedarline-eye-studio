"use client";

import Link from "next/link";
import { useState } from "react";
import { useCompareFrames } from "../../../lib/eyewear/hooks";
import { COMPARE_LIMIT_MESSAGE, COMPARE_PATH } from "../../../lib/eyewear/types";
import styles from "./shared.module.css";

export interface CompareButtonProps {
  frameId: string;
  frameName: string;
}

export function CompareButton({ frameId, frameName }: CompareButtonProps) {
  const compare = useCompareFrames();
  const [limitHit, setLimitHit] = useState(false);
  const selected = compare.has(frameId);

  // Forget the refused press once a slot is free, so the message does not return later.
  if (limitHit && (!compare.isFull || selected)) {
    setLimitHit(false);
  }

  return (
    <div className={styles.compare}>
      <button
        type="button"
        className={styles.button}
        aria-label={`Compare frame: ${frameName}`}
        aria-pressed={selected}
        onClick={() => setLimitHit(compare.toggle(frameId) === "limit")}
      >
        {selected ? "Comparing" : "Compare"}
      </button>
      <p className={styles.limit} role="status">
        {limitHit && compare.isFull && !selected ? (
          <>
            {COMPARE_LIMIT_MESSAGE}{" "}
            <Link href={COMPARE_PATH} className={styles.limitLink}>
              View comparison
            </Link>
          </>
        ) : null}
      </p>
    </div>
  );
}
