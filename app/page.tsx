import { Header } from "../components/header";
import { Hero } from "../components/hero";
import { Services } from "../components/services";
import { FeaturedEyewear } from "../components/featured-eyewear";
import { Visit } from "../components/visit";
import { LatestArticles } from "../components/latest-articles";
import { Footer } from "../components/footer";

export default function Home() {
  return (
    <>
      <Header />
      <main id="main">
        <Hero />
        <Services />
        <FeaturedEyewear />
        <Visit />
        <LatestArticles />
      </main>
      <Footer />
    </>
  );
}
