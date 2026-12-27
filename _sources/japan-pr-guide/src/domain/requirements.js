// Conditions for permanent residence beyond points. A status never predicts approval, and the household-income
// and pension levels are never judged because immigration does not publish them.
export const EMPTY_FACTS = { duties: "", notices: "", household: "", assets: "", children: "", absence: "", card: "", held: "", first: "" };

const APRIL_2027 = "2027-04-01";
// `checked` is the date the rule was last compared with its source; `from` marks rules that start in April 2027.
const RULES = {
  points: { source: "guideline", checked: "2026-11-12" },
  duties: { source: "guideline", checked: "2026-11-12" },
  notices: { source: "guideline", checked: "2026-11-12" },
  household: { source: "comments", checked: "2026-12-27" },
  pension: { source: "comments", checked: "2026-12-27", from: APRIL_2027 },
  japanese: { source: "comments", checked: "2026-12-27", from: APRIL_2027 },
  knowledge: { source: "comments", checked: "2026-12-27", from: APRIL_2027 },
  children: { source: "comments", checked: "2026-12-27", from: APRIL_2027 },
  absence: { source: "comments", checked: "2026-12-27", from: APRIL_2027 },
  card: { source: "guideline", checked: "2026-11-12" },
};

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

export function requirementsFor({ filing, points, japanese, facts }) {
  const results = {
    points: { status: points },
    duties: { status: yesNo(facts.duties) },
    notices: { status: yesNo(facts.notices) },
    household: { status: "self" },
    pension: { status: "self", note: facts.assets === "yes" ? "assets" : facts.assets === "no" ? "noAssets" : null },
    japanese: { status: "exempt", note: japanese === "n1" || japanese === "n2" ? "hasCert" : "noCert" },
    knowledge: { status: "self" },
    children: { status: { none: "na", enrolled: "ok", notEnrolled: "missing" }[facts.children] ?? "unanswered" },
    absence: { status: { no: "ok", yes: "self" }[facts.absence] ?? "unanswered" },
    card: card(facts, filing),
  };
  return Object.entries(RULES).map(([id, rule]) => ({ id, from: null, note: null, ...rule, ...results[id] }));
}
