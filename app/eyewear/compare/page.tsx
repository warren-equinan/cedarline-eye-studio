import type { Metadata } from "next";
import { CompareFrames } from "../../../components/eyewear/shortlist/compare-frames";
import { ShortlistIntro } from "../../../components/eyewear/shortlist/shortlist-intro";
import shared from "../../../components/eyewear/shared/shared.module.css";
import { Footer } from "../../../components/footer";
import { Header } from "../../../components/header";

export const metadata: Metadata = {
  title: "Compare frames | Cedarline Eye Studio",
  description: "Compare up to three Cedarline Eye Studio frames side by side.",
};

export default function CompareFramesPage() {
  return (
    <>
      <Header />
      <main id="main" className={`container ${shared.page}`}>
        <ShortlistIntro title="Compare frames">See up to three frames side by side.</ShortlistIntro>
        <CompareFrames />
      </main>
      <Footer />
    </>
  );
}
