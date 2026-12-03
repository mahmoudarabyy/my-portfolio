import { englishUI } from "./ui.js";

export function englishDigits(value) {
  return String(value ?? "").replace(/[٠-٩۰-۹]/g, (digit) =>
    String(digit.charCodeAt(0) - (digit <= "٩" ? 0x660 : 0x6f0)),
  );
}

const normalize = (value) =>
  englishDigits(value)
    .trim()
    .replace(/[\u064b-\u065f\u0670\u0640]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/\s+/g, " ");
const terms = new Map(
  Object.entries({
    ...englishUI,
    "تصميم تجربة المستخدم وواجهة المستخدم": "UX/UI design",
    "تصميم تجربة المستخدم وواجهات الاستخدام": "UX/UI design",
    "تصميم تجربة المستخدم": "User experience design",
    "تصميم وتطوير المواقع": "Web design and development",
    "التصميم والتطوير": "Design and development",
    "التجارة الإلكترونية": "E-commerce",
    "التجارة الالكترونية": "E-commerce",
    التعليم: "Education",
    "التقنية التعليمية": "Educational technology",
    "التقنية التعليمية وإدارة الأعمال":
      "Educational technology and business management",
    "إدارة الأعمال": "Business management",
    التقنية: "Technology",
    التكنولوجيا: "Technology",
    الصحة: "Healthcare",
    "الرعاية الصحية": "Healthcare",
    العقارات: "Real estate",
    "الخدمات المالية": "Financial services",
    "تصميم منتجات رقمية": "Digital product design",
    "صفحة هبوط": "Landing page",
    مستمر: "Ongoing",
    "حتى الآن": "Present",
    "مشروع شخصي": "Personal project",
  }).map(([ar, en]) => [normalize(ar), en]),
);

const units = [
  {
    one: "day",
    many: "days",
    singular: "يوم",
    dual: "يومان|يومين",
    plural: "ايام",
  },
  {
    one: "week",
    many: "weeks",
    singular: "اسبوع",
    dual: "اسبوعان|اسبوعين",
    plural: "اسابيع",
  },
  {
    one: "month",
    many: "months",
    singular: "شهر",
    dual: "شهران|شهرين",
    plural: "اشهر|شهور",
  },
  {
    one: "year",
    many: "years",
    singular: "سنة|سنه|عام",
    dual: "سنتان|سنتين|عامان|عامين",
    plural: "سنوات|اعوام|سنين",
  },
  {
    one: "hour",
    many: "hours",
    singular: "ساعة|ساعه",
    dual: "ساعتان|ساعتين",
    plural: "ساعات",
  },
];
const countWords = {
  واحد: "1",
  واحدة: "1",
  واحده: "1",
  اثنين: "2",
  اثنتين: "2",
  اتنين: "2",
  ثلاثة: "3",
  ثلاث: "3",
  تلاتة: "3",
  اربعة: "4",
  اربع: "4",
  اربعه: "4",
  خمسة: "5",
  خمس: "5",
  خمسه: "5",
  ستة: "6",
  ست: "6",
  سته: "6",
  سبعة: "7",
  سبع: "7",
  سبعه: "7",
  ثمانية: "8",
  ثمان: "8",
  تمانية: "8",
  تسعة: "9",
  تسع: "9",
  تسعه: "9",
  عشرة: "10",
  عشر: "10",
  عشره: "10",
};
const number =
  "(?:\\d+(?:[.٫]\\d+)?|نصف|نص|" + Object.keys(countWords).join("|") + ")";
const numeric = (value) =>
  ["نصف", "نص"].includes(value)
    ? "0.5"
    : countWords[value] || value.replace("٫", ".");

export function translateDuration(value) {
  const original = englishDigits(value).trim();
  if (!original) return "";
  const text = normalize(original);
  const known = ["مستمر", "حتى الان"].includes(text) ? terms.get(text) : null;
  if (known) return known;
  const prefix = text.match(/^(حوالي|تقريبا|قرابة|خلال|من)\s+/)?.[1];
  const body = prefix ? text.slice(prefix.length).trim() : text;
  const qualifier = ["حوالي", "تقريبا", "قرابة"].includes(prefix)
    ? "About "
    : prefix === "خلال"
      ? "Within "
      : "";
  const tail = body.match(/\s+(تقريبا|عمل)$/)?.[1];
  const duration = tail ? body.slice(0, -tail.length).trim() : body;
  for (const unit of units) {
    const suffix = `(?:${unit.singular}|${unit.dual}|${unit.plural})`;
    const match = duration.match(
      new RegExp(
        `^(${number})(?:\\s*(?:[-–—]|الى|الي|لـ?|to)\\s*(${number}))?\\s*${suffix}$`,
      ),
    );
    if (match) {
      const first = numeric(match[1]),
        last = match[2] && numeric(match[2]);
      const count = last ? `${first}–${last}` : first;
      const noun = !last && Number(first) === 1 ? unit.one : unit.many;
      return `${tail === "تقريبا" && !qualifier ? "About " : qualifier}${count} ${tail === "عمل" ? "working " : ""}${noun}`;
    }
    if (new RegExp(`^(?:${unit.dual})$`).test(duration))
      return `${qualifier}2 ${unit.many}`;
    if (new RegExp(`^(?:${unit.singular})(?: واحدة?| واحده)?$`).test(duration))
      return `${qualifier}1 ${unit.one}`;
    if (new RegExp(`^(?:${unit.singular}) (?:و)?(?:نصف|نص)$`).test(duration))
      return `${qualifier}1.5 ${unit.many}`;
  }
  // Translate compound durations only if every part is understood.
  const parts = body.split(/\s+و\s*/);
  if (parts.length > 1) {
    const converted = parts.map(translateDuration);
    if (converted.every((part) => !/[\u0600-\u06ff]/.test(part)))
      return qualifier + converted.join(" and ");
  }
  return original;
}

export function automaticProjectEnglish(key, value) {
  const text = englishDigits(value).trim();
  if (key === "timeline") return translateDuration(text);
  if (key === "role" || key === "field") {
    if (terms.has(normalize(text))) return terms.get(normalize(text));
    return text
      .split(/\s*[،,؛;]\s*/)
      .map((part) => terms.get(normalize(part)) || part)
      .join(", ");
  }
  return text;
}
