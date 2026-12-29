import styles from "./footer.module.css";

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <div><strong>Cedarline Eye Studio</strong><p>Clearer days start here.</p></div>
        <nav aria-label="Footer navigation">
          <a href="/#services">Services</a>
          <a href="/#visit">Your visit</a>
          <a href="/eyewear">Eyewear</a>
          <a href="/blog">Blog</a>
        </nav>
        <small>Fictional demo · No patient data collected.</small>
      </div>
    </footer>
  );
}
