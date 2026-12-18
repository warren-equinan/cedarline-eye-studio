import { Suspense } from "react";
import { openingHours, preparationItems } from "../lib/visit";
import { VisitPlanner } from "./visit-planner";
import styles from "./visit.module.css";

function PlannerFallback() {
  return (
    <div className={styles.planner}>
      <p role="status" className={styles.hint}>Loading the visit planner...</p>
      <ul className={styles.list}>
        {preparationItems.map((item) => <li key={item}>{item}</li>)}
      </ul>
    </div>
  );
}

export function Visit() {
  return (
    <section id="visit" className={styles.section} aria-labelledby="visit-title">
      <div className="container">
        <div className={styles.intro}>
          <p className="eyebrow">Come prepared</p>
          <h2 id="visit-title">Your visit, made simple.</h2>
          <p className={styles.lead}>A few small preparations can help make your visit more comfortable.</p>
        </div>
        <div className={styles.grid}>
          <Suspense fallback={<PlannerFallback />}>
            <VisitPlanner />
          </Suspense>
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
      </div>
    </section>
  );
}
