import { describe, expect, test } from "vitest";
import { questionsFor } from "../domain/answers";
import { NEEDS, papersFor, remindersFor } from "../domain/papers";
import { agePoints, degreePoints, experiencePoints, incomePoints, specialAdditionPoints } from "../domain/scoring";
import { NOTICES } from "../domain/policy";
import { detectLanguage, LANGUAGES, languageOf } from "./index";

// Same keys, same kind of value, same number of arguments, same list lengths in every language.
function shape(value) {
  if (typeof value === "function") return `function/${value.length}`;
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === "object") return Object.fromEntries(Object.keys(value).sort().map((key) => [key, shape(value[key])]));
  return typeof value;
}
const empty = (value, path = "") => {
  if (typeof value === "string") return value.trim() ? [] : [path];
  if (value && typeof value === "object") return Object.entries(value).flatMap(([key, child]) => empty(child, `${path}.${key}`));
  return [];
};

// The guide states these numbers in words; a change to the point tables must be written there too.
test("the written answers match the point tables", () => {
  expect(["doctor", "master", "bachelor"].map((degree) => degreePoints("b", degree))).toEqual([30, 20, 10]);
  expect([3, 10].map((years) => experiencePoints("b", years))).toEqual([5, 20]);
  expect([29, 34, 39].map((age) => agePoints("b", age))).toEqual([15, 10, 5]);
  expect(incomePoints("b", 10, 45)).toBe(40);
  expect([{ japanese: "n1" }, { japanese: "n2" }, { japanUniversity: true }, { innovativeAsiaManual: true }].map((input) => specialAdditionPoints(input).points)).toEqual([15, 10, 10, 10]);
});

describe("interface languages", () => {
  const base = languageOf("vi").copy;
  test.each(LANGUAGES.map(({ code, copy }) => [code, copy]))("%s has every text the others have", (_, copy) => {
    expect(shape(copy)).toEqual(shape(base));
    // Only hints and document notes may be blank, and in every language alike.
    expect(empty(copy)).toEqual(empty(base));
    expect(empty(copy).every((path) => /\.hint$|^\.papers\.\w+\.1$/.test(path))).toBe(true);
  });

  test.each(LANGUAGES.map(({ code, copy }) => [code, copy]))("%s covers every question, document and notice", (_, copy) => {
    for (const activity of "abc") for (const { id, options } of questionsFor(activity)) {
      const labels = id === "income" && activity === "c" ? copy.incomeC : copy.q[id].o;
      for (const option of options) expect(labels[option]?.[0], `${id} ${option}`).toBeTruthy();
    }
    const claims = Object.keys(copy.proofs);
    for (const goal of ["k1", "k2", "pr"]) for (const way of [1, 3]) for (const abroad of [true, false]) for (const holder of [true, false]) {
      for (const { place, items } of papersFor({ goal, way, abroad, claims, holder })) {
        expect(copy.places[place]).toBeTruthy();
        for (const { id } of items) if (!id.startsWith("proof:") && !["pointsNow", "pointsPast"].includes(id)) expect(copy.papers[id]?.[0], id).toBeTruthy();
      }
      for (const filing of ["2027-03-31", "2027-04-01"]) for (const id of remindersFor({ goal, abroad, filing })) expect(copy.reminders[id], id).toBeTruthy();
      for (const id of NEEDS[goal]) expect(copy.needs[id], id).toBeTruthy();
    }
    for (const { id } of NOTICES) expect(copy.news[id], id).toHaveLength(3);
  });

  test("picks the language from the address, then the device, then English", () => {
    expect(detectLanguage("?lang=zh", ["vi"])).toBe("zh");
    expect(detectLanguage("", ["ja", "vi-VN", "en"])).toBe("vi");
    expect(detectLanguage("", ["zh-TW"])).toBe("zh");
    expect(detectLanguage("?lang=xx", ["ja"])).toBe("en");
    expect(detectLanguage("?lang=en", ["en"], "/japan-pr-guide/vi/")).toBe("vi");
    expect(detectLanguage("", ["zh"], "/japan-pr-guide/")).toBe("zh");
  });
});
