import { automaticProjectEnglish, englishDigits } from "./project-english.mjs";

export const projectDetailFields = [
  "mainTitle",
  "cardTitle",
  "cardDescription",
  "client",
  "projectType",
  "field",
  "timeline",
  "role",
];
export const projectStoryFields = ['summary','problemLead','problemExtra','researchLead','researchExtra','solutionLead','requirements','requirementsExtra','workingModel','resultTitle','resultBody','solutionExtra'];
export const projectBilingualFields = [...projectDetailFields, ...projectStoryFields];
export function projectEnglishValue(doc, key) {
  const value = doc?.[key + "En"] ?? doc?.en?.[key];
  return typeof value === "string" ? value.trim() : "";
}
export const projectTextFields = [
  "mainTitle",
  "cardTitle",
  "cardDescription",
  "summary",
  "client",
  "role",
  "timeline",
  "field",
  "researchLead",
  "researchExtra",
  "problemLead",
  "problemExtra",
  "solutionLead",
  "solutionExtra",
  "caseHeadline",
  "requirements",
  "requirementsExtra",
  "workingModel",
  "productTitle",
  "productBody",
  "websiteTitle",
  "websiteBody",
  "resultTitle",
  "resultBody",
];
export const articleTextFields = [
  "title",
  "category",
  "excerpt",
  "body",
  "buttonLabel",
];
export function hasEnglish(doc, required) {
  return (
    doc?.englishReady === true &&
    required.every(
      (key) => typeof doc.en?.[key] === "string" && doc.en[key].trim(),
    )
  );
}
export function translateRecord(doc, fields) {
  const result = { ...doc };
  for (const key of fields)
    result[key] = typeof doc.en?.[key] === "string" ? doc.en[key] : "";
  return result;
}
export function translateItems(items, fields) {
  return (items || []).map((item) => translateRecord(item, fields));
}
export function localizeProject(doc) {
  if (!doc) return null;
  // The CMS query already restricts this to published projects. Translations are optional.
  const result = { ...doc };
  for (const key of projectDetailFields) {
    result[key] =
      projectEnglishValue(doc, key) || automaticProjectEnglish(key, doc[key]);
  }
  for (const key of projectStoryFields) result[key] = projectEnglishValue(doc, key) || doc[key] || '';
  result.cardTitle = projectEnglishValue(doc, "cardTitle") || result.mainTitle;
  result.year = englishDigits(doc.year);
  return result;
}
export function localizeArticle(doc) {
  if (!hasEnglish(doc, ["title", "category"])) return null;
  const sections = translateItems(doc.sections, [
    "title",
    "text",
    "extraText",
    "mediaAlt",
  ]);
  if (
    sections.some((s) => !s.title.trim() || !s.text.trim()) ||
    (!sections.length && !doc.en?.body?.trim())
  )
    return null;
  return {
    ...translateRecord(doc, articleTextFields),
    cover: doc.en?.cover || doc.cover,
    sections: sections.map((s, i) => ({
      ...s,
      media: doc.sections[i].en?.media || s.media,
    })),
  };
}
export function localePath(path, lang = "ar") {
  return lang === "en"
    ? "/en" + (path === "/" ? "" : path.startsWith("/#") ? path.slice(1) : path)
    : path;
}
export function languageTarget(pathname, available = []) {
  pathname = pathname.replace(/\/+$/, "") || "/";
  if (/^\/(?:index(?:\.html)?)$/.test(pathname)) pathname = "/";
  if (/^\/en\/index(?:\.html)?$/.test(pathname)) pathname = "/en";
  if (pathname === "/en") return "/";
  if (pathname.startsWith("/en/")) return pathname.slice(3);
  const target = localePath(pathname, "en");
  if (
    /^\/(projects|articles)\/[^/]+$/.test(pathname) &&
    !available.includes(target)
  )
    return pathname.startsWith("/projects/") ? "/en/projects" : "/en/articles";
  return target;
}
