import "./helpers/tsx-hooks.ts";
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { FRAMES } from "../lib/eyewear/catalog.ts";

const { SaveFrameButton } = await import("../components/eyewear/shared/save-frame-button.tsx");
const { CompareButton } = await import("../components/eyewear/shared/compare-button.tsx");
const { SavedIndicator } = await import("../components/eyewear/shared/saved-indicator.tsx");
const { ColourSwatch, ColourSwatches } = await import("../components/eyewear/shared/colour-swatches.tsx");
const { FrameCard } = await import("../components/eyewear/shared/frame-card.tsx");
const { ShortlistLinks } = await import("../components/eyewear/shared/shortlist-links.tsx");

const frame = FRAMES[0];
const props = { frameId: frame.id, frameName: frame.name };

describe("shared eyewear components", () => {
  it("renders the save button in both modes", () => {
    const toggle = renderToStaticMarkup(createElement(SaveFrameButton, props));
    assert.match(toggle, /<button type="button"[^>]*aria-label="Save frame: Aster"[^>]*aria-pressed="false"[^>]*>Save<\/button>/);
    const remove = renderToStaticMarkup(createElement(SaveFrameButton, { ...props, mode: "remove" }));
    assert.match(remove, /aria-label="Remove Aster from saved frames"[^>]*>Remove<\/button>/);
    assert.doesNotMatch(remove, /aria-pressed/);
  });

  it("renders the compare button with an empty status region", () => {
    const html = renderToStaticMarkup(createElement(CompareButton, props));
    assert.match(html, /aria-label="Compare frame: Aster"[^>]*aria-pressed="false"[^>]*>Compare<\/button>/);
    assert.match(html, /<p[^>]*role="status"[^>]*><\/p>/);
    assert.doesNotMatch(html, /disabled/);
  });

  it("shows no saved indicator before storage is read", () => {
    assert.equal(renderToStaticMarkup(createElement(SavedIndicator, { frameId: frame.id })), "");
  });

  it("names every colour beside a decorative swatch", () => {
    const html = renderToStaticMarkup(createElement(ColourSwatches, { colours: frame.colours }));
    assert.equal(html.match(/<li/g)?.length, 3);
    for (const name of ["Tortoise", "Black", "Crystal"]) assert.ok(html.includes(name));
    assert.match(renderToStaticMarkup(createElement(ColourSwatch, { colour: "navy" })), /aria-hidden="true"/);
  });

  it("renders a frame card", () => {
    const html = renderToStaticMarkup(createElement(FrameCard, { frame }));
    assert.match(html, /^<article/);
    assert.match(html, /<img[^>]*src="\/eyewear\/aster.svg"[^>]*loading="lazy"/);
    assert.match(html, /<h3[^>]*><a href="\/eyewear\/aster">Aster<\/a><\/h3>/);
    for (const text of ["Optical", "Round", "Acetate", "$145", "Tortoise", "Save frame: Aster", "Compare frame: Aster"]) {
      assert.ok(html.includes(text), text);
    }
    const other = renderToStaticMarkup(
      createElement(FrameCard, { frame, headingLevel: 2, saveMode: "remove", priority: true }),
    );
    assert.match(other, /<h2/);
    assert.ok(other.includes("Remove Aster from saved frames"));
    assert.doesNotMatch(other, /loading="lazy"/);
  });

  it("links to the saved and compare pages with counts", () => {
    const html = renderToStaticMarkup(createElement(ShortlistLinks));
    assert.match(html, /<nav[^>]*aria-label="Your frames"/);
    assert.match(html, /<a href="\/eyewear\/saved"[^>]*>Saved frames \(0\)<\/a>/);
    assert.match(html, /<a href="\/eyewear\/compare"[^>]*>Compare frames \(0 of 3\)<\/a>/);
  });
});
