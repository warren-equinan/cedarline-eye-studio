import { registerHooks } from "node:module";
import "./helpers/tsx-hooks.ts";
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { FRAMES } from "../lib/eyewear/catalog.ts";

// Next resolves "next/navigation" through its bundler; plain Node needs the file name.
registerHooks({
  resolve(specifier, context, nextResolve) {
    return nextResolve(specifier === "next/navigation" ? "next/navigation.js" : specifier, context);
  },
});

const page = await import("../app/eyewear/[slug]/page.tsx");
const { default: NotFound } = await import("../app/eyewear/[slug]/not-found.tsx");

const invalid = ["no-such-frame", "saved", "compare", "Aster", "ew-001", "", "__proto__"];
const props = (slug: string) => ({ params: Promise.resolve({ slug }) });

describe("frame page static params", () => {
  it("lists the 12 frame slugs and never saved or compare", () => {
    const slugs = page.generateStaticParams().map((entry) => entry.slug);
    assert.equal(slugs.length, 12);
    assert.deepEqual(slugs, FRAMES.map((frame) => frame.slug));
    assert.ok(!slugs.includes("saved") && !slugs.includes("compare"));
  });
});

describe("frame page metadata", () => {
  it("titles and describes a known frame", async () => {
    for (const frame of FRAMES) {
      const metadata = await page.generateMetadata(props(frame.slug));
      assert.equal(metadata.title, `${frame.name} | Cedarline Eye Studio`);
      assert.equal(metadata.description, frame.description);
    }
  });

  it("gives a friendly title for an unknown slug", async () => {
    const metadata = await page.generateMetadata(props("no-such-frame"));
    assert.equal(metadata.title, "Frame not found | Cedarline Eye Studio");
    assert.equal(typeof metadata.description, "string");
  });
});

describe("frame page", () => {
  it("renders a known frame between the header and footer", async () => {
    const html = renderToStaticMarkup(await page.default(props("dune")));
    assert.match(html, /<header /);
    assert.match(html, /<main id="main"/);
    assert.match(html, /<h1[^>]*>Dune<\/h1>/);
    assert.match(html, /<footer /);
  });

  it("answers invalid product ids with Next's 404", async () => {
    for (const slug of invalid) {
      await assert.rejects(page.default(props(slug)), { digest: "NEXT_HTTP_ERROR_FALLBACK;404" }, slug);
    }
  });
});

describe("eyewear not-found page", () => {
  const html = renderToStaticMarkup(createElement(NotFound));

  it("has the site header, footer and a main landmark", () => {
    assert.match(html, /<header /);
    assert.match(html, /<main [^>]*id="main"/);
    assert.match(html, /<footer /);
  });

  it("shows a friendly message and a link to the collection", () => {
    assert.match(html, /<h1[^>]*>We couldn\u2019t find that frame<\/h1>/);
    assert.match(html, /<a [^>]*href="\/eyewear"[^>]*>[^<]*eyewear[^<]*<\/a>/i);
  });
});
