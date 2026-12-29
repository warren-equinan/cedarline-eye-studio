import styles from "./header.module.css";

export function Header() {
  return (
    <header className={styles.header}>
      <a href="#main" className="skip">Skip to content</a>
      <div className={`container ${styles.inner}`}>
        <a className={styles.brand} href="/" aria-label="Cedarline Eye Studio home">
          <span className={styles.mark} aria-hidden="true"><i></i><i></i></span>
          <span>Cedarline <small>Eye Studio</small></span>
        </a>
        <nav aria-label="Main navigation">
          <a href="/#services">Services</a>
          <a href="/#visit">Your visit</a>
          <a href="/eyewear">Eyewear</a>
          <a href="/blog">Blog</a>
        </nav>
        <a className="button" href="/#visit">Plan a visit</a>
      </div>
    </header>
  );
}
