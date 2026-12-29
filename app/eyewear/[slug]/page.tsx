import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FrameDetailView } from "../../../components/eyewear/detail/frame-detail-view";
import { Footer } from "../../../components/footer";
import { Header } from "../../../components/header";
import { getAllFrameSlugs, getFrameBySlug } from "../../../lib/eyewear/lookup";

type FramePageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getAllFrameSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: FramePageProps): Promise<Metadata> {
  const { slug } = await params;
  const frame = getFrameBySlug(slug);
  if (frame === undefined) {
    return {
      title: "Frame not found | Cedarline Eye Studio",
      description: "We could not find that frame. Browse the Cedarline eyewear collection instead.",
    };
  }
  return { title: `${frame.name} | Cedarline Eye Studio`, description: frame.description };
}

export default async function FramePage({ params }: FramePageProps) {
  const { slug } = await params;
  const frame = getFrameBySlug(slug);
  if (frame === undefined) {
    notFound();
  }
  return (
    <>
      <Header />
      <main id="main">
        <FrameDetailView frame={frame} />
      </main>
      <Footer />
    </>
  );
}
