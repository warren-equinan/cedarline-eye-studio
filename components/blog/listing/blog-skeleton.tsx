import styles from "./blog-listing.module.css";

const PLACEHOLDERS = [0, 1, 2, 3, 4, 5];

export function BlogSkeleton() {
  return (
    <div role="status" className={styles.skeleton}>
      <span className={styles.visuallyHidden}>Loading articles</span>
      <div className={styles.grid} aria-hidden="true">
        {PLACEHOLDERS.map((key) => (
          <div key={key} className={styles.skeletonCard}>
            <div className={styles.skeletonImage} />
            <div className={styles.skeletonLine} />
            <div className={styles.skeletonLineShort} />
          </div>
        ))}
      </div>
    </div>
  );
}
