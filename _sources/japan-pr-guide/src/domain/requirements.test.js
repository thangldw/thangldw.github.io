import { describe, expect, test } from "vitest";
import { EMPTY_FACTS, requirementsFor } from "./requirements";

const status = (input = {}, facts = {}) => Object.fromEntries(requirementsFor({
  filing: "2027-04-01", points: "ok", japanese: "0", ...input, facts: { ...EMPTY_FACTS, ...facts },
}).map((item) => [item.id, item.status]));

describe("permanent residence requirements", () => {
  test("unanswered is never reported as missing", () => {
    expect(status({ points: "unanswered" })).toEqual({
      points: "unanswered", duties: "unanswered", notices: "unanswered", household: "self", pension: "self",
      japanese: "exempt", knowledge: "self", children: "unanswered", absence: "unanswered", card: "unanswered",
    });
  });

  test("turns answers into statuses", () => {
    expect(status({}, { duties: "yes", notices: "no", children: "enrolled", absence: "no", card: "5" }))
      .toMatchObject({ duties: "ok", notices: "missing", children: "ok", absence: "ok", card: "ok" });
    expect(status({ points: "missing" }, { children: "notEnrolled", absence: "yes", card: "short" }))
      .toMatchObject({ points: "missing", children: "missing", absence: "self", card: "missing" });
    expect(status({}, { children: "none" }).children).toBe("na");
  });

  test("a 3-year card is enough before April 2027 and conditional from then", () => {
    expect(status({ filing: "2027-03-31" }, { card: "3" }).card).toBe("ok");
    expect(status({}, { card: "3" }).card).toBe("unanswered");
    expect(status({}, { card: "3", held: "yes", first: "yes" }).card).toBe("self");
    expect(status({}, { card: "3", held: "no" }).card).toBe("missing");
    expect(status({}, { card: "3", held: "yes", first: "no" }).card).toBe("missing");
  });

  test("never judges the unpublished thresholds", () => {
    expect(status({}, { household: "4", assets: "yes" })).toMatchObject({ household: "self", pension: "self" });
  });

  test("marks rules that start in April 2027 for every filing date; income already applies", () => {
    const items = requirementsFor({ filing: "2027-01-15", points: "ok", japanese: "n2", facts: EMPTY_FACTS });
    expect(items.filter((item) => item.from).map((item) => item.id)).toEqual(["pension", "japanese", "knowledge", "children", "absence"]);
    expect(items.find((item) => item.id === "japanese").note).toBe("hasCert");
    expect(items.every((item) => item.source && item.checked)).toBe(true);
  });
});
