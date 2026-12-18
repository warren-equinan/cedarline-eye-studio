import styles from "./services.module.css";
import { ServiceDiscovery } from "./service-discovery";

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
        <ServiceDiscovery />
      </div>
    </section>
  );
}
