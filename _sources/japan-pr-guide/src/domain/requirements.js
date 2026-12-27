// Conditions for permanent residence through HSP points, from the guideline revised on 1 October 2026 and the
// immigration agency's self-check sheet. The revision applies by filing date, from 1 April 2027 (guideline, part 6). A status never predicts approval, and the household-income
// and pension levels are never judged because immigration does not publish them.
export const EMPTY_FACTS = { duties: "", record: "", holder: "", notices: "", household: "", assets: "", children: "", absence: "", card: "", held: "", first: "" };

export const APRIL_2027 = "2027-04-01";
export const RULES_CHECKED = "2026-12-27";
// Items that count only for applications filed from April 2027.
const NEW_ITEMS = ["pension", "japanese", "knowledge", "children", "absence"];

const yesNo = (answer) => ({ yes: "ok", no: "missing" })[answer] ?? "unanswered";

/** A 3-year card stops being enough for filings from April 2027, except for a narrow transition. */
function card({ card: period, held, first }, filing) {
  if (period === "5") return { status: "ok" };
  if (period === "short") return { status: "missing" };
  if (period !== "3") return { status: "unanswered" };
  if (filing < APRIL_2027) return { status: "ok" };
  if (held === "no" || first === "no") return { status: "missing" };
  if (held !== "yes" || first !== "yes") return { status: "unanswered" };
  return { status: "self", note: "beforeExpiry" };
}

export function requirementsFor({ filing, points, way, facts }) {
  const early = filing < APRIL_2027;
  const results = {
    points: { status: points },
    duties: { status: yesNo(facts.duties), note: way === 1 ? "duties1" : "duties3" },
    record: { status: { no: "ok", yes: "missing" }[facts.record] ?? "unanswered" },
    notices: { status: yesNo(facts.notices) },
    // The guideline names filings from April 2027 and those pending on 1 October 2026, and is silent on the months between.
    household: { status: "self", note: early ? "incomeGap" : null },
    pension: { status: "self", note: { yes: "assets", no: "noAssets" }[facts.assets] },
    // HSP-route applicants and their families are left out of the B1 requirement (guideline, part 2, 5 (8)).
    japanese: { status: "exempt" },
    knowledge: { status: "self" },
    children: { status: { none: "na", enrolled: "ok", notEnrolled: "missing" }[facts.children] ?? "unanswered" },
    absence: { status: { no: "ok", yes: "self" }[facts.absence] ?? "unanswered" },
    card: card(facts, filing),
  };
  return Object.entries(results).map(([id, result]) => {
    const isNew = NEW_ITEMS.includes(id);
    return { id, from: isNew ? APRIL_2027 : null, note: result.note ?? null, status: isNew && early ? "later" : result.status };
  });
}

/** The same answers on either side of the change, for the items whose status differs. */
export function compareFiling(input) {
  const before = requirementsFor({ ...input, filing: "2027-03-31" });
  const after = requirementsFor({ ...input, filing: APRIL_2027 });
  return before.map(({ id, status }, index) => ({ id, before: status, after: after[index].status })).filter((row) => row.before !== row.after);
}
