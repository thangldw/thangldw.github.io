import { calculateScore, toScoringInput } from "./scoring";

// Unanswered factors score nothing. `seen` separates "not answered" from "answered: none".
export const BLANK = {
  degree: "none", experience: 0, age: 99, income: 0, position: 0, multipleDegrees: false, researchCount: 0,
  qualificationCount: 0, japanese: "0", japanUniversity: false, foreignJapaneseMajor: false, universityBonus: 0,
  innovativeAsiaManual: false, innovativeAsiaUniversity: "", innovationSupport: false, innovationSme: false,
  localSupport: false, smeResearch: false, foreignAward: false, advancedProject: false, jicaTraining: "none",
  assetManagement: false, investment: false,
};

// Each option is [value, activities]. In `many` questions the value is "factor" or "factor:value".
// Labels live in src/i18n, keyed by the same ids and values.
const QUESTIONS = [
  { id: "activity", options: [["b"], ["a"], ["c"]] },
  { id: "degree", options: [["bachelor"], ["master"], ["mbaMot", "bc"], ["doctor"], ["none"]] },
  { id: "experience", options: [[0], [3], [5], [7], [10]] },
  { id: "age", activities: "ab", options: [[29], [32], [37], [45]] },
  { id: "income", options: [[2.9], [3.5, "ab"], [4.5, "ab"], [5.5], [6.5, "ab"], [7.5, "ab"], [8.5, "ab"], [9.5, "ab"], [10], [15, "c"], [20, "c"], [25, "c"], [30, "c"]] },
  { id: "position", activities: "c", options: [[0], [5], [10]] },
  { id: "japanese", options: [["0"], ["n2"], ["n1"]] },
  { id: "uni", many: true, options: [["japanUniversity"], ["innovativeAsiaManual"], ["universityBonus:10"], ["foreignJapaneseMajor"], ["jicaTraining:noUniversityClasses"], ["jicaTraining:usedUniversityClasses"]] },
  { id: "feat", many: true, options: [["qualificationCount:1", "b"], ["qualificationCount:2", "b"], ["multipleDegrees"], ["researchCount:1", "ab"], ["researchCount:2", "ab"], ["foreignAward"]] },
  { id: "firm", many: true, options: [["innovationSupport"], ["innovationSme"], ["smeResearch"], ["localSupport"], ["advancedProject"], ["assetManagement", "bc"], ["investment", "c"]] },
];

export function questionsFor(activity) {
  return QUESTIONS
    .filter((question) => !question.activities || question.activities.includes(activity))
    .map((question) => ({
      ...question,
      options: question.options.filter(([, only]) => !only || only.includes(activity)).map(([value]) => value),
    }));
}

export function splitOption(option) {
  const [key, value] = String(option).split(":");
  if (value === undefined) return [key, true];
  return [key, Number.isNaN(Number(value)) ? value : Number(value)];
}

export const emptyAnswers = () => ({ activity: "b", factors: { ...BLANK }, seen: [] });
export const sampleAnswers = () => ({
  activity: "b",
  factors: { ...BLANK, degree: "master", experience: 7, age: 32, income: 6.5, innovativeAsiaManual: true, innovativeAsiaUniversity: "Vietnam-Japan University" },
  seen: questionsFor("b").map(({ id }) => id),
});

export const scoreOf = ({ activity, factors }) => calculateScore(toScoringInput({ ...factors, activity }));

const holds = (factors, option) => {
  const [key, value] = splitOption(option);
  // The SME option already includes employer support, so only one of the two shows as chosen.
  return factors[key] === value && (key !== "innovationSupport" || !factors.innovationSme);
};

export function isPicked(answers, question, option) {
  if (question.id === "activity") return answers.seen.includes("activity") && answers.activity === option;
  if (question.many) return holds(answers.factors, option);
  return answers.seen.includes(question.id) && answers.factors[question.id] === option;
}

const withSeen = (seen, id) => (seen.includes(id) ? seen : [...seen, id]);

export function choose(answers, question, option) {
  const factors = { ...answers.factors };
  let { activity, seen } = answers;
  if (question.id === "activity") {
    if (activity !== option) {
      activity = option;
      // Drop answers that the new activity does not offer.
      if (option !== "b") factors.qualificationCount = 0;
      if (option === "c") factors.researchCount = 0;
      else { factors.position = 0; factors.investment = false; }
      if (option === "a") {
        factors.assetManagement = false;
        if (factors.degree === "mbaMot") factors.degree = "master";
      }
      // Remuneration bands differ between activities, so ask again.
      factors.income = 0;
      seen = seen.filter((id) => id !== "income");
    }
  } else if (question.many) {
    const [key, value] = splitOption(option);
    const on = !holds(factors, option);
    factors[key] = on ? value : BLANK[key];
    if (key === "innovationSme") factors.innovationSupport = on;
    if (key === "innovationSupport") factors.innovationSme = false;
  } else factors[question.id] = option;
  return { activity, factors, seen: withSeen(seen, question.id) };
}

export const markSeen = (answers, id) => ({ ...answers, seen: withSeen(answers.seen, id) });
export const chooseUniversity = (answers, name) => markSeen({
  ...answers,
  factors: { ...answers.factors, innovativeAsiaManual: Boolean(name), innovativeAsiaUniversity: name },
}, "uni");

const CLAIM = { innovativeAsiaManual: "innovativeAsia", qualificationCount: "qualification", researchCount: "research" };
const claimPoints = (result, key) => result.claims[CLAIM[key] ?? key] ?? 0;

/** Points a whole question earns now. Rows always add up to the score. */
export function pointsOf(question, result) {
  if (question.id === "activity") return 0;
  if (!question.many) return claimPoints(result, question.id);
  const keys = [...new Set(question.options.map((option) => splitOption(option)[0]))];
  return keys.reduce((sum, key) => sum + claimPoints(result, key), 0);
}

/** Factor ids whose claim earns points and therefore needs evidence. Age is covered by the passport. */
export function claimedFactors(answers, result = scoreOf(answers)) {
  return questionsFor(answers.activity).flatMap((question) => {
    if (question.id === "activity" || question.id === "age") return [];
    const keys = question.many ? [...new Set(question.options.map((option) => splitOption(option)[0]))] : [question.id];
    return keys.filter((key) => claimPoints(result, key) > 0);
  });
}

// What must be asked again for a past date; everything else starts from today's answer.
export const PAST_QUESTIONS = ["age", "experience", "income"];

export function pastAnswers(answers, override = { factors: {}, seen: [] }) {
  const reset = Object.fromEntries(PAST_QUESTIONS.map((id) => [id, BLANK[id]]));
  return {
    activity: answers.activity,
    factors: { ...answers.factors, ...reset, ...override.factors },
    seen: [...new Set([...answers.seen.filter((id) => !PAST_QUESTIONS.includes(id)), ...override.seen])],
  };
}

/** Keeps only what differs from today's answers, so later edits today still flow into the past. */
export function pastOverride(answers, past) {
  const base = pastAnswers(answers);
  return {
    factors: Object.fromEntries(Object.entries(past.factors).filter(([key, value]) => base.factors[key] !== value)),
    seen: past.seen,
  };
}

export const pastMissing = (past) => PAST_QUESTIONS.filter((id) => (
  !past.seen.includes(id) && questionsFor(past.activity).some((question) => question.id === id)
));
