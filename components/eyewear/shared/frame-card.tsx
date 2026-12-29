import Link from "next/link";
import { formatPrice, getCategoryLabel, getMaterialLabel, getShapeLabel } from "../../../lib/eyewear/format";
import { frameHref } from "../../../lib/eyewear/lookup";
import type { Frame } from "../../../lib/eyewear/types";
import { ColourSwatches } from "./colour-swatches";
import { CompareButton } from "./compare-button";
import { SaveFrameButton } from "./save-frame-button";
import { SavedIndicator } from "./saved-indicator";
import styles from "./frame-card.module.css";

export interface FrameCardProps {
  frame: Frame;
  headingLevel?: 2 | 3 | 4;
  saveMode?: "toggle" | "remove";
  priority?: boolean;
}

export function FrameCard({ frame, headingLevel = 3, saveMode = "toggle", priority = false }: FrameCardProps) {
  const Heading = `h${headingLevel}` as const;
  return (
    <article className={styles.card}>
      {/* eslint-disable-next-line @next/next/no-img-element -- local SVG illustrations */}
      <img
        className={styles.image}
        src={frame.image.src}
        alt={frame.image.alt}
        width={frame.image.width}
        height={frame.image.height}
        loading={priority ? undefined : "lazy"}
        decoding="async"
      />
      <div className={styles.body}>
        <SavedIndicator frameId={frame.id} />
        <span className={styles.category}>{getCategoryLabel(frame.category)}</span>
        <Heading className={styles.title}>
          <Link href={frameHref(frame.slug)}>{frame.name}</Link>
        </Heading>
        <p className={styles.facts}>{`${getShapeLabel(frame.shape)} · ${getMaterialLabel(frame.material)}`}</p>
        <p className={styles.price}>{formatPrice(frame.price)}</p>
        <ColourSwatches colours={frame.colours} />
        <div className={styles.actions}>
          <SaveFrameButton frameId={frame.id} frameName={frame.name} mode={saveMode} />
          <CompareButton frameId={frame.id} frameName={frame.name} />
        </div>
      </div>
    </article>
  );
}
