import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { getService, services } from "../lib/catalog.ts";
import { buildPlanHref } from "../lib/plan-link.ts";
import { emptyPreferences, type PlannerPreferences } from "../lib/planner.ts";
import { preparationItems } from "../lib/visit.ts";
import "./helpers/tsx-hooks.ts";

// Components are loaded after the hooks are registered (static imports run first).
const { ServiceDiscovery } = await import("../components/service-discovery.tsx");
const { VisitPlannerView } = await import("../components/visit-planner-view.tsx");
type ViewProps = import("../components/visit-planner-view.tsx").VisitPlannerViewProps;

const noop = () => {};

function renderView(overrides: Partial<ViewProps> = {}): string {
  return renderToStaticMarkup(
    createElement(VisitPlannerView, {
      service: undefined,
      invalidService: false,
      preferences: emptyPreferences,
      onServiceChange: noop,
      onDayChange: noop,
      onPeriodChange: noop,
      onToggleChecked: noop,
      onReset: noop,
      ...overrides,
    }),
  );
}

function preferences(partial: Partial<PlannerPreferences>): PlannerPreferences {
  return { ...emptyPreferences, ...partial };
}

function inputTag(html: string, name: string, value: string): string {
  const tags = html.match(/<input [^>]*>/g) ?? [];
  const tag = tags.find(
    (candidate) => candidate.includes(`name="${name}"`) && candidate.includes(`value="${value}"`),
  );
  assert.ok(tag, `input ${name}=${value} not found`);
  return tag;
}

function summaryValues(html: string): Record<string, string> {
  const block = html.slice(html.indexOf("<dl>"), html.indexOf("</dl>"));
  const values: Record<string, string> = {};
  for (const match of block.matchAll(/<dt>([^<]+)<\/dt><dd>([^<]+)<\/dd>/g)) {
    values[match[1]] = match[2];
  }
  return values;
}

describe("ServiceDiscovery markup", () => {
  const html = renderToStaticMarkup(createElement(ServiceDiscovery));

  it("lists every service with its category, summary and duration", () => {
    for (const service of services) {
      assert.ok(html.includes(`<h3>${service.title}</h3>`), service.title);
      assert.ok(html.includes(service.summary), service.summary);
      assert.ok(html.includes(`${service.minutes} min`));
    }
  });

  it("links each card to the planner for that service", () => {
    const links = [...html.matchAll(/<a href="([^"]+)"[^>]*>Plan this visit<\/a>/g)].map(
      (match) => match[1],
    );
    assert.deepEqual(
      links,
      services.map((service) => buildPlanHref(service.id)),
    );
    assert.deepEqual(links, [
      "/?service=eye-exam#visit",
      "/?service=frame-fitting#visit",
      "/?service=lens-consultation#visit",
    ]);
  });

  it("announces the result count in a polite live region", () => {
    assert.match(html, /<p class="count" aria-live="polite">3 services found<\/p>/);
  });

  it("starts with the All filter pressed and Featured sort selected", () => {
    assert.match(html, /aria-pressed="true">All<\/button>/);
    assert.match(html, /aria-pressed="false">Examination<\/button>/);
    assert.match(html, /aria-pressed="false">Eyewear<\/button>/);
    assert.match(html, /<option value="featured" selected="">Featured<\/option>/);
  });

  it("labels the search box and the sort select", () => {
    assert.match(html, /<label class="label" for="([^"]+)">Search services<\/label><input id="\1"/);
    assert.match(html, /<label class="label" for="([^"]+)">Sort by<\/label><select id="\1"/);
  });

  it("offers an unchecked compare box per service and an empty compare hint", () => {
    for (const service of services) {
      assert.ok(html.includes(`<span>Compare ${service.title}</span>`), service.title);
    }
    assert.equal(html.match(/type="checkbox"/g)?.length, services.length);
    assert.equal(html.includes('checked=""'), false);
    assert.equal(html.includes("disabled"), false);
    assert.ok(html.includes("Compare services"));
    assert.ok(html.includes("up to two services"));
    assert.equal(html.includes("Clear comparison"), false);
  });

  it("shows no empty state while services match", () => {
    assert.equal(html.includes("Reset filters"), false);
    assert.equal(html.includes("No services found"), false);
  });
});

describe("VisitPlannerView markup", () => {
  it("states clearly that it is a planning tool and not an appointment", () => {
    const html = renderView();
    assert.ok(html.includes("This is a planning tool only. It is not a confirmed appointment."));
    assert.ok(html.includes("Sample studio only. No appointments are collected or confirmed."));
  });

  it("starts with no selections and defaults that match a server render", () => {
    const html = renderView();
    assert.ok(html.includes("Choose a service to see its details."));
    assert.ok(html.includes("Choose a day to see time windows."));
    assert.deepEqual(summaryValues(html), {
      Service: "Not chosen yet",
      "Preferred day": "Not chosen yet",
      "Time period": "Not chosen yet",
      Preparation: "0 of 3 ready",
    });
    assert.match(html, /<progress [^>]*value="0" max="3"/);
    assert.equal(html.includes('checked=""'), false);
    assert.equal(html.includes("We could not find that service"), false);
    assert.ok(html.includes("Reset plan"));
  });

  it("lists every service in the select and marks the chosen one", () => {
    const service = getService("frame-fitting");
    assert.ok(service);
    const html = renderView({ service });
    for (const item of services) {
      assert.ok(html.includes(`<option value="${item.id}"`), item.id);
    }
    assert.match(html, /<option value="frame-fitting" selected="">/);
    assert.ok(html.includes("<h3>Frame styling and fitting</h3>"));
    assert.ok(html.includes("30 min"));
    assert.equal(summaryValues(html).Service, "Frame styling and fitting");
    assert.equal(html.includes("Choose a service to see its details."), false);
  });

  it("shows a notice and no service for an invalid service id", () => {
    const html = renderView({ invalidService: true });
    assert.ok(html.includes("We could not find that service. Choose one from the list to continue."));
    assert.match(html, /<p id="visit-service-notice"[^>]*role="status"/);
    assert.match(html, /aria-describedby="visit-service-notice"/);
    assert.equal(summaryValues(html).Service, "Not chosen yet");
    assert.match(html, /<option value="" selected="">Choose a service<\/option>/);
  });

  it("disables the closed day and keeps open days selectable", () => {
    const html = renderView();
    assert.match(inputTag(html, "visit-day", "sunday"), /disabled=""/);
    assert.match(html, /<span>Sunday<\/span><span class="optionNote">Closed<\/span>/);
    for (const day of ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday"]) {
      assert.equal(inputTag(html, "visit-day", day).includes("disabled"), false, day);
    }
  });

  it("disables every time period until a day is chosen", () => {
    const html = renderView();
    for (const period of ["morning", "afternoon", "late-afternoon"]) {
      assert.match(inputTag(html, "visit-period", period), /disabled=""/, period);
    }
  });

  it("shows time windows for a weekday and enables all periods", () => {
    const html = renderView({ preferences: preferences({ day: "monday" }) });
    for (const period of ["morning", "afternoon", "late-afternoon"]) {
      assert.equal(inputTag(html, "visit-period", period).includes("disabled"), false, period);
    }
    assert.ok(html.includes("9:00 AM–12:00 PM"));
    assert.ok(html.includes("12:00 PM–4:00 PM"));
    assert.ok(html.includes("4:00 PM–6:00 PM"));
    assert.equal(html.includes("Choose a day to see time windows."), false);
  });

  it("makes late afternoon unavailable on Saturday and clips the other windows", () => {
    const html = renderView({ preferences: preferences({ day: "saturday" }) });
    assert.match(inputTag(html, "visit-period", "late-afternoon"), /disabled=""/);
    assert.ok(html.includes("Not available"));
    assert.ok(html.includes("10:00 AM–12:00 PM"));
    assert.ok(html.includes("12:00 PM–4:00 PM"));
  });

  it("reflects the chosen day, period and checklist in controls and summary", () => {
    const html = renderView({
      service: getService("eye-exam"),
      preferences: preferences({ day: "friday", period: "afternoon", checked: [0, 2] }),
    });

    assert.match(inputTag(html, "visit-day", "friday"), /checked=""/);
    assert.equal(inputTag(html, "visit-day", "monday").includes("checked"), false);
    assert.match(inputTag(html, "visit-period", "afternoon"), /checked=""/);
    assert.equal(html.match(/type="checkbox"[^>]*checked=""/g)?.length, 2);

    assert.deepEqual(summaryValues(html), {
      Service: "Comprehensive eye exam",
      "Preferred day": "Friday",
      "Time period": "Afternoon (12:00 PM–4:00 PM)",
      Preparation: "2 of 3 ready",
    });
  });

  it("renders the checklist items with progress that follows the selection", () => {
    const none = renderView();
    const all = renderView({ preferences: preferences({ checked: [0, 1, 2] }) });
    for (const item of preparationItems) {
      assert.ok(none.includes(item), item);
    }
    assert.match(none, /<progress [^>]*value="0" max="3"[^>]*aria-label="Preparation progress"/);
    assert.match(all, /<progress [^>]*value="3" max="3"/);
    assert.ok(all.includes("3 of 3 ready"));
  });

  it("reports the summary in a polite live region", () => {
    assert.match(renderView(), /<div class="summary" aria-live="polite"><h3 class="subheading">Visit summary<\/h3>/);
  });
});
