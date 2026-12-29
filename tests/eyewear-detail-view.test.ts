import "./helpers/tsx-hooks.ts";
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { Children, createElement, isValidElement, type ReactElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { FRAMES } from "../lib/eyewear/catalog.ts";
import { formatPrice, getCategoryLabel, getColourLabel, getMaterialLabel, getShapeLabel } from "../lib/eyewear/format.ts";
import { getRelatedFrames } from "../lib/eyewear/lookup.ts";

const { FrameDetailView } = await import("../components/eyewear/detail/frame-detail-view.tsx");
const { ColourSelector } = await import("../components/eyewear/detail/colour-selector.tsx");

function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");
}

function countOf(html: string, pattern: RegExp): number {
  return [...html.matchAll(pattern)].length;
}

function findElements(node: ReactNode, matches: (element: ReactElement) => boolean): ReactElement[] {
  const found: ReactElement[] = [];
  Children.forEach(node, (child) => {
    if (!isValidElement(child)) return;
    if (matches(child)) found.push(child);
    found.push(...findElements((child.props as { children?: ReactNode }).children, matches));
  });
  return found;
}

describe("FrameDetailView", () => {
  for (const frame of FRAMES) {
    describe(frame.name, () => {
      const html = renderToStaticMarkup(createElement(FrameDetailView, { frame }));
      // Everything before the related section belongs to the frame itself.
      const own = html.slice(0, html.indexOf('id="related-frames-title"'));
      const related = html.slice(html.indexOf('id="related-frames-title"'));

      it("shows the name as the only h1, with price, category and description", () => {
        assert.equal(countOf(html, /<h1[ >]/g), 1);
        assert.match(own, new RegExp(`<h1[^>]*>${frame.name}</h1>`));
        for (const text of [formatPrice(frame.price), getCategoryLabel(frame.category), escapeHtml(frame.description)]) {
          assert.ok(own.includes(text), text);
        }
        assert.ok(own.includes(`src="${frame.image.src}"`));
        assert.ok(own.includes(`alt="${escapeHtml(frame.image.alt)}"`));
      });

      it("lists the specifications", () => {
        const s = frame.specifications;
        const rows = [...own.matchAll(/<dt>([^<]+)<\/dt><dd>([^<]+)<\/dd>/g)].map((m) => [m[1], m[2]]);
        assert.deepEqual(rows, [
          ["Shape", getShapeLabel(frame.shape)],
          ["Material", getMaterialLabel(frame.material)],
          ["Lens width", `${s.lensWidthMm} mm`],
          ["Bridge width", `${s.bridgeWidthMm} mm`],
          ["Temple length", `${s.templeLengthMm} mm`],
          ["Weight", `${s.weightGrams} g`],
        ]);
      });

      it("offers a radio per available colour with the first preselected and named", () => {
        assert.match(own, /<fieldset[^>]*><legend[^>]*>Colour<\/legend>/);
        const radios = own.match(/<input [^>]*type="radio"[^>]*>/g) ?? [];
        assert.deepEqual(radios.map((tag) => tag.match(/value="([^"]+)"/)?.[1]), [...frame.colours]);
        assert.deepEqual(radios.map((tag) => tag.includes('checked=""')), frame.colours.map((_, i) => i === 0));
        assert.equal(new Set(radios.map((tag) => tag.match(/name="([^"]+)"/)?.[1])).size, 1);
        for (const colour of frame.colours) assert.ok(own.includes(getColourLabel(colour)), colour);
        assert.match(own, new RegExp(`aria-live="polite"[^>]*>Selected colour: ${getColourLabel(frame.colours[0])}</p>`));
      });

      it("offers save, compare, the visit planner and the other eyewear pages", () => {
        assert.ok(own.includes(`aria-label="Save frame: ${frame.name}"`));
        assert.ok(own.includes(`aria-label="Compare frame: ${frame.name}"`));
        assert.match(own, /<a [^>]*href="\/#visit"[^>]*>Plan a visit<\/a>/);
        assert.match(own, /<a [^>]*href="\/eyewear"[^>]*>[^<]*collection<\/a>/i);
        assert.match(own, /href="\/eyewear\/saved"/);
        assert.match(own, /href="\/eyewear\/compare"/);
      });

      it("shows exactly three related frames, never itself", () => {
        const hrefs = [...related.matchAll(/<h3[^>]*><a [^>]*href="([^"]+)"/g)].map((m) => m[1]);
        assert.equal(hrefs.length, 3);
        assert.deepEqual(hrefs, getRelatedFrames(frame.slug).map((item) => `/eyewear/${item.slug}`));
        assert.ok(!hrefs.includes(`/eyewear/${frame.slug}`));
      });
    });
  }

  it("keys the colour choice and the actions by frame, so they reset on another frame", () => {
    const [first] = FRAMES;
    const tree = FrameDetailView({ frame: first });
    const selectors = findElements(tree, ({ type }) => type === ColourSelector);
    assert.deepEqual(selectors.map(({ key }) => key), [first.id]);
    assert.equal(findElements(tree, ({ key }) => key === `actions-${first.id}`).length, 1);
  });
});
