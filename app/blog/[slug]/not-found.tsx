import { Footer } from "../../../components/footer";
import { Header } from "../../../components/header";
import styles from "../../../components/blog/detail/article-detail.module.css";

export default function ArticleNotFound() {
  return (
    <>
      <Header />
      <main id="main" className={`container ${styles.notFound}`}>
        <p className="eyebrow">Article not found</p>
        <h1 className={styles.title}>We couldn&rsquo;t find that article</h1>
        <p className={styles.summary}>
          The link may be mistyped, or the article may have moved. You can browse all of our articles instead.
        </p>
        <a className="button" href="/blog">Back to Blog</a>
      </main>
      <Footer />
    </>
  );
}
