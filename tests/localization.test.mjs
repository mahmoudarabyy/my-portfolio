import test from "node:test";
import assert from "node:assert/strict";
import {
  localizeProject,
  localizeArticle,
  languageTarget,
  localePath,
} from "../lib/localization.mjs";
import { localizedSchema } from "../sanity/localized.js";
import { projectSchema } from "../sanity/schema.js";
import { articleSchema } from "../sanity/article.js";

const project = {
  id: "sample",
  mainTitle: "عربي",
  summary: "وصف عربي",
  researchLead: "بحث عربي",
  categories: ["mobile"],
  coverImage: "/shared.mp4",
  gallery: ["/one.gif"],
  englishReady: true,
  en: {
    mainTitle: "English project",
    summary: "English summary",
    cardDescription: "English card",
  },
};
test("published projects remain available in English with optional translations", () => {
  assert.ok(localizeProject({ ...project, englishReady: false }));
  assert.ok(localizeProject({ ...project, en: { mainTitle: "Only a title" } }));
  const result = localizeProject(project);
  assert.equal(result.mainTitle, "English project");
  assert.equal(result.cardTitle, "English project");
  assert.equal(result.researchLead, "بحث عربي");
  assert.equal(result.summary, project.en.summary);
  assert.equal(project.researchLead, "بحث عربي");
});
test("media, taxonomy and URLs stay shared even with legacy English overrides", () => {
  const shared = localizeProject(project);
  assert.equal(shared.coverImage, "/shared.mp4");
  assert.deepEqual(shared.gallery, ["/one.gif"]);
  assert.deepEqual(shared.categories, ["mobile"]);
  const custom = localizeProject({
    ...project,
    en: {
      ...project.en,
      coverImage: "/english.gif",
      gallery: ["/en-one.mp4", null],
    },
  });
  assert.equal(custom.coverImage, "/shared.mp4");
  assert.deepEqual(custom.gallery, ["/one.gif"]);
  assert.deepEqual(project.gallery, ["/one.gif"]);
});
test("article sections retain order and media but cannot publish incomplete translations", () => {
  const article = {
    englishReady: true,
    en: { title: "Writing", category: "UX" },
    cover: "/cover.gif",
    sections: [
      {
        _key: "a",
        title: "عنوان",
        text: "عربي",
        media: "/image.png",
        en: { title: "Section", text: "Copy", extraText: "More" },
      },
    ],
  };
  const result = localizeArticle(article);
  assert.equal(result.sections[0].title, "Section");
  assert.equal(result.sections[0].extraText, "More");
  assert.equal(result.sections[0]._key, "a");
  assert.equal(result.sections[0].media, "/image.png");
  assert.equal(
    localizeArticle({
      ...article,
      sections: [{ en: { title: "Missing body" } }],
    }),
    null,
  );
  assert.equal(localizeArticle({ ...article, sections: [] }), null);
  assert.ok(
    localizeArticle({
      ...article,
      sections: [],
      en: { ...article.en, body: "Legacy English article" },
    }),
  );
});
test("switching language preserves pages and safely handles untranslated detail pages", () => {
  assert.equal(localePath("/#services", "en"), "/en#services");
  assert.equal(languageTarget("/"), "/en");
  assert.equal(languageTarget("/en"), "/");
  assert.equal(languageTarget("/resume"), "/en/resume");
  assert.equal(languageTarget("/projects/sample"), "/en/projects");
  assert.equal(
    languageTarget("/projects/sample", ["/en/projects/sample"]),
    "/en/projects/sample",
  );
  assert.equal(languageTarget("/articles/sample"), "/en/articles");
  assert.equal(languageTarget("/en/articles/sample"), "/articles/sample");
});
test("CMS retains original fields and exposes matching bilingual groups and nested sections", () => {
  const p = localizedSchema(projectSchema),
    a = localizedSchema(articleSchema);
  for (const original of projectSchema.fields)
    assert.ok(p.fields.some((f) => f.name === original.name));
  assert.equal(p.fields.find((f) => f.name === "mainTitle").group, "ar");
  const english = p.fields.find((f) => f.name === "en");
  assert.ok(english.fields.some((f) => f.name === "gallery"));
  assert.ok(english.fields.some((f) => f.name === "coverImageMedia"));
  const section = a.fields.find((f) => f.name === "sections").of[0];
  assert.equal(section.fields.find((f) => f.name === "media").group, "shared");
  assert.ok(
    section.fields
      .find((f) => f.name === "en")
      .fields.some((f) => f.name === "media"),
  );
  let validate;
  p.fields
    .find((f) => f.name === "englishReady")
    .validation({
      custom: (fn) => {
        validate = fn;
      },
    });
  assert.equal(validate(false, { document: {} }), true);
  assert.equal(validate(true, { document: {} }), true);
  assert.equal(validate(true, { document: project }), true);
});


test("all case-study media slots ignore legacy English overrides", () => {
  const keys = ["aboutSecondImg", "solutionFullImg", "workingImg", "workingSecondImg", "resultSecondImg", "resultFullImg"];
  const shared = Object.fromEntries(keys.map(key => [key, "/" + key + ".webp"]));
  const doc = { ...project, ...shared };
  const localized = localizeProject(doc);
  const schema = localizedSchema(projectSchema);
  const englishFields = schema.fields.find(field => field.name === "en").fields;
  for (const key of keys) {
    assert.equal(localized[key], shared[key]);
    assert.ok(schema.fields.some(field => field.name === key + "Media"));
    assert.ok(englishFields.some(field => field.name === key + "Media"));
    const translated = localizeProject({ ...doc, en: { ...doc.en, [key]: "/override.webp" } });
    assert.equal(translated[key], shared[key]);
    assert.equal(doc[key], shared[key]);
  }
});

test("legacy home URLs and trailing slashes produce valid language targets", () => {
  for (const path of ["/index", "/index/", "/index.html", "/index.html/"]) assert.equal(languageTarget(path), "/en");
  for (const path of ["/en/index", "/en/index/", "/en/index.html", "/en/"]) assert.equal(languageTarget(path), "/");
  assert.equal(languageTarget("/projects/sample/"), "/en/projects");
  assert.equal(languageTarget("/projects/sample/", ["/en/projects/sample"]), "/en/projects/sample");
});

test('paired English inputs override legacy translations for project copy',()=>{
 const doc={...project,mainTitleEn:'New title',cardDescriptionEn:'New description',cardTitleEn:'',summary:'Shared story',en:{...project.en,summary:'Old translation'},awards:[{title:'Shared award',en:{title:'Old award'}}]};
 const result=localizeProject(doc);
 assert.equal(result.mainTitle,'New title');
 assert.equal(result.cardTitle,'New title');
 assert.equal(result.summary,'Old translation');
 assert.equal(localizeProject({...doc,summaryEn:'New summary'}).summary,'New summary');
 assert.equal(localizeProject({...doc,summaryEn:''}).summary,'Shared story');
 assert.equal(result.awards[0].title,'Shared award');
 assert.equal(localizeProject({...doc,mainTitleEn:''}).mainTitle,project.mainTitle);
});
