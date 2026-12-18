import { Header } from "../components/header";
import { Hero } from "../components/hero";
import { Services } from "../components/services";
import { Visit } from "../components/visit";
import { Footer } from "../components/footer";

export default function Home() {
  return (
    <>
      <Header />
      <main id="main">
        <Hero />
        <Services />
        <Visit />
      </main>
      <Footer />
    </>
  );
}
