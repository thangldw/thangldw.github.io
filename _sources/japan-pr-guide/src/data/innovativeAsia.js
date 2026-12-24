export const INNOVATIVE_ASIA_SOURCE = {
  reviewed: "05 October 2026",
  url: "https://www.moj.go.jp/isa/content/930001659.pdf",
};

const entries = [
  ["National University of Singapore", "Singapore"],
  ["Nanyang Technological University", "Singapore"],
  ["Universiti Brunei Darussalam", "Brunei"],
  ["Universiti Teknologi Brunei", "Brunei"],
  ["Asian Institute of Technology", "Thailand"],
  ["Ateneo de Manila University", "Philippines"],
  ["Bangladesh University of Engineering & Technology (BUET)", "Bangladesh"],
  ["Bogor Agricultural University", "Indonesia"],
  ["Burapha University", "Thailand"],
  ["Chiang Mai University", "Thailand"],
  ["Chulalongkorn University", "Thailand"],
  ["De La Salle University", "Philippines"],
  ["Hanoi University of Industry", "Vietnam"],
  ["Hanoi University of Science and Technology", "Vietnam"],
  ["Ho Chi Minh City University of Technology", "Vietnam"],
  ["Indian Institute of Information Technology, Design and Manufacturing Jabalpur (IIITDM-J)", "India"],
  ["Indian Institute of Technology Bombay", "India"],
  ["Indian Institute of Technology Delhi", "India"],
  ["Indian Institute of Technology Guwahati", "India"],
  ["Indian Institute of Technology Hyderabad", "India"],
  ["Indian Institute of Technology Kanpur", "India"],
  ["Indian Institute of Technology Kharagpur", "India"],
  ["Indian Institute of Technology Madras", "India"],
  ["Indian Institute of Technology Roorkee", "India"],
  ["Industrial University of Ho Chi Minh City", "Vietnam"],
  ["Institut Teknologi Bandung", "Indonesia"],
  ["Institut Teknologi Sepuluh Nopember", "Indonesia"],
  ["Institute of Technology of Cambodia (ITC)", "Cambodia"],
  ["Kasetsart University", "Thailand"],
  ["Khon Kaen University", "Thailand"],
  ["King Mongkut's Institute of Technology Ladkrabang", "Thailand"],
  ["King Mongkut's University of Technology Thonburi", "Thailand"],
  ["Mahidol University", "Thailand"],
  ["Management and Science University (MSU)", "Malaysia"],
  ["Mandalay Technological University", "Myanmar"],
  ["Mindanao State University-Iligan Institute of Technology", "Philippines"],
  ["NED University of Engineering and Technology, Karachi", "Pakistan"],
  ["National University of Laos", "Laos"],
  ["National University of Sciences and Technology (NUST) Islamabad", "Pakistan"],
  ["Prince of Songkla University", "Thailand"],
  ["Royal University of Phnom Penh", "Cambodia"],
  ["Thai-Nichi Institute of Technology", "Thailand"],
  ["Sirindhorn International Institute of Technology, Thammasat University", "Thailand"],
  ["Universitas Darma Persada", "Indonesia"],
  ["Universitas Gadjah Mada", "Indonesia"],
  ["Universitas Hasanuddin", "Indonesia"],
  ["Universitas Indonesia", "Indonesia"],
  ["Universiti Kebangsaan Malaysia / The National University of Malaysia (UKM)", "Malaysia"],
  ["Universiti Malaya (UM)", "Malaysia"],
  ["Universiti Malaysia Sabah (UMS)", "Malaysia"],
  ["Universiti Putra Malaysia", "Malaysia"],
  ["Universiti Sains Malaysia (USM)", "Malaysia"],
  ["Universiti Teknologi MARA (UiTM)", "Malaysia"],
  ["Universiti Teknologi Malaysia (UTM)", "Malaysia"],
  ["Universiti Teknologi Petronas", "Malaysia"],
  ["Universiti Tun Hussein Onn Malaysia (UTHM)", "Malaysia"],
  ["University of Colombo", "Sri Lanka"],
  ["University of Dhaka", "Bangladesh"],
  ["University of Engineering and Technology (UET) Lahore", "Pakistan"],
  ["University of Peradeniya", "Sri Lanka"],
  ["University of Yangon", "Myanmar"],
  ["University of the Philippines - Diliman", "Philippines"],
  ["Vietnam-Japan University", "Vietnam"],
  ["Yangon Technological University", "Myanmar"],
];

// Names people actually type. The official list stays the source of truth for eligibility.
const LOCAL_NAMES = {
  "Hanoi University of Science and Technology": { vi: "Đại học Bách khoa Hà Nội", zh: "河内理工大学", also: "HUST BKHN ĐHBK" },
  "Ho Chi Minh City University of Technology": { vi: "Đại học Bách khoa TP.HCM", zh: "胡志明市理工大学", also: "HCMUT BKHCM ĐHBK Hồ Chí Minh Sài Gòn" },
  "Hanoi University of Industry": { vi: "Đại học Công nghiệp Hà Nội", zh: "河内工业大学", also: "HaUI" },
  "Industrial University of Ho Chi Minh City": { vi: "Đại học Công nghiệp TP.HCM", zh: "胡志明市工业大学", also: "IUH Hồ Chí Minh Sài Gòn" },
  "Vietnam-Japan University": { vi: "Đại học Việt Nhật", zh: "越日大学", also: "VJU" },
  "National University of Singapore": { zh: "新加坡国立大学", also: "NUS" },
  "Nanyang Technological University": { zh: "南洋理工大学", also: "NTU" },
  "Universiti Malaya (UM)": { zh: "马来亚大学" },
  "Chulalongkorn University": { zh: "朱拉隆功大学" },
};
const COUNTRIES = {
  Bangladesh: { vi: "Bangladesh", zh: "孟加拉国" }, Brunei: { vi: "Brunei", zh: "文莱" }, Cambodia: { vi: "Campuchia", zh: "柬埔寨" },
  India: { vi: "Ấn Độ", zh: "印度" }, Indonesia: { vi: "Indonesia", zh: "印度尼西亚" }, Laos: { vi: "Lào", zh: "老挝" },
  Malaysia: { vi: "Malaysia", zh: "马来西亚" }, Myanmar: { vi: "Myanmar", zh: "缅甸" }, Pakistan: { vi: "Pakistan", zh: "巴基斯坦" },
  Philippines: { vi: "Philippines", zh: "菲律宾" }, Singapore: { vi: "Singapore", zh: "新加坡" }, "Sri Lanka": { vi: "Sri Lanka", zh: "斯里兰卡" },
  Thailand: { vi: "Thái Lan", zh: "泰国" }, Vietnam: { vi: "Việt Nam", zh: "越南" },
};
const flat = (text) => String(text || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
  .replace(/đ/g, "d").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const acronym = (name) => (name.replace(/\(.*?\)/g, "").match(/\b[A-Z]/g) || []).join("");

export const innovativeAsiaUniversities = entries.map(([name, country]) => ({ country, name }));
export const universityName = (name, lang) => LOCAL_NAMES[name]?.[lang] || name;
export const countryName = (country, lang) => COUNTRIES[country]?.[lang] || country;

const index = innovativeAsiaUniversities.map((entry) => {
  const { vi = "", zh = "", also = "" } = LOCAL_NAMES[entry.name] || {};
  const place = Object.values(COUNTRIES[entry.country]).join(" ");
  const text = flat(`${entry.name} ${acronym(entry.name)} ${vi} ${also} ${entry.country} ${place} university truong dai hoc dh`);
  return { entry, words: text.split(" "), zh };
});

/** Every typed word must start a word of the entry. Accents, case and word order do not matter. */
export function searchInnovativeAsiaUniversities(query, limit = Infinity) {
  const keys = flat(query).split(" ").filter(Boolean);
  if (!keys.length) return [];
  return index
    .filter(({ words, zh }) => keys.every((key) => words.some((word) => word.startsWith(key)) || zh.includes(key)))
    .map(({ entry }) => entry)
    .slice(0, limit);
}
