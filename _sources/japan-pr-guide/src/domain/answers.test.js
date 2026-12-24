import { describe, expect, test } from "vitest";
import { choose, chooseUniversity, claimedFactors, emptyAnswers, isPicked, pastAnswers, pastMissing, pastOverride, pointsOf, questionsFor, sampleAnswers, scoreOf } from "./answers";

const question = (answers, id) => questionsFor(answers.activity).find((item) => item.id === id);
const pick = (answers, id, option) => choose(answers, question(answers, id), option);

describe("answers", () => {
  test("starts empty at 0 points and the sample is the 75-point technical profile", () => {
    expect(scoreOf(emptyAnswers()).score).toBe(0);
    expect(scoreOf(sampleAnswers()).score).toBe(75);
  });

  test("rows always add up to the score, for random answers in every activity", () => {
    let seed = 7;
    const random = (n) => { seed = (seed * 16807) % 2147483647; return seed % n; };
    for (let run = 0; run < 1500; run += 1) {
      let answers = pick(emptyAnswers(), "activity", "abc"[run % 3]);
      for (const { id } of questionsFor(answers.activity).slice(1)) {
        for (let k = question(answers, id).many ? random(4) : 1; k > 0; k -= 1) {
          const { options } = question(answers, id);
          answers = pick(answers, id, options[random(options.length)]);
        }
      }
      const result = scoreOf(answers);
      expect(questionsFor(answers.activity).reduce((sum, item) => sum + pointsOf(item, result), 0)).toBe(result.score);
    }
  });

  test("changing activity drops answers the new one does not offer and asks for salary again", () => {
    let answers = pick(pick(sampleAnswers(), "degree", "mbaMot"), "feat", "qualificationCount:2");
    answers = pick(answers, "activity", "a");
    expect(answers.factors).toMatchObject({ degree: "master", qualificationCount: 0, income: 0 });
    expect(answers.seen).not.toContain("income");
  });

  test("the small-company option includes the support it depends on", () => {
    const answers = pick(emptyAnswers(), "firm", "innovationSme");
    expect(scoreOf(answers).score).toBe(20);
    expect(isPicked(answers, question(answers, "firm"), "innovationSupport")).toBe(false);
    expect(claimedFactors(answers)).toEqual(["innovationSupport", "innovationSme"]);
    expect(scoreOf(pick(answers, "firm", "innovationSme")).score).toBe(0);
  });

  test("choosing and clearing a university adds and removes its 10 points", () => {
    const answers = chooseUniversity(emptyAnswers(), "Vietnam-Japan University");
    expect(scoreOf(answers).score).toBe(10);
    expect(scoreOf(chooseUniversity(answers, "")).score).toBe(0);
  });

  test("the past asks age, experience and salary again and follows later edits to the rest", () => {
    const today = sampleAnswers();
    let past = pastAnswers(today);
    expect(pastMissing(past)).toEqual(["age", "experience", "income"]);
    past = pick(pick(pick(past, "age", 29), "experience", 3), "income", 6.5);
    const override = pastOverride(today, past);
    expect(pastMissing(pastAnswers(today, override))).toEqual([]);
    expect(scoreOf(pastAnswers(today, override)).score).toBe(70);
    expect(scoreOf(pastAnswers(pick(today, "japanese", "n1"), override)).score).toBe(85);
  });

  test("a business manager is not asked for age in the past", () => {
    expect(pastMissing(pastAnswers(pick(emptyAnswers(), "activity", "c")))).toEqual(["experience", "income"]);
  });
});
