"use client";

import { useId, useState } from "react";
import { getColourLabel } from "../../../lib/eyewear/format";
import type { ColourId } from "../../../lib/eyewear/types";
import { ColourSwatch } from "../shared/colour-swatches";
import styles from "./frame-detail.module.css";

// The choice is not persisted. Give this component a key per frame so it resets.
export function ColourSelector({ colours }: { colours: readonly ColourId[] }) {
  const name = useId();
  const [selected, setSelected] = useState<ColourId>(colours[0]);

  return (
    <fieldset className={styles.colours}>
      <legend className={styles.legend}>Colour</legend>
      <div className={styles.options}>
        {colours.map((colour) => (
          <label key={colour} className={styles.option}>
            <input
              type="radio"
              name={name}
              value={colour}
              checked={colour === selected}
              onChange={() => setSelected(colour)}
            />
            <ColourSwatch colour={colour} />
            {getColourLabel(colour)}
          </label>
        ))}
      </div>
      <p className={styles.selected} aria-live="polite">{`Selected colour: ${getColourLabel(selected)}`}</p>
    </fieldset>
  );
}
