import en from "./en";
import vi from "./vi";
import zh from "./zh";

export const LANGUAGES = [
  { code: "vi", label: "Tiếng Việt", copy: vi, htmlLang: "vi" },
  { code: "en", label: "English", copy: en, htmlLang: "en" },
  { code: "zh", label: "中文", copy: zh, htmlLang: "zh-Hans" },
];

const known = (code) => LANGUAGES.some((language) => language.code === code);
export const languageOf = (code) => LANGUAGES.find((language) => language.code === code) || LANGUAGES[1];

/** ?lang= wins, then the first device language we support, then English. */
export function detectLanguage(search = "", preferred = []) {
  const asked = new URLSearchParams(search).get("lang")?.toLowerCase().split("-")[0];
  if (known(asked)) return asked;
  return preferred.map((tag) => tag.toLowerCase().split("-")[0]).find(known) || "en";
}
