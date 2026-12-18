import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { getService, services } from "../lib/catalog.ts";
import {
  PLAN_ANCHOR,
  SERVICE_PARAM,
  buildPlanHref,
  parseServiceParam,
  withServiceParam,
} from "../lib/plan-link.ts";

describe("constants", () => {
  it("exposes the query parameter name and anchor", () => {
    assert.equal(SERVICE_PARAM, "service");
    assert.equal(PLAN_ANCHOR, "visit");
  });
});

describe("parseServiceParam", () => {
  it("returns the matching service for every catalog id", () => {
    for (const service of services) {
      const result = parseServiceParam(service.id);
      assert.deepEqual(result, { status: "valid", service });
    }
  });

  it("returns the same service object the catalog holds", () => {
    const result = parseServiceParam("eye-exam");
    assert.equal(result.status, "valid");
    if (result.status === "valid") {
      assert.equal(result.service, getService("eye-exam"));
    }
  });

  it("returns none for undefined, null, empty string and empty array", () => {
    assert.deepEqual(parseServiceParam(undefined), { status: "none" });
    assert.deepEqual(parseServiceParam(null), { status: "none" });
    assert.deepEqual(parseServiceParam(""), { status: "none" });
    assert.deepEqual(parseServiceParam([]), { status: "none" });
  });

  it("returns none when the first array element is empty", () => {
    assert.deepEqual(parseServiceParam([""]), { status: "none" });
    assert.deepEqual(parseServiceParam(["", "eye-exam"]), { status: "none" });
  });

  it("uses the first element of an array", () => {
    assert.deepEqual(parseServiceParam(["frame-fitting", "eye-exam"]), {
      status: "valid",
      service: getService("frame-fitting"),
    });
    assert.deepEqual(parseServiceParam(["nope", "eye-exam"]), { status: "invalid" });
  });

  it("returns invalid for unknown ids", () => {
    assert.deepEqual(parseServiceParam("nope"), { status: "invalid" });
    assert.deepEqual(parseServiceParam("eye-exam-2"), { status: "invalid" });
  });

  it("requires an exact match (no case folding or trimming)", () => {
    assert.deepEqual(parseServiceParam("EYE-EXAM"), { status: "invalid" });
    assert.deepEqual(parseServiceParam("Eye-Exam"), { status: "invalid" });
    assert.deepEqual(parseServiceParam(" eye-exam"), { status: "invalid" });
    assert.deepEqual(parseServiceParam("eye-exam "), { status: "invalid" });
    assert.deepEqual(parseServiceParam(" "), { status: "invalid" });
  });

  it("returns invalid for hostile and special characters without throwing", () => {
    const hostile = [
      "<script>alert(1)</script>",
      "../",
      "../../etc/passwd",
      "eye-exam&service=frame-fitting",
      "eye%2Dexam",
      "eye-exam#visit",
      "%",
      "\u0000",
      "\ud800",
      "toString",
      "__proto__",
      "constructor",
    ];
    for (const value of hostile) {
      assert.deepEqual(parseServiceParam(value), { status: "invalid" }, value);
    }
  });

  it("does not throw on unexpected runtime input", () => {
    const unexpected = [42, {}, true, [null], [undefined], [[]], Symbol("x")] as unknown[];
    for (const value of unexpected) {
      assert.doesNotThrow(() => parseServiceParam(value as string));
    }
  });
});

describe("buildPlanHref", () => {
  it("builds the planner link with the anchor", () => {
    assert.equal(buildPlanHref("eye-exam"), "/?service=eye-exam#visit");
    assert.equal(buildPlanHref("lens-consultation"), "/?service=lens-consultation#visit");
  });

  it("encodes special characters in the id", () => {
    assert.equal(buildPlanHref("a b"), "/?service=a%20b#visit");
    assert.equal(buildPlanHref("a&b=c"), "/?service=a%26b%3Dc#visit");
    assert.equal(buildPlanHref("../x"), "/?service=..%2Fx#visit");
    assert.equal(
      buildPlanHref("<script>"),
      `/?service=${encodeURIComponent("<script>")}#visit`,
    );
    assert.ok(!buildPlanHref("a#b").slice(0, -"#visit".length).includes("#"));
  });

  it("round trips every catalog id through parseServiceParam", () => {
    for (const service of services) {
      const href = buildPlanHref(service.id);
      const url = new URL(href, "https://example.test");
      assert.equal(url.pathname, "/");
      assert.equal(url.hash, `#${PLAN_ANCHOR}`);
      const result = parseServiceParam(url.searchParams.get(SERVICE_PARAM));
      assert.deepEqual(result, { status: "valid", service });
    }
  });

  it("round trips an unknown encoded id as invalid", () => {
    const url = new URL(buildPlanHref("../x&y"), "https://example.test");
    assert.equal(url.searchParams.get(SERVICE_PARAM), "../x&y");
    assert.deepEqual(parseServiceParam(url.searchParams.get(SERVICE_PARAM)), {
      status: "invalid",
    });
  });
});

describe("withServiceParam", () => {
  it("adds the service to empty params", () => {
    assert.equal(withServiceParam(new URLSearchParams(), "eye-exam"), "service=eye-exam");
  });

  it("replaces an existing service", () => {
    assert.equal(
      withServiceParam(new URLSearchParams("service=eye-exam"), "frame-fitting"),
      "service=frame-fitting",
    );
  });

  it("replaces every duplicate service with a single value", () => {
    assert.equal(
      withServiceParam(new URLSearchParams("service=a&service=b"), "eye-exam"),
      "service=eye-exam",
    );
  });

  it("removes the service for null and returns empty when nothing remains", () => {
    assert.equal(withServiceParam(new URLSearchParams("service=eye-exam"), null), "");
    assert.equal(withServiceParam(new URLSearchParams(), null), "");
    assert.equal(withServiceParam(new URLSearchParams("service=a&service=b"), null), "");
  });

  it("preserves other params when setting, replacing and removing", () => {
    assert.equal(withServiceParam(new URLSearchParams("a=1&b=2"), "eye-exam"), "a=1&b=2&service=eye-exam");
    assert.equal(
      withServiceParam(new URLSearchParams("a=1&service=eye-exam&b=2"), "frame-fitting"),
      "a=1&service=frame-fitting&b=2",
    );
    assert.equal(withServiceParam(new URLSearchParams("a=1&service=eye-exam&b=2"), null), "a=1&b=2");
  });

  it("never returns a leading question mark", () => {
    assert.ok(!withServiceParam(new URLSearchParams("a=1"), "eye-exam").startsWith("?"));
    assert.ok(!withServiceParam(new URLSearchParams("?a=1"), null).startsWith("?"));
    assert.equal(withServiceParam(new URLSearchParams("a=1"), null), "a=1");
  });

  it("encodes special characters in the id", () => {
    const query = withServiceParam(new URLSearchParams(), "a&b=c d");
    assert.equal(new URLSearchParams(query).get("service"), "a&b=c d");
    assert.ok(!query.includes(" "));
    assert.equal(query.split("&").length, 1);
  });

  it("accepts any object with toString, such as a plain string wrapper", () => {
    assert.equal(withServiceParam({ toString: () => "a=1&service=x" }, "eye-exam"), "a=1&service=eye-exam");
    assert.equal(withServiceParam({ toString: () => "" }, null), "");
  });

  it("does not mutate the input", () => {
    const params = new URLSearchParams("service=eye-exam&a=1");
    withServiceParam(params, "frame-fitting");
    withServiceParam(params, null);
    assert.equal(params.toString(), "service=eye-exam&a=1");
  });

  it("round trips through parseServiceParam", () => {
    const query = withServiceParam(new URLSearchParams("a=1"), "lens-consultation");
    const result = parseServiceParam(new URLSearchParams(query).get(SERVICE_PARAM));
    assert.deepEqual(result, { status: "valid", service: getService("lens-consultation") });
    const removed = withServiceParam(new URLSearchParams(query), null);
    assert.deepEqual(parseServiceParam(new URLSearchParams(removed).get(SERVICE_PARAM)), {
      status: "none",
    });
  });
});
