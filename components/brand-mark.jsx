export default function BrandMark({ lang }) {
  const labels = lang === "en"
    ? ["Mahmoud Araby", "Product Designer", "UX/UI Designer"]
    : ["محمود عربي", "مصمم منتجات", "مصمم UX/UI"];

  return (
    <span className="araby-mark" dir={lang === "en" ? "ltr" : "rtl"}>
      <span className="sr-only">{labels[0]}</span>
      <span className="araby-initials" dir="ltr" aria-hidden="true">M—A</span>
      <span className="araby-window" aria-hidden="true">
        <span className="araby-reel">
          {[...labels, labels[0]].map((label, i) => (
            <span key={i}>{label}</span>
          ))}
        </span>
      </span>
    </span>
  );
}
