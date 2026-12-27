// Document lists by purpose. Japanese names stay the same in every interface language;
// labels and notes live in src/i18n under `papers`, `places` and `proofs`.
const PAPERS = {
  application: "永住許可申請書", change: "在留資格変更許可申請書", coe: "在留資格認定証明書交付申請書", photo: "写真",
  reasons: "理由書", understanding: "了解書", identity: "パスポート・在留カード", passport: "パスポート", guarantor: "身元保証書",
  resident: "住民票", tax1: "住民税の課税・納税証明書", tax3: "住民税の課税・納税証明書", tax5: "住民税の課税・納税証明書",
  taxOnTime1: "領収証書・通帳の写し", taxOnTime3: "領収証書・通帳の写し", nationalTax: "納税証明書（その３）",
  employment: "在職証明書", contract: "雇用契約書・労働条件通知書", company: "登記事項証明書・決算書など",
  selfCheck: "永住許可申請セルフチェックシート（就労資格用）", pension: "被保険者記録照会回答票・ねんきん定期便", pension2: "被保険者記録照会回答票・ねんきん定期便",
  nationalPension1: "国民年金保険料領収証書", nationalPension2: "国民年金保険料領収証書", insurance: "健康保険の資格確認書など",
  nationalInsurance1: "国民健康保険料領収証書", nationalInsurance2: "国民健康保険料領収証書", insurancePaid: "国民健康保険料納付証明書",
  assets: "預貯金通帳の写し・不動産の登記事項証明書",
  pointsNotice: "ポイント計算結果通知書", pointsNow: "ポイント計算表", pointsPast: "ポイント計算表",
};
const WORK = ["work", ["contract", "company"]];

/** `holder`: already stays as HSP (高度専門職 or 特定活動); then the past points table is not asked for. */
export function papersFor({ goal, way, abroad, claims, holder = false }) {
  const proofs = claims.map((id) => `proof:${id}`);
  const lists = {
    k1: [["self", abroad ? ["coe", "photo", "passport"] : ["change", "photo", "identity"]], WORK, ["points", ["pointsNow", ...proofs]]],
    k2: [["self", ["change", "photo", "identity"]], WORK, ["city", ["tax5"]], ["taxOffice", ["nationalTax"]], ["social", ["pension2", "insurancePaid"]], ["points", ["pointsNow", ...proofs]]],
    pr: [
      ["self", ["application", "selfCheck", "photo", "reasons", "understanding", "identity", "guarantor", "assets"]],
      ["city", ["resident", `tax${way}`, `taxOnTime${way}`]],
      ["taxOffice", ["nationalTax"]],
      ["work", ["employment"]],
      ["social", way === 1 ? ["pension", "nationalPension1", "insurance", "insurancePaid", "nationalInsurance1"] : ["pension", "nationalPension2", "insurance", "insurancePaid", "nationalInsurance2"]],
      ["points", ["pointsNow", ...(holder ? (way === 1 ? ["pointsNotice"] : []) : ["pointsPast"]), ...proofs]],
    ],
  };
  return lists[goal].map(([place, ids]) => ({ place, items: ids.map((id) => ({ id, ja: PAPERS[id] || "" })) }));
}

export const NEEDS = { k1: ["job", "salary", "contract"], k2: ["threeYears", "stillPoints", "conduct", "sameWork"], pr: [] };

export function remindersFor({ goal, abroad, filing }) {
  if (goal === "k1") return abroad ? ["fresh", "visaAfterCoe", "changeJob1"] : ["fresh", "fee1", "changeJob1"];
  if (goal === "k2") return ["fresh", "fee2", "changeJob2", "kodo2Limits"];
  return ["fresh", "hideNumbers", "renew", filing < "2027-04-01" ? "threeYearBefore" : "threeYearAfter", "feePr"];
}
