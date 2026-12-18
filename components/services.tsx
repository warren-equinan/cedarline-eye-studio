import { services } from "../lib/catalog";
import styles from "./services.module.css";

export function Services() {
  return (
    <section id="services" className={styles.section} aria-labelledby="services-title">
      <div className="container">
        <div className={styles.intro}>
          <div>
            <p className="eyebrow">Explore our services</p>
            <h2 id="services-title">Make time for your eyes.</h2>
          </div>
          <p>Find the right appointment for what you need today.</p>
        </div>
        <div className={styles.grid}>
          {services.map((service) => (
            <article className={styles.card} key={service.id}>
              <p className={styles.category}>{service.category}</p>
              <h3>{service.title}</h3>
              <p>{service.summary}</p>
              <span className={styles.duration}>{service.minutes} min</span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
