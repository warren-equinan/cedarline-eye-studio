import Link from "next/link";
import { getFeaturedFrames } from "../lib/eyewear/lookup";
import { EYEWEAR_PATH } from "../lib/eyewear/types";
import { FrameCard } from "./eyewear/shared/frame-card";
import shared from "./eyewear/shared/shared.module.css";
import styles from "./featured-eyewear.module.css";

export function FeaturedEyewear() {
  return (
    <section className={styles.section} aria-labelledby="featured-eyewear-title">
      <div className="container">
        <div className={styles.heading}>
          <div>
            <p className="eyebrow">Eyewear</p>
            <h2 id="featured-eyewear-title">Featured eyewear</h2>
          </div>
          <Link className="button button-secondary" href={EYEWEAR_PATH}>
            View the full collection
          </Link>
        </div>
        <ul className={shared.grid}>
          {getFeaturedFrames().map((frame) => (
            <li key={frame.id}>
              <FrameCard frame={frame} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
