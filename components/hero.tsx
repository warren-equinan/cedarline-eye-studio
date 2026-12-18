import styles from "./hero.module.css";

export function Hero() {
  return (
    <section className="container" aria-labelledby="hero-title">
      <div className={styles.hero}>
        <div className={styles.copy}>
          <p className="eyebrow">Your neighborhood eye studio</p>
          <h1 id="hero-title">A fresh perspective on everyday vision.</h1>
          <p className={styles.description}>Thoughtful eye care and frames that feel right for you, all in a welcoming space.</p>
          <div className={styles.actions}>
            <a className="button" href="#visit">Plan your visit</a>
            <a className="button button-secondary" href="#services">Explore services</a>
          </div>
        </div>
        <aside className={styles.panel} aria-label="About the studio">
          <span className={styles.panelTop}>THE CEDARLINE STUDIO</span>
          <div className={styles.pattern} aria-hidden="true"><span></span><span></span><span></span></div>
          <div className={styles.panelCopy}>
            <strong>Care that sees you.</strong>
            <p>Eye exams, eyewear and fitting appointments in one place.</p>
          </div>
        </aside>
      </div>
    </section>
  );
}
