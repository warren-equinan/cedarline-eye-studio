import type { Service } from "../lib/catalog";
import styles from "./services.module.css";

type ServiceCompareProps = {
  compared: readonly Service[];
  message: string | null;
  onClear: () => void;
};

export function ServiceCompare({ compared, message, onClear }: ServiceCompareProps) {
  return (
    <section className={styles.compare} aria-labelledby="compare-title">
      <div className={styles.compareHead}>
        <h3 id="compare-title">Compare services</h3>
        {compared.length > 0 ? (
          <button type="button" className={styles.textButton} onClick={onClear}>
            Clear comparison
          </button>
        ) : null}
      </div>
      {message ? (
        <p className={styles.compareMessage} role="status">
          {message}
        </p>
      ) : null}
      {compared.length === 0 ? (
        <p className={styles.compareHint}>Tick the compare box on up to two services to see them side by side.</p>
      ) : (
        <ul className={styles.compareList}>
          {compared.map((service) => (
            <li className={styles.compareItem} key={service.id}>
              <p className={styles.category}>{service.category}</p>
              <h4>{service.title}</h4>
              <p>{service.summary}</p>
              <span className={styles.duration}>{service.minutes} min</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
