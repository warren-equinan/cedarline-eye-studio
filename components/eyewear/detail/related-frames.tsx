import { getRelatedFrames } from "../../../lib/eyewear/lookup";
import { FrameCard } from "../shared/frame-card";
import shared from "../shared/shared.module.css";
import styles from "./frame-detail.module.css";

export function RelatedFrames({ slug }: { slug: string }) {
  return (
    <section className={styles.related} aria-labelledby="related-frames-title">
      <h2 id="related-frames-title">Related frames</h2>
      <ul className={shared.grid}>
        {getRelatedFrames(slug).map((frame) => (
          <li key={frame.id}>
            <FrameCard frame={frame} />
          </li>
        ))}
      </ul>
    </section>
  );
}
