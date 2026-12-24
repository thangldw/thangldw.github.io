import { historicalReferenceForRoute } from "./historical";
import { nextThresholdProgress } from "./scoring";

export const GOALS = ["k1", "k2", "pr"];
export const thresholdFor = (way) => (way === 1 ? 80 : 70);

/** kind: stop (below minimum remuneration), short (below 70), ok (Kodo 1/2), pr1, pr3. */
export function verdictFor(goal, result) {
  if (result.hardStops.length) return { kind: "stop", need: 0, target: null };
  if (result.score < 70) return { kind: "short", need: 70 - result.score, target: 70 };
  if (goal !== "pr") return { kind: "ok", need: 0, target: null };
  const { pointsNeeded, target } = nextThresholdProgress(result);
  return result.score >= 80 ? { kind: "pr1", need: 0, target: null } : { kind: "pr3", need: pointsNeeded, target };
}

/** The one-year route is only open at 80+; the user may still pick three years. */
export const resolveWay = (result, chosen) => (result.score >= 80 && !result.hardStops.length ? chosen || 1 : 3);
export const referenceFor = (way, filing) => historicalReferenceForRoute(way === 1 ? "hsp80" : "hsp70", filing);

/** state: incomplete, met, tryThree (missed 80 a year ago, three-year route still possible), missed. */
export function pastCheck(way, pastResult, missing) {
  if (missing.length) return "incomplete";
  if (!pastResult.hardStops.length && pastResult.score >= thresholdFor(way)) return "met";
  return way === 1 ? "tryThree" : "missed";
}
