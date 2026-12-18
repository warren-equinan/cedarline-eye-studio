import { openingHours, preparationItems } from "../lib/visit";
import styles from "./visit.module.css";

export function Visit() {
  return (
    <section id="visit" className={styles.section} aria-labelledby="visit-title">
      <div className={`container ${styles.grid}`}>
        <div>
          <p className="eyebrow">Come prepared</p>
          <h2 id="visit-title">Your visit, made simple.</h2>
          <p className={styles.lead}>A few small preparations can help make your visit more comfortable.</p>
          <ul className={styles.list}>
            {preparationItems.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
        <div className={styles.hours}>
          <h3>Studio hours</h3>
          <dl>
            {openingHours.map((row) => (
              <div key={row.days}><dt>{row.days}</dt><dd>{row.time}</dd></div>
            ))}
          </dl>
          <p>Sample studio only. No appointments are collected or confirmed.</p>
        </div>
      </div>
    </section>
  );
}
