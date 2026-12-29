import { getColourLabel } from "../../../lib/eyewear/format";
import type { ColourId } from "../../../lib/eyewear/types";
import styles from "./colour-swatches.module.css";

// Decorative dot; always pair it with the visible colour name.
export function ColourSwatch({ colour }: { colour: ColourId }) {
  return <span className={`${styles.swatch} ${styles[colour]}`} aria-hidden="true" />;
}

export function ColourSwatches({ colours }: { colours: readonly ColourId[] }) {
  return (
    <ul className={styles.list}>
      {colours.map((colour) => (
        <li key={colour} className={styles.item}>
          <ColourSwatch colour={colour} />
          {getColourLabel(colour)}
        </li>
      ))}
    </ul>
  );
}
