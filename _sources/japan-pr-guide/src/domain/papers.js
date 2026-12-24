// Document lists by purpose. Japanese names stay the same in every interface language;
// labels and notes live in src/i18n under `papers`, `places` and `proofs`.
const PAPERS = {
  application: "永住許可申請書", change: "在留資格変更許可申請書", coe: "在留資格認定証明書交付申請書", photo: "写真",
  reasons: "理由書", understanding: "了解書", identity: "パスポート・在留カード", passport: "パスポート", guarantor: "身元保証書",
  resident: "住民票", tax1: "住民税の課税・納税証明書", tax3: "住民税の課税・納税証明書", tax5: "住民税の課税・納税証明書",
  taxOnTime1: "領収証書・通帳の写し", taxOnTime3: "領収証書・通帳の写し", nationalTax: "納税証明書（その３）",
  employment: "在職証明書", contract: "雇用契約書・労働条件通知書", company: "登記事項証明書・決算書など",
  pension: "ねんきん定期便・ねんきんネット", pension2: "被保険者記録照会回答票・ねんきん定期便",
  nationalPension1: "国民年金保険料領収証書", nationalPension2: "国民年金保険料領収証書", insurance: "健康保険の資格確認書など",
  nationalInsurance1: "国民健康保険料領収証書", nationalInsurance2: "国民健康保険料領収証書", insurancePaid: "国民健康保険料納付証明書",
  pointsNow: "ポイント計算表", pointsPast: "ポイント計算表",
};
const WORK = ["work", ["contract", "company"]];

export function papersFor({ goal, way, abroad, claims }) {
  const proofs = claims.map((id) => `proof:${id}`);
  const lists = {
    k1: [["self", abroad ? ["coe", "photo", "passport"] : ["change", "photo", "identity"]], WORK, ["points", ["pointsNow", ...proofs]]],
    k2: [["self", ["change", "photo", "identity"]], WORK, ["city", ["tax5"]], ["taxOffice", ["nationalTax"]], ["social", ["pension2", "insurancePaid"]], ["points", ["pointsNow", ...proofs]]],
    pr: [
      ["self", ["application", "photo", "reasons", "understanding", "identity", "guarantor"]],
      ["city", ["resident", `tax${way}`, `taxOnTime${way}`]],
      ["taxOffice", ["nationalTax"]],
      ["work", ["employment"]],
      ["social", way === 1 ? ["pension", "nationalPension1", "insurance", "nationalInsurance1"] : ["pension", "nationalPension2", "insurance", "nationalInsurance2"]],
      ["points", ["pointsNow", "pointsPast", ...proofs]],
    ],
  };
  return lists[goal].map(([place, ids]) => ({ place, items: ids.map((id) => ({ id, ja: PAPERS[id] || "" })) }));
}

export const NEEDS = { k1: ["job", "salary", "contract"], k2: ["threeYears", "stillPoints", "conduct", "sameWork"], pr: ["keepPoints", "duties", "notices", "longestStay"] };

export function remindersFor({ goal, abroad, filing }) {
  if (goal === "k1") return abroad ? ["fresh", "visaAfterCoe", "changeJob1"] : ["fresh", "fee1", "changeJob1"];
  if (goal === "k2") return ["fresh", "fee2", "changeJob2", "kodo2Limits"];
  return ["fresh", "renew", filing < "2027-04-01" ? "threeYearBefore" : "threeYearAfter", "feePr"];
}
