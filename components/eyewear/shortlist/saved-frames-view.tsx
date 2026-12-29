"use client";

import type { Frame } from "../../../lib/eyewear/types";
import { FrameCard } from "../shared/frame-card";
import shared from "../shared/shared.module.css";
import { EmptyShortlist } from "./empty-shortlist";
import styles from "./shortlist.module.css";
import { useRestoreFocus } from "./use-restore-focus";

export interface SavedFramesViewProps {
  ready: boolean;
  frames: readonly Frame[];
  onClear: () => void;
}

export function SavedFramesView({ ready, frames, onClear }: SavedFramesViewProps) {
  const countRef = useRestoreFocus<HTMLParagraphElement>(frames.length);

  if (!ready) {
    return (
      <p role="status" className={shared.count}>
        Loading saved frames
      </p>
    );
  }

  return (
    <div>
      <div className={styles.toolbar}>
        <p ref={countRef} tabIndex={-1} className={shared.count} aria-live="polite" aria-atomic="true">
          {frames.length === 1 ? "1 saved frame" : `${frames.length} saved frames`}
        </p>
        {frames.length > 0 ? (
          <button type="button" className={styles.clear} onClick={onClear}>
            Clear shortlist
          </button>
        ) : null}
      </div>
      {frames.length === 0 ? (
        <EmptyShortlist>You haven&rsquo;t saved any frames yet. Use the Save button on a frame to keep it here.</EmptyShortlist>
      ) : (
        <ul className={shared.grid}>
          {frames.map((frame) => (
            <li key={frame.id}>
              <FrameCard frame={frame} headingLevel={2} saveMode="remove" />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
