"use client";

import { useEffect, useState } from "react";
import { calculateReadingProgress } from "../../../lib/blog/detail/reading-progress";
import styles from "./article-detail.module.css";

export interface ReadingProgressProps {
  // Id of the article element whose height is measured.
  targetId: string;
}

export function ReadingProgress({ targetId }: ReadingProgressProps) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let frame = 0;

    const measure = () => {
      frame = 0;
      const element = document.getElementById(targetId);
      if (element === null) {
        setValue(0);
        return;
      }
      const rect = element.getBoundingClientRect();
      setValue(
        calculateReadingProgress({
          scrollY: window.scrollY,
          articleTop: rect.top + window.scrollY,
          articleHeight: rect.height,
          viewportHeight: window.innerHeight,
        }),
      );
    };

    const schedule = () => {
      if (frame === 0) {
        frame = window.requestAnimationFrame(measure);
      }
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame !== 0) {
        window.cancelAnimationFrame(frame);
      }
    };
  }, [targetId]);

  return (
    <div
      className={styles.progress}
      role="progressbar"
      aria-label="Reading progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
    >
      <div className={styles.progressBar} style={{ width: `${value}%` }} />
    </div>
  );
}
