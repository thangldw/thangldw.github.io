export const POLICY_REVIEWED = "2026-12-24";
export const POLICY_EFFECTIVE = "2027-04-01";
export const SOURCES = {
  guideline: "https://www.moj.go.jp/isa/10_00279.html",
  previous: "https://www.moj.go.jp/isa/applications/resources/nyukan_nyukan50.html",
  application: "https://www.moj.go.jp/isa/applications/procedures/16-4.html",
  hspStatus: "https://www.moj.go.jp/isa/applications/status/designatedactivities02_00004",
  comments: "https://public-comment.e-gov.go.jp/pcm/download?seqNo=0000321729",
  reducedFee: "https://www.moj.go.jp/isa/10_00273.html",
  hsp: "https://www.moj.go.jp/isa/applications/procedures/nyuukokukanri07_00131.html",
  minister: "https://www.moj.go.jp/hisho/kouhou/hisho08_01198.html",
  revocation: "https://www.moj.go.jp/isa/11_00118.html",
  police: "https://www.npa.go.jp/bureau/traffic/bicycle/info.html",
  licence: "https://www.npa.go.jp/bureau/traffic/keikaku/R8_keikaku.pdf",
  visa: "https://www.mofa.go.jp/j_info/visit/visa/procedure/pagewe_000001_00391.html",
  visaStatus: "https://www.mofa.go.jp/j_info/visit/visa/system/index.html",
};

export function isValidFilingDate(date) {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && date >= "2025-04-01" &&
    !Number.isNaN(Date.parse(`${date}T00:00:00Z`)) &&
    new Date(`${date}T00:00:00Z`).toISOString().slice(0, 10) === date;
}

export function policyForFiling(date) {
  if (!isValidFilingDate(date)) throw new Error("Invalid filing date");
  return {
    revisedGuideline: date >= POLICY_EFFECTIVE,
    standardFee: date >= "2026-10-01" ? 200000 : 10000,
    pendingIncomeReview: date >= "2026-04-01" && date < "2026-10-01",
    threeYearTreatment: date < POLICY_EFFECTIVE ? "accepted" : "conditional",
  };
}

// Reviewed notices, newest concerns first. `decided: false` marks reports that are not law.
// `checked` is the date the item was last compared with its source. Text lives in src/i18n under `news`.
export const NOTICES = [
  { id: "salary", goals: ["k1", "k2", "pr"], source: "minister", checked: "2026-12-24", decided: false },
  { id: "changeFee", goals: ["k1", "k2"], source: "reducedFee", checked: "2026-12-24", decided: true },
  { id: "visaFee", goals: ["k1"], source: "visa", checked: "2026-10-05", decided: true },
  { id: "keepPoints", goals: ["pr"], source: "guideline", checked: "2026-11-12", decided: true },
  { id: "income", goals: ["pr"], source: "comments", checked: "2026-12-24", decided: true },
  { id: "pension", goals: ["pr"], source: "comments", checked: "2026-12-24", decided: true },
  { id: "japanese", goals: ["pr"], source: "comments", checked: "2026-12-24", decided: true },
  { id: "threeYear", goals: ["pr"], source: "guideline", checked: "2026-11-12", decided: true },
  { id: "absence", goals: ["pr"], source: "guideline", checked: "2026-11-12", decided: true },
  { id: "revoke", goals: ["pr"], source: "revocation", checked: "2026-12-24", decided: true },
  { id: "prFee", goals: ["pr"], source: "application", checked: "2026-12-24", decided: true },
  { id: "family", goals: ["pr"], source: "guideline", checked: "2026-11-12", decided: true },
  { id: "bicycle", goals: ["k2", "pr"], source: "police", checked: "2026-10-05", decided: true },
  { id: "licence", goals: ["k1", "k2", "pr"], source: "licence", checked: "2026-10-05", decided: true },
];
