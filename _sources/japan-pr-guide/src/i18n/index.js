import en from "./en";
import vi from "./vi";
import zh from "./zh";

export const LANGUAGES = [
  { code: "vi", label: "Tiếng Việt", copy: vi, htmlLang: "vi", path: "vi/" },
  { code: "en", label: "English", copy: en, htmlLang: "en", path: "" },
  { code: "zh", label: "中文", copy: zh, htmlLang: "zh-Hans", path: "zh/" },
];

const known = (code) => LANGUAGES.some((language) => language.code === code);
export const languageOf = (code) => LANGUAGES.find((language) => language.code === code) || LANGUAGES[1];

export const BASE = "/japan-pr-guide/";
/** Every language has its own page, so search engines can list each one. */
export const addressOf = (code) => BASE + languageOf(code).path;

/** A language page wins, then ?lang=, then the first device language we support, then English. */
export function detectLanguage(search = "", preferred = [], pathname = "") {
  const page = LANGUAGES.find(({ path }) => path && pathname.startsWith(BASE + path));
  if (page) return page.code;
  const asked = new URLSearchParams(search).get("lang")?.toLowerCase().split("-")[0];
  if (known(asked)) return asked;
  return preferred.map((tag) => tag.toLowerCase().split("-")[0]).find(known) || "en";
}
