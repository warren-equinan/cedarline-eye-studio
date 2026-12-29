"use client";

import { useSavedFrames } from "../../../lib/eyewear/hooks";
import styles from "./shared.module.css";

export interface SaveFrameButtonProps {
  frameId: string;
  frameName: string;
  mode?: "toggle" | "remove";
}

export function SaveFrameButton({ frameId, frameName, mode = "toggle" }: SaveFrameButtonProps) {
  const saved = useSavedFrames();

  if (mode === "remove") {
    return (
      <button
        type="button"
        className={styles.button}
        aria-label={`Remove ${frameName} from saved frames`}
        onClick={() => saved.remove(frameId)}
      >
        Remove
      </button>
    );
  }

  const isSaved = saved.has(frameId);
  return (
    <button
      type="button"
      className={styles.button}
      aria-label={`Save frame: ${frameName}`}
      aria-pressed={isSaved}
      onClick={() => saved.toggle(frameId)}
    >
      {isSaved ? "Saved" : "Save"}
    </button>
  );
}
