import type { Metadata } from "next";
import { SavedFrames } from "../../../components/eyewear/shortlist/saved-frames";
import { ShortlistIntro } from "../../../components/eyewear/shortlist/shortlist-intro";
import shared from "../../../components/eyewear/shared/shared.module.css";
import { Footer } from "../../../components/footer";
import { Header } from "../../../components/header";

export const metadata: Metadata = {
  title: "Saved frames | Cedarline Eye Studio",
  description: "The Cedarline Eye Studio frames you have saved on this device.",
};

export default function SavedFramesPage() {
  return (
    <>
      <Header />
      <main id="main" className={`container ${shared.page}`}>
        <ShortlistIntro title="Saved frames">
          Frames you save are kept in this browser only. Nothing is sent anywhere.
        </ShortlistIntro>
        <SavedFrames />
      </main>
      <Footer />
    </>
  );
}
