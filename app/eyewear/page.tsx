import type { Metadata } from "next";
import { EyewearExplorer } from "../../components/eyewear/listing/eyewear-explorer";
import { ShortlistLinks } from "../../components/eyewear/shared/shortlist-links";
import shared from "../../components/eyewear/shared/shared.module.css";
import { Footer } from "../../components/footer";
import { Header } from "../../components/header";
import { FRAMES } from "../../lib/eyewear/catalog";

export const metadata: Metadata = {
  title: "Eyewear | Cedarline Eye Studio",
  description: "Browse the fictional Cedarline eyewear collection: optical, sun, reading and sport frames.",
};

export default function EyewearPage() {
  return (
    <>
      <Header />
      <main id="main" className={`container ${shared.page}`}>
        <div className={shared.pageHeader}>
          <div>
            <p className="eyebrow">Eyewear</p>
            <h1>Eyewear collection</h1>
            <p className={shared.lead}>
              Browse our fictional frames, save the ones you like and compare up to three side by side.
            </p>
          </div>
          <ShortlistLinks />
        </div>
        <EyewearExplorer frames={FRAMES} />
      </main>
      <Footer />
    </>
  );
}
