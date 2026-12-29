"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { formatPrice, getCategoryLabel, getMaterialLabel, getShapeLabel } from "../../../lib/eyewear/format";
import { frameHref } from "../../../lib/eyewear/lookup";
import { MAX_COMPARE } from "../../../lib/eyewear/types";
import type { Frame } from "../../../lib/eyewear/types";
import { ColourSwatches } from "../shared/colour-swatches";
import shared from "../shared/shared.module.css";
import { EmptyShortlist } from "./empty-shortlist";
import styles from "./shortlist.module.css";
import { useRestoreFocus } from "./use-restore-focus";

export interface CompareFramesViewProps {
  ready: boolean;
  frames: readonly Frame[];
  onRemove: (id: string) => void;
  onClear: () => void;
}

const ROWS: readonly { label: string; value: (frame: Frame) => ReactNode }[] = [
  { label: "Price", value: (frame) => formatPrice(frame.price) },
  { label: "Category", value: (frame) => getCategoryLabel(frame.category) },
  { label: "Shape", value: (frame) => getShapeLabel(frame.shape) },
  { label: "Material", value: (frame) => getMaterialLabel(frame.material) },
  { label: "Available colours", value: (frame) => <ColourSwatches colours={frame.colours} /> },
];

export function CompareFramesView({ ready, frames, onRemove, onClear }: CompareFramesViewProps) {
  const countRef = useRestoreFocus<HTMLParagraphElement>(frames.length);

  if (!ready) {
    return (
      <p role="status" className={shared.count}>
        Loading comparison
      </p>
    );
  }

  return (
    <div>
      <div className={styles.toolbar}>
        <p ref={countRef} tabIndex={-1} className={shared.count} aria-live="polite" aria-atomic="true">
          {`Comparing ${frames.length} of ${MAX_COMPARE} frames`}
        </p>
        {frames.length > 0 ? (
          <button type="button" className={styles.clear} onClick={onClear}>
            Clear comparison
          </button>
        ) : null}
      </div>
      {frames.length === 1 ? <p className={styles.hint}>Add another frame to see them side by side.</p> : null}
      {frames.length === 0 ? (
        <EmptyShortlist>{`No frames to compare yet. Use the Compare button on up to ${MAX_COMPARE} frames.`}</EmptyShortlist>
      ) : (
        <div className={styles.scroll} role="region" aria-label="Frame comparison table" tabIndex={0}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col" className={styles.rowHeader}>
                  Feature
                </th>
                {frames.map((frame) => (
                  <th key={frame.id} scope="col">
                    {/* eslint-disable-next-line @next/next/no-img-element -- local SVG illustrations */}
                    <img
                      className={styles.image}
                      src={frame.image.src}
                      alt={frame.image.alt}
                      width={frame.image.width}
                      height={frame.image.height}
                    />
                    <Link href={frameHref(frame.slug)} className={styles.name}>
                      {frame.name}
                    </Link>
                    <button
                      type="button"
                      className={styles.remove}
                      aria-label={`Remove ${frame.name} from comparison`}
                      onClick={() => onRemove(frame.id)}
                    >
                      Remove
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map((row) => (
                <tr key={row.label}>
                  <th scope="row">{row.label}</th>
                  {frames.map((frame) => (
                    <td key={frame.id}>{row.value(frame)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
