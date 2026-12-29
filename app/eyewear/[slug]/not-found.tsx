import Link from "next/link";
import styles from "../../../components/eyewear/detail/frame-detail.module.css";
import { Footer } from "../../../components/footer";
import { Header } from "../../../components/header";
import { EYEWEAR_PATH } from "../../../lib/eyewear/types";

export default function FrameNotFound() {
  return (
    <>
      <Header />
      <main id="main" className={`container ${styles.notFound}`}>
        <p className="eyebrow">Frame not found</p>
        <h1 className={styles.title}>We couldn&rsquo;t find that frame</h1>
        <p className={styles.description}>
          The link may be mistyped, or the frame may no longer be in the collection. You can browse all of our frames
          instead.
        </p>
        <Link className="button" href={EYEWEAR_PATH}>
          Browse all eyewear
        </Link>
      </main>
      <Footer />
    </>
  );
}
