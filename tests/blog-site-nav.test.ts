import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import "./helpers/tsx-hooks.ts";

const { Header } = await import("../components/header.tsx");
const { Footer } = await import("../components/footer.tsx");

function hrefsOf(html: string): string[] {
  return [...html.matchAll(/<a [^>]*href="([^"]+)"/g)].map((match) => match[1]);
}

describe("Header", () => {
  const html = renderToStaticMarkup(createElement(Header));
  const nav = html.match(/<nav [^>]*aria-label="Main navigation"[^>]*>(.*?)<\/nav>/)?.[1] ?? "";

  it("links to the blog and to the in-page sections from any page", () => {
    assert.match(nav, /<a href="\/blog">Blog<\/a>/);
    assert.match(nav, /<a href="\/#services">Services<\/a>/);
    assert.match(nav, /<a href="\/#visit">Your visit<\/a>/);
  });

  it("keeps the Plan a visit button pointing at the visit section", () => {
    assert.match(html, /<a class="button" href="\/#visit">Plan a visit<\/a>/);
  });

  it("keeps the brand, the skip link and no bare in-page anchors", () => {
    assert.match(html, /href="#main"[^>]*>Skip to content<\/a>/);
    assert.match(html, /<a [^>]*href="\/"[^>]*aria-label="Cedarline Eye Studio home"/);
    assert.ok(!hrefsOf(html).includes("#services"));
    assert.ok(!hrefsOf(html).includes("#visit"));
  });
});

describe("Footer", () => {
  const html = renderToStaticMarkup(createElement(Footer));
  const nav = html.match(/<nav [^>]*aria-label="Footer navigation"[^>]*>(.*?)<\/nav>/)?.[1] ?? "";

  it("links to the blog and to the in-page sections from any page", () => {
    assert.match(nav, /<a href="\/blog">Blog<\/a>/);
    assert.match(nav, /<a href="\/#services">Services<\/a>/);
    assert.match(nav, /<a href="\/#visit">Your visit<\/a>/);
  });

  it("leaves the tagline and the demo notice untouched", () => {
    assert.ok(html.includes("<strong>Cedarline Eye Studio</strong><p>Clearer days start here.</p>"));
    assert.ok(html.includes("Fictional demo · No patient data collected."));
  });
});
