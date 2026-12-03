import test from "node:test";
import assert from "node:assert/strict";
import { translateDuration } from "../lib/project-english.mjs";
import {
  localizeProject,
  localizeArticle,
  languageTarget,
} from "../lib/localization.mjs";
import { improveStudioSchema } from "../sanity/studio-ux.mjs";
import { localizedSchema } from "../sanity/localized.js";
import { projectSchema } from "../sanity/schema.js";

test("Arabic durations translate with correct counts, ranges and units", () => {
  const samples = new Map([
    ["4 اسابيع", "4 weeks"],
    ["٤ أسابيع", "4 weeks"],
    ["۶ أسابيع", "6 weeks"],
    ["أسبوعان", "2 weeks"],
    ["اسبوعين", "2 weeks"],
    ["أُسْبُوع", "1 week"],
    ["شهر واحد", "1 month"],
    ["شهرين", "2 months"],
    ["3 أشهر", "3 months"],
    ["يومان", "2 days"],
    ["٧ أيام", "7 days"],
    ["١ سنة", "1 year"],
    ["عامين", "2 years"],
    ["ثلاثة أسابيع", "3 weeks"],
    ["نصف شهر", "0.5 months"],
    ["شهر ونصف", "1.5 months"],
    ["٢–٤ أسابيع", "2–4 weeks"],
    ["من ٤ إلى ٦ أسابيع", "4–6 weeks"],
    ["حوالي ٦ أسابيع", "About 6 weeks"],
    ["٣ أسابيع تقريبًا", "About 3 weeks"],
    ["٥ أيام عمل", "5 working days"],
    ["خلال اسبوعين", "Within 2 weeks"],
    ["شهر وأسبوعين", "1 month and 2 weeks"],
    ["مستمر", "Ongoing"],
  ]);
  for (const [input, output] of samples)
    assert.equal(translateDuration(input), output, input);
});

test("unrecognized durations are retained instead of guessed or partly translated", () => {
  for (const value of [
    "حسب نطاق المشروع",
    "شهر بعد الموافقة",
    "4 weeks",
    "Q4 2026",
  ])
    assert.equal(translateDuration(value), value);
  assert.equal(translateDuration(""), "");
  assert.equal(translateDuration(null), "");
});

test("Arabic-only metadata has automatic fallbacks without changing source data", () => {
  const source = {
    id: "new",
    mainTitle: "Project Name",
    cardDescription: "وصف المشروع",
    timeline: "٤ اسابيع",
    client: "Daftark",
    role: "تصميم تجربة وواجهة المستخدم، تصميم الهوية البصرية",
    field: "التقنية التعليمية",
    year: "٢٠٢٦",
    englishReady: false,
    summary: "قصة المشروع",
    coverImage: "/cover.webp",
  };
  const before = structuredClone(source),
    result = localizeProject(source);
  assert.equal(result.timeline, "4 weeks");
  assert.equal(result.client, "Daftark");
  assert.equal(result.role, "UX/UI design, Visual identity design");
  assert.equal(result.field, "Educational technology");
  assert.equal(result.year, "2026");
  assert.equal(result.cardDescription, "وصف المشروع");
  assert.equal(result.summary, source.summary);
  assert.equal(result.coverImage, source.coverImage);
  assert.deepEqual(source, before);
});

test("manual English wins and clearing a legacy override restores automatic conversion", () => {
  const source = {
    mainTitle: "عربي",
    timeline: "٤ اسابيع",
    mainTitleEn: "English name",
    en: { timeline: "Legacy duration" },
  };
  assert.equal(localizeProject(source).timeline, "Legacy duration");
  assert.equal(
    localizeProject({ ...source, timelineEn: "Custom schedule" }).timeline,
    "Custom schedule",
  );
  assert.equal(
    localizeProject({ ...source, timelineEn: "" }).timeline,
    "4 weeks",
  );
  assert.equal(
    localizeProject({ ...source, timelineEn: "   " }).timeline,
    "4 weeks",
  );
  assert.equal(localizeProject(source).cardTitle, "English name");
});

test("Daftark remains available despite an unset English description and disabled old switch", () => {
  const result = localizeProject({
    id: "daftark",
    mainTitle: "Daftark Landing Page",
    mainTitleEn: "Daftark Landing Page",
    cardDescription: "نظام عربي لإدارة السناتر التعليمية",
    cardDescriptionEn: null,
    englishReady: false,
    timeline: "4 اسابيع",
  });
  assert.equal(result.id, "daftark");
  assert.equal(result.timeline, "4 weeks");
  assert.equal(
    languageTarget("/projects/daftark", [`/en/projects/${result.id}`]),
    "/en/projects/daftark",
  );
  assert.equal(
    localizeArticle({
      englishReady: false,
      en: { title: "Article", category: "UX", body: "Body" },
    }),
    null,
  );
});

test("Studio no longer asks for the obsolete project English publish switch", () => {
  const fields = improveStudioSchema(localizedSchema(projectSchema)).fields;
  assert.equal(
    fields.find((field) => field.name === "englishReady").hidden,
    true,
  );
  assert.ok(
    fields
      .find((field) => field.name === "timelineEn")
      .description.includes("4 weeks"),
  );
});
