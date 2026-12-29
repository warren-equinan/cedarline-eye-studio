import Link from "next/link";
import { formatPrice, getCategoryLabel, getMaterialLabel, getShapeLabel } from "../../../lib/eyewear/format";
import { EYEWEAR_PATH, PLAN_VISIT_HREF } from "../../../lib/eyewear/types";
import type { Frame } from "../../../lib/eyewear/types";
import { CompareButton } from "../shared/compare-button";
import { SaveFrameButton } from "../shared/save-frame-button";
import { SavedIndicator } from "../shared/saved-indicator";
import { ShortlistLinks } from "../shared/shortlist-links";
import { ColourSelector } from "./colour-selector";
import styles from "./frame-detail.module.css";
import { RelatedFrames } from "./related-frames";

export function FrameDetailView({ frame }: { frame: Frame }) {
  const { lensWidthMm, bridgeWidthMm, templeLengthMm, weightGrams } = frame.specifications;
  const specifications = [
    ["Shape", getShapeLabel(frame.shape)],
    ["Material", getMaterialLabel(frame.material)],
    ["Lens width", `${lensWidthMm} mm`],
    ["Bridge width", `${bridgeWidthMm} mm`],
    ["Temple length", `${templeLengthMm} mm`],
    ["Weight", `${weightGrams} g`],
  ];

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.topLinks}>
        <Link href={EYEWEAR_PATH} className={styles.back}>
          Back to the collection
        </Link>
        <ShortlistLinks />
      </div>

      <div className={styles.layout}>
        {/* eslint-disable-next-line @next/next/no-img-element -- local SVG illustration */}
        <img
          className={styles.image}
          src={frame.image.src}
          alt={frame.image.alt}
          width={frame.image.width}
          height={frame.image.height}
          decoding="async"
        />
        <div className={styles.info}>
          <SavedIndicator frameId={frame.id} />
          <p className="eyebrow">{getCategoryLabel(frame.category)}</p>
          <h1 className={styles.title}>{frame.name}</h1>
          <p className={styles.price}>{formatPrice(frame.price)}</p>
          <p className={styles.description}>{frame.description}</p>
          <ColourSelector key={frame.id} colours={frame.colours} />
          <div key={`actions-${frame.id}`} className={styles.actions}>
            <SaveFrameButton frameId={frame.id} frameName={frame.name} />
            <CompareButton frameId={frame.id} frameName={frame.name} />
            <a className="button" href={PLAN_VISIT_HREF}>
              Plan a visit
            </a>
          </div>
          <h2 className={styles.subheading}>Specifications</h2>
          <dl className={styles.specifications}>
            {specifications.map(([term, value]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <RelatedFrames slug={frame.slug} />
    </div>
  );
}
