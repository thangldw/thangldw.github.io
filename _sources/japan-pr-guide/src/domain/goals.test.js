import { describe, expect, test } from "vitest";
import { pastCheck, referenceFor, resolveWay, verdictFor } from "./goals";
import { papersFor, remindersFor } from "./papers";

const result = (score, hardStops = []) => ({ score, hardStops, route: hardStops.length || score < 70 ? "none" : score >= 80 ? "hsp80" : "hsp70" });
const ids = (options) => papersFor({ way: 3, abroad: false, claims: [], ...options }).flatMap(({ items }) => items.map(({ id }) => id));

describe("purpose-specific results", () => {
  test("Kodo 1 and 2 need 70 points; permanent residence splits at 80", () => {
    expect(["k1", "k2", "pr"].map((goal) => verdictFor(goal, result(69)).kind)).toEqual(["short", "short", "short"]);
    expect(["k1", "k2", "pr"].map((goal) => verdictFor(goal, result(70)).kind)).toEqual(["ok", "ok", "pr3"]);
    expect(["k1", "k2", "pr"].map((goal) => verdictFor(goal, result(80)).kind)).toEqual(["ok", "ok", "pr1"]);
    expect(verdictFor("pr", result(75))).toMatchObject({ need: 5, target: 80 });
    expect(verdictFor("k1", result(120, ["incomeStop"])).kind).toBe("stop");
  });

  test("80 points now but not a year ago leads to the three-year route instead of a dead end", () => {
    expect(resolveWay(result(85), null)).toBe(1);
    expect(pastCheck(1, result(75), [])).toBe("tryThree");
    expect(resolveWay(result(85), 3)).toBe(3);
    expect(pastCheck(3, result(75), [])).toBe("met");
    expect(pastCheck(3, result(65), [])).toBe("missed");
    expect(pastCheck(1, result(90), ["age"])).toBe("incomplete");
    expect(pastCheck(3, result(90, ["incomeStop"]), [])).toBe("missed");
    expect(resolveWay(result(75), 1)).toBe(3);
  });

  test("reference dates follow the filing date, including leap days", () => {
    expect(referenceFor(3, "2028-02-29").date).toBe("2025-02-28");
    expect(referenceFor(1, "2027-04-01").date).toBe("2026-04-01");
  });

  test("each purpose has its own documents", () => {
    expect(ids({ goal: "k1" })).toEqual(["change", "photo", "identity", "contract", "company", "pointsNow"]);
    expect(ids({ goal: "k1", abroad: true })).toEqual(["coe", "photo", "passport", "contract", "company", "pointsNow"]);
    expect(ids({ goal: "k2" })).toEqual(expect.arrayContaining(["change", "tax5", "nationalTax", "pension2"]));
    expect(ids({ goal: "pr", way: 1 })).toEqual(expect.arrayContaining(["understanding", "tax1", "nationalPension1", "pointsPast"]));
    expect(ids({ goal: "pr", way: 3 })).toEqual(expect.arrayContaining(["guarantor", "tax3", "nationalPension2", "nationalTax"]));
    expect(ids({ goal: "k1", claims: ["degree"] })).toContain("proof:degree");
  });

  test("the three-year card reminder changes on 1 April 2027", () => {
    expect(remindersFor({ goal: "pr", filing: "2027-03-31" })).toContain("threeYearBefore");
    expect(remindersFor({ goal: "pr", filing: "2027-04-01" })).toContain("threeYearAfter");
  });
});
