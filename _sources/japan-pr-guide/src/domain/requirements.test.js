import { describe, expect, test } from "vitest";
import { papersFor } from "./papers";
import { compareFiling, EMPTY_FACTS, requirementsFor } from "./requirements";

const items = (input = {}, facts = {}) => requirementsFor({ filing: "2027-04-01", points: "ok", way: 3, ...input, facts: { ...EMPTY_FACTS, ...facts } });
const status = (input, facts) => Object.fromEntries(items(input, facts).map((item) => [item.id, item.status]));
const note = (id, input, facts) => items(input, facts).find((item) => item.id === id).note;

describe("permanent residence requirements", () => {
  test("unanswered is never reported as missing", () => {
    expect(status({ points: "unanswered" })).toEqual({
      points: "unanswered", duties: "unanswered", record: "unanswered", notices: "unanswered", household: "self", pension: "self",
      japanese: "exempt", knowledge: "self", children: "unanswered", absence: "unanswered", card: "unanswered",
    });
  });

  test("turns answers into statuses", () => {
    expect(status({}, { duties: "yes", record: "no", notices: "no", children: "enrolled", absence: "no", card: "5" }))
      .toMatchObject({ duties: "ok", record: "ok", notices: "missing", children: "ok", absence: "ok", card: "ok" });
    expect(status({ points: "missing" }, { record: "yes", children: "notEnrolled", absence: "yes", card: "short" }))
      .toMatchObject({ points: "missing", record: "missing", children: "missing", absence: "self", card: "missing" });
    expect(status({}, { children: "none" }).children).toBe("na");
  });

  test("a 3-year card is enough by 31 March 2027 and conditional from 1 April", () => {
    expect(status({ filing: "2027-03-31" }, { card: "3" }).card).toBe("ok");
    expect(status({}, { card: "3" }).card).toBe("unanswered");
    expect(status({}, { card: "3", held: "yes", first: "yes" }).card).toBe("self");
    expect(status({}, { card: "3", held: "no" }).card).toBe("missing");
    expect(status({}, { card: "3", held: "yes", first: "no" }).card).toBe("missing");
  });

  test("the revision goes by filing date; income is judged by the reader on every date", () => {
    const early = status({ filing: "2027-03-31" }, { children: "notEnrolled", absence: "yes" });
    for (const id of ["pension", "japanese", "knowledge", "children", "absence"]) expect(early[id], id).toBe("later");
    expect(early.household).toBe("self");
    expect(note("household", { filing: "2027-03-31" })).toBe("incomeGap");
    expect(note("household")).toBe(null);
  });

  test("never judges the unpublished levels", () => {
    expect(status({}, { household: "4", assets: "yes" })).toMatchObject({ household: "self", pension: "self" });
  });

  test("asks for the period of the chosen route", () => {
    expect(note("duties", { way: 1 })).toBe("duties1");
    expect(note("duties", { way: 3 })).toBe("duties3");
  });

  test("compares both sides of the change", () => {
    const changes = compareFiling({ points: "ok", way: 3, facts: { ...EMPTY_FACTS, card: "3", held: "no" } });
    expect(changes.map(({ id }) => id)).toEqual(["pension", "japanese", "knowledge", "children", "absence", "card"]);
    expect(changes.at(-1)).toEqual({ id: "card", before: "ok", after: "missing" });
  });
});

describe("points papers follow the official table", () => {
  const points = (way, holder) => papersFor({ goal: "pr", way, abroad: false, claims: [], holder }).at(-1).items.map(({ id }) => id);
  test("past points are only for people who do not hold HSP status", () => {
    expect(points(1, false)).toEqual(["pointsNow", "pointsPast"]);
    expect(points(3, false)).toEqual(["pointsNow", "pointsPast"]);
    expect(points(1, true)).toEqual(["pointsNow", "pointsNotice"]);
    expect(points(3, true)).toEqual(["pointsNow"]);
  });
});
